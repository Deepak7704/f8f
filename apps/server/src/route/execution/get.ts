import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleExecutionGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const executions = await prisma.execution.findMany({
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
    const { id } = c.req.param();
    if (!id) {
      return c.json({ error: "ID is required" }, 400);
    }

    const execution = await prisma.execution.findUnique({
      where: { id },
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
      const { workflowId } = c.req.param();
      if (!workflowId) {
        return c.json({ error: "Workflow ID is required" }, 400);
      }

      const executions = await prisma.execution.findMany({
        where: { workflowId },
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
