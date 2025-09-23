import { AvailableActions } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleAvailableActionsGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const actions = await AvailableActions.find().sort({ name: 1 });

      return c.json(actions, 200);
    } catch (error) {
      console.error("Error fetching available actions:", error);
      return c.json({ error: "Failed to fetch available actions" }, 500);
    }
  },
);

export const handleAvailableActionsGet = factory.createHandlers(
  async (c: Context) => {
    try {
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const action = await AvailableActions.findById(id);

      if (!action) {
        return c.json({ error: "Available action not found" }, 404);
      }
      return c.json(action, 200);
    } catch (error) {
      console.error("Error fetching available action:", error);
      return c.json({ error: "Failed to fetch available action" }, 500);
    }
  },
);
