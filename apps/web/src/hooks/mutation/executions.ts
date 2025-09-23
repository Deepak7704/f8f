import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";

export type Execution = {
  _id: string;
  workflowId: string;
  workflow: {
    _id: string;
    title: string;
    enabled: boolean;
    nodes: Record<string, any>;
    connections: Record<string, any>;
    userId: string;
    createdAt: string;
    updatedAt: string;
  };
  status: "pending" | "in_progress" | "completed" | "failed";
  totalTasks: number;
  taskDone: number;
  inputPayload: Record<string, any>;
  outputPayload: Record<string, any>;
  error?: Record<string, any>;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

type CreateExecutionData = {
  workflowId: string;
  inputPayload?: Record<string, any>;
};

type UpdateExecutionData = {
  status?: "pending" | "in_progress" | "completed" | "failed";
  totalTasks?: number;
  taskDone?: number;
  outputPayload?: Record<string, any>;
  error?: Record<string, any>;
};

export const useCreateExecutionMutation = () => {
  return useMutation({
    mutationFn: async (data: CreateExecutionData): Promise<Execution> => {
      const response = await axiosInstance.post("/api/v1/execution", data);
      return response.data;
    },
  });
};

export const useUpdateExecutionMutation = () => {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateExecutionData;
    }): Promise<Execution> => {
      const response = await axiosInstance.patch(
        `/api/v1/execution/${id}`,
        data,
      );
      return response.data;
    },
  });
};

export const useDeleteExecutionMutation = () => {
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await axiosInstance.delete(`/api/v1/execution/${id}`);
    },
  });
};
