import factory from "@/lib/factory";
import { client } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const workflows = await client.collection("workflow").find({}).toArray();
      return c.json(workflows, 200);
    } catch (error) {
      console.error("Error fetching workflows:", error);
      return c.json({ error: "Failed to fetch workflows" }, 500);
    }
  },
);

export const handleWorkflowGet = factory.createHandlers(async (c: Context) => {
  try {
    const { id } = c.req.param();
    if (!id) {
      return c.json({ error: "ID is required" }, 400);
    }

    const workflow = await client
      .collection<{ _id: string }>("workflow")
      .findOne({ _id: id });

    if (!workflow) {
      return c.json({ error: "Workflow not found" }, 404);
    }
    return c.json(workflow, 200);
  } catch (error) {
    console.error("Error fetching workflow:", error);
    return c.json({ error: "Failed to fetch workflow" }, 500);
  }
});
