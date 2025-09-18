import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowDelete = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      await prisma.workflow.delete({
        where: { id, userId: user.id },
      });

      return c.json({ message: "Workflow deleted successfully" }, 200);
    } catch (error) {
      console.error("Error deleting workflow:", error);
      return c.json({ error: "Failed to delete workflow" }, 500);
    }
  },
);
