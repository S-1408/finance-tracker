// axios instance and error helpers

import axios, { isAxiosError } from "axios";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  timeout: 10_000,
});

export function getErrorStatus(error: unknown) {
  return isAxiosError(error) ? error.response?.status : undefined;
}

export function getErrorMessage(error: unknown) {
  if (isAxiosError<{ message?: string }>(error)) {
    if (!error.response) return "Cannot reach the server. Please try again.";
    return error.response.data?.message ?? "Something went wrong";
  }
  return "Something went wrong";
}
