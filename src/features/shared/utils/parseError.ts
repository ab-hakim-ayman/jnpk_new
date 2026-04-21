import { isAxiosError } from "axios";
import { ApiError } from "@/features/shared/types/api";

export function parseError(error: unknown): ApiError {
  if (isAxiosError(error)) {
    return {
      message:
        (error.response?.data as { message?: string; error?: string })
          ?.message ||
        (error.response?.data as { message?: string; error?: string })?.error ||
        error.message ||
        "Unknown API error",
      status: error.response?.status,
    };
  }

  if (error instanceof Error) {
    return { message: error.message, status: 500 };
  }

  return { message: "Unexpected error", status: 500 };
}
