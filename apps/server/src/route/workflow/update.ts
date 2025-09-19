import factory from "@/lib/factory";
import { prisma } from "@repo/database";
import type { Context } from "hono";

export const handleWorkflowUpdate = factory.createHandlers(
  async (c: Context) => {
    try {
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const user = c.get("user");
      const { title, enabled, nodes, connections } = await c.req.json();

      // First, verify workflow exists
      const existingWorkflow = await prisma.workflow.findUnique({
        where: { id, userId: user.id },
      });
      if (!existingWorkflow) {
        return c.json({ error: "Workflow not found" }, 404);
      }

      // Update workflow basic info
      const workflow = await prisma.workflow.update({
        where: { id, userId: user.id },
        data: {
          title,
          enabled: enabled !== undefined ? enabled : false,
        },
      });

      // Handle nodes: delete existing and create new
      if (nodes) {
        await prisma.workflowNode.deleteMany({
          where: { workflowId: id },
        });
        const nodeData = Object.entries(nodes).map(
          ([nodeId, node]: [string, any]) => ({
            id: nodeId,
            workflowId: id,
            type: node.type,
            position: node.position,
            data: node.data,
          }),
        );
        await prisma.workflowNode.createMany({
          data: nodeData,
        });
      }

      // Handle connections: delete existing and create new
      if (connections) {
        await prisma.workflowConnection.deleteMany({
          where: { workflowId: id },
        });
        const connectionData = Object.entries(connections).map(
          ([connId, conn]: [string, any]) => ({
            id: connId,
            workflowId: id,
            sourceId: conn.source,
            targetId: conn.target,
            sourceHandle: conn.sourceHandle,
            targetHandle: conn.targetHandle,
          }),
        );
        await prisma.workflowConnection.createMany({
          data: connectionData,
        });
      }

      return c.json(workflow, 200);
    } catch (error) {
      console.error("Error updating workflow:", error);
      return c.json({ error: "Failed to update workflow" }, 500);
    }
  },
);
