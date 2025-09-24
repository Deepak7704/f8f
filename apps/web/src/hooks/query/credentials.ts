import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";
import type { Credential } from "../mutation/credentials";

export type { Credential };

export const useCredentialsQuery = () => {
  return useQuery({
    queryKey: ["credentials"],
    queryFn: async (): Promise<Credential[]> => {
      const response = await axiosInstance.get("/api/v1/credential");
      return response.data;
    },
  });
};

export const useCredentialQuery = (id: string) => {
  return useQuery({
    queryKey: ["credential", id],
    queryFn: async (): Promise<Credential> => {
      const response = await axiosInstance.get(`/api/v1/credential/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};
