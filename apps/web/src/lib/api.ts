import axios from "axios";
import { toast } from "sonner";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_SERVER_URL || "http://localhost:3000",
  timeout: 10000,
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  (config) => {
    // You can add any request interceptors here if needed
    return config;
  },
  (error) => {
    // Handle request errors
    return Promise.reject(error);
  },
);

let isSessionExpired = false;

axiosInstance.interceptors.response.use(
  (response) => {
    // You can add any response interceptors here if needed
    return response;
  },
  async (error) => {
    if (error.response && error.response.status === 401 && !isSessionExpired) {
      isSessionExpired = true;
      toast.error("Session expired, please log in again.");
      // Handle session expiration, e.g., redirect to login or refresh token
      console.error("Session expired, redirecting to login...");
      setTimeout(() => {
        isSessionExpired = false;
      }, 5000);
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
