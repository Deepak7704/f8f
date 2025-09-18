import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleWebhookGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const webhooks = await prisma.webhook.findMany({
        include: {
          workflow: true,
        },
        orderBy: { createdAt: "desc" },
      });
      return c.json(webhooks, 200);
    } catch (error) {
      console.error("Error fetching webhooks:", error);
      return c.json({ error: "Failed to fetch webhooks" }, 500);
    }
  },
);

export const handleWebhookGet = factory.createHandlers(async (c: Context) => {
  try {
    const { id } = c.req.param();
    if (!id) {
      return c.json({ error: "ID is required" }, 400);
    }

    const webhook = await prisma.webhook.findUnique({
      where: { id },
      include: {
        workflow: true,
      },
    });

    if (!webhook) {
      return c.json({ error: "Webhook not found" }, 404);
    }
    return c.json(webhook, 200);
  } catch (error) {
    console.error("Error fetching webhook:", error);
    return c.json({ error: "Failed to fetch webhook" }, 500);
  }
});

export const handleWebhookGetByWorkflow = factory.createHandlers(
  async (c: Context) => {
    try {
      const { workflowId } = c.req.param();
      if (!workflowId) {
        return c.json({ error: "Workflow ID is required" }, 400);
      }

      const webhooks = await prisma.webhook.findMany({
        where: { workflowId },
        include: {
          workflow: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return c.json(webhooks, 200);
    } catch (error) {
      console.error("Error fetching webhooks by workflow:", error);
      return c.json({ error: "Failed to fetch webhooks" }, 500);
    }
  },
);
