import factory from "@/lib/factory";
import { client } from "@repo/database";
import type { Context } from "hono";

export const handleCredentialCreate = factory.createHandlers(
  async (c: Context) => {
    try {
      const { name, type, details } = await c.req.json();
      if (!name) {
        return c.json({ error: "Name is required" }, 400);
      }
      if (!type) {
        return c.json({ error: "Type is required" }, 400);
      }
      if (!details) {
        return c.json({ error: "Details are required" }, 400);
      }

      const newCredential = {
        name: name.trim(),
        type: type.trim(),
        details,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await client
        .collection("credential")
        .insertOne(newCredential);
      return c.json({ id: result.insertedId, ...newCredential }, 201);
    } catch (error) {
      console.error("Error creating credential:", error);
      return c.json({ error: "Failed to create credential" }, 500);
    }
  },
);
