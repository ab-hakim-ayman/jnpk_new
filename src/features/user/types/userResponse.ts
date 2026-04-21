export type AuthUser = {
  id: string;
  email: string;
  username: string;
  role: string;
  status: string;
};

// User response
export type UserResponse = {
  id: string;
  uuid: string;
  username: string;
  email: string;
  secondary_email?: string;
  phone?: string;
  role: string;
  status: string;
  is_staff: boolean;
  is_active: boolean;
  is_email_verified: boolean;
  is_phone_verified: boolean;
  email_verified_at?: string;
  phone_verified_at?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
};

// User list response
export type UserListResponse = {
  data: UserResponse[];
  page?: number;
  limit?: number;
  total?: number;
};

// Search users response
export type SearchUsersResponse = {
  data: UserResponse[];
  page?: number;
  limit?: number;
  total?: number;
};

// User role update response
export type UserRoleUpdateResponse = {
  id: string;
  role: string;
  message: string;
};

// Create user response
export type CreateUserResponse = {
  user: UserResponse;
  message: string;
};

// Update user response (PUT)
export type UpdateUserResponse = {
  user: UserResponse;
  message: string;
};

// Partial update user response (PATCH)
export type PatchUserResponse = {
  user: UserResponse;
  message: string;
};

// Delete/archive user response
export type DeleteUserResponse = {
  message: string;
  archived_reason?: string;
};

// Get my account response
export type MyAccountResponse = UserResponse;

// Replace my identity response (PUT)
export type ReplaceMyIdentityResponse = {
  user: UserResponse;
  message: string;
};

// Partial update my identity response (PATCH)
export type UpdateMyIdentityResponse = {
  user: UserResponse;
  message: string;
};

// Deactivate my account response
export type DeactivateMyAccountResponse = {
  message: string;
};

// Reactivate my account response
export type ReactivateMyAccountResponse = {
  user: UserResponse;
  message: string;
};

// Update password response
export type UpdatePasswordResponse = {
  message: string;
};

// Update username response
export type UpdateUsernameResponse = {
  message: string;
  username: string;
};

// Generic message response
export type UserMessageResponse = {
  message: string;
};
