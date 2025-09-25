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
    tlsOptions: {
      rejectUnauthorized: false,
    },
    connTimeout: 60000, // 60 seconds connection timeout (same as working test)
    authTimeout: 30000, // 30 seconds auth timeout (same as working test)
    debug: console.log, // Use direct console.log like the working test
  };
}

export async function getEmails(imapConfig: any) {
  console.log(`Connecting to IMAP for ${imapConfig.user} (password masked)`);
  console.log(
    `IMAP config: host=${imapConfig.host}, port=${imapConfig.port}, tls=${imapConfig.tls}`,
  );
  return new Promise((resolve, reject) => {
    const imap = new Imap(imapConfig);

    // Add connection timeout
    const timeout = setTimeout(() => {
      console.error(`IMAP connection timeout for ${imapConfig.user} after 60 seconds`);
      imap.destroy();
      reject(new Error("IMAP connection timeout after 60 seconds"));
    }, 60000); // 60 second timeout (same as working test)

    // Add error handler
    imap.on("error", (err) => {
      clearTimeout(timeout);
      console.error(`IMAP error for ${imapConfig.user}:`, err);
      console.error("IMAP error details:", err.message, err.code);
      reject(err);
    });

    // Add end handler
    imap.on("end", () => {
      clearTimeout(timeout);
      console.log(`IMAP connection ended for ${imapConfig.user}`);
    });

    imap.once("ready", () => {
      clearTimeout(timeout);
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

      // Add more connection event handlers
      imap.on('close', (hadError) => {
        clearTimeout(timeout);
        console.log(`IMAP connection closed for ${imapConfig.user}, hadError: ${hadError}`);
      });

      imap.on('uidvalidity', (uidvalidity) => {
        console.log(`IMAP uidvalidity for ${imapConfig.user}: ${uidvalidity}`);
      });

      console.log(`Attempting IMAP connect for ${imapConfig.user}`);
      try {
        imap.connect();
        console.log(`IMAP connect() called successfully for ${imapConfig.user}`);
      } catch (connectError) {
        clearTimeout(timeout);
        console.error(`Failed to initiate IMAP connection for ${imapConfig.user}:`, connectError);
        reject(connectError);
      }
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

        // TEMPORARY: Use mock emails in development mode
        if (process.env.NODE_ENV === 'development' && process.env.USE_MOCK_EMAILS === 'true') {
          console.log(`🧪 DEVELOPMENT MODE: Using mock emails for ${watchItem.email}`);

          // Create a mock email entry for testing
          const mockEmail = {
            subject: `Test Email for ${watchItem.email}`,
            from: 'test-sender@example.com',
            body: 'This is a mock email for testing the workflow system.',
            messageId: `mock-${Date.now()}`,
            to: watchItem.email,
          };

          // Check if mock email already exists
          const existing = await EmailWatchResponseList.findOne({
            email: watchItem.email,
            "receivedMessage.messageId": mockEmail.messageId,
          });

          if (!existing) {
            await EmailWatchResponseList.create({
              email: watchItem.email,
              emailFrom: mockEmail.from,
              workflowId: watchItem.workflowId,
              userId: watchItem.userId,
              receivedMessage: mockEmail,
            });
            console.log(`📧 Inserted mock email for workflow testing: ${mockEmail.subject}`);
          }
          continue;
        }

        // Original IMAP logic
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

            const receivedMessage = {
              subject: parsedEmail.subject || "",
              from: fromAddress,
              body: parsedEmail.text || parsedEmail.html || "",
              messageId: uid,
              to: watchItem.email, // Add recipient email for reply-to functionality
            };

            await EmailWatchResponseList.create({
              email: watchItem.email,
              emailFrom: fromAddress,
              workflowId: watchItem.workflowId,
              userId: watchItem.userId,
              receivedMessage,
            });
            console.log(
              `Inserted new email from ${fromAddress} to ${watchItem.email}: ${parsedEmail.subject}`,
            );
            console.log(`Email UID: ${uid}, Body length: ${receivedMessage.body.length} chars`);
          }
        }
      } catch (error) {
        console.error(`Error monitoring email for ${watchItem.email}:`, error);
      }
    }
  });

  return task;
}