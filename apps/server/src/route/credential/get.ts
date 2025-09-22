import { prisma } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleCredentialGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const credentials = await prisma.credential.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      });
      return c.json(credentials, 200);
    } catch (error) {
      console.error("Error fetching credentials:", error);
      return c.json({ error: "Failed to fetch credentials" }, 500);
    }
  },
);

export const handleCredentialGet = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const credential = await prisma.credential.findUnique({
        where: { id, userId: user.id },
      });

      if (!credential) {
        return c.json({ error: "Credential not found" }, 404);
      }
      return c.json(credential, 200);
    } catch (error) {
      console.error("Error fetching credential:", error);
      return c.json({ error: "Failed to fetch credential" }, 500);
    }
  },
);
