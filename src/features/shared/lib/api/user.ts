import axios from "@/features/shared/lib/client";
import { UserResponse } from "@/features/shared/types/responses/user";
import {
  UserPayload,
  CreateUserPayload,
  UpdateUserPayload,
  PatchUserPayload,
  // v2 types
  ChangeUserPasswordV2Payload,
} from "@/features/shared/types/payloads/user";

/* ================= ADMIN APIs ================= */

// GET /api/v2/users
export async function listUsers(): Promise<UserResponse[]> {
  const { data } = await axios.get("/api/v2/users");
  return data;
}

// GET /api/v2/users/{id}
export async function getUser(id: string): Promise<UserResponse> {
  const { data } = await axios.get(`/api/v2/users/${id}`);
  return data;
}

// POST /api/v2/users
export async function createUser(
  payload: CreateUserPayload,
): Promise<UserResponse> {
  const { data } = await axios.post("/api/v2/users", payload);
  return data;
}

// PUT /api/v2/users/{id}
export async function updateUser(
  id: string,
  payload: UpdateUserPayload,
): Promise<UserResponse> {
  const { data } = await axios.put(`/api/v2/users/${id}`, payload);
  return data;
}

// PATCH /api/v2/users/{id}
export async function patchUser(
  id: string,
  payload: PatchUserPayload,
): Promise<UserResponse> {
  const { data } = await axios.patch(`/api/v2/users/${id}`, payload);
  return data;
}

// DELETE /api/v2/users/{id} (soft delete)
export async function deleteUser(id: string): Promise<{ success: boolean }> {
  const { data } = await axios.delete(`/api/v2/users/${id}`);
  return data;
}

// GET /api/v2/users/search
export async function searchUsers(params: {
  q?: string;
  page?: number;
  limit?: number;
}): Promise<UserResponse[]> {
  const { data } = await axios.get("/api/v2/users/search", { params });
  return data;
}

// PATCH /api/v2/users/{id}/roles
export async function updateUserRole(
  id: string,
  role: string,
): Promise<UserResponse> {
  const { data } = await axios.patch(`/api/v2/users/${id}/roles`, { role });
  return data;
}

/* ================= USER (SELF) APIs ================= */

// GET /api/v2/users/me
export async function getMe(): Promise<UserResponse> {
  const { data } = await axios.get("/api/v2/users/me");
  return data;
}

// PUT /api/v2/users/me (Replace identity)
export async function replaceMe(
  payload: UserPayload,
): Promise<UserResponse> {
  const { data } = await axios.put("/api/v2/users/me", payload);
  return data;
}

// PATCH /api/v2/users/me (Partial update identity)
export async function patchMe(
  payload: Partial<UserPayload>,
): Promise<UserResponse> {
  const { data } = await axios.patch("/api/v2/users/me", payload);
  return data;
}

// DELETE /api/v2/users/me (Deactivate/close account)
export async function deleteMe(): Promise<{ success: boolean }> {
  const { data } = await axios.delete("/api/v2/users/me");
  return data;
}
