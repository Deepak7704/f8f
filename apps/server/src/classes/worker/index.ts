import { Execution } from "@repo/database";
import { NodeRunner } from "../node";
import { Workflow } from "../workflow";

type TaskStatus = "pending" | "in_progress" | "completed" | "failed";

export class Worker {
  private static activeWorkflows: Map<string, string> = new Map(); // userId -> workflowId

  static isUserBusy(userId: string): boolean {
    return Worker.activeWorkflows.has(userId);
  }

  static async start(executionId: string, userId: string): Promise<void> {
    if (Worker.isUserBusy(userId)) {
      throw new Error("User already has an active workflow");
    }

    const execution = await Execution.findById(executionId);
    if (!execution) {
      throw new Error("Execution not found");
    }

    const workflowId = execution.workflowId;
    Worker.activeWorkflows.set(userId, workflowId);

    try {
      // Update execution to in_progress
      await Execution.findByIdAndUpdate(executionId, {
        status: "in_progress" as TaskStatus,
      });

      // Get sorted nodes
      const sortedNodes = await Workflow.getSortedNodes(workflowId);

      // Get workflow parameters from the workflow node
      const workflowNode = sortedNodes.find((node) => node.type === "workflow");
      const workflowParams = workflowNode?.data?.parameters || {};

      // Merge workflow parameters into inputPayload
      const inputPayload = {
        ...(execution.inputPayload as Record<string, any>),
        workflowId: execution.workflowId,
        executionId: execution.id,
        userId: execution.userId,
        body: {
          ...((execution.inputPayload as Record<string, any>)?.body || {}),
          ...workflowParams, // Workflow parameters take precedence
        },
      };

      // Execute nodes sequentially and pass data between them
      const nodeOutputs: Record<string, any> = {};
      const executionContext = {
        inputPayload,
        nodeOutputs,
      };

      // Filter out workflow nodes from execution
      const executableNodes = sortedNodes.filter(
        (node) => node.type !== "workflow",
      );

      // Update total tasks
      await Execution.findByIdAndUpdate(executionId, {
        totalTasks: executableNodes.length,
      });

      for (const node of executableNodes) {
        const result = await NodeRunner.execute(node, executionContext);

        if (!result.success) {
          // Stop execution on failure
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

      // If all succeeded, mark completed
      await Execution.findByIdAndUpdate(executionId, {
        status: "completed" as TaskStatus,
      });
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
}
