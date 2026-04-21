// =====================
// Auth Responses (v2)
// =====================

// User type for authentication
export type AuthUser = {
  id: string;
  username: string;
  email: string;
  role: string;
  status: string;
  is_email_verified: boolean;
  is_phone_verified: boolean;
};

// Login response
export type LoginResponse = {
  user: AuthUser;
  access_token: string;
  refresh_token: string;
};

// Register response
export type RegisterResponse = {
  user: AuthUser;
};

// Refresh token response
export type RefreshTokenResponse = {
  access_token: string;
  refresh_token: string;
};

// OTP response
export type OTPResponse = {
  message: string;
};

// MFA setup response
export type MFASetupResponse = {
  qr_code: string;
  secret: string;
  message?: string;
};

// MFA enable response
export type MFAEnableResponse = {
  message: string;
};

// MFA verify response
export type MFAVerifyResponse = {
  message: string;
  backup_codes?: string[];
};

// MFA disable response
export type MFADisableResponse = {
  message: string;
};

// Session info
export type SessionInfo = {
  id: string;
  user_id: string;
  device: string;
  ip: string;
  location?: string;
  last_active: string;
  created_at: string;
};

// Get current session response
export type GetCurrentSessionResponse = {
  session: SessionInfo;
};

// List all sessions response
export type ListSessionsResponse = {
  sessions: SessionInfo[];
};

// Password check response
export type PasswordCheckResponse = {
  valid: boolean;
};

// Password reset request response
export type PasswordResetRequestResponse = {
  message: string;
};

// Password reset response
export type PasswordResetResponse = {
  message: string;
};

// Password change response
export type PasswordChangeResponse = {
  message: string;
};

// Email verification request response
export type EmailVerificationRequestResponse = {
  message: string;
};

// Email verification response
export type EmailVerificationResponse = {
  message: string;
};

// Change email response
export type ChangeEmailResponse = {
  message: string;
  new_email?: string;
};

// Phone verification request response
export type PhoneVerificationRequestResponse = {
  message: string;
};

// Phone verification response
export type PhoneVerificationResponse = {
  message: string;
};

// Change phone response
export type ChangePhoneResponse = {
  message: string;
  new_phone?: string;
};

// Generic OTP response
export type SendOTPResponse = {
  message: string;
  otp_type: string;
};

// Resend OTP response
export type ResendOTPResponse = {
  message: string;
};

// Verify OTP response
export type VerifyOTPResponse = {
  message: string;
  verified: boolean;
};

// Request reactivation response
export type RequestReactivationResponse = {
  message: string;
};

// Reactivate account response
export type ReactivateAccountResponse = {
  message: string;
  user?: AuthUser;
};

// Logout response
export type LogoutResponse = {
  message: string;
};

// Logout all sessions response
export type LogoutAllSessionsResponse = {
  message: string;
  sessions_remaining: number;
};

// Revoke specific session response
export type RevokeSessionResponse = {
  message: string;
};

// Generic message response
export type MessageResponse = {
  message: string;
};
