// =====================
// Profile Responses (v2)
// =====================

// Profile response
// Using snake_case for API responses
export type ProfileResponse = {
  id: string;
  user_id: string;
  first_name?: string;
  last_name?: string;
  bio?: string;
  avatar?: string;
  cover?: string;
  gender?: string;
  date_of_birth?: string;
  country?: string;
  city?: string;
  postal_code?: string;
  address?: string;
  occupation?: string;
  education?: string;
  company?: string;
  website?: string;
  social_links_json: Record<string, string>;
  visibility: string;
  is_verified: boolean;
  verification_note?: string;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
};

// Profile list response
export type ProfileListResponse = {
  data: ProfileResponse[];
  page?: number;
  limit?: number;
  total?: number;
};

// Profile search response
export type ProfileSearchResponse = {
  data: ProfileResponse[];
  page?: number;
  limit?: number;
  total?: number;
};

// Profile availability response
export type ProfileAvailabilityResponse = {
  username_available?: boolean;
  email_available?: boolean;
  phone_available?: boolean;
};

// Get my profile response
export type MyProfileResponse = ProfileResponse;

// Update my profile response
export type UpdateMyProfileResponse = {
  message: string;
  profile: ProfileResponse;
};

// Upload avatar response
export type UploadAvatarResponse = {
  message: string;
  avatar_url: string;
};

// Delete avatar response
export type DeleteAvatarResponse = {
  message: string;
};

// Upload cover response
export type UploadCoverResponse = {
  message: string;
  cover_url: string;
};

// Delete cover response
export type DeleteCoverResponse = {
  message: string;
};

// Update social links response
export type UpdateSocialLinksResponse = {
  message: string;
  social_links: Record<string, string>;
};

// Verify profile response
export type VerifyProfileResponse = {
  message: string;
  is_verified: boolean;
};

// Admin notes response
export type AdminNotesResponse = {
  message: string;
  admin_notes: string;
};

// Remove profile avatar response (admin)
export type RemoveProfileAvatarResponse = {
  message: string;
};

// Remove profile cover response (admin)
export type RemoveProfileCoverResponse = {
  message: string;
};

// Generic message response
export type ProfileMessageResponse = {
  message: string;
};
