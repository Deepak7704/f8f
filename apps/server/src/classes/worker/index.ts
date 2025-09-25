import { Execution, Workflow as WorkflowModel } from "@repo/database";
import type { ScheduledTask } from "node-cron";
import { addToMailWatch } from "../../nodes/email-checker/index";
import { NodeRunner } from "../node";
import { Workflow, Workflow as WorkflowClass } from "../workflow";

type TaskStatus = "pending" | "in_progress" | "completed" | "failed";

export class Worker {
  private static activeWorkflows: Map<string, string> = new Map(); // userId -> workflowId
  static activeCrons: Map<string, ScheduledTask> = new Map(); // workflowId -> cron task

  static isUserBusy(userId: string): boolean {
    return Worker.activeWorkflows.has(userId);
  }

  static async start(executionId: string, userId: string): Promise<void> {
    console.log(`Worker.start called: executionId=${executionId}, userId=${userId}`);

    if (Worker.isUserBusy(userId)) {
      console.log(`User ${userId} is busy, rejecting execution`);
      throw new Error("User already has an active workflow");
    }

    const execution = await Execution.findById(executionId);
    if (!execution) {
      console.error(`Execution ${executionId} not found`);
      throw new Error("Execution not found");
    }

    const workflowId = execution.workflowId;
    console.log(`Found execution for workflow ${workflowId}`);

    const workflow = await WorkflowModel.findById(workflowId);
    if (!workflow) {
      console.error(`Workflow ${workflowId} not found`);
      throw new Error("Workflow not found");
    }

    console.log(`Starting execution for workflow: ${workflow.title}`);
    Worker.activeWorkflows.set(userId, workflowId);

    try {
      // Update execution to in_progress
      await Execution.findByIdAndUpdate(executionId, {
        status: "in_progress" as TaskStatus,
      });

      // Get sorted nodes
      const sortedNodes = await WorkflowClass.getSortedNodes(workflowId);

      // Get workflow parameters from the workflow node
      const workflowNode = sortedNodes.find((node) => node.type === "workflow");
      const workflowParams = workflowNode?.data?.parameters || {};

      // Merge workflow parameters into inputPayload
      const originalPayload = execution.inputPayload as Record<string, any>;
      const inputPayload = {
        ...originalPayload,
        workflowId: execution.workflowId,
        executionId: execution.id,
        userId: execution.userId,
        // Preserve emailWatchId if it exists
        emailWatchId: originalPayload?.emailWatchId,
        // Preserve emailData if it exists
        emailData: originalPayload?.emailData,
        body: {
          ...(originalPayload?.body || {}),
          ...workflowParams, // Workflow parameters take precedence
        },
      };

      // Execute nodes sequentially and pass data between them
      const nodeOutputs: Record<string, any> = {};
      const executionContext = {
        inputPayload,
        nodeOutputs,
      };

      // Filter nodes based on execution type
      const hasEmailData = !!execution.inputPayload?.body;
      const hasEmailChecker = Object.values(workflow.nodes || {}).some(
        (node: any) => node.type === "email-checker",
      );

      console.log(`Workflow execution context: hasEmailData=${hasEmailData}, hasEmailChecker=${hasEmailChecker}`);
      console.log(`Total sorted nodes: ${sortedNodes.length}`, sortedNodes.map(n => ({ id: n.id, type: n.type })));

      let executableNodes;
      if (hasEmailChecker && !hasEmailData) {
        // Manual execution with email-checker: only run email-checker
        executableNodes = sortedNodes.filter(
          (node) => node.type === "email-checker",
        );
        console.log(`Manual execution mode: running only email-checker nodes`);
      } else {
        // Normal execution or background email processing
        executableNodes = sortedNodes.filter(
          (node) => node.type !== "workflow",
        );
        console.log(`Background/email processing mode: running all non-workflow nodes`);
      }

      console.log(`Executable nodes: ${executableNodes.length}`, executableNodes.map(n => ({ id: n.id, type: n.type })));

      // Update total tasks
      await Execution.findByIdAndUpdate(executionId, {
        totalTasks: executableNodes.length,
      });

      for (const node of executableNodes) {
        console.log(`Executing node: ${node.id} (${node.type})`);
        const result = await NodeRunner.execute(node, executionContext);
        console.log(`Node ${node.id} result:`, { success: result.success, error: result.error });

        if (!result.success) {
          // Stop execution on failure
          console.error(`Node ${node.id} failed, stopping execution:`, result.error);
          await Execution.findByIdAndUpdate(executionId, {
            status: "failed" as TaskStatus,
            error: { message: result.error },
          });
          break;
        }

        // Store node output for use by subsequent nodes
        nodeOutputs[node.id] = result.output;

        // Update progress
        await Execution.findByIdAndUpdate(executionId, {
          $inc: { taskDone: 1 },
          outputPayload: result.output,
        });
      }

      // If all succeeded, mark completed unless it's an email-checker workflow
      const hasEmailCheckerNode = Object.values(workflow.nodes || {}).some(
        (node: any) => node.type === "email-checker",
      );
      if (hasEmailCheckerNode) {
        // Keep email-checker workflows running for background processing
        await Execution.findByIdAndUpdate(executionId, {
          status: "in_progress" as TaskStatus,
        });
      } else {
        await Execution.findByIdAndUpdate(executionId, {
          status: "completed" as TaskStatus,
        });
      }
    } catch (error) {
      // Handle cycle or other errors
      await Execution.findByIdAndUpdate(executionId, {
        status: "failed" as TaskStatus,
        error: {
          message: error instanceof Error ? error.message : "Unknown error",
        },
      });
    } finally {
      // Clear active workflow
      Worker.activeWorkflows.delete(userId);
    }
  }

  static stopCron(workflowId: string): void {
    const cron = Worker.activeCrons.get(workflowId);
    if (cron) {
      cron.stop();
      Worker.activeCrons.delete(workflowId);
    }
  }

  static async startAllCrons(): Promise<void> {
    try {
      // Ensure database connection is ready
      const { mongoose } = await import("@repo/database");

      if (mongoose.connection.readyState !== 1) {
        return;
      }

      // Find all enabled workflows with email-checker node
      const workflows = await WorkflowModel.find({ enabled: true });

      for (const workflow of workflows) {
        const nodes = workflow.nodes as Record<string, any>;
        const emailCheckerNode = Object.values(nodes).find(
          (node: any) => node.type === "email-checker",
        );

        if (emailCheckerNode && emailCheckerNode.data.credentialId) {
          try {
            // Add to mail watch for this workflow
            const result = await addToMailWatch({
              pollInterval: emailCheckerNode.data.pollInterval || "*/5 * * * *",
              credentialId: emailCheckerNode.data.credentialId,
              workflowId: workflow._id.toString(),
              userId: workflow.userId,
            });

            if (result.success) {
            } else {
              console.error(
                `Failed to start cron for workflow ${workflow._id}: ${result.error}`,
              );
            }
          } catch (error) {
            console.error(
              `Error starting cron for workflow ${workflow._id}:`,
              error,
            );
            // Continue with other workflows instead of crashing
          }
        }
      }
    } catch (error) {
      console.error("Error starting all crons:", error);
    }
  }
}
