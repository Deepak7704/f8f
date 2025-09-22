import { prisma } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleExecutionDelete = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      // Check if execution exists
      const existingExecution = await prisma.execution.findUnique({
        where: { id, userId: user.id },
      });

      if (!existingExecution) {
        return c.json({ error: "Execution not found" }, 404);
      }

      await prisma.execution.delete({
        where: { id, userId: user.id },
      });

      return c.json({ message: "Execution deleted successfully" }, 200);
    } catch (error) {
      console.error("Error deleting execution:", error);
      return c.json({ error: "Failed to delete execution" }, 500);
    }
  },
);
