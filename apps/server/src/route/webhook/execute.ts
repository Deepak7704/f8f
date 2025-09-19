import factory from "@/lib/factory";
import { Webhook } from "../../classes/webhook";
import type { Context } from "hono";

export const handleWebhookExecute = factory.createHandlers(
  async (c: Context) => {
    try {
      const webhookId = c.req.param("webhookId");
      const pathParam = c.req.param("*");
      const path = pathParam ? `/${pathParam}` : "/";

      if (!webhookId) {
        return c.json({ error: "Webhook ID is required" }, 400);
      }

      const method = c.req.method;
      const headers = Object.fromEntries(c.req.raw.headers.entries());
      const query = Object.fromEntries(
        new URL(c.req.url).searchParams.entries(),
      );

      let body;
      try {
        body = await c.req.json();
      } catch {
        body = {};
      }

      const result = await Webhook.execute(webhookId, path, {
        method,
        headers,
        body,
        query,
      });

      if (!result.success) {
        return c.json({ error: result.error }, 400);
      }

      return c.json({ executionId: result.executionId }, 200);
    } catch (error) {
      console.error("Error executing webhook:", error);
      return c.json({ error: "Failed to execute webhook" }, 500);
    }
  },
);
