import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowCreate = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { title, nodes, connections } = await c.req.json();
      if (!title) {
        return c.json({ error: "Title is required" }, 400);
      }

      const result = await prisma.workflow.create({
        data: {
          title: title.trim(),
          enabled: true,
          userId: user.id,
        },
      });

      // Handle nodes if provided
      const nodeIdMap = new Map<string, string>();
      if (nodes) {
        for (const [nodeId, nodeData] of Object.entries(nodes)) {
          const node = nodeData as any;
          const createdNode = await prisma.workflowNode.create({
            data: {
              workflowId: result.id,
              type: node.type,
              position: node.position,
              data: node.data,
            },
          });
          nodeIdMap.set(nodeId, createdNode.id);
        }
      }

      // Handle connections if provided
      if (connections) {
        const connectionPromises = Object.entries(connections).map(
          ([connId, conn]: [string, any]) =>
            prisma.workflowConnection.create({
              data: {
                workflowId: result.id,
                sourceId: nodeIdMap.get(conn.source) || conn.source,
                targetId: nodeIdMap.get(conn.target) || conn.target,
                sourceHandle: conn.sourceHandle,
                targetHandle: conn.targetHandle,
              },
            }),
        );
        await Promise.all(connectionPromises);
      }

      return c.json(result, 201);
    } catch (error) {
      console.error("Error creating workflow:", error);
      return c.json({ error: "Failed to create workflow" }, 500);
    }
  },
);
