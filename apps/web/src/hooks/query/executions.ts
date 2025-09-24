import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import axiosInstance from "@/lib/api";
import type { Execution } from "../mutation/executions";

export const useExecutionsQuery = () => {
  const previousExecutionsRef = useRef<Execution[]>([]);
  const notifiedFailuresRef = useRef<Set<string>>(new Set());

  const query = useQuery({
    queryKey: ["executions"],
    queryFn: async (): Promise<Execution[]> => {
      const response = await axiosInstance.get("/api/v1/execution");
      return response.data;
    },
    refetchInterval: 3000, // Poll every 3 seconds
    refetchIntervalInBackground: false, // Don't poll when tab is not active
  });

  // Detect execution failures and show toasts
  useEffect(() => {
    if (!query.data) return;

    const currentExecutions = query.data;
    const previousExecutions = previousExecutionsRef.current;

    // Create maps for easy lookup
    const previousStatusMap = new Map(
      previousExecutions.map((exec) => [exec._id, exec.status]),
    );

    // Check for new failures
    for (const execution of currentExecutions) {
      const previousStatus = previousStatusMap.get(execution._id);

      // If execution was not failed before but is failed now, and we haven't notified yet
      if (
        previousStatus &&
        previousStatus !== "failed" &&
        execution.status === "failed" &&
        !notifiedFailuresRef.current.has(execution._id)
      ) {
        // Get workflow title for better toast message
        const workflowTitle =
          (execution as any).workflow?.title || "Unknown workflow";

        toast.error("Workflow execution failed", {
          description: `"${workflowTitle}" execution failed. Check details for more info.`,
          duration: 8000, // Show longer for errors
        });

        // Mark as notified to prevent duplicate toasts
        notifiedFailuresRef.current.add(execution._id);
      }

      // Clean up old notifications if execution is no longer failed (edge case)
      if (execution.status !== "failed") {
        notifiedFailuresRef.current.delete(execution._id);
      }
    }

    // Update previous executions reference
    previousExecutionsRef.current = currentExecutions;
  }, [query.data]);

  return query;
};

export const useExecutionQuery = (id: string) => {
  return useQuery({
    queryKey: ["execution", id],
    queryFn: async (): Promise<Execution> => {
      const response = await axiosInstance.get(`/api/v1/execution/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useExecutionsByWorkflowQuery = (workflowId: string) => {
  return useQuery({
    queryKey: ["executions", "workflow", workflowId],
    queryFn: async (): Promise<Execution[]> => {
      const response = await axiosInstance.get(
        `/api/v1/execution/workflow/${workflowId}`,
      );
      return response.data;
    },
    enabled: !!workflowId,
  });
};
