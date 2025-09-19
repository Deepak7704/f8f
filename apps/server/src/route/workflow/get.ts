import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import { Webhook } from "../../classes/webhook";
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
        webhooks: true,
      },
    });

    if (!workflow) {
      return c.json({ error: "Workflow not found" }, 404);
    }

    // Add URLs to webhook nodes
    const workflowWithUrls = {
      ...workflow,
      workflowNodes: workflow.workflowNodes.map((node) => {
        if (node.type === "webhook") {
          const webhook = workflow.webhooks.find(
            (w) => w.path === (node.data as any)?.path,
          );
          const url = webhook
            ? Webhook.generateUrl(webhook.id, webhook.path)
            : null;
          return {
            ...node,
            data: {
              ...(node.data as object),
              url,
            },
          };
        }
        return node;
      }),
    };

    return c.json(workflowWithUrls, 200);
  } catch (error) {
    console.error("Error fetching workflow:", error);
    return c.json({ error: "Failed to fetch workflow" }, 500);
  }
});
