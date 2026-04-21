"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useTranslations } from "next-intl";
import axios from "@/lib/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const { login: reduxLogin, loading, error, user } = useAuth();
  const t = useTranslations("AuthPages.login");
  const tNav = useTranslations("Navigation");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);

  // MFA state
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaTempToken, setMfaTempToken] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaLoading, setMfaLoading] = useState(false);
  const [mfaError, setMfaError] = useState("");

  // Deactivation/Reactivation state
  const [isDeactivated, setIsDeactivated] = useState(false);
  const [reactivateLoading, setReactivateLoading] = useState(false);
  const [reactivateStep, setReactivateStep] = useState<string>("email");
  const [reactivateOtp, setReactivateOtp] = useState("");

  useEffect(() => {
    if (user) {
      router.replace("/profile");
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMfaError("");
    try {
      const result = await reduxLogin({ email, password });
      
      // Check if MFA is required
      if (result && result.mfa_required && result.mfa_temp_token) {
        setMfaRequired(true);
        setMfaTempToken(result.mfa_temp_token);
        return;
      }
      
      router.replace("/profile");
    } catch (err: any) {
      const errorMsg = err.message || "";
      const errorData = err.response?.data;
      
      // Check if account is deactivated (both from parsed error and axios response)
      const isDeactivatedAccount = errorMsg.includes("ACCOUNT_DEACTIVATED") || 
        errorMsg.toLowerCase().includes("deactivated") ||
        errorData?.error === "ACCOUNT_DEACTIVATED" || 
        errorData?.can_reactivate === true;
      
      if (isDeactivatedAccount) {
        setIsDeactivated(true);
      } else {
        console.log("[LoginPage] Login catch block - error:", err);
      }
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaError("");
    setMfaLoading(true);
    
    try {
      await axios.post("/api/v2/auth/mfa/verify", {
        mfa_temp_token: mfaTempToken,
        code: mfaCode,
      });
      
      // Success - reload to get fresh user state
      window.location.reload();
    } catch (err: any) {
      setMfaError(err.response?.data?.error || "Invalid verification code");
    } finally {
      setMfaLoading(false);
    }
  };

  const handleSkipMfa = () => {
    setMfaRequired(false);
    setMfaTempToken("");
    setMfaCode("");
  };

  const handleReactivationRequest = async () => {
    setReactivateLoading(true);
    try {
      await axios.post("/api/v2/auth/reactivations", { email });
      setReactivateStep("otp");
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || "Failed to send OTP";
      console.error("Reactivation request error:", msg);
    } finally {
      setReactivateLoading(false);
    }
  };

  const handleReactivationVerify = async () => {
    setReactivateLoading(true);
    try {
      const response = await axios.patch("/api/v2/auth/reactivations", { email, otp_code: reactivateOtp });
      if (response.data.requires_login) {
        setReactivateStep("success");
        // Auto login after reactivation
        setTimeout(async () => {
          try {
            await reduxLogin({ email, password });
            router.replace("/profile");
          } catch (loginErr) {
            console.error("Auto login failed after reactivation:", loginErr);
          }
        }, 1500);
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || "Invalid OTP";
      console.error("Reactivation verify error:", msg);
    } finally {
      setReactivateLoading(false);
    }
  };

  const handleReactivateClose = () => {
    setIsDeactivated(false);
    setReactivateStep("email");
    setReactivateOtp("");
  };

  return (
    <div className="flex items-center justify-center px-4 py-4 bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-950 dark:via-blue-950 dark:to-indigo-950">
      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in-up">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-3"
          >
            <div className="w-14 h-14 bg-linear-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
              <span className="text-white font-bold text-2xl">V</span>
            </div>
          </Link>
          <h1 className="mt-6 text-3xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            {t("title")}
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            {t("subtitle")}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-blue-500/10 p-8 border border-blue-100 dark:border-blue-900/50 animate-fade-in-up delay-100">
          {(isDeactivated || error?.includes("deactivated")) && reactivateStep !== "success" ? (
            <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
              <p className="text-sm text-amber-600 dark:text-amber-400 flex items-center gap-2 mb-3">
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                {t("accountDeactivated") || "Your account is deactivated. Please reactivate to continue."}
              </p>
              {reactivateStep === "email" && (
                <Button onClick={handleReactivationRequest} disabled={reactivateLoading} className="w-full">
                  {reactivateLoading ? t("sending") : t("requestReactivation") || "Reactivate Account"}
                </Button>
              )}
              {reactivateStep === "otp" && (
                <div className="space-y-3">
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter OTP"
                    value={reactivateOtp}
                    onChange={(e) => setReactivateOtp(e.target.value.replace(/\D/g, ""))}
                    maxLength={6}
                  />
                  <Button onClick={handleReactivationVerify} disabled={reactivateLoading || reactivateOtp.length !== 6} className="w-full">
                    {reactivateLoading ? t("verifying") : t("verifyReactivation") || "Verify & Reactivate"}
                  </Button>
                </div>
              )}
              {reactivateStep === "success" && (
                <p className="text-sm text-green-600">{t("reactivationSuccess") || "Account reactivated!"}</p>
              )}
            </div>
          ) : error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                <svg
                  className="w-5 h-5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {error}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300"
              >
                {t("email")}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300"
              >
                {t("password")}
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                  {t("rememberMe")}
                </span>
              </label>
              <Link
                href="/auth/forget-password"
                className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                {t("forgotPassword")}
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  {t("signingIn")}
                </>
              ) : (
                t("signIn")
              )}
            </button>
          </form>

          {/* MFA Verification Form */}
          {mfaRequired && (
            <form onSubmit={handleMfaSubmit} className="space-y-5 animate-fade-in">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span className="font-semibold">{t("twoFactorCode") || "Two-Factor Authentication"}</span>
                </div>
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  {t("twoFactorDesc") || "Enter the 6-digit code from your authenticator app"}
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="mfaCode" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {t("verificationCode") || "Verification Code"}
                </label>
                <input
                  id="mfaCode"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-center text-2xl tracking-widest font-mono"
                  placeholder="000000"
                  autoComplete="one-time-code"
                />
              </div>

              {mfaError && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                  <p className="text-sm text-red-600 dark:text-red-400">{mfaError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={mfaLoading || mfaCode.length !== 6}
                className="w-full px-4 py-3 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {mfaLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    {t("verifying") || "Verifying..."}
                  </>
                ) : (
                  t("verify") || "Verify"
                )}
              </button>

              <button
                type="button"
                onClick={handleSkipMfa}
                className="w-full text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                {t("useAnotherMethod") || "Use different login method"}
              </button>
            </form>
          )}

          <div className="mt-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              {t("noAccount")}{" "}
              <Link
                href="/auth/register"
                className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                {t("createAccount")}
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-500">
          © 2026 VibeCoding. {tNav("allRightsReserved")}
        </p>
      </div>
    </div>
  );
}
