import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

// Axios client with credentials included (sends HttpOnly cookies automatically)
const client = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Sends HttpOnly cookies with every request
});

// Debug request interceptor
client.interceptors.request.use((config) => {
  console.log("[Axios] Request to:", config.url);
  console.log("[Axios] Method:", config.method);
  return config;
});

// Error handling interceptor - let components handle 401s
client.interceptors.response.use(
  (response) => {
    console.log(
      "[Axios] Response from:",
      response.config.url,
      "| Status:",
      response.status,
    );
    return response;
  },
  async (error: AxiosError) => {
    console.log(
      "[Axios] Error from:",
      error.config?.url,
      "| Status:",
      error.response?.status,
    );
    // Just reject the error, let components handle it
    return Promise.reject(error);
  },
);

export default client;
