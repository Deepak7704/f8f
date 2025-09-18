import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";
import type { Webhook } from "../mutation/webhooks";

export const useWebhooksQuery = () => {
  return useQuery({
    queryKey: ["webhooks"],
    queryFn: async (): Promise<Webhook[]> => {
      const response = await axiosInstance.get("/api/v1/webhook");
      return response.data;
    },
  });
};

export const useWebhookQuery = (id: string) => {
  return useQuery({
    queryKey: ["webhook", id],
    queryFn: async (): Promise<Webhook> => {
      const response = await axiosInstance.get(`/api/v1/webhook/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useWebhooksByWorkflowQuery = (workflowId: string) => {
  return useQuery({
    queryKey: ["webhooks", "workflow", workflowId],
    queryFn: async (): Promise<Webhook[]> => {
      const response = await axiosInstance.get(
        `/api/v1/webhook/workflow/${workflowId}`,
      );
      return response.data;
    },
    enabled: !!workflowId,
  });
};
