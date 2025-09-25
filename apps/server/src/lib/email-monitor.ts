import { EmailWatchResponseList } from "@repo/database";
import { simpleParser } from "mailparser";
import * as cron from "node-cron";
import Imap from "node-imap";
import { mailWatch } from "./mail-watch";

function getImapConfig(email: string, appPassword: string) {
  return {
    user: email,
    password: appPassword,
    host: "imap.gmail.com",
    port: 993,
    tls: true,
    debug: console.log, // Enable debug logging
  };
}

export async function getEmails(imapConfig: any) {
  console.log(`Connecting to IMAP for ${imapConfig.user} (password masked)`);
  console.log(
    `IMAP config: host=${imapConfig.host}, port=${imapConfig.port}, tls=${imapConfig.tls}`,
  );
  return new Promise((resolve, reject) => {
    const imap = new Imap(imapConfig);

    // Add error handler
    imap.on("error", (err) => {
      console.error(`IMAP error for ${imapConfig.user}:`, err);
      console.error("IMAP error details:", err.message, err.code);
      reject(err);
    });

    // Add end handler
    imap.on("end", () => {
      console.log(`IMAP connection ended for ${imapConfig.user}`);
    });

    imap.once("ready", () => {
      console.log(
        `IMAP ready for ${imapConfig.user} - authentication successful`,
      );
      console.log("IMAP connection established successfully");
      imap.openBox("INBOX", false, (err, mailbox) => {
        if (err) {
          reject(err);
          return;
        }

        const body = "TEXT"; // Get full email body

        if (
          !["", "header", "text"].some(
            (t) => body === t || body === t.toUpperCase(),
          )
        ) {
          reject(new Error("Invalid email-body parameter"));
          return;
        }

        console.log("Searching for UNSEEN messages in INBOX");

        imap.search(["UNSEEN"], (err, results) => {
          if (err) {
            reject(err);
            return;
          }

          console.log(`Found ${results.length} UNSEEN messages`);
          if (results.length === 0) {
            imap.end();
            resolve({});
            return;
          }

          const fetchOptions = {
            markSeen: false,
            bodies:
              body.toLowerCase() === "header"
                ? "HEADER.FIELDS (DATE TO FROM SUBJECT)"
                : body.toUpperCase(),
            struct: true,
          };

          const fetch = imap.fetch(results, fetchOptions);
          const emails: any[] = [];

          fetch.on("message", (msg) => {
            let emailBody = "";
            msg.on("body", (stream) => {
              stream.on("data", (chunk) => {
                emailBody += chunk.toString("utf8");
              });

              stream.on("end", () => {
                emails.push(emailBody);
              });
            });
          });

          fetch.once("end", async () => {
            imap.end();
            console.log(`Fetched ${emails.length} emails`);
            const parsedEmails: any = {};
            for (let i = 0; i < emails.length; i++) {
              parsedEmails[results[i]] = await simpleParser(emails[i]);
            }
            console.log(`Parsed ${Object.keys(parsedEmails).length} emails`);
            resolve(parsedEmails);
          });
        });
      });

      imap.on("error", (err) => {
        reject(err);
      });

      console.log(`Attempting IMAP connect for ${imapConfig.user}`);
      imap.connect();
    });
  });
}

export function startEmailMonitor() {
  const task = cron.schedule("* * * * *", async () => {
    console.log(`Checking ${mailWatch.size} email accounts for new messages`);
    console.log(
      "MailWatch contents:",
      Array.from(mailWatch.values()).map((item) => ({
        email: item.email,
        workflowId: item.workflowId,
      })),
    );
    for (const watchItem of mailWatch.values()) {
      try {
        console.log(watchItem);
        const imapConfig = getImapConfig(
          watchItem.email,
          watchItem.appPassword,
        );
        const emails = await getEmails(imapConfig);

        for (const [uid, parsedEmail] of Object.entries(
          emails as Record<string, any>,
        )) {
          // Check if already processed
          const existing = await EmailWatchResponseList.findOne({
            email: watchItem.email,
            "receivedMessage.messageId": uid,
          });

          if (!existing) {
            const fromAddress =
              parsedEmail.from?.value?.[0]?.address ||
              parsedEmail.from?.text ||
              "";
            await EmailWatchResponseList.create({
              email: watchItem.email,
              emailFrom: fromAddress,
              workflowId: watchItem.workflowId,
              userId: watchItem.userId,
              receivedMessage: {
                subject: parsedEmail.subject || "",
                from: fromAddress,
                body: parsedEmail.text || "",
                messageId: uid,
              },
            });
            console.log(
              `Inserted new email from ${watchItem.email}: ${parsedEmail.subject}`,
            );
          }
        }
      } catch (error) {
        console.error(`Error monitoring email for ${watchItem.email}:`, error);
      }
    }
  });

  return task;
}
