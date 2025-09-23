import { Execution, Workflow } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleExecutionGetAll = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const executions = await Execution.find({ userId: user.id })
        .populate("workflowId")
        .sort({ createdAt: -1 });
      return c.json(executions, 200);
    } catch (error) {
      console.error("Error fetching executions:", error);
      return c.json({ error: "Failed to fetch executions" }, 500);
    }
  },
);

export const handleExecutionGet = factory.createHandlers(async (c: Context) => {
  try {
    const user = c.get("user");
    const { id } = c.req.param();
    if (!id) {
      return c.json({ error: "ID is required" }, 400);
    }

    const execution = await Execution.findOne({
      _id: id,
      userId: user.id,
    }).populate("workflowId");

    if (!execution) {
      return c.json({ error: "Execution not found" }, 404);
    }
    return c.json(execution, 200);
  } catch (error) {
    console.error("Error fetching execution:", error);
    return c.json({ error: "Failed to fetch execution" }, 500);
  }
});

export const handleExecutionGetByWorkflow = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { workflowId } = c.req.param();
      if (!workflowId) {
        return c.json({ error: "Workflow ID is required" }, 400);
      }

      // Ensure workflow belongs to user
      const workflow = await Workflow.findOne({
        _id: workflowId,
        userId: user.id,
      });

      if (!workflow) {
        return c.json({ error: "Workflow not found" }, 404);
      }

      const executions = await Execution.find({ workflowId, userId: user.id })
        .populate("workflowId")
        .sort({ createdAt: -1 });

      return c.json(executions, 200);
    } catch (error) {
      console.error("Error fetching executions by workflow:", error);
      return c.json({ error: "Failed to fetch executions" }, 500);
    }
  },
);
