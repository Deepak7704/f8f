import factory from "@/lib/factory";
import { client } from "@repo/database";
import type { Context } from "hono";

export const handleCredentialDelete = factory.createHandlers(
  async (c: Context) => {
    try {
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }
      await client
        .collection<{ _id: string }>("credential")
        .deleteOne({ _id: id });
      return c.json({ message: "Credential deleted successfully" }, 200);
    } catch (error) {
      console.error("Error deleting credential:", error);
      return c.json({ error: "Failed to delete credential" }, 500);
    }
  },
);
