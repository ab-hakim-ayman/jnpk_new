import axios from "@/features/shared/lib/client";
import { UserResponse } from "@/features/shared/types/responses/user";
import {
  LoginPayload,
  RegisterPayload,
  RefreshTokenPayload,
  ResetPasswordPayload,
  ChangePasswordPayload,
  ChangeEmailPayload,
  ChangePhonePayload,
  OtpRequestPayload,
  OtpVerifyPayload,
  MfaEnablePayload,
  MfaVerifyPayload,
  MfaDisablePayload,
  RequestReactivationPayload,
  VerifyReactivationPayload,
  ForgetPasswordPayload,
  ConfirmEmailVerificationPayload,
  ConfirmPhoneVerificationPayload,
  LogoutAllSessionsPayload,
} from "@/features/shared/types/payloads/auth";

/* ================= PUBLIC ================= */

// POST /api/v2/auth/register
export async function register(
  payload: RegisterPayload,
): Promise<{ user: UserResponse }> {
  const { data } = await axios.post("/api/v2/auth/register", payload);
  return data;
}

// POST /api/v2/auth/login
export async function login(
  payload: LoginPayload,
): Promise<{ user: UserResponse; mfa_required?: boolean; mfa_temp_token?: string; factor_type?: string }> {
  const { data } = await axios.post("/api/v2/auth/login", payload);
  return data;
}

// POST /api/v2/auth/tokens/refresh
export async function refreshToken(payload: RefreshTokenPayload): Promise<{ access_token: string }> {
  const { data } = await axios.post("/api/v2/auth/tokens/refresh", payload);
  return data;
}

// POST /api/v2/auth/password-resets (request)
export async function forgetPassword(
  payload: ForgetPasswordPayload,
): Promise<void> {
  await axios.post("/api/v2/auth/password-resets", payload);
}

// PATCH /api/v2/auth/password-resets (reset with OTP)
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<void> {
  await axios.patch("/api/v2/auth/password-resets", {
    otp_code: payload.otpCode,
    new_password: payload.newPassword,
  });
}

/* ================= SESSION ================= */

// GET /api/v2/auth/sessions/me
export async function getCurrentSession(): Promise<UserResponse> {
  const { data } = await axios.get("/api/v2/auth/sessions/me");
  return data;
}

// GET /api/v2/auth/sessions
export async function getAllSessions(): Promise<{ sessions: any[] }> {
  const { data } = await axios.get("/api/v2/auth/sessions");
  return data;
}

// DELETE /api/v2/auth/sessions/me (logout current)
export async function logout(): Promise<void> {
  await axios.delete("/api/v2/auth/sessions/me");
}

// DELETE /api/v2/auth/sessions (logout all)
export async function logoutAllSessions(
  payload: LogoutAllSessionsPayload,
): Promise<void> {
  await axios.delete("/api/v2/auth/sessions", {
    data: { keep_current: payload.keepCurrent },
  });
}

// DELETE /api/v2/auth/sessions/{id}
export async function revokeSession(sessionId: string): Promise<void> {
  await axios.delete(`/api/v2/auth/sessions/${sessionId}`);
}

/* ================= MFA ================= */

// GET /api/v2/auth/mfa
export async function getMfa(): Promise<{ mfa_enabled: boolean; factor_type?: string; setup_pending?: boolean; secret_key?: string; qr_code_url?: string; expires_at?: Date; message?: string; setup_available?: boolean; supported_factors?: string[] }> {
  const { data } = await axios.get("/api/v2/auth/mfa");
  return data;
}

// POST /api/v2/auth/mfa (enable)
export async function enableMfa(payload: { factor_type: string }): Promise<{ secret_key: string; qr_code_url: string; backup_codes?: string[]; expires_in?: number }> {
  const { data } = await axios.post("/api/v2/auth/mfa", payload);
  return data;
}

// PATCH /api/v2/auth/mfa (verify)
export async function verifyMfa(payload: { factor_type: string; code: string }): Promise<{ success?: boolean }> {
  const { data } = await axios.patch("/api/v2/auth/mfa", payload);
  return data;
}

// DELETE /api/v2/auth/mfa (disable)
export async function disableMfa(payload: { factor_type: string; code: string }): Promise<{ success?: boolean }> {
  const { data } = await axios.delete("/api/v2/auth/mfa", { data: payload });
  return data;
}

