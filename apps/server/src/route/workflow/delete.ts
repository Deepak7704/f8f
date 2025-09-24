import { Workflow } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";
import { Worker } from "../../classes/worker";

export const handleWorkflowDelete = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      Worker.stopCron(id);

      await Workflow.findOneAndDelete({ _id: id, userId: user.id });

      return c.json({ message: "Workflow deleted successfully" }, 200);
    } catch (error) {
      console.error("Error deleting workflow:", error);
      return c.json({ error: "Failed to delete workflow" }, 500);
    }
  },
);
