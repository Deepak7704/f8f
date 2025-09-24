import { Workflow } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";
import { Worker } from "../../classes/worker";
import { checkEmailsAndTrigger } from "../../nodes/email-checker/index";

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
      const existingWorkflow = await Workflow.findOne({
        _id: id,
        userId: user.id,
      });
      if (!existingWorkflow) {
        return c.json({ error: "Workflow not found" }, 404);
      }

      // Prepare update data
      const updateData: any = {};
      if (title !== undefined) {
        updateData.title = title;
      }
      if (enabled !== undefined) {
        updateData.enabled = enabled;
      }
      if (nodes !== undefined) {
        updateData.nodes = nodes;
      }
      if (connections !== undefined) {
        updateData.connections = connections;
      }

      // Update workflow
      const workflow = await Workflow.findByIdAndUpdate(id, updateData, {
        new: true,
      });

      // Manage cron for email-checker
      Worker.stopCron(id); // Stop existing cron
      if (workflow?.enabled) {
        const nodes = workflow.nodes as Record<string, any>;
        const emailCheckerNode = Object.values(nodes).find(
          (node: any) => node.type === "email-checker",
        );
        if (emailCheckerNode) {
          await checkEmailsAndTrigger({
            pollInterval: emailCheckerNode.data.pollInterval || "*/5 * * * *",
            email: emailCheckerNode.data.email,
            appPassword: emailCheckerNode.data.appPassword,
            workflowId: id,
            userId: user.id,
          });
        }
      }

      return c.json(workflow, 200);
    } catch (error) {
      console.error("Error updating workflow:", error);
      return c.json({ error: "Failed to update workflow" }, 500);
    }
  },
);
