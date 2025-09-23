import { Workflow } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleWorkflowGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const workflows = await Workflow.find({ userId: user.id }).sort({
        createdAt: -1,
      });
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

    const workflow = await Workflow.findOne({ _id: id, userId: user.id });

    if (!workflow) {
      return c.json({ error: "Workflow not found" }, 404);
    }

    // Add webhook URLs to webhook nodes
    const workflowWithUrls = {
      ...workflow.toObject(),
      nodes: Object.fromEntries(
        Object.entries(workflow.nodes || {}).map(
          ([nodeId, node]: [string, any]) => {
            if (node.type === "webhook") {
              const baseUrl =
                process.env.BETTER_AUTH_URL || "http://localhost:3000";
              const path = node.data?.path || "/";
              const url = `${baseUrl}/api/webhook/execute/${workflow._id}${path}`;
              return [
                nodeId,
                {
                  ...node,
                  data: {
                    ...node.data,
                    url,
                  },
                },
              ];
            }
            return [nodeId, node];
          },
        ),
      ),
    };

    return c.json(workflowWithUrls, 200);
  } catch (error) {
    console.error("Error fetching workflow:", error);
    return c.json({ error: "Failed to fetch workflow" }, 500);
  }
});
