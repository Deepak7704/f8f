import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleCredentialCreate = factory.createHandlers(
  async (c: Context) => {
    try {
      const { title, platform, data } = await c.req.json();
      if (!title) {
        return c.json({ error: "Title is required" }, 400);
      }
      if (!platform) {
        return c.json({ error: "Platform is required" }, 400);
      }

      const user = c.get("user");
      const result = await prisma.credential.create({
        data: {
          title: title.trim(),
          platform: platform.trim(),
          data: data || {},
          userId: user.id,
        },
      });

      return c.json(result, 201);
    } catch (error) {
      console.error("Error creating credential:", error);
      return c.json({ error: "Failed to create credential" }, 500);
    }
  },
);
