"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import * as profileApi from "@/lib/api/profile";
import * as userApi from "@/lib/api/user";
import { ProfileResponse } from "@/types/responses/profile";
import { UserResponse } from "@/types/responses/user";

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user: currentUser, isAuthenticated } = useAuth();
  const t = useTranslations("Profile");
  const tCommon = useTranslations("Common");

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const username = params.username as string;
  const isOwner = currentUser?.username === username;
  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        // Try to get by username - we'll need to search profiles
        const profiles = await profileApi.getProfiles();
        const found = profiles.find(
          (p) => (p as any).username === username || p.user_id === username,
        );

        if (found) {
          setProfile(found);
        } else {
          // Try as direct ID
          try {
            const directProfile = await profileApi.getProfileById(username);
            setProfile(directProfile);
          } catch {
            setError(t("notFound"));
          }
        }
      } catch (err: any) {
        setError(err.message || t("notFound"));
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      fetchProfile();
    }
  }, [username]);

  const handleVerifyProfile = async () => {
    if (!profile) return;

    try {
      const updated = await profileApi.verifyProfile(profile.id, {
        is_verified: true,
        verification_note: "Verified by admin",
      });
      setProfile(updated);
    } catch (err: any) {
      console.error("Verify error:", err);
    }
  };

  const handleRemoveAvatar = async () => {
    if (!profile) return;

    try {
      const updated = await profileApi.removeProfileAvatar(profile.id);
      setProfile(updated);
    } catch (err: any) {
      console.error("Remove avatar error:", err);
    }
  };

  const handleRemoveCover = async () => {
    if (!profile) return;

    try {
      const updated = await profileApi.removeProfileCover(profile.id);
      setProfile(updated);
    } catch (err: any) {
      console.error("Remove cover error:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Alert variant="destructive" className="max-w-md">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Alert className="max-w-md">
          <AlertDescription>{t("notFound")}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Cover Image */}
      <div className="relative h-64 md:h-80 bg-linear-to-r from-blue-500 to-indigo-600">
        {profile.cover && (
          <img
            src={profile.cover}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        )}

        {/* Admin Actions */}
        {isAdmin && (
          <div className="absolute top-4 right-4 flex gap-2">
            <Button variant="secondary" size="sm" onClick={handleVerifyProfile}>
              {profile.is_verified ? t("unverify") : t("verify")}
            </Button>
            {profile.avatar && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleRemoveAvatar}
              >
                {t("removeAvatar")}
              </Button>
            )}
            {profile.cover && (
              <Button variant="secondary" size="sm" onClick={handleRemoveCover}>
                {t("removeCover")}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Profile Header */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20">
        <div className="relative">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
            {/* Avatar */}
            <div className="relative">
              <Avatar className="w-32 h-32 md:w-40 md:h-40 border-4 border-white dark:border-gray-800 shadow-lg">
                <AvatarImage src={profile.avatar} />
                <AvatarFallback className="text-4xl">
                  {username?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {profile.is_verified && (
                <div className="absolute bottom-2 right-2 bg-blue-500 rounded-full p-1.5">
                  <svg
                    className="w-4 h-4 text-white"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
            </div>

            {/* Name and Actions */}
            <div className="flex-1 pb-4">
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    {profile.first_name && profile.last_name
                      ? `${profile.first_name} ${profile.last_name}`
                      : username}
                  </h1>
                  <p className="text-gray-500 dark:text-gray-400">
                    @{username}
                  </p>
                </div>
                <div className="flex gap-2">
                  {isOwner && (
                    <Button onClick={() => router.push("/settings/profile")}>
                      {t("editProfile")}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="mt-8 pb-12">
          <Tabs defaultValue="about" className="w-full">
            <TabsList>
              <TabsTrigger value="about">{t("about")}</TabsTrigger>
              <TabsTrigger value="social">{t("social")}</TabsTrigger>
            </TabsList>

            <TabsContent value="about" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t("about")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profile.bio && (
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                        {t("bio")}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        {profile.bio}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {profile.occupation && (
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                          {t("occupation")}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {profile.occupation}
                        </p>
                      </div>
                    )}
                    {profile.company && (
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                          {t("company")}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {profile.company}
                        </p>
                      </div>
                    )}
                    {profile.country && (
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                          {t("location")}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {profile.city && `${profile.city}, `}
                          {profile.country}
                        </p>
                      </div>
                    )}
                    {profile.education && (
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                          {t("education")}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {profile.education}
                        </p>
                      </div>
                    )}
                    {profile.website && (
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                          {t("website")}
                        </h3>
                        <a
                          href={profile.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {profile.website}
                        </a>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="social" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t("socialLinks")}</CardTitle>
                </CardHeader>
                <CardContent>
                  {profile.social_links_json &&
                  Object.keys(profile.social_links_json).length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {Object.entries(profile.social_links_json).map(
                        ([platform, url]) => (
                          <a
                            key={platform}
                            href={url as string}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                            </svg>
                            <span className="capitalize">{platform}</span>
                          </a>
                        ),
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500">{t("noSocialLinks")}</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
