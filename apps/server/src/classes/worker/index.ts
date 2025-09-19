import { prisma, TaskStatus } from "@repo/database";
import { Workflow } from "../workflow";
import { NodeRunner } from "../node";

export class Worker {
  private static activeWorkflows: Map<string, string> = new Map(); // userId -> workflowId

  static isUserBusy(userId: string): boolean {
    return this.activeWorkflows.has(userId);
  }

  static async start(executionId: string, userId: string): Promise<void> {
    if (this.isUserBusy(userId)) {
      throw new Error("User already has an active workflow");
    }

    const execution = await prisma.execution.findUnique({
      where: { id: executionId },
    });
    if (!execution) {
      throw new Error("Execution not found");
    }

    const workflowId = execution.workflowId;
    this.activeWorkflows.set(userId, workflowId);

    try {
      // Update execution to in_progress
      await prisma.execution.update({
        where: { id: executionId },
        data: { status: "in_progress" as TaskStatus },
      });

      // Get sorted nodes
      const sortedNodes = await Workflow.getSortedNodes(workflowId);

      // Execute nodes sequentially
      for (const node of sortedNodes) {
        const result = await NodeRunner.execute(node);
        if (!result.success) {
          // Stop execution on failure
          await prisma.execution.update({
            where: { id: executionId },
            data: {
              status: "failed" as TaskStatus,
              error: { message: result.error },
            },
          });
          break;
        }
        // Update progress (optional, increment taskDone)
        await prisma.execution.update({
          where: { id: executionId },
          data: {
            taskDone: { increment: 1 },
            outputPayload: result.output,
          },
        });
      }

      // If all succeeded, mark completed
      await prisma.execution.update({
        where: { id: executionId },
        data: { status: "completed" as TaskStatus },
      });
    } catch (error) {
      // Handle cycle or other errors
      await prisma.execution.update({
        where: { id: executionId },
        data: {
          status: "failed" as TaskStatus,
          error: {
            message: error instanceof Error ? error.message : "Unknown error",
          },
        },
      });
    } finally {
      // Clear active workflow
      this.activeWorkflows.delete(userId);
    }
  }
}
