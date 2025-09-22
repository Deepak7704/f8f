import { prisma } from "@repo/database";
import type { Context } from "hono";
import factory from "@/lib/factory";

export const handleExecutionUpdate = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");
      const { id } = c.req.param();
      if (!id) {
        return c.json({ error: "ID is required" }, 400);
      }

      const { status, totalTasks, taskDone, outputPayload, error } =
        await c.req.json();

      // Check if execution exists
      const existingExecution = await prisma.execution.findUnique({
        where: { id, userId: user.id },
      });

      if (!existingExecution) {
        return c.json({ error: "Execution not found" }, 404);
      }

      // Prepare update data
      const updateData: any = {};
      if (status !== undefined) {
        const validStatuses = ["pending", "in_progress", "completed", "failed"];
        if (!validStatuses.includes(status)) {
          return c.json({ error: "Invalid status value" }, 400);
        }
        updateData.status = status;
      }
      if (totalTasks !== undefined) {
        if (typeof totalTasks !== "number" || totalTasks < 0) {
          return c.json(
            { error: "Total tasks must be a non-negative number" },
            400,
          );
        }
        updateData.totalTasks = totalTasks;
      }
      if (taskDone !== undefined) {
        if (typeof taskDone !== "number" || taskDone < 0) {
          return c.json(
            { error: "Task done must be a non-negative number" },
            400,
          );
        }
        updateData.taskDone = taskDone;
      }
      if (outputPayload !== undefined) {
        updateData.outputPayload = outputPayload;
      }
      if (error !== undefined) {
        updateData.error = error;
      }

      const updatedExecution = await prisma.execution.update({
        where: { id, userId: user.id },
        data: updateData,
        include: {
          workflow: true,
        },
      });

      return c.json(updatedExecution, 200);
    } catch (error) {
      console.error("Error updating execution:", error);
      return c.json({ error: "Failed to update execution" }, 500);
    }
  },
);
