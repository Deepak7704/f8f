import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";

export type WorkflowNode = {
  id: string;
  workflowId: string;
  type: string;
  position: { x: number; y: number };
  data: Record<string, any>;
  createdAt: string;
};

export type WorkflowConnection = {
  id: string;
  workflowId: string;
  sourceId: string;
  targetId: string;
  sourceHandle?: string;
  targetHandle?: string;
  createdAt: string;
};

export type Workflow = {
  _id: string;
  title: string;
  enabled: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
  workflowNodes: WorkflowNode[];
  workflowConnections: WorkflowConnection[];
  nodes?: Record<string, any>; // For compatibility
  connections?: Record<string, any>; // For compatibility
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
