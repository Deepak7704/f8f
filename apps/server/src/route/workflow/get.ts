import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const workflows = await prisma.workflow.findMany();
      return c.json(workflows, 200);
    } catch (error) {
      console.error("Error fetching workflows:", error);
      return c.json({ error: "Failed to fetch workflows" }, 500);
    }
  },
);

export const handleWorkflowGet = factory.createHandlers(async (c: Context) => {
  try {
    const user = c.get("user");
    const { id } = c.req.param();
    if (!id) {
      return c.json({ error: "ID is required" }, 400);
    }

    const workflow = await prisma.workflow.findUnique({
      where: { id, userId: user.id },
      include: {
        workflowNodes: true,
        workflowConnections: true,
      },
    });

    if (!workflow) {
      return c.json({ error: "Workflow not found" }, 404);
    }
    return c.json(workflow, 200);
  } catch (error) {
    console.error("Error fetching workflow:", error);
    return c.json({ error: "Failed to fetch workflow" }, 500);
  }
});
