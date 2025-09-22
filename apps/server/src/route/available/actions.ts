import { prisma } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleAvailableActionsGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const actions = await prisma.availableActions.findMany({
        orderBy: { name: "asc" },
      });

      // Add Gmail Receiving action if not exists
      const gmailReceivingExists = actions.some(
        (a) => a.name === "gmail-receiving",
      );
      if (!gmailReceivingExists) {
        await prisma.availableActions.create({
          data: {
            name: "gmail-receiving",
            description: "Receive and parse emails from Gmail",
            parameters: {
              watchedEmail: { type: "string", required: true },
              credentialId: { type: "string", required: true },
            },
          },
        });
        // Refetch
        const updatedActions = await prisma.availableActions.findMany({
          orderBy: { name: "asc" },
        });
        return c.json(updatedActions, 200);
      }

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

      const action = await prisma.availableActions.findUnique({
        where: { id },
      });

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
