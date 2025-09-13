import factory from "@/lib/factory";
import { client } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowDelete = factory.createHandlers(
  async (c: Context) => {
    try {
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      await client
        .collection<{ _id: string }>("workflow")
        .deleteOne({ _id: id });
      return c.json({ message: "Workflow deleted successfully" }, 200);
    } catch (error) {
      console.error("Error deleteing workflow:", error);
      return c.json({ error: "Failed to delete workflow" }, 500);
    }
  },
);
