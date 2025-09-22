import { prisma } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleCredentialUpdate = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const { title, platform, data } = await c.req.json();

      // Check if credential exists
      const existingCredential = await prisma.credential.findUnique({
        where: { id, userId: user.id },
      });

      if (!existingCredential) {
        return c.json({ error: "Credential not found" }, 404);
      }

      // Prepare update data
      const updateData: any = {};
      if (title !== undefined) {
        if (!title.trim()) {
          return c.json({ error: "Title cannot be empty" }, 400);
        }
        updateData.title = title.trim();
      }
      if (platform !== undefined) {
        if (!platform.trim()) {
          return c.json({ error: "Platform cannot be empty" }, 400);
        }
        updateData.platform = platform.trim();
      }
      if (data !== undefined) {
        updateData.data = data;
      }

      const updatedCredential = await prisma.credential.update({
        where: { id, userId: user.id },
        data: updateData,
      });

      return c.json(updatedCredential, 200);
    } catch (error) {
      console.error("Error updating credential:", error);
      return c.json({ error: "Failed to update credential" }, 500);
    }
  },
);
