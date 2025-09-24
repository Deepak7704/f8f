import * as cron from "node-cron";
import Imap from "node-imap";
import { simpleParser } from "mailparser";
import { EmailWatchResponseList } from "@repo/database";
import { mailWatch } from "./mail-watch";

function getImapConfig(email: string, appPassword: string) {
  return {
    user: email,
    password: appPassword,
    host: "imap.gmail.com",
    port: 993,
    tls: true,
  };
}

async function getEmails(imapConfig: any) {
  return new Promise((resolve, reject) => {
    const imap = new Imap(imapConfig);

    imap.once("ready", () => {
      imap.openBox("INBOX", false, (err, mailbox) => {
        if (err) {
          reject(err);
          return;
        }

        imap.search(["UNSEEN"], (err, results) => {
          if (err) {
            reject(err);
            return;
          }

          if (results.length === 0) {
            imap.end();
            resolve({});
            return;
          }

          const fetch = imap.seq.fetch(results, {
            bodies: "TEXT",
            struct: true,
          });

          const emails: any = {};

          fetch.on("message", (msg, seqno) => {
            let body = "";
            msg.on("body", (stream) => {
              stream.on("data", (chunk) => {
                body += chunk.toString("utf8");
              });
            });
            msg.once("end", () => {
              emails[seqno] = body;
            });
          });

          fetch.once("end", async () => {
            imap.end();
            const parsedEmails: any = {};
            for (const [seqno, email] of Object.entries(emails)) {
              parsedEmails[seqno] = await simpleParser(email as string);
            }
            resolve(parsedEmails);
          });
        });
      });

      imap.on("error", (err) => {
        reject(err);
      });

      imap.connect();
    });
  });
}

export function startEmailMonitor() {
  // Run every minute
  const task = cron.schedule("* * * * *", async () => {
    for (const watchItem of mailWatch) {
      try {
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
          }
        }
      } catch (error) {
        console.error(`Error monitoring email for ${watchItem.email}:`, error);
      }
    }
  });

  return task;
}
