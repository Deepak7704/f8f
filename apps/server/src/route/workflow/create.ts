import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowCreate = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { title } = await c.req.json();
      if (!title) {
        return c.json({ error: "Title is required" }, 400);
      }

      const result = await prisma.workflow.create({
        data: {
          title: title.trim(),
          enabled: true,
          nodes: {},
          connections: {},
          userId: user.id,
        },
      });

      return c.json(result, 201);
    } catch (error) {
      console.error("Error creating workflow:", error);
      return c.json({ error: "Failed to create workflow" }, 500);
    }
  },
);
