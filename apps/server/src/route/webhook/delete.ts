import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleWebhookDelete = factory.createHandlers(
  async (c: Context) => {
    try {
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      // Check if webhook exists
      const existingWebhook = await prisma.webhook.findUnique({
        where: { id },
      });

      if (!existingWebhook) {
        return c.json({ error: "Webhook not found" }, 404);
      }

      await prisma.webhook.delete({
        where: { id },
      });

      return c.json({ message: "Webhook deleted successfully" }, 200);
    } catch (error) {
      console.error("Error deleting webhook:", error);
      return c.json({ error: "Failed to delete webhook" }, 500);
    }
  },
);
