import { prisma } from "@repo/database";
import type { Context } from "hono";
import { Worker } from "../../classes/worker";

export const handleWebhookExecute = async (c: Context) => {
  try {
    const workflowId = c.req.param("workflowId");
    const method = c.req.method;

    // Extract path from URL manually
    const url = new URL(c.req.url);
    const pathParts = url.pathname.split("/");
    const executeIndex = pathParts.findIndex((part) => part === "execute");
    const pathParam =
      executeIndex !== -1 && pathParts.length > executeIndex + 2
        ? pathParts.slice(executeIndex + 2).join("/")
        : "";
    const path = pathParam ? `/${pathParam}` : "/";

    console.log(
      "Webhook execute request - Workflow:",
      workflowId,
      "Path:",
      path,
      "Method:",
      method,
    );

    if (!workflowId) {
      return c.json({ error: "Workflow ID is required" }, 400);
    }

    console.log("Method:", method);
    const headers = Object.fromEntries(c.req.raw.headers.entries());
    const query = Object.fromEntries(new URL(c.req.url).searchParams.entries());

    let body;
    try {
      body = await c.req.json();
    } catch {
      body = {};
    }

    // Find workflow
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
      include: { workflowNodes: true },
    });

    if (!workflow) {
      return c.json({ error: "Workflow not found" }, 404);
    }

    if (!workflow.enabled) {
      return c.json({ error: "Workflow is not enabled" }, 400);
    }

    // Find webhook node that matches method and path
    const webhookNode = workflow.workflowNodes.find(
      (node) =>
        node.type === "webhook" &&
        node.data?.method === method &&
        node.data?.path === path,
    );

    if (!webhookNode) {
      return c.json({ error: "Webhook not found" }, 404);
    }

    // Validate secret if provided
    if (webhookNode.data?.secret) {
      const receivedSecret =
        headers["x-webhook-secret"] || headers["authorization"];
      if (receivedSecret !== webhookNode.data.secret) {
        return c.json({ error: "Invalid secret" }, 401);
      }
    }

    // Validate headers if specified
    if (
      webhookNode.data?.header &&
      typeof webhookNode.data.header === "object"
    ) {
      for (const [key, expectedValue] of Object.entries(
        webhookNode.data.header,
      )) {
        const receivedValue = headers[key.toLowerCase()];
        if (receivedValue !== expectedValue) {
          return c.json({ error: `Header ${key} mismatch` }, 400);
        }
      }
    }

    try {
      // Create execution
      const execution = await prisma.execution.create({
        data: {
          workflowId,
          userId: workflow.userId,
          inputPayload: {
            method,
            headers,
            body,
            query,
            nodeId: webhookNode.id, // Add nodeId to know which webhook triggered
          },
          totalTasks: 0, // Will be updated by worker
        },
      });

      // Start worker
      await Worker.start(execution.id, workflow.userId);

      return c.json({ executionId: execution.id }, 200);
    } catch (error) {
      return c.json(
        {
          error: error instanceof Error ? error.message : "Execution failed",
        },
        500,
      );
    }
  } catch (error) {
    console.error("Error executing webhook:", error);
    return c.json({ error: "Failed to execute webhook" }, 500);
  }
};
