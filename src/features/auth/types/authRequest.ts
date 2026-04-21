// src/types/payloads/auth.ts
import { z } from "zod";

// =====================
// Auth Schemas
// =====================

// Register
export const registerSchema = z.object({
  username: z.string().min(3).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

// Login
export const loginSchema = z.object({
  email: z.string(),
  password: z.string(),
});

// Logout
export const logoutSchema = z.object({
  refreshToken: z.string(),
});

// Refresh Token (POST /api/v2/auth/tokens/refresh)
export const refreshTokenSchema = z.object({
  refreshToken: z.string(),
});

// Revoke Token
export const revokeTokenSchema = z.object({
  token: z.string(),
});

// Forget Password
export const forgetPasswordSchema = z.object({
  email: z.string().email(),
});

// Reset Password (PATCH /api/v2/auth/password-resets)
export const resetPasswordSchema = z.object({
  email: z.string().email(),
  otpCode: z.string().max(10),
  newPassword: z.string().min(6),
});

// Verify Password
export const verifyPasswordSchema = z.object({
  password: z.string(),
});

// Change Password ()
export const changePasswordSchema = z.object({
  oldPassword: z.string(),
  newPassword: z.string().min(6),
});

// Request Email Verification
export const requestEmailVerificationSchema = z.object({
  email: z.string().email(),
});

// Confirm Email Verification ()
export const confirmEmailVerificationSchema = z.object({
  otpCode: z.string().max(10),
});

// Change Email ()
export const changeEmailSchema = z.object({
  newEmail: z.string().email(),
});

// Request Phone Verification ()
export const requestPhoneVerificationSchema = z.object({
  phone: z.string().min(5).max(20),
});

// Confirm Phone Verification ()
export const confirmPhoneVerificationSchema = z.object({
  otpCode: z.string().max(10),
});

// Change Phone ()
export const changePhoneSchema = z.object({
  newPhone: z.string().min(5).max(20),
});

// OTP Request ()
export const otpRequestSchema = z.object({
  otpType: z.string(),
});

// OTP Resend ()
export const otpResendSchema = z.object({
  otpType: z.string(),
});

// OTP Verify ()
export const otpVerifySchema = z.object({
  otpType: z.string(),
  otpCode: z.string().max(10),
});

// MFA Setup
export const mfaSetupSchema = z.object({});

// MFA Enable ()
export const mfaEnableSchema = z.object({
  mfaId: z.string(),
});

// MFA Verify ()
export const mfaVerifySchema = z.object({
  mfaId: z.string(),
  code: z.string(),
});

// MFA Disable ()
export const mfaDisableSchema = z.object({
  mfaId: z.string(),
});

// Reactivation ()
export const requestReactivationSchema = z.object({
  email: z.string().email(),
});

export const verifyReactivationSchema = z.object({
  email: z.string().email(),
  otpCode: z.string().max(10),
});

// Logout All Sessions (DELETE /api/v2/auth/sessions)
export const logoutAllSessionsSchema = z.object({
  keepCurrent: z.boolean().optional(),
});

// =====================
// TypeScript Types
// =====================

export type RegisterPayload = z.infer<typeof registerSchema>;
export type LoginPayload = z.infer<typeof loginSchema>;
export type LogoutPayload = z.infer<typeof logoutSchema>;
export type RefreshTokenPayload = z.infer<typeof refreshTokenSchema>;
export type RevokeTokenPayload = z.infer<typeof revokeTokenSchema>;

export type ForgetPasswordPayload = z.infer<typeof forgetPasswordSchema>;
export type ResetPasswordPayload = z.infer<typeof resetPasswordSchema>;
export type VerifyPasswordPayload = z.infer<typeof verifyPasswordSchema>;
export type ChangePasswordPayload = z.infer<typeof changePasswordSchema>;

export type RequestEmailVerificationPayload = z.infer<
  typeof requestEmailVerificationSchema
>;
export type ConfirmEmailVerificationPayload = z.infer<
  typeof confirmEmailVerificationSchema
>;
export type ChangeEmailPayload = z.infer<typeof changeEmailSchema>;

export type RequestPhoneVerificationPayload = z.infer<
  typeof requestPhoneVerificationSchema
>;
export type ConfirmPhoneVerificationPayload = z.infer<
  typeof confirmPhoneVerificationSchema
>;
export type ChangePhonePayload = z.infer<typeof changePhoneSchema>;

export type OtpRequestPayload = z.infer<typeof otpRequestSchema>;
export type OtpResendPayload = z.infer<typeof otpResendSchema>;
export type OtpVerifyPayload = z.infer<typeof otpVerifySchema>;

export type MfaSetupPayload = z.infer<typeof mfaSetupSchema>;
export type MfaEnablePayload = z.infer<typeof mfaEnableSchema>;
export type MfaVerifyPayload = z.infer<typeof mfaVerifySchema>;
export type MfaDisablePayload = z.infer<typeof mfaDisableSchema>;

export type RequestReactivationPayload = z.infer<
  typeof requestReactivationSchema
>;
export type VerifyReactivationPayload = z.infer<
  typeof verifyReactivationSchema
>;

export type LogoutAllSessionsPayload = z.infer<typeof logoutAllSessionsSchema>;
