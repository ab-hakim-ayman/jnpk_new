import axios from "@/features/shared/lib/client";
import {
  ProfileResponse,
  ProfileAvailabilityResponse,
} from "@/features/shared/types/responses/profile";
import { ProfilePayload } from "@/features/shared/types/payloads/profile";

/* ================= PUBLIC PROFILE ================= */

// GET /api/v2/profiles (list public profiles)
export async function getProfiles(): Promise<ProfileResponse[]> {
  const { data } = await axios.get("/api/v2/profiles");
  // API returns { data: profiles }, so extract profiles array
  return data.data || data;
}

// GET /api/v2/profiles/availability
export async function checkAvailability(params: {
  username?: string;
  email?: string;
  phone?: string;
}): Promise<ProfileAvailabilityResponse> {
  const { data } = await axios.get("/api/v2/profiles/availability", { params });
  return data;
}

// GET /api/v2/profiles/{id}
export async function getProfileById(id: string): Promise<ProfileResponse> {
  const { data } = await axios.get(`/api/v2/profiles/${id}`);
  return data;
}

/* ================= MY PROFILE ================= */

// GET /api/v2/me/profile
export async function getProfile(): Promise<ProfileResponse> {
  const { data } = await axios.get("/api/v2/me/profile");
  return data;
}

// PUT /api/v2/me/profile
export async function updateProfile(
  payload: ProfilePayload,
): Promise<ProfileResponse> {
  const { data } = await axios.put("/api/v2/me/profile", payload);
  return data;
}

// PATCH /api/v2/me/profile
export async function patchProfile(
  payload: Partial<ProfilePayload>,
): Promise<ProfileResponse> {
  const { data } = await axios.patch("/api/v2/me/profile", payload);
  return data;
}

/* ================= AVATAR ================= */

// PUT /api/v2/me/profile/avatar
export async function updateAvatar(
  formData: FormData,
): Promise<ProfileResponse> {
  const { data } = await axios.put("/api/v2/me/profile/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

// DELETE /api/v2/me/profile/avatar
export async function deleteAvatar(): Promise<ProfileResponse> {
  const { data } = await axios.delete("/api/v2/me/profile/avatar");
  return data;
}

/* ================= COVER PHOTO ================= */

// PUT /api/v2/me/profile/cover
export async function updateCover(
  formData: FormData,
): Promise<ProfileResponse> {
  const { data } = await axios.put("/api/v2/me/profile/cover", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

// DELETE /api/v2/me/profile/cover
export async function deleteCover(): Promise<ProfileResponse> {
  const { data } = await axios.delete("/api/v2/me/profile/cover");
  return data;
}

/* ================= SOCIAL LINKS ================= */

// PATCH /api/v2/me/profile/social-links
export async function updateSocialLinks(payload: {
  socialLinksJSON: Record<string, string>;
}): Promise<ProfileResponse> {
  const { data } = await axios.patch("/api/v2/me/profile/social-links", {
    social_links_json: payload.socialLinksJSON,
  });
  return data;
}

// GET /api/v2/me/profile/social-links
export async function getSocialLinks(): Promise<Record<string, string>> {
  const { data } = await axios.get("/api/v2/me/profile/social-links");
  return data;
}

/* ================= MODERATION ================= */

// PATCH /api/v2/profiles/{id}/verify
export async function verifyProfile(
  id: string,
  payload: { is_verified: boolean; verification_note?: string },
): Promise<ProfileResponse> {
  const { data } = await axios.patch(`/api/v2/profiles/${id}/verify`, payload);
  return data;
}

// DELETE /api/v2/profiles/{id}/avatar
export async function removeProfileAvatar(
  id: string,
): Promise<ProfileResponse> {
  const { data } = await axios.delete(`/api/v2/profiles/${id}/avatar`);
  return data;
}

// DELETE /api/v2/profiles/{id}/cover
export async function removeProfileCover(id: string): Promise<ProfileResponse> {
  const { data } = await axios.delete(`/api/v2/profiles/${id}/cover`);
  return data;
}

// PATCH /api/v2/profiles/{id}/notes
export async function addProfileNotes(
  id: string,
  payload: { admin_notes: string },
): Promise<ProfileResponse> {
  const { data } = await axios.patch(`/api/v2/profiles/${id}/notes`, payload);
  return data;
}

/* ================= SEARCH ================= */

// GET /api/v2/profiles/search
export async function searchProfiles(params: {
  q?: string;
  page?: number;
  limit?: number;
}): Promise<ProfileResponse[]> {
  const { data } = await axios.get("/api/v2/profiles/search", { params });
  return data;
}
