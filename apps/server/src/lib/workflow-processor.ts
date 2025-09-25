import { EmailWatchResponseList, Execution } from "@repo/database";
import * as cron from "node-cron";
import { Worker } from "../classes/worker";

export function startWorkflowProcessor() {
  console.log("Starting workflow processor cron job");
  // Run every minute
  const task = cron.schedule("* * * * *", async () => {
    console.log("Checking for pending email responses to process");
    try {
      // Fetch pending email watch responses
      const pendingItems = await EmailWatchResponseList.find({
        status: "pending",
      });
      console.log(`Found ${pendingItems.length} pending email responses`);

      for (const item of pendingItems) {
        try {
          // Create execution with email data
          const execution = await Execution.create({
            workflowId: item.workflowId,
            userId: item.userId,
            inputPayload: {
              workflowId: item.workflowId,
              executionId: "", // Will be updated after creation
              userId: item.userId,
              emailWatchId: item._id.toString(),
              body: item.receivedMessage,
              emailData: item.receivedMessage, // Make email data easily accessible
            },
          });

          // Update execution with its own ID
          await Execution.findByIdAndUpdate(execution._id, {
            'inputPayload.executionId': execution._id.toString(),
          });

          // Update item with executionId
          await EmailWatchResponseList.findByIdAndUpdate(item._id, {
            executionId: execution._id.toString(),
          });

          // Start the execution
          console.log(
            `Starting execution ${execution._id} for email from ${item.emailFrom} (Subject: ${item.receivedMessage?.subject || 'No Subject'})`,
          );
          console.log(`EmailWatchResponseList ID: ${item._id}, Status: ${item.status}`);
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
