import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import { Webhook } from "../../classes/webhook";
import type { Context } from "hono";

export const handleWebhookCreate = factory.createHandlers(
  async (c: Context) => {
    try {
      const { title, method, path, header, secret, workflowId } =
        await c.req.json();

      if (!title) {
        return c.json({ error: "Title is required" }, 400);
      }
      if (!method) {
        return c.json({ error: "Method is required" }, 400);
      }
      if (!path) {
        return c.json({ error: "Path is required" }, 400);
      }
      if (!workflowId) {
        return c.json({ error: "Workflow ID is required" }, 400);
      }

      const user = c.get("user");
      // Verify workflow exists and belongs to user
      const workflow = await prisma.workflow.findUnique({
        where: { id: workflowId, userId: user.id },
      });

      if (!workflow) {
        return c.json({ error: "Workflow not found" }, 404);
      }

      const result = await prisma.webhook.create({
        data: {
          title: title.trim(),
          method: method.toUpperCase(),
          path: path.trim(),
          header: header || {},
          secret,
          workflowId,
          userId: user.id,
        },
      });

      // Start the webhook
      try {
        await Webhook.start(result.id);
      } catch (error) {
        console.error("Failed to start webhook:", error);
        // Don't fail the creation, just log the error
      }

      return c.json(
        {
          ...result,
          url: Webhook.generateUrl(result.id, result.path),
        },
        201,
      );
    } catch (error) {
      console.error("Error creating webhook:", error);
      return c.json({ error: "Failed to create webhook" }, 500);
    }
  },
);
