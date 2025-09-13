import factory from "@/lib/factory";
import { client } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowCreate = factory.createHandlers(
  async (c: Context) => {
    try {
      const { title, description } = await c.req.json();
      if (!title) {
        return c.json({ error: "Name is required" }, 400);
      }
      if (!description) {
        return c.json({ error: "Description is required" }, 400);
      }

      const newWorkflow = {
        title: title.trim(),
        description: description.trim(),
        enabled: true,
        nodes: {},
        connections: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await client.collection("workflow").insertOne(newWorkflow);
      return c.json({ id: result.insertedId, ...newWorkflow }, 201);
    } catch (error) {
      console.error("Error creating workflow:", error);
      return c.json({ error: "Failed to create workflow" }, 500);
    }
  },
);
