import { prisma, type TaskStatus } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";
import { Worker } from "../../classes/worker";

export const handleExecutionCreate = factory.createHandlers(
  async (c: Context) => {
    try {
      const { workflowId, inputPayload } = await c.req.json();

      if (!workflowId) {
        return c.json({ error: "Workflow ID is required" }, 400);
      }

      const user = c.get("user");
      // Verify workflow exists and belongs to user
      const workflow = await prisma.workflow.findUnique({
        where: { id: workflowId, userId: user.id },
      });

      if (!workflow) {
        return c.json({ error: "Workflow not found" }, 404);
      }

      const result = await prisma.execution.create({
        data: {
          workflowId,
          status: "pending" as TaskStatus,
          totalTasks: 0,
          taskDone: 0,
          inputPayload: inputPayload || {},
          outputPayload: {},
          userId: user.id,
        },
      });

      // Check if user is busy
      if (Worker.isUserBusy(user.id)) {
        return c.json(
          { error: "User already has an active workflow execution" },
          409,
        );
      }

      // Start worker asynchronously
      Worker.start(result.id, user.id).catch((error) => {
        console.error("Worker error:", error);
      });

      return c.json(result, 201);
    } catch (error) {
      console.error("Error creating execution:", error);
      return c.json({ error: "Failed to create execution" }, 500);
    }
  },
);