/* ================= OTP ================= */

// POST /api/v2/auth/otps (send generic)
export async function requestOtp(payload: OtpRequestPayload): Promise<void> {
  await axios.post("/api/v2/auth/otps", payload);
}

// PATCH /api/v2/auth/otps/resend (resend)
export async function resendOtp(payload: OtpRequestPayload): Promise<void> {
  await axios.patch("/api/v2/auth/otps/resend", payload);
}

// PATCH /api/v2/auth/otps/verify (verify)
export async function verifyOtp(payload: OtpVerifyPayload): Promise<void> {
  await axios.patch("/api/v2/auth/otps/verify", payload);
}

/* ================= PASSWORD ================= */

// POST /api/v2/auth/password-checks (verify)
export async function verifyPassword(payload: {
  password: string;
}): Promise<{ valid: boolean }> {
  const { data } = await axios.post("/api/v2/auth/password-checks", payload);
  return data;
}

// PATCH /api/v2/auth/password (change)
export async function changePasswordV2(payload: {
  old_password: string;
  new_password: string;
}): Promise<void> {
  await axios.patch("/api/v2/auth/password", payload);
}

/* ================= EMAIL ================= */

// POST /api/v2/auth/emails/verifications (send)
export async function requestEmailVerification(payload: {
  email?: string;
}): Promise<{ message: string; otp_expires_in?: number }> {
  const { data } = await axios.post("/api/v2/auth/emails/verifications", payload);
  return data;
}

// GET /api/v2/auth/emails (check pending)
export async function getPendingEmailChange(): Promise<{
  pending_email: string | null;
  has_pending: boolean;
}> {
  const { data } = await axios.get("/api/v2/auth/emails");
  return data;
}

// PATCH /api/v2/auth/emails/verifications (verify)
export async function confirmEmailVerification(payload: {
  otp_code: string;
}): Promise<{ message: string; old_email?: string; new_email?: string }> {
  const { data } = await axios.patch("/api/v2/auth/emails/verifications", payload);
  return data;
}

// PATCH /api/v2/auth/emails (change - initiates verification)
export async function changeEmailV2(payload: {
  new_email: string;
  password: string;
}): Promise<{ message: string; pending_email?: string }> {
  const { data } = await axios.patch("/api/v2/auth/emails", payload);
  return data;
}

// DELETE /api/v2/auth/emails (cancel pending)
export async function cancelPendingEmailChange(): Promise<void> {
  await axios.delete("/api/v2/auth/emails");
}

/* ================= PHONE ================= */

// POST /api/v2/auth/phones/verifications (send)
export async function requestPhoneVerification(payload: {
  phone?: string;
}): Promise<{ message: string; otp_expires_in?: number }> {
  const { data } = await axios.post("/api/v2/auth/phones/verifications", payload);
  return data;
}

// GET /api/v2/auth/phones (check pending)
export async function getPendingPhoneChange(): Promise<{
  pending_phone: string | null;
  has_pending: boolean;
}> {
  const { data } = await axios.get("/api/v2/auth/phones");
  return data;
}

// PATCH /api/v2/auth/phones/verifications (verify)
export async function confirmPhoneVerification(payload: {
  otp_code: string;
}): Promise<{ message: string; old_phone?: string; new_phone?: string }> {
  const { data } = await axios.patch("/api/v2/auth/phones/verifications", payload);
  return data;
}

// PATCH /api/v2/auth/phones (change - initiates verification)
export async function changePhoneV2(payload: {
  new_phone: string;
  password: string;
}): Promise<{ message: string; pending_phone?: string }> {
  const { data } = await axios.patch("/api/v2/auth/phones", payload);
  return data;
}

// DELETE /api/v2/auth/phones (cancel pending)
export async function cancelPendingPhoneChange(): Promise<void> {
  await axios.delete("/api/v2/auth/phones");
}

/* ================= REACTIVATION ================= */

// POST /api/v2/auth/reactivations (request)
export async function requestReactivation(
  payload: RequestReactivationPayload,
): Promise<void> {
  await axios.post("/api/v2/auth/reactivations", payload);
}

// PATCH /api/v2/auth/reactivations (verify & reactivate)
export async function verifyReactivation(
  payload: VerifyReactivationPayload,
): Promise<void> {
  await axios.patch("/api/v2/auth/reactivations", payload);
}
