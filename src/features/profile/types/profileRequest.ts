// src/types/payloads/profile.ts
import { z } from "zod";

export const profileSchema = z.object({
  first_name: z.string().max(100).optional(),
  last_name: z.string().max(100).optional(),
  bio: z.string().max(255).optional(),
  gender: z.string().max(20).optional(),
  date_of_birth: z.string().datetime().optional(),
  country: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  postal_code: z.string().max(20).optional(),
  address: z.string().max(255).optional(),
  occupation: z.string().max(100).optional(),
  education: z.string().max(100).optional(),
  company: z.string().max(100).optional(),
  website: z.string().url().max(255).optional(),
  social_links: z.record(z.string(), z.string()).optional(),
  visibility: z.string().max(50).optional(),
});

export const updateProfileSchema = z.object({
  first_name: z.string().max(100).optional(),
  last_name: z.string().max(100).optional(),
  bio: z.string().max(255).optional(),
  cover: z.string().optional(),
  avatar: z.string().optional(),
  gender: z.string().max(20).optional(),
  date_of_birth: z.string().datetime().optional(),
  country: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  postal_code: z.string().max(20).optional(),
  address: z.string().max(255).optional(),
  occupation: z.string().max(100).optional(),
  education: z.string().max(100).optional(),
  company: z.string().max(100).optional(),
  website: z.string().url().max(255).optional(),
  social_links: z.record(z.string(), z.string()).optional(),
  visibility: z.string().max(50).optional(),
});

export const partialUpdateProfileSchema = updateProfileSchema.partial();

export const updateAvatarSchema = z.object({
  avatar: z.string().url(),
});

export const updateCoverSchema = z.object({
  cover: z.string().url(),
});

// ----------------------
// Check Availability
// ----------------------
export const checkAvailabilitySchema = z.object({
  username: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
});

export const searchProfilesSchema = z.object({
  query: z.string().optional(),
  page: z.number().positive().optional(),
  limit: z.number().positive().optional(),
});

export type ProfilePayload = z.infer<typeof profileSchema>;
export type UpdateProfilePayload = z.infer<typeof updateProfileSchema>;
export type PartialUpdateProfilePayload = z.infer<
  typeof partialUpdateProfileSchema
>;
export type UpdateAvatarPayload = z.infer<typeof updateAvatarSchema>;
export type UpdateCoverPayload = z.infer<typeof updateCoverSchema>;
export type CheckAvailabilityPayload = z.infer<typeof checkAvailabilitySchema>;
export type SearchProfilesPayload = z.infer<typeof searchProfilesSchema>;

// Update Social Links (PATCH /api/v2/me/profile/social-links)
export const updateSocialLinksSchema = z.object({
  social_links_json: z.record(z.string(), z.string()),
});

export type UpdateSocialLinksPayload = z.infer<typeof updateSocialLinksSchema>;

// Verify Profile
export const verifyProfileSchema = z.object({
  is_verified: z.boolean(),
  verification_note: z.string().optional(),
});

export type VerifyProfilePayload = z.infer<typeof verifyProfileSchema>;

// Admin Notes
export const adminNotesSchema = z.object({
  admin_notes: z.string(),
});

export type AdminNotesPayload = z.infer<typeof adminNotesSchema>;

// Profile Update Payload (for internal use - includes all updatable fields)
export const profileUpdateSchema = z.object({
  first_name: z.string().max(100).optional(),
  last_name: z.string().max(100).optional(),
  bio: z.string().max(255).optional(),
  cover: z.string().optional(),
  avatar: z.string().optional(),
  gender: z.string().max(20).optional(),
  date_of_birth: z.string().datetime().optional(),
  country: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
  postal_code: z.string().max(20).optional(),
  address: z.string().max(255).optional(),
  occupation: z.string().max(100).optional(),
  education: z.string().max(100).optional(),
  company: z.string().max(100).optional(),
  website: z.string().url().max(255).optional(),
  social_links_json: z.record(z.string(), z.string()).optional(),
  visibility: z.string().max(50).optional(),
  is_verified: z.boolean().optional(),
  verification_note: z.string().optional(),
  admin_notes: z.string().optional(),
});

export type ProfileUpdatePayload = z.infer<typeof profileUpdateSchema>;
