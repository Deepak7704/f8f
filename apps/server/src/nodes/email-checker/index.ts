import * as cron from "node-cron";
import { prisma } from "@repo/database";
import { receiveGmailEmails } from "../mail-watch";

export interface EmailCheckerConfig {
  workflowId: string;
  userId: string;
  pollInterval: string; // cron expression, e.g., "*/5 * * * *" for every 5 minutes
  watchedEmail: string;
  credentialId: string;
}

class EmailChecker {
  private cronJob: cron.ScheduledTask | null = null;
  private config: EmailCheckerConfig;

  constructor(config: EmailCheckerConfig) {
    this.config = config;
  }

  start() {
    if (this.cronJob) {
      console.log("Email checker already running");
      return;
    }

    this.cronJob = cron.schedule(this.config.pollInterval, async () => {
      try {
        console.log("Checking for new emails...");

        // Create a new execution for this check
        const execution = await prisma.execution.create({
          data: {
            workflowId: this.config.workflowId,
            userId: this.config.userId,
            status: "in_progress",
            totalTasks: 1,
            taskDone: 0,
            inputPayload: {
              trigger: "email-checker",
              watchedEmail: this.config.watchedEmail,
            },
          },
        });

        // Trigger Gmail Receiving Node
        const result = await receiveGmailEmails({
          watchedEmail: this.config.watchedEmail,
          credentialId: this.config.credentialId,
          workflowId: this.config.workflowId,
          executionId: execution.id,
          userId: this.config.userId,
        });

        if (result?.success && result?.count && result.count > 0) {
          // Update execution as completed
          await prisma.execution.update({
            where: { id: execution.id },
            data: {
              status: "completed",
              taskDone: 1,
              outputPayload: result,
            },
          });
          console.log(`Processed ${result.count} new emails`);
        } else {
          // Update execution as completed with no emails
          await prisma.execution.update({
            where: { id: execution.id },
            data: {
              status: "completed",
              taskDone: 1,
              outputPayload: result,
            },
          });
          console.log("No new emails found");
        }
      } catch (error) {
        console.error("Error in email checker:", error);
        // Create failed execution if needed
        try {
          await prisma.execution.create({
            data: {
              workflowId: this.config.workflowId,
              userId: this.config.userId,
              status: "failed",
              totalTasks: 1,
              taskDone: 0,
              inputPayload: {
                trigger: "email-checker",
                error: error instanceof Error ? error.message : "Unknown error",
              },
              error: {
                message:
                  error instanceof Error ? error.message : "Unknown error",
              },
            },
          });
        } catch (dbError) {
          console.error("Error creating failed execution:", dbError);
        }
      }
    });

    console.log(`Email checker started with cron: ${this.config.pollInterval}`);
  }

  stop() {
    if (this.cronJob) {
      this.cronJob.stop();
      this.cronJob = null;
      console.log("Email checker stopped");
    }
  }

  isRunning() {
    return this.cronJob !== null;
  }
}

// Global registry for active checkers (in production, use a proper store)
const activeCheckers = new Map<string, EmailChecker>();

export function startEmailChecker(config: EmailCheckerConfig) {
  const key = `${config.workflowId}-${config.userId}`;
  const existing = activeCheckers.get(key);

  if (existing) {
    existing.stop();
  }

  const checker = new EmailChecker(config);
  checker.start();
  activeCheckers.set(key, checker);

  return checker;
}

export function stopEmailChecker(workflowId: string, userId: string) {
  const key = `${workflowId}-${userId}`;
  const checker = activeCheckers.get(key);

  if (checker) {
    checker.stop();
    activeCheckers.delete(key);
  }
}

export function getEmailCheckerStatus(workflowId: string, userId: string) {
  const key = `${workflowId}-${userId}`;
  const checker = activeCheckers.get(key);
  return checker ? checker.isRunning() : false;
}
