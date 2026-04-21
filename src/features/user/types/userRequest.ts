// src/types/payloads/user.ts
import { z } from "zod";

// ----------------------
// Create User (Admin)
// ----------------------

export const UserSchema = z.object({
  username: z.string().min(3).max(100),
  email: z.string().email().max(150),
  secondary_email: z.string().email().max(150).optional(),
  phone: z.string().min(5).max(20).optional(),
  password_hash: z.string().min(6),
  role: z.string().max(50).optional(),
  status: z.string().max(50).optional(),
  is_staff: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

// Create User (Admin) (POST /api/v2/users)
export const createUserSchema = z.object({
  email: z.string().email().max(150),
  username: z.string().min(3).max(100),
  password: z.string().min(6),
  secondary_email: z.string().email().max(150).optional(),
  phone: z.string().min(5).max(20).optional(),
  role: z.string().max(50).optional(),
  status: z.string().max(50).optional(),
  is_active: z.boolean().optional(),
});

// ----------------------
// Update / Patch User
// ----------------------
export const updateUserSchema = z.object({
  username: z.string().min(3).max(100).optional(),
  email: z.string().email().max(150).optional(),
  password: z.string().min(6).optional(),
  secondary_email: z.string().email().max(150).optional(),
  phone: z.string().min(5).max(20).optional(),
  role: z.string().max(50).optional(),
  status: z.string().max(50).optional(),
  is_staff: z.boolean().optional(),
  is_active: z.boolean().optional(),
  is_email_verified: z.boolean().optional(),
  is_phone_verified: z.boolean().optional(),
  phone_verified_at: z.string().datetime().optional(),
  email_verified_at: z.string().datetime().optional(),
});

// Patch User (PATCH /api/v2/users/{id})
export const patchUserSchema = z.object({
  username: z.string().min(3).max(100).optional(),
  secondary_email: z.string().email().max(150).optional(),
  phone: z.string().min(5).max(20).optional(),
  role: z.string().max(50).optional(),
  status: z.string().max(50).optional(),
  is_active: z.boolean().optional(),
});
export const updateOwnInfoSchema = updateUserSchema;

// ----------------------
// Specific Field Updates
// ----------------------
export const changeUsernameSchema = z.object({
  username: z.string().min(3).max(100),
});

export const changeUserPasswordSchema = z.object({
  current_password: z.string(),
  new_password: z.string().min(6),
});

export const deactivateAccountSchema = z.object({
  password: z.string(),
});

export const reactivateAccountSchema = z.object({
  password: z.string(),
});

// ----------------------
// Search Users
// ----------------------
export const searchUserSchema = z.object({
  query: z.string().optional(),
  page: z.number().positive().optional(),
  limit: z.number().positive().optional(),
});

// ----------------------
// Update User Role
// ----------------------
export const updateUserRoleSchema = z.object({
  role: z.string().min(2).max(50),
});

// ----------------------
// TypeScript types
// ----------------------
export type UserPayload = z.infer<typeof UserSchema>;
export type CreateUserPayload = z.infer<typeof createUserSchema>;
export type UpdateUserPayload = z.infer<typeof updateUserSchema>;
export type PatchUserPayload = z.infer<typeof patchUserSchema>;
export type UpdateOwnInfoPayload = z.infer<typeof updateOwnInfoSchema>;
export type ChangeUsernamePayload = z.infer<typeof changeUsernameSchema>;
export type ChangeUserPasswordPayload = z.infer<
  typeof changeUserPasswordSchema
>;
export type DeactivateAccountPayload = z.infer<typeof deactivateAccountSchema>;
export type ReactivateAccountPayload = z.infer<typeof reactivateAccountSchema>;
export type SearchUserPayload = z.infer<typeof searchUserSchema>;
export type UpdateUserRolePayload = z.infer<typeof updateUserRoleSchema>;

// =====================
// API v2 Schemas
// =====================

// Password change (v2)
export const changeUserPasswordV2Schema = z.object({
  old_password: z.string(),
  new_password: z.string().min(6),
});

export type ChangeUserPasswordV2Payload = z.infer<
  typeof changeUserPasswordV2Schema
>;
