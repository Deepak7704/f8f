import factory from "@/lib/factory";
import { prisma, TaskStatus } from "@repo/database";
import type { Context } from "hono";

export const handleExecutionCreate = factory.createHandlers(
  async (c: Context) => {
    try {
      const { workflowId, inputPayload } = await c.req.json();

      if (!workflowId) {
        return c.json({ error: "Workflow ID is required" }, 400);
      }

      // Verify workflow exists
      const workflow = await prisma.workflow.findUnique({
        where: { id: workflowId },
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
        },
      });

      return c.json(result, 201);
    } catch (error) {
      console.error("Error creating execution:", error);
      return c.json({ error: "Failed to create execution" }, 500);
    }
  },
);
