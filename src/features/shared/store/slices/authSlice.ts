import { createSlice } from "@reduxjs/toolkit";
import * as api from "@/features/shared/lib/api/auth";
import { createAppThunk } from "@/features/shared/utils/createThunk";
import { UserResponse } from "@/features/shared/types/responses/user";
import {
  RegisterPayload,
  LoginPayload,
  OtpVerifyPayload,
  ChangePasswordPayload,
  ResetPasswordPayload,
  RequestEmailVerificationPayload,
  ConfirmEmailVerificationPayload,
  RequestPhoneVerificationPayload,
  ConfirmPhoneVerificationPayload,
  OtpResendPayload,
  MfaEnablePayload,
  MfaVerifyPayload,
  MfaDisablePayload,
  LogoutAllSessionsPayload,
} from "@/features/shared/types/payloads/auth";

/* ================= STATE ================= */

export interface AuthState {
  user: UserResponse | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  success: string | null;
  pendingMfa?: {
    mfa_required: boolean;
    mfa_temp_token: string;
    factor_type: string;
  } | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  success: null,
  pendingMfa: null,
};

// Public
export const registerUser = createAppThunk<
  { user: UserResponse },
  RegisterPayload
>("auth/register", api.register);

export const loginUser = createAppThunk<
  { user?: UserResponse; mfa_required?: boolean; mfa_temp_token?: string; factor_type?: string },
  LoginPayload
>("auth/login", api.login);

export const forgetPassword = createAppThunk<void, { email: string }>(
  "auth/forget-password",
  api.forgetPassword,
);

export const resetPassword = createAppThunk<void, ResetPasswordPayload>(
  "auth/reset-password",
  (payload) => api.resetPassword(payload),
);

// Session
export const logoutUser = createAppThunk<void>("auth/logout", api.logout);
export const logoutAll = createAppThunk<void, { keepCurrent?: boolean }>(
  "auth/logout-all",
  (payload) => api.logoutAllSessions(payload),
);

// Password
export const verifyPassword = createAppThunk<
  { valid: boolean },
  { password: string }
>("auth/verify-password", api.verifyPassword);

export const changePassword = createAppThunk<void, ChangePasswordPayload>(
  "auth/change-password",
  (payload) => api.changePasswordV2({ old_password: payload.oldPassword, new_password: payload.newPassword }),
);

// Me
export const getMe = createAppThunk<UserResponse>("auth/me", api.getCurrentSession);

// Email
export const requestEmailVerification = createAppThunk<
  { message: string; otp_expires_in?: number },
  RequestEmailVerificationPayload
>("auth/verify-email/request", (payload) => api.requestEmailVerification(payload));

export const confirmEmailVerification = createAppThunk<
  { message: string; old_email?: string; new_email?: string },
  ConfirmEmailVerificationPayload
>("auth/verify-email/confirm", (payload) => api.confirmEmailVerification({ otp_code: payload.otpCode }));

// Phone
export const requestPhoneVerification = createAppThunk<
  { message: string; otp_expires_in?: number },
  RequestPhoneVerificationPayload
>("auth/verify-phone/request", (payload) => api.requestPhoneVerification(payload));

export const confirmPhoneVerification = createAppThunk<
  { message: string; old_phone?: string; new_phone?: string },
  ConfirmPhoneVerificationPayload
>("auth/verify-phone/confirm", (payload) => api.confirmPhoneVerification({ otp_code: payload.otpCode }));

// OTP
export const requestOtp = createAppThunk<void, { otpType: string }>(
  "auth/otp-request",
  api.requestOtp,
);

export const resendOtp = createAppThunk<void, { otpType: string }>(
  "auth/otp-resend",
  api.resendOtp,
);

export const verifyOtp = createAppThunk<void, OtpVerifyPayload>(
  "auth/otp-verify",
  api.verifyOtp,
);

// MFA
export const getMfa = createAppThunk(
  "auth/mfa-get",
  () => api.getMfa()
);

export const enableMfa = createAppThunk<
  { secret_key: string; qr_code_url: string; backup_codes?: string[]; expires_in?: number },
  { factor_type: string }
>("auth/mfa-enable", (payload) => api.enableMfa(payload));

export const verifyMfa = createAppThunk<{ success?: boolean }, { factor_type: string; code: string }>(
  "auth/mfa-verify",
  (payload) => api.verifyMfa(payload)
);

export const disableMfa = createAppThunk<{ success?: boolean }, { factor_type: string; code: string }>(
  "auth/mfa-disable",
  (payload) => api.disableMfa(payload)
);

// Password change
// (Already defined above)

// Email/Phone Change - requires password for verification flow
export const changeEmail = createAppThunk<
  { message: string; pending_email?: string },
  { newEmail: string; password: string }
>(
  "auth/change-email",
  (payload) => api.changeEmailV2({ new_email: payload.newEmail, password: payload.password })
);

export const changePhone = createAppThunk<
  { message: string; pending_phone?: string },
  { newPhone: string; password: string }
>(
  "auth/change-phone",
  (payload) => api.changePhoneV2({ new_phone: payload.newPhone, password: payload.password })
);

/* ================= SLICE ================= */

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearSuccess(state) {
      state.success = null;
    },
    // Action to set user directly
    setUser(state, action) {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    // Action to clear user
    clearUser(state) {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    const thunks = [
      registerUser,
      loginUser,
      forgetPassword,
      resetPassword,
      logoutAll,
      verifyPassword,
      changePassword,
      getMe,
      requestEmailVerification,
      confirmEmailVerification,
      changeEmail,
      requestPhoneVerification,
      confirmPhoneVerification,
      changePhone,
      requestOtp,
      resendOtp,
      verifyOtp,
      getMfa,
      enableMfa,
      verifyMfa,
      disableMfa,
    ];

    thunks.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
          state.error = null;
          state.success = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.loading = false;
          const prefix = thunk.typePrefix;

          // Helper to extract user despite potential nesting
          const extractUser = (payload: any): UserResponse | null => {
            if (!payload) return null;
            if (payload.user) return payload.user;
            if (payload.data) return payload.data;
            if (payload.id && payload.email) return payload; // direct object
            return null;
          };

          // Handle user population after login/register
          if (["auth/login", "auth/register"].includes(prefix)) {
            const payload = action.payload as any;
            
            // If MFA required, don't set user yet - just store the pending MFA data
            if (payload.mfa_required && payload.mfa_temp_token) {
              state.pendingMfa = {
                mfa_required: true,
                mfa_temp_token: payload.mfa_temp_token,
                factor_type: payload.factor_type,
              };
              return;
            }
            
            const user = extractUser(action.payload);
            if (user) {
              state.user = user;
              state.isAuthenticated = true;
            }
          }

          // Handle 'me' thunks
          if (prefix === "auth/me") {
            const user = extractUser(action.payload);
            if (user) {
              state.user = user;
              state.isAuthenticated = true;
            }
          }

          state.success = "Operation successful";
        })
        .addCase(thunk.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload?.message ?? "Operation failed";
        });
    });

    // Handle logout
    builder
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.success = "Logged out successfully";
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message ?? "Logout failed";
      });
  },
});

export const { clearError, clearSuccess, setUser, clearUser } =
  authSlice.actions;
export default authSlice.reducer;
