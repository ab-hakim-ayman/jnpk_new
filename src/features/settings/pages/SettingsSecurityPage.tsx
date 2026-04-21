"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye } from "lucide-react";
import Link from "next/link";
import * as authApi from "@/lib/api/auth";

interface MfaStatus {
  mfa_enabled: boolean;
  factor_type?: string;
  setup_pending?: boolean;
  secret_key?: string;
  qr_code_url?: string;
  expires_at?: string;
  backup_codes?: string[];
}

export default function SettingsSecurityPage() {
  const router = useRouter();
  const {
    user,
    loading: authLoading,
    changePassword,
    logout,
    changeEmail,
    changePhone,
  } = useAuth();
  const t = useTranslations("Settings.security");
  const tCommon = useTranslations("Common");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [mfaStatus, setMfaStatus] = useState<MfaStatus | null>(null);
  const [mfaLoading, setMfaLoading] = useState(false);
  const [mfaSetupOpen, setMfaSetupOpen] = useState(false);
  const [mfaDisableOpen, setMfaDisableOpen] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  const [emailChangeOpen, setEmailChangeOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailStep, setEmailStep] = useState<"input" | "otp" | "complete">("input");
  const [emailOtp, setEmailOtp] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [phoneChangeOpen, setPhoneChangeOpen] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [phoneStep, setPhoneStep] = useState<"input" | "otp" | "complete">("input");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phonePassword, setPhonePassword] = useState("");

  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetStep, setResetStep] = useState<"email" | "otp" | "complete">("email");

  const dataLoaded = useRef(false);

  useEffect(() => {
    if (authLoading || !user || dataLoaded.current) return;
    
    dataLoaded.current = true;
    
    const fetchData = async () => {
      setLoading(true);
      setMfaLoading(true);
      try {
        const mfaData = await authApi.getMfa();
        setMfaStatus(mfaData);
      } catch (err: any) {
        console.error("Error loading MFA data:", err?.response?.status || err.message);
        if (err?.response?.status === 401) {
          setMfaStatus({ mfa_enabled: false });
        }
      } finally {
        setLoading(false);
        setMfaLoading(false);
      }
    };

    fetchData();
  }, [authLoading, user]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError(t("passwordMismatch"));
      return;
    }

    if (newPassword.length < 6) {
      setError(t("passwordTooShort"));
      return;
    }

    setSaving(true);
    try {
      await changePassword({
        oldPassword: currentPassword,
        newPassword,
      });
      setSuccess(t("passwordChanged"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.message || t("passwordError"));
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutAll = async () => {
    router.push("/settings/sessions");
  };

  const handleResetPasswordRequest = async () => {
    setSaving(true);
    setError(null);
    try {
      await authApi.forgetPassword({ email: resetEmail });
      setResetStep("otp");
      setSuccess(t("otpSentToEmail") || "Verification code sent to your email");
    } catch (err: any) {
      setError(err.message || "Failed to send verification code");
    } finally {
      setSaving(false);
    }
  };

  const handleResetPasswordConfirm = async () => {
    setSaving(true);
    setError(null);

    if (resetNewPassword !== resetConfirmPassword) {
      setError(t("passwordMismatch"));
      setSaving(false);
      return;
    }

    if (resetNewPassword.length < 6) {
      setError(t("passwordTooShort"));
      setSaving(false);
      return;
    }

    try {
      await authApi.resetPassword({
        otpCode: resetOtp,
        newPassword: resetNewPassword,
      });
      setResetStep("complete");
      setSuccess(t("passwordChanged") || "Password reset successfully");
      setResetPasswordOpen(false);
    } catch (err: any) {
      setError(err.message || "Failed to reset password");
    } finally {
      setSaving(false);
    }
  };

  const handleResetPasswordClose = () => {
    setResetPasswordOpen(false);
    setResetEmail("");
    setResetOtp("");
    setResetNewPassword("");
    setResetConfirmPassword("");
    setResetStep("email");
    setError(null);
    setSuccess(null);
  };

  const handleVerifyEmail = async () => {
    setSaving(true);
    try {
      if (user?.email) {
        await authApi.requestEmailVerification({ email: user.email });
        setSuccess(t("emailOtpSent") || "OTP sent to your email");
        router.push("/auth/otp/email");
      }
    } catch (err: any) {
      setError(err.message || t("emailVerifyError") || "Failed to send OTP");
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyPhone = async () => {
    setSaving(true);
    try {
      if (user?.phone) {
        await authApi.requestPhoneVerification({ phone: user.phone });
        setSuccess(t("phoneOtpSent") || "OTP sent to your phone");
        router.push("/auth/otp/phone");
      }
    } catch (err: any) {
      setError(err.message || t("phoneVerifyError") || "Failed to send OTP");
    } finally {
      setSaving(false);
    }
  };

  const handleEmailChangeStart = async () => {
    setSaving(true);
    setError(null);
    try {
      await authApi.changeEmailV2({ new_email: newEmail, password: emailPassword });
      setEmailStep("otp");
      setSuccess(t("otpSentToNewEmail") || "Verification code sent to your new email");
    } catch (err: any) {
      setError(err.message || t("emailChangeError"));
    } finally {
      setSaving(false);
    }
  };

  const handleEmailVerify = async () => {
    setSaving(true);
    setError(null);
    try {
      await authApi.confirmEmailVerification({ otp_code: emailOtp });
      setEmailStep("complete");
      setSuccess(t("emailChanged") || "Email changed successfully");
    } catch (err: any) {
      setError(err.message || t("otpInvalid") || "Invalid or expired OTP");
    } finally {
      setSaving(false);
    }
  };

  const handleEmailChangeClose = () => {
    setEmailChangeOpen(false);
    setNewEmail("");
    setEmailPassword("");
    setEmailOtp("");
    setEmailStep("input");
    setError(null);
    setSuccess(null);
  };

  const handlePhoneChangeStart = async () => {
    setSaving(true);
    setError(null);
    try {
      await authApi.changePhoneV2({ new_phone: newPhone, password: phonePassword });
      setPhoneStep("otp");
      setSuccess(t("otpSentToNewPhone") || "Verification code sent to your new phone");
    } catch (err: any) {
      setError(err.message || t("phoneChangeError"));
    } finally {
      setSaving(false);
    }
  };

  const handlePhoneVerify = async () => {
    setSaving(true);
    setError(null);
    try {
      await authApi.confirmPhoneVerification({ otp_code: phoneOtp });
      setPhoneStep("complete");
      setSuccess(t("phoneChanged") || "Phone number changed successfully");
    } catch (err: any) {
      setError(err.message || t("otpInvalid") || "Invalid or expired OTP");
    } finally {
      setSaving(false);
    }
  };

  const handlePhoneChangeClose = () => {
    setPhoneChangeOpen(false);
    setNewPhone("");
    setPhonePassword("");
    setPhoneOtp("");
    setPhoneStep("input");
    setError(null);
    setSuccess(null);
  };

  const handleMfaSetup = async () => {
    setMfaLoading(true);
    setSetupError(null);
    try {
      const result = await authApi.enableMfa({ factor_type: "google_authenticator" });
      if (!result || !result.secret_key) {
        throw new Error(t("mfaSetupError") || "Failed to initialize MFA");
      }
      setMfaStatus({
        mfa_enabled: false,
        factor_type: "google_authenticator",
        setup_pending: true,
        secret_key: result.secret_key,
        qr_code_url: result.qr_code_url,
        backup_codes: result.backup_codes,
      });
      setMfaSetupOpen(true);
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || t("mfaSetupError");
      setSetupError(errorMsg);
    } finally {
      setMfaLoading(false);
    }
  };

  const handleMfaVerify = async () => {
    setMfaLoading(true);
    setSetupError(null);
    try {
      await authApi.verifyMfa({ factor_type: "google_authenticator", code: mfaCode });
      setMfaStatus({ ...mfaStatus!, mfa_enabled: true, setup_pending: false });
      setMfaSetupOpen(false);
      setMfaCode("");
      setSuccess(t("mfaEnabled"));
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || t("mfaVerifyError");
      setSetupError(errorMsg);
    } finally {
      setMfaLoading(false);
    }
  };

  const handleMfaDisable = async () => {
    setMfaLoading(true);
    setSetupError(null);
    try {
      await authApi.disableMfa({ factor_type: "google_authenticator", code: mfaCode });
      setMfaStatus({ ...mfaStatus!, mfa_enabled: false, factor_type: undefined });
      setMfaDisableOpen(false);
      setMfaCode("");
      setSuccess(t("mfaDisabled"));
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || t("mfaVerifyError");
      setSetupError(errorMsg);
    } finally {
      setMfaLoading(false);
    }
  };

  const handleMfaSwitch = async (checked: boolean) => {
    if (checked) {
      await handleMfaSetup();
    } else {
      setMfaDisableOpen(true);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-500 bg-green-50 dark:bg-green-900/20">
          <AlertDescription className="text-green-600 dark:text-green-400">
            {success}
          </AlertDescription>
        </Alert>
      )}

      {/* Password Change */}
      <Card>
        <CardHeader>
          <CardTitle>{t("changePassword")}</CardTitle>
          <CardDescription>{t("changePasswordDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">{t("currentPassword")}</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="newPassword">{t("newPassword")}</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t("confirmPassword")}</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? tCommon("saving") : tCommon("update")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Reset Password with OTP */}
      <Card>
        <CardHeader>
          <CardTitle>{t("resetPassword") || "Reset Password"}</CardTitle>
          <CardDescription>
            {t("resetPasswordDesc") || "Reset password using verification code"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {resetStep === "email" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="resetEmail">{t("email")}</Label>
                <Input
                  id="resetEmail"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="your@email.com"
                />
              </div>
              <div className="flex justify-end">
                <Button onClick={handleResetPasswordRequest} disabled={saving || !resetEmail}>
                  {saving ? tCommon("saving") : tCommon("sendCode") || "Send Code"}
                </Button>
              </div>
            </div>
          )}
          {resetStep === "otp" && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500">
                {t("otpSentTo") || "Verification code sent to"} {resetEmail}
              </p>
              <div className="space-y-2">
                <Label htmlFor="resetOtp">{t("otpCode") || "Verification Code"}</Label>
                <Input
                  id="resetOtp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="resetNewPassword">{t("newPassword")}</Label>
                <Input
                  id="resetNewPassword"
                  type="password"
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                  placeholder={t("enterNewPassword") || "Enter new password"}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="resetConfirmPassword">{t("confirmPassword")}</Label>
                <Input
                  id="resetConfirmPassword"
                  type="password"
                  value={resetConfirmPassword}
                  onChange={(e) => setResetConfirmPassword(e.target.value)}
                  placeholder={t("confirmNewPassword") || "Confirm new password"}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={handleResetPasswordClose}>
                  {tCommon("cancel")}
                </Button>
                <Button
                  onClick={handleResetPasswordConfirm}
                  disabled={saving || resetOtp.length !== 6 || !resetNewPassword}
                >
                  {saving ? tCommon("saving") : tCommon("reset") || "Reset Password"}
                </Button>
              </div>
            </div>
          )}
          {resetStep === "complete" && (
            <p className="text-green-600">{t("passwordResetSuccess") || "Password reset successfully!"}</p>
          )}
        </CardContent>
      </Card>

      <Separator />

      {/* Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sessions")}</CardTitle>
          <CardDescription>
            {t("sessionsDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/settings/sessions">
            <Button variant="outline">
              <Eye className="w-4 h-4 mr-2" />
              {t("manageSessions") || "Manage Sessions"}
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Separator />

      {/* Email */}
      <Card>
        <CardHeader>
          <CardTitle>{t("email")}</CardTitle>
          <CardDescription>{t("emailDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{user?.email}</p>
              <Badge
                variant={user?.is_email_verified ? "default" : "secondary"}
              >
                {user?.is_email_verified ? t("verified") : t("unverified")}
              </Badge>
            </div>
            <div className="flex gap-2">
              {!user?.is_email_verified && (
                <Button variant="outline" size="sm" onClick={handleVerifyEmail} disabled={saving}>
                  {t("verify") || "Verify"}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEmailChangeOpen(true)}
              >
                {t("change")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Phone */}
      <Card>
        <CardHeader>
          <CardTitle>{t("phone")}</CardTitle>
          <CardDescription>{t("phoneDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{user?.phone || t("notSet")}</p>
              {user?.phone && (
                <Badge
                  variant={user?.is_phone_verified ? "default" : "secondary"}
                >
                  {user?.is_phone_verified ? t("verified") : t("unverified")}
                </Badge>
              )}
            </div>
            <div className="flex gap-2">
              {user?.phone && !user?.is_phone_verified && (
                <Button variant="outline" size="sm" onClick={handleVerifyPhone} disabled={saving}>
                  {t("verify") || "Verify"}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPhoneChangeOpen(true)}
              >
                {t("change")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Two-Factor Authentication */}
      <Card>
        <CardHeader>
          <CardTitle>{t("twoFactor")}</CardTitle>
          <CardDescription>
            {t("twoFactorDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {mfaLoading && !mfaStatus ? (
            <div className="flex justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium">
                    {mfaStatus?.mfa_enabled ? t("mfaEnabled") : t("mfaDisabled")}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {mfaStatus?.mfa_enabled 
                      ? t("mfaStatus") 
                      : t("setupMfaDesc")
                    }
                  </p>
                </div>
              </div>
              <Switch
                checked={mfaStatus?.mfa_enabled || false}
                onCheckedChange={handleMfaSwitch}
                disabled={mfaLoading}
              />
            </div>
          )}

          {mfaStatus?.mfa_enabled && (
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{t("method") || "Method"}</p>
                  <p className="text-sm text-gray-500">
                    {mfaStatus?.factor_type === "totp" ? "Authenticator App" : mfaStatus?.factor_type}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMfaDisableOpen(true)}
                  disabled={mfaLoading}
                >
                  {t("disable") || "Disable"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* MFA Setup Dialog */}
      <Dialog open={mfaSetupOpen} onOpenChange={setMfaSetupOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("setupMfa")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {mfaStatus?.qr_code_url && (
              <div className="flex justify-center p-4 bg-white rounded-lg">
                <img 
                  src={mfaStatus.qr_code_url} 
                  alt="QR Code" 
                  className="w-48 h-48"
                />
              </div>
            )}
            <div className="text-center">
              <p className="text-sm text-gray-500">
                {t("setupMfaDesc")}
              </p>
              {mfaStatus?.secret_key && (
                <p className="mt-2 text-xs font-mono bg-gray-100 dark:bg-gray-800 p-2 rounded">
                  {mfaStatus.secret_key}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mfaCode">{t("enterCode")}</Label>
              <Input
                id="mfaCode"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                autoComplete="one-time-code"
              />
            </div>
            {setupError && (
              <p className="text-sm text-red-500">{setupError}</p>
            )}
            {mfaStatus?.backup_codes && !showBackupCodes && (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setShowBackupCodes(true)}
              >
                {t("showBackupCodes") || "Show Backup Codes"}
              </Button>
            )}
            {showBackupCodes && mfaStatus?.backup_codes && (
              <div className="space-y-2">
                <p className="text-sm font-medium">{t("backupCodes") || "Backup Codes"}</p>
                <div className="grid grid-cols-2 gap-2">
                  {mfaStatus.backup_codes.map((code, index) => (
                    <code key={index} className="text-xs font-mono bg-gray-100 dark:bg-gray-800 p-1 rounded">
                      {code}
                    </code>
                  ))}
                </div>
                <p className="text-xs text-yellow-600">
                  {t("backupCodesWarning") || "Save these codes in a safe place"}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setMfaSetupOpen(false);
                setMfaCode("");
                setMfaStatus(null);
                setShowBackupCodes(false);
              }}
            >
              {tCommon("cancel")}
            </Button>
            <Button
              onClick={handleMfaVerify}
              disabled={mfaLoading || mfaCode.length !== 6}
            >
              {mfaLoading ? tCommon("saving") : t("verify")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MFA Disable Dialog */}
      <Dialog open={mfaDisableOpen} onOpenChange={setMfaDisableOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("disableMfa") || "Disable Two-Factor Authentication"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-gray-500">
              {t("disableMfaConfirm") || "Enter your authenticator code to disable 2FA"}
            </p>
            <div className="space-y-2">
              <Label htmlFor="disableMfaCode">{t("enterCode")}</Label>
              <Input
                id="disableMfaCode"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                autoComplete="one-time-code"
              />
            </div>
            {setupError && (
              <p className="text-sm text-red-500">{setupError}</p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setMfaDisableOpen(false);
                setMfaCode("");
              }}
            >
              {tCommon("cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleMfaDisable}
              disabled={mfaLoading || mfaCode.length !== 6}
            >
              {mfaLoading ? tCommon("saving") : t("disable")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Change Dialog */}
      <Dialog open={emailChangeOpen} onOpenChange={(open) => { if (!open) handleEmailChangeClose(); setEmailChangeOpen(open); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {emailStep === "input" 
                ? t("changeEmail") 
                : emailStep === "otp"
                  ? t("verifyNewEmail")
                  : t("emailChanged")
              }
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {emailStep === "input" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="newEmail">{t("newEmail")}</Label>
                  <Input
                    id="newEmail"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="new@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emailPassword">{t("currentPassword")}</Label>
                  <Input
                    id="emailPassword"
                    type="password"
                    value={emailPassword}
                    onChange={(e) => setEmailPassword(e.target.value)}
                    placeholder={t("enterCurrentPassword") || "Enter current password"}
                  />
                </div>
              </>
            )}
            {emailStep === "otp" && (
              <>
                <p className="text-sm text-gray-500">
                  {t("otpSentTo") || "Verification code sent to"} {newEmail}
                </p>
                <div className="space-y-2">
                  <Label htmlFor="emailOtp">{t("otpCode") || "Verification Code"}</Label>
                  <Input
                    id="emailOtp"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={emailOtp}
                    onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    autoComplete="one-time-code"
                  />
                </div>
              </>
            )}
            {emailStep === "complete" && (
              <p className="text-sm text-green-600">
                {t("emailChangeSuccess") || "Your email has been changed. Please log in again."}
              </p>
            )}
          </div>
          <DialogFooter>
            {emailStep === "input" && (
              <>
                <Button variant="outline" onClick={handleEmailChangeClose}>
                  {tCommon("cancel")}
                </Button>
                <Button
                  onClick={handleEmailChangeStart}
                  disabled={saving || !newEmail || !emailPassword}
                >
                  {saving ? tCommon("saving") : tCommon("continue")}
                </Button>
              </>
            )}
            {emailStep === "otp" && (
              <>
                <Button variant="outline" onClick={handleEmailChangeClose}>
                  {tCommon("cancel")}
                </Button>
                <Button
                  onClick={handleEmailVerify}
                  disabled={saving || emailOtp.length !== 6}
                >
                  {saving ? tCommon("verifying") : t("verify")}
                </Button>
              </>
            )}
            {emailStep === "complete" && (
              <Button onClick={handleEmailChangeClose}>
                {tCommon("done")}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Phone Change Dialog */}
      <Dialog open={phoneChangeOpen} onOpenChange={(open) => { if (!open) handlePhoneChangeClose(); setPhoneChangeOpen(open); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {phoneStep === "input" 
                ? t("changePhone") 
                : phoneStep === "otp"
                  ? t("verifyNewPhone")
                  : t("phoneChanged")
              }
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {phoneStep === "input" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="newPhone">{t("newPhone")}</Label>
                  <Input
                    id="newPhone"
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+1234567890"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phonePassword">{t("currentPassword")}</Label>
                  <Input
                    id="phonePassword"
                    type="password"
                    value={phonePassword}
                    onChange={(e) => setPhonePassword(e.target.value)}
                    placeholder={t("enterCurrentPassword") || "Enter current password"}
                  />
                </div>
              </>
            )}
            {phoneStep === "otp" && (
              <>
                <p className="text-sm text-gray-500">
                  {t("otpSentTo") || "Verification code sent to"} {newPhone}
                </p>
                <div className="space-y-2">
                  <Label htmlFor="phoneOtp">{t("otpCode") || "Verification Code"}</Label>
                  <Input
                    id="phoneOtp"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={phoneOtp}
                    onChange={(e) => setPhoneOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    autoComplete="one-time-code"
                  />
                </div>
              </>
            )}
            {phoneStep === "complete" && (
              <p className="text-sm text-green-600">
                {t("phoneChangeSuccess") || "Your phone number has been changed. Please log in again."}
              </p>
            )}
          </div>
          <DialogFooter>
            {phoneStep === "input" && (
              <>
                <Button variant="outline" onClick={handlePhoneChangeClose}>
                  {tCommon("cancel")}
                </Button>
                <Button
                  onClick={handlePhoneChangeStart}
                  disabled={saving || !newPhone || !phonePassword}
                >
                  {saving ? tCommon("saving") : tCommon("continue")}
                </Button>
              </>
            )}
            {phoneStep === "otp" && (
              <>
                <Button variant="outline" onClick={handlePhoneChangeClose}>
                  {tCommon("cancel")}
                </Button>
                <Button
                  onClick={handlePhoneVerify}
                  disabled={saving || phoneOtp.length !== 6}
                >
                  {saving ? tCommon("verifying") : t("verify")}
                </Button>
              </>
            )}
            {phoneStep === "complete" && (
              <Button onClick={handlePhoneChangeClose}>
                {tCommon("done")}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}