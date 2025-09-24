import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";

export type Credential = {
  _id: string;
  title: string;
  platform: string;
  data: Record<string, any>;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

type CreateCredentialData = {
  title: string;
  platform: string;
  data?: Record<string, any>;
};

export const useCreateCredentialMutation = () => {
  return useMutation({
    mutationFn: async (data: CreateCredentialData): Promise<Credential> => {
      const response = await axiosInstance.post("/api/v1/credential", data);
      return response.data;
    },
  });
};

type UpdateCredentialData = {
  title?: string;
  platform?: string;
  data?: Record<string, any>;
};

export const useUpdateCredentialMutation = () => {
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateCredentialData;
    }): Promise<Credential> => {
      const response = await axiosInstance.patch(
        `/api/v1/credential/${id}`,
        data,
      );
      return response.data;
    },
  });
};

export const useDeleteCredentialMutation = () => {
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await axiosInstance.delete(`/api/v1/credential/${id}`);
    },
  });
};
