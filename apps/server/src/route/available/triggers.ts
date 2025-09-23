import { AvailableTriggers } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleAvailableTriggersGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const triggers = await AvailableTriggers.find().sort({ name: 1 });
      return c.json(triggers, 200);
    } catch (error) {
      console.error("Error fetching available triggers:", error);
      return c.json({ error: "Failed to fetch available triggers" }, 500);
    }
  },
);

export const handleAvailableTriggersGet = factory.createHandlers(
  async (c: Context) => {
    try {
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const trigger = await AvailableTriggers.findById(id);

      if (!trigger) {
        return c.json({ error: "Available trigger not found" }, 404);
      }
      return c.json(trigger, 200);
    } catch (error) {
      console.error("Error fetching available trigger:", error);
      return c.json({ error: "Failed to fetch available trigger" }, 500);
    }
  },
);
