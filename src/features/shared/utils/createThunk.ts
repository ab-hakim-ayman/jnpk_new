import { createAsyncThunk } from "@reduxjs/toolkit";
import { parseError } from "@/features/shared/utils/parseError";
import { ApiError } from "@/features/shared/types/api";

export function createAppThunk<Response, Payload = void>(
  type: string,
  fn: (payload: Payload) => Promise<Response>
) {
  return createAsyncThunk<Response, Payload, { rejectValue: ApiError }>(
    type,
    async (payload, { rejectWithValue }) => {
      try {
        return await fn(payload);
      } catch (error) {
        return rejectWithValue(parseError(error));
      }
    }
  );
}
