import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import { Webhook } from "../../classes/webhook";
import type { Context } from "hono";

export const handleWebhookUpdate = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const { title, method, path, header, secret, isActive } =
        await c.req.json();

      // Check if webhook exists
      const existingWebhook = await prisma.webhook.findUnique({
        where: { id, userId: user.id },
      });

      if (!existingWebhook) {
        return c.json({ error: "Webhook not found" }, 404);
      }

      // Prepare update data
      const updateData: any = {};
      if (title !== undefined) {
        if (!title.trim()) {
          return c.json({ error: "Title cannot be empty" }, 400);
        }
        updateData.title = title.trim();
      }
      if (method !== undefined) {
        updateData.method = method.toUpperCase();
      }
      if (path !== undefined) {
        if (!path.trim()) {
          return c.json({ error: "Path cannot be empty" }, 400);
        }
        updateData.path = path.trim();
      }
      if (header !== undefined) {
        updateData.header = header;
      }
      if (secret !== undefined) {
        updateData.secret = secret;
      }
      if (isActive !== undefined) {
        updateData.isActive = isActive;
      }

      const updatedWebhook = await prisma.webhook.update({
        where: { id, userId: user.id },
        data: updateData,
        include: {
          workflow: true,
        },
      });

      // Manage webhook state
      try {
        if (isActive === true && !existingWebhook.isActive) {
          // Activating webhook
          await Webhook.start(id);
        } else if (isActive === false && existingWebhook.isActive) {
          // Deactivating webhook
          await Webhook.stop(id);
        }
      } catch (error) {
        console.error("Failed to manage webhook state:", error);
        // Don't fail the update
      }

      return c.json(
        {
          ...updatedWebhook,
          url: Webhook.generateUrl(updatedWebhook.id, updatedWebhook.path),
        },
        200,
      );
    } catch (error) {
      console.error("Error updating webhook:", error);
      return c.json({ error: "Failed to update webhook" }, 500);
    }
  },
);
