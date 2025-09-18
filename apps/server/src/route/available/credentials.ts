import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleAvailableCredentialsGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const credentials =
        await prisma.availableCredentialsApplications.findMany({
          orderBy: { name: "asc" },
        });
      return c.json(credentials, 200);
    } catch (error) {
      console.error("Error fetching available credential applications:", error);
      return c.json(
        { error: "Failed to fetch available credential applications" },
        500,
      );
    }
  },
);

export const handleAvailableCredentialsGet = factory.createHandlers(
  async (c: Context) => {
    try {
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const credential =
        await prisma.availableCredentialsApplications.findUnique({
          where: { id },
        });

      if (!credential) {
        return c.json(
          { error: "Available credential application not found" },
          404,
        );
      }
      return c.json(credential, 200);
    } catch (error) {
      console.error("Error fetching available credential application:", error);
      return c.json(
        { error: "Failed to fetch available credential application" },
        500,
      );
    }
  },
);
