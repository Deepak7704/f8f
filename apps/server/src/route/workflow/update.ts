import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowUpdate = factory.createHandlers(
  async (c: Context) => {
    try {
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const { title, enabled, nodes, connections } = await c.req.json();
      if (!title) {
        return c.json({ error: "Title is required" }, 400);
      }

      const workflow = await prisma.workflow.update({
        where: { id },
        data: {
          title,
          enabled: enabled !== undefined ? enabled : false,
          nodes: nodes !== undefined ? nodes : {},
          connections: connections !== undefined ? connections : {},
        },
      });

      return c.json(workflow, 200);
    } catch (error) {
      console.error("Error updating workflow:", error);
      return c.json({ error: "Failed to update workflow" }, 500);
    }
  },
);
