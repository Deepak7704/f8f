import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";

export type Webhook = {
  id: string;
  title: string;
  method: string;
  path: string;
  header?: Record<string, any>;
  secret?: string;
  isActive: boolean;
  workflowId: string;
  workflow: {
    id: string;
    title: string;
    enabled: boolean;
    nodes: Record<string, any>;
    connections: Record<string, any>;
    userId: string;
    createdAt: string;
    updatedAt: string;
  };
  userId: string;
  createdAt: string;
  updatedAt: string;
};

type CreateWebhookData = {
  title: string;
  method: string;
  path: string;
  header?: Record<string, any>;
  secret?: string;
  workflowId: string;
};

type UpdateWebhookData = {
  title?: string;
  method?: string;
  path?: string;
  header?: Record<string, any>;
  secret?: string;
  isActive?: boolean;
};

export const useCreateWebhookMutation = () => {
  return useMutation({
    mutationFn: async (data: CreateWebhookData): Promise<Webhook> => {
      const response = await axiosInstance.post("/api/v1/webhook", data);
      return response.data;
    },
  });
};

export const useUpdateWebhookMutation = () => {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateWebhookData;
    }): Promise<Webhook> => {
      const response = await axiosInstance.patch(`/api/v1/webhook/${id}`, data);
      return response.data;
    },
  });
};

export const useDeleteWebhookMutation = () => {
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await axiosInstance.delete(`/api/v1/webhook/${id}`);
    },
  });
};
