import factory from "@/lib/factory";
import { client } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowUpdate = factory.createHandlers(
  async (c: Context) => {
    try {
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const { name, description } = await c.req.json();
      if (!name) {
        return c.json({ error: "Name is required" }, 400);
      }

      const updatedWorkflow = {
        name,
        description: description || "",
        updatedAt: new Date(),
      };

      const workflow = await client
        .collection<{ _id: string }>("workflow")
        .updateOne({ _id: id }, { $set: updatedWorkflow });

      return c.json(workflow, 200);
    } catch (error) {
      console.error("Error updating workflow:", error);
      return c.json({ error: "Failed to update workflow" }, 500);
    }
  },
);
