"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserResponse } from "@/types/responses/user";
import { useProfile } from "@/hooks/useProfile";
import * as profileApi from "@/lib/api/profile";
import axios from "@/lib/client";
import {
  Facebook,
  Twitter,
  Linkedin,
  Github,
  Instagram,
  Youtube,
  Globe,
  CheckCircle2,
  XCircle,
} from "lucide-react";

export default function SettingsAccountPage() {
  const router = useRouter();
  const { user, getMe, loading, error, clearError, changeEmail, changePhone, logout } = useAuth();
  const t = useTranslations("Settings.account");
  const tCommon = useTranslations("Common");

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
  });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [deactivatePassword, setDeactivatePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const { profile, getProfile, patchProfile: updateProfileMeta } = useProfile();
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({});
  const [isSavingSocial, setIsSavingSocial] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);
  const requestedUserRef = useRef(false);
  const requestedProfileRef = useRef(false);

  useEffect(() => {
    if (!user) {
      if (!requestedUserRef.current) {
        requestedUserRef.current = true;
        void getMe().catch(() => {
          requestedUserRef.current = false;
        });
      }
    } else {
      requestedUserRef.current = false;
      setFormData({
        username: user.username || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }

    if (!profile) {
      if (!requestedProfileRef.current) {
        requestedProfileRef.current = true;
        void getProfile().catch(() => {
          requestedProfileRef.current = false;
        });
      }
    } else {
      requestedProfileRef.current = false;
      setSocialLinks(profile.social_links_json || {});
    }
  }, [user, profile, getMe, getProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      if (formData.email !== user?.email) {
        await changeEmail({ newEmail: formData.email });
      }
      if (formData.phone !== user?.phone) {
        await changePhone({ newPhone: formData.phone });
      }
      setLocalSuccess(tCommon("saveSuccess") || "Changes saved");
    } catch (err: any) {
      setLocalError(err.message || "Failed to update account info");
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== user?.username) {
      return;
    }

    setIsDeleting(true);
    try {
      await logout();
      await axios.delete("/api/v2/users/me");
      router.push("/register");
    } catch (err: any) {
      setLocalError(err.message || "Failed to delete account");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeactivateAccount = async () => {
    setIsDeactivating(true);
    setLocalError(null);
    try {
      await axios.post("/api/v2/auth/deactivate-account", { password: deactivatePassword });
      await logout();
      router.push("/auth/login?notice=deactivated");
    } catch (err: any) {
      setLocalError(err.response?.data?.error || err.message || "Failed to deactivate account");
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleSocialLinkChange = (key: string, value: string) => {
    setSocialLinks((prev) => ({ ...prev, [key]: value }));
  };

  const saveSocialLinks = async () => {
    setIsSavingSocial(true);
    try {
      await profileApi.updateSocialLinks({ socialLinksJSON: socialLinks });
      setLocalSuccess(t("saveSuccess") || "Social links updated");
    } catch (err: any) {
      setLocalError(err.message || "Failed to update social links");
    } finally {
      setIsSavingSocial(false);
    }
  };

  const handleRequestVerification = async () => {
    try {
      if (profile?.id) {
        await profileApi.verifyProfile(profile.id, { is_verified: false, verification_note: "Request from user" });
        setLocalSuccess("Verification request sent");
      }
    } catch (err: any) {
      setLocalError(err.message || "Failed to send verification request");
    }
  };

  if (loading && !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {(error || localError) && (
        <Alert variant="destructive">
          <AlertDescription>{error || localError}</AlertDescription>
        </Alert>
      )}

      {localSuccess && (
        <Alert className="border-green-500 bg-green-50 dark:bg-green-900/20">
          <AlertDescription className="text-green-600 dark:text-green-400">
            {localSuccess}
          </AlertDescription>
        </Alert>
      )}

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("accountInfo")}</CardTitle>
          <CardDescription>{t("accountInfoDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="username">{t("username")}</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  disabled
                />
                <p className="text-sm text-gray-500">{t("usernameHelp")}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t("email")}</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t("phone")}</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="+1234567890"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={loading}>
                {loading ? tCommon("saving") : tCommon("save")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Separator />

      {/* Social Links */}
      <Card>
        <CardHeader>
          <CardTitle>{t("socialLinks")}</CardTitle>
          <CardDescription>{t("socialLinksDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Facebook className="w-4 h-4 text-blue-600" />
                {t("facebook")}
              </Label>
              <Input
                value={socialLinks.facebook || ""}
                onChange={(e) => handleSocialLinkChange("facebook", e.target.value)}
                placeholder="https://facebook.com/..."
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Twitter className="w-4 h-4 text-sky-500" />
                {t("twitter")}
              </Label>
              <Input
                value={socialLinks.twitter || ""}
                onChange={(e) => handleSocialLinkChange("twitter", e.target.value)}
                placeholder="https://twitter.com/..."
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Linkedin className="w-4 h-4 text-blue-700" />
                {t("linkedin")}
              </Label>
              <Input
                value={socialLinks.linkedin || ""}
                onChange={(e) => handleSocialLinkChange("linkedin", e.target.value)}
                placeholder="https://linkedin.com/in/..."
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Github className="w-4 h-4" />
                {t("github")}
              </Label>
              <Input
                value={socialLinks.github || ""}
                onChange={(e) => handleSocialLinkChange("github", e.target.value)}
                placeholder="https://github.com/..."
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Instagram className="w-4 h-4 text-pink-600" />
                {t("instagram")}
              </Label>
              <Input
                value={socialLinks.instagram || ""}
                onChange={(e) => handleSocialLinkChange("instagram", e.target.value)}
                placeholder="https://instagram.com/..."
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Youtube className="w-4 h-4 text-red-600" />
                {t("youtube")}
              </Label>
              <Input
                value={socialLinks.youtube || ""}
                onChange={(e) => handleSocialLinkChange("youtube", e.target.value)}
                placeholder="https://youtube.com/c/..."
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={saveSocialLinks} disabled={isSavingSocial}>
              {isSavingSocial ? tCommon("saving") : tCommon("save")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Account Verification */}
      <Card>
        <CardHeader>
          <CardTitle>{t("verification")}</CardTitle>
          <CardDescription>{t("verificationDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {profile?.is_verified ? (
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              ) : (
                <XCircle className="w-8 h-8 text-gray-300" />
              )}
              <div>
                <p className="font-medium">{t("verifiedStatus")}</p>
                <Badge variant={profile?.is_verified ? "default" : "secondary"}>
                  {profile?.is_verified ? tCommon("verified") : tCommon("unverified")}
                </Badge>
              </div>
            </div>
            {!profile?.is_verified && (
              <Button onClick={handleRequestVerification} variant="outline">
                {t("requestVerification")}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Danger Zone */}
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-red-600">{t("dangerZone")}</CardTitle>
          <CardDescription>{t("dangerZoneDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            {t("deleteWarning")}
          </p>
          <div className="flex gap-4">
            <Dialog open={isDeactivateModalOpen} onOpenChange={setIsDeactivateModalOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">{t("deactivateAccount")}</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t("deactivateAccountTitle")}</DialogTitle>
                  <DialogDescription>{t("deactivateAccountDesc")}</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="deactivatePassword">{t("currentPassword")}</Label>
                    <Input
                      id="deactivatePassword"
                      type="password"
                      value={deactivatePassword}
                      onChange={(e) => setDeactivatePassword(e.target.value)}
                      placeholder={t("enterCurrentPassword") || "Enter current password"}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => { setIsDeactivateModalOpen(false); setDeactivatePassword(""); }}>
                    {tCommon("cancel")}
                  </Button>
                  <Button variant="destructive" onClick={handleDeactivateAccount} disabled={isDeactivating || !deactivatePassword}>
                    {isDeactivating ? tCommon("deactivating") : t("deactivate")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive">{t("deleteAccount")}</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t("deleteAccountTitle")}</DialogTitle>
                  <DialogDescription>{t("deleteAccountDesc")}</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {t("typeToConfirm")}{" "}
                    <span className="font-mono font-bold">{user?.username}</span>
                  </p>
                  <Input
                    placeholder={user?.username}
                    value={deleteConfirmation}
                    onChange={(e) => setDeleteConfirmation(e.target.value)}
                  />
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsDeleteModalOpen(false)}
                  >
                    {tCommon("cancel")}
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    disabled={deleteConfirmation !== user?.username || isDeleting}
                  >
                    {isDeleting ? tCommon("deleting") : tCommon("delete")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
