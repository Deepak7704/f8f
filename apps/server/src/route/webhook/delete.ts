import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import { Webhook } from "../../classes/webhook";
import type { Context } from "hono";

export const handleWebhookDelete = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      // Check if webhook exists
      const existingWebhook = await prisma.webhook.findUnique({
        where: { id, userId: user.id },
      });

      if (!existingWebhook) {
        return c.json({ error: "Webhook not found" }, 404);
      }

      // Stop the webhook
      try {
        await Webhook.stop(id);
      } catch (error) {
        console.error("Failed to stop webhook:", error);
        // Continue with deletion
      }

      await prisma.webhook.delete({
        where: { id, userId: user.id },
      });

      return c.json({ message: "Webhook deleted successfully" }, 200);
    } catch (error) {
      console.error("Error deleting webhook:", error);
      return c.json({ error: "Failed to delete webhook" }, 500);
    }
  },
);
