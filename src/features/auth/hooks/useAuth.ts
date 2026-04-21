// src/hooks/useAuth.ts - Redux only, no Context

import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import * as authActions from "@/features/shared/store/slices/authSlice";
import { useToast } from "@/features/shared/components/providers/ToastProvider";
import axios from "@/features/shared/lib/client";
import {
  LoginPayload,
  RegisterPayload,
  ForgetPasswordPayload,
  ResetPasswordPayload,
  VerifyPasswordPayload,
  ChangePasswordPayload,
  ChangeEmailPayload,
  ChangePhonePayload,
  OtpRequestPayload,
  OtpResendPayload,
  OtpVerifyPayload,
  MfaEnablePayload,
  MfaVerifyPayload,
  MfaDisablePayload,
  ConfirmEmailVerificationPayload,
  ConfirmPhoneVerificationPayload,
  RequestEmailVerificationPayload,
  RequestPhoneVerificationPayload,
} from "@/features/shared/types/payloads/auth";

export function useAuth() {
  const dispatch = useDispatch<AppDispatch>();
  const authState = useSelector((state: RootState) => state.auth);
  const { showToast } = useToast();

  // Public endpoints
  const register = useCallback(
    async (payload: RegisterPayload) => {
      try {
        const result = await dispatch(
          authActions.registerUser(payload),
        ).unwrap();
        showToast("Account created! Welcome to VibeCoding.", "success");
        return result;
      } catch (error: any) {
        showToast(error.message || "Registration failed", "error");
        throw error;
      }
    },
    [dispatch, showToast],
  );

  const login = useCallback(
    async (payload: LoginPayload) => {
      try {
        const result = await dispatch(authActions.loginUser(payload)).unwrap();
        
        // Check if MFA is required
        if (result.mfa_required) {
          return result;
        }
        
        // Normal login - user exists
        showToast(`Welcome back, ${result.user.username}!`, "success");
        return result;
      } catch (error: unknown) {
        let errorMessage = "Login failed";
        if (error && typeof error === "object") {
          const err = error as {
            message?: string;
            response?: { data?: { error?: string } };
          };
          errorMessage =
            err.message || err.response?.data?.error || "Login failed";
        }
        showToast(errorMessage, "error");
        throw error;
      }
    },
    [dispatch, showToast],
  );

  const forgetPassword = useCallback(
    (payload: ForgetPasswordPayload) =>
      dispatch(
        authActions.forgetPassword(payload as { email: string }),
      ).unwrap(),
    [dispatch],
  );

  const resetPassword = useCallback(
    (payload: ResetPasswordPayload) =>
      dispatch(authActions.resetPassword(payload)).unwrap(),
    [dispatch],
  );

  // Logout - server clears cookies, Redux clears state
  const logout = useCallback(async () => {
    try {
      await axios.delete("/api/v2/auth/sessions/me");
      await dispatch(authActions.logoutUser()).unwrap();
    } catch (error: unknown) {
      // Safely extract error information
      let errorStatus: number | undefined;
      let errorMessage = "Unknown error";

      if (error && typeof error === "object") {
        const err = error as {
          response?: { status?: number };
          message?: string;
        };
        errorStatus = err.response?.status;
        errorMessage = err.message || JSON.stringify(error);
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      // Only log actual errors (not 401 or network errors)
      const is401 = errorStatus === 401;
      const isNetworkError = errorStatus === undefined;

      if (!isNetworkError && !is401) {
        console.error("Logout error:", errorMessage);
      }
      // Still clear Redux state
      dispatch(authActions.clearUser());
    }
  }, [dispatch]);

  const logoutAll = useCallback(
    (payload: { keepCurrent?: boolean }) =>
      dispatch(authActions.logoutAll(payload)).unwrap(),
    [dispatch],
  );

  const verifyPassword = useCallback(
    (payload: VerifyPasswordPayload) =>
      dispatch(authActions.verifyPassword(payload)).unwrap(),
    [dispatch],
  );

  const changePassword = useCallback(
    (payload: ChangePasswordPayload) =>
      dispatch(authActions.changePassword(payload)).unwrap(),
    [dispatch],
  );

  const getMe = useCallback(
    () => dispatch(authActions.getMe()).unwrap(),
    [dispatch],
  );

  const changeEmail = useCallback(
    (payload: ChangeEmailPayload) =>
      dispatch(authActions.changeEmail(payload)).unwrap(),
    [dispatch],
  );

  const requestEmailVerification = useCallback(
    (payload: RequestEmailVerificationPayload) =>
      dispatch(authActions.requestEmailVerification(payload)).unwrap(),
    [dispatch],
  );

  const confirmEmailVerification = useCallback(
    (payload: ConfirmEmailVerificationPayload) =>
      dispatch(authActions.confirmEmailVerification(payload)).unwrap(),
    [dispatch],
  );

  const changePhone = useCallback(
    (payload: ChangePhonePayload) =>
      dispatch(authActions.changePhone(payload)).unwrap(),
    [dispatch],
  );

  const requestPhoneVerification = useCallback(
    (payload: RequestPhoneVerificationPayload) =>
      dispatch(authActions.requestPhoneVerification(payload)).unwrap(),
    [dispatch],
  );

  const confirmPhoneVerification = useCallback(
    (payload: ConfirmPhoneVerificationPayload) =>
      dispatch(authActions.confirmPhoneVerification(payload)).unwrap(),
    [dispatch],
  );

  // OTP endpoints
  const requestOtp = useCallback(
    (payload: OtpRequestPayload) =>
      dispatch(authActions.requestOtp(payload)).unwrap(),
    [dispatch],
  );

  const resendOtp = useCallback(
    (payload: OtpResendPayload) =>
      dispatch(authActions.resendOtp(payload)).unwrap(),
    [dispatch],
  );

  const verifyOtp = useCallback(
    (payload: OtpVerifyPayload) =>
      dispatch(authActions.verifyOtp(payload)).unwrap(),
    [dispatch],
  );

  // MFA endpoints
  const getMFA = useCallback(
    () => dispatch(authActions.getMfa()).unwrap(),
    [dispatch],
  );

  const enableMFA = useCallback(
    (payload: { factor_type: string }) =>
      dispatch(authActions.enableMfa(payload)).unwrap(),
    [dispatch],
  );

  const verifyMFA = useCallback(
    (payload: { factor_type: string; code: string }) =>
      dispatch(authActions.verifyMfa(payload)).unwrap(),
    [dispatch],
  );

  const disableMFA = useCallback(
    (payload: { factor_type: string; code: string }) =>
      dispatch(authActions.disableMfa(payload)).unwrap(),
    [dispatch],
  );

  return {
    // State from Redux
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    loading: authState.loading,
    error: authState.error,
    success: authState.success,
    // Actions
    register,
    login,
    logout,
    logoutAll,
    forgetPassword,
    resetPassword,
    verifyPassword,
    changePassword,
    getMe,
    changeEmail,
    requestEmailVerification,
    confirmEmailVerification,
    changePhone,
    requestPhoneVerification,
    confirmPhoneVerification,
    requestOtp,
    resendOtp,
    verifyOtp,
    getMFA,
    enableMFA,
    verifyMFA,
    disableMFA,
    // Helper actions
    clearError: () => dispatch(authActions.clearError()),
    clearSuccess: () => dispatch(authActions.clearSuccess()),
  };
}
