import { Credential } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleCredentialGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { mongoose } = await import("@repo/database");
      if (mongoose.connection.readyState !== 1) {
        console.error(
          "Database not connected, readyState:",
          mongoose.connection.readyState,
        );
        return c.json({ error: "Database connection failed" }, 500);
      }

      const credentials = await Credential.find({ userId: user.id }).sort({
        createdAt: -1,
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
      const credential = await Credential.findById(id);

      if (!credential || credential.userId !== user.id) {
        console.log("Credential not found or not owned by user");
        return c.json({ error: "Credential not found" }, 404);
      }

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
