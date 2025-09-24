import * as cron from "node-cron";
import { EmailWatchResponseList, Execution } from "@repo/database";
import { Worker } from "../classes/worker";

export function startWorkflowProcessor() {
  // Run every minute
  const task = cron.schedule("* * * * *", async () => {
    try {
      // Fetch pending email watch responses
      const pendingItems = await EmailWatchResponseList.find({
        status: "pending",
      });

      for (const item of pendingItems) {
        try {
          // Create execution with email data
          const execution = await Execution.create({
            workflowId: item.workflowId,
            userId: item.userId,
            inputPayload: {
              body: item.receivedMessage,
            },
          });

          // Update item with executionId
          await EmailWatchResponseList.findByIdAndUpdate(item._id, {
            executionId: execution._id.toString(),
          });

          // Start the execution
          await Worker.start(execution._id.toString(), item.userId);
        } catch (execError) {
          console.error(
            `Error processing workflow for email ${item.email}:`,
            execError,
          );
        }
      }
    } catch (error) {
      console.error("Error in workflow processor:", error);
    }
  });

  return task;
}
