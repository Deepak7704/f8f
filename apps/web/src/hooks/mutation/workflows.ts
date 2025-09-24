import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";
import { queryClient } from "@/routes/__root";
import type { Workflow } from "../query/workflows";

type CreateWorkflowData = {
  title: string;
  nodes?: Record<string, any>;
  connections?: Record<string, any>;
};

type UpdateWorkflowData = {
  title: string;
  enabled?: boolean;
  nodes?: Record<string, any>;
  connections?: Record<string, any>;
};

export const useCreateWorkflowMutation = () => {
  return useMutation({
    mutationFn: async (data: CreateWorkflowData): Promise<Workflow> => {
      const response = await axiosInstance.post("/api/v1/workflow", data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["workflow", data._id] });
    },
  });
};

export const useUpdateWorkflowMutation = () => {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateWorkflowData;
    }): Promise<Workflow> => {
      const response = await axiosInstance.patch(
        `/api/v1/workflow/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["workflow", data._id] });
    },
  });
};

export const useDeleteWorkflowMutation = () => {
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await axiosInstance.delete(`/api/v1/workflow/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
    },
  });
};
