import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";

export type Workflow = {
  id: string;
  title: string;
  enabled: boolean;
  nodes: Record<string, any>;
  connections: Record<string, any>;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export const useWorkflowsQuery = () => {
  return useQuery({
    queryKey: ["workflows"],
    queryFn: async (): Promise<Workflow[]> => {
      const response = await axiosInstance.get("/api/v1/workflow");
      return response.data;
    },
  });
};

export const useWorkflowQuery = (id: string) => {
  return useQuery({
    queryKey: ["workflow", id],
    queryFn: async (): Promise<Workflow> => {
      const response = await axiosInstance.get(`/api/v1/workflow/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};
