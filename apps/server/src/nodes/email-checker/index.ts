import * as cron from "node-cron";
import Imap from "node-imap";
import { simpleParser } from "mailparser";
import { Execution, EmailWatchResponseList } from "@repo/database";
import { Worker } from "../../classes/worker";

interface CheckEmailsConfig {
  pollInterval: string;
  email: string;
  appPassword: string;
  workflowId: string;
  userId: string;
}

function getImapConfig(credential: any) {
  return {
    user: credential.email,
    password: credential.app_password,
    host: "imap.gmail.com",
    port: 993,
    tls: true,
  };
}

export async function checkEmailsAndTrigger(
  config: CheckEmailsConfig,
): Promise<{ success: boolean; error?: string; started?: boolean }> {
  try {
    // Check if cron already exists for this workflow
    if (Worker.activeCrons.has(config.workflowId)) {
      console.log(`Cron already running for workflow: ${config.workflowId}`);
      return { success: true, started: false };
    }

    // Validate watchedEmail (basic check)
    // if (!config.watchedEmail || !config.watchedEmail.includes("@")) {
    //   throw new Error("Invalid watchedEmail");
    // }

    const imapConfig = {
      user: config.email,
      password: config.appPassword,
      host: "imap.gmail.com",
      port: 993,
      tls: true,
    };

    // Set up cron job to poll emails via IMAP
    const task = cron.schedule(config.pollInterval, async () => {
      try {
        const emails = await getEmails(imapConfig, "INBOX", "latest:10");
        for (const [uid, parsedEmail] of Object.entries(emails)) {
          try {
            // Create execution with email data
            const execution = await Execution.create({
              workflowId: config.workflowId,
              userId: config.userId,
              inputPayload: {
                body: {
                  subject: parsedEmail.subject,
                  from: parsedEmail.from?.text,
                  body: parsedEmail.text,
                  messageId: uid,
                },
              },
            });

            // Start the execution
            await Worker.start(execution._id.toString(), config.userId);

            console.log(
              `Processed email UID ${uid} for workflow: ${config.workflowId}`,
            );
          } catch (execError) {
            console.error(`Error processing email UID ${uid}:`, execError);
          }
        }
      } catch (error) {
        console.error("Error polling emails via IMAP:", error);
      }
    });

    // Store the cron
    Worker.activeCrons.set(config.workflowId, task);

    return { success: true, started: true };
  } catch (error) {
    console.error("Error setting up email checker:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

async function getEmails(imapConfig: any, folder: string, range: string) {
  return new Promise((resolve, reject) => {
    const imap = new Imap(imapConfig);

    imap.once("ready", () => {
      imap.openBox(folder, false, (err, mailbox) => {
        if (err) {
          reject(err);
          return;
        }

        const total = mailbox.messages.total;
        if (total === 0) {
          resolve({});
          return;
        }

        const rangeStart = total - parseInt(range.split(":")[1]) + 1;
        const fetchRange =
          range.split(":")[0] === "latest"
            ? `${rangeStart < 0 ? 1 : rangeStart}:${total}`
            : range;

        const fetch = imap.seq.fetch(fetchRange, {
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
}
