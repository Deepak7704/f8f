import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";
import type { Execution } from "../mutation/executions";

export const useExecutionsQuery = () => {
  return useQuery({
    queryKey: ["executions"],
    queryFn: async (): Promise<Execution[]> => {
      const response = await axiosInstance.get("/api/v1/execution");
      return response.data;
    },
  });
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
