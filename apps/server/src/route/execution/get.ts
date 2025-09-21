import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleExecutionGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const executions = await prisma.execution.findMany({
        where: { userId: user.id },
        include: {
          workflow: true,
        },
        orderBy: { createdAt: "desc" },
      });
      return c.json(executions, 200);
    } catch (error) {
      console.error("Error fetching executions:", error);
      return c.json({ error: "Failed to fetch executions" }, 500);
    }
  },
);

export const handleExecutionGet = factory.createHandlers(async (c: Context) => {
  try {
    const user = c.get("user");
    const { id } = c.req.param();
    if (!id) {
      return c.json({ error: "ID is required" }, 400);
    }

    const execution = await prisma.execution.findUnique({
      where: { id, userId: user.id },
      include: {
        workflow: true,
      },
    });

    if (!execution) {
      return c.json({ error: "Execution not found" }, 404);
    }
    return c.json(execution, 200);
  } catch (error) {
    console.error("Error fetching execution:", error);
    return c.json({ error: "Failed to fetch execution" }, 500);
  }
});

export const handleExecutionGetByWorkflow = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { workflowId } = c.req.param();
      if (!workflowId) {
        return c.json({ error: "Workflow ID is required" }, 400);
      }

      // Ensure workflow belongs to user
      const workflow = await prisma.workflow.findUnique({
        where: { id: workflowId, userId: user.id },
      });

      if (!workflow) {
        return c.json({ error: "Workflow not found" }, 404);
      }

      const executions = await prisma.execution.findMany({
        where: { workflowId, userId: user.id },
        include: {
          workflow: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return c.json(executions, 200);
    } catch (error) {
      console.error("Error fetching executions by workflow:", error);
      return c.json({ error: "Failed to fetch executions" }, 500);
    }
  },
);
