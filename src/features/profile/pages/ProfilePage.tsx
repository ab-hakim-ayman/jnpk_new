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
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import * as profileApi from "@/lib/api/profile";
import { ProfileResponse } from "@/types/responses/profile";
import {
    Camera,
    Image as ImageIcon,
    User,
    MapPin,
    Briefcase,
    Globe,
    Settings,
    ShieldCheck,
    LayoutDashboard
} from "lucide-react";
import Link from "next/link";

export default function StandaloneProfilePage() {
    const router = useRouter();
    const { user, loading: authLoading, getMe, isAuthenticated } = useAuth();
    const t = useTranslations("Settings.profile");
    const tCommon = useTranslations("Common");

    const [profile, setProfile] = useState<ProfileResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        bio: "",
        country: "",
        city: "",
        occupation: "",
        company: "",
        website: "",
        twitter: "",
        linkedin: "",
        github: "",
    });

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.replace("/auth/login");
        }
    }, [authLoading, isAuthenticated, router]);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const data = await profileApi.getProfile();
                setProfile(data);
                setFormData({
                    firstName: data.first_name || "",
                    lastName: data.last_name || "",
                    bio: data.bio || "",
                    country: data.country || "",
                    city: data.city || "",
                    occupation: data.occupation || "",
                    company: data.company || "",
                    website: data.website || "",
                    twitter: data.social_links_json?.twitter || "",
                    linkedin: data.social_links_json?.linkedin || "",
                    github: data.social_links_json?.github || "",
                });
            } catch (err) {
                console.error("Error loading profile:", err);
            } finally {
                setLoading(false);
            }
        };

        if (isAuthenticated) {
            loadProfile();
        }
    }, [isAuthenticated]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            const updated = await profileApi.patchProfile({
                first_name: formData.firstName,
                last_name: formData.lastName,
                bio: formData.bio,
                country: formData.country,
                city: formData.city,
                occupation: formData.occupation,
                company: formData.company,
                website: formData.website,
            });
            setProfile(updated);

            await profileApi.updateSocialLinks({
                socialLinksJSON: {
                    twitter: formData.twitter,
                    linkedin: formData.linkedin,
                    github: formData.github,
                },
            });

            setSuccess(t("saveSuccess"));
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err: any) {
            setError(err.message || t("saveError"));
        } finally {
            setSaving(false);
        }
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("avatar", file);
            const updated = await profileApi.updateAvatar(formData);
            setProfile(updated);
            setSuccess(t("avatarUpdated"));
        } catch (err: any) {
            setError(err.message || t("avatarError"));
        } finally {
            setSaving(false);
        }
    };

    const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("cover", file);
            const updated = await profileApi.updateCover(formData);
            setProfile(updated);
            setSuccess(t("coverUpdated"));
        } catch (err: any) {
            setError(err.message || t("coverError"));
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAvatar = async () => {
        setSaving(true);
        try {
            const updated = await profileApi.deleteAvatar();
            setProfile(updated);
            setSuccess(t("avatarRemoved"));
        } catch (err: any) {
            setError(err.message || t("avatarError"));
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteCover = async () => {
        setSaving(true);
        try {
            const updated = await profileApi.deleteCover();
            setProfile(updated);
            setSuccess(t("coverRemoved"));
        } catch (err: any) {
            setError(err.message || t("coverError"));
        } finally {
            setSaving(false);
        }
    };

    if (authLoading || loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
            {/* Cover Section */}
            <div className="relative h-64 md:h-80 w-full group overflow-hidden">
                {profile?.cover ? (
                    <img
                        src={profile.cover}
                        alt="Cover"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full bg-linear-to-r from-blue-500/20 to-indigo-600/20 flex items-center justify-center text-gray-400">
                        <ImageIcon className="w-12 h-12 opacity-20" />
                    </div>
                )}

                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => coverInputRef.current?.click()}
                        className="gap-2"
                    >
                        <Camera className="w-4 h-4" />
                        {profile?.cover ? t("changeCover") : t("uploadCover")}
                    </Button>
                    {profile?.cover && (
                        <Button variant="destructive" size="sm" onClick={handleDeleteCover}>
                            {tCommon("delete")}
                        </Button>
                    )}
                </div>
                <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverChange}
                    className="hidden"
                />
            </div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative -mt-20 md:-mt-24 mb-6">
                    <div className="flex flex-col md:flex-row items-center md:items-end gap-6 pb-4">
                        {/* Avatar Mechanism */}
                        <div className="relative group">
                            <Avatar className="w-32 h-32 md:w-40 md:h-40 border-4 border-white dark:border-gray-800 shadow-xl overflow-hidden">
                                <AvatarImage src={profile?.avatar} className="object-cover" />
                                <AvatarFallback className="text-4xl bg-blue-600 text-white font-bold">
                                    {user?.username?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                                onClick={() => avatarInputRef.current?.click()}>
                                <Camera className="text-white w-8 h-8" />
                            </div>
                            <input
                                ref={avatarInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                        </div>

                        {/* Basic Info & Navigation Links */}
                        <div className="flex-1 text-center md:text-left">
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {profile?.first_name ? `${profile.first_name} ${profile.last_name || ""}` : user?.username}
                                </h1>
                                {profile?.is_verified && (
                                    <span title="Verified Account">
                                        <ShieldCheck className="w-6 h-6 text-blue-500 fill-blue-500/10" />
                                    </span>
                                )}
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 font-medium mb-4 flex items-center justify-center md:justify-start gap-2">
                                @{user?.username}
                                <span className="text-gray-300">|</span>
                                <span className="text-xs uppercase tracking-wide px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">
                                    {user?.role || "User"}
                                </span>
                            </p>

                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                                <Link href="/settings/general" className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1.5 transition-colors">
                                    <LayoutDashboard className="w-4 h-4" />
                                    General Settings
                                </Link>
                                <Link href="/settings/security" className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1.5 transition-colors">
                                    <Settings className="w-4 h-4" />
                                    Security Controls
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {error && (
                    <Alert variant="destructive" className="mb-6">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {success && (
                    <Alert className="mb-6 border-green-500 bg-green-50 dark:bg-green-900/20">
                        <AlertDescription className="text-green-600 dark:text-green-400 font-medium">
                            {success}
                        </AlertDescription>
                    </Alert>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">
                    {/* Left Column - Side Info */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <User className="w-5 h-5 text-blue-600" />
                                    Quick Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1">
                                    <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Email</p>
                                    <p className="text-sm font-medium truncate">{user?.email}</p>
                                </div>
                                {profile?.occupation && (
                                    <div className="space-y-1">
                                        <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Occupation</p>
                                        <p className="text-sm font-medium flex items-center gap-2">
                                            <Briefcase className="w-3 h-3" />
                                            {profile.occupation}
                                        </p>
                                    </div>
                                )}
                                {profile?.country && (
                                    <div className="space-y-1">
                                        <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Location</p>
                                        <p className="text-sm font-medium flex items-center gap-2">
                                            <MapPin className="w-3 h-3" />
                                            {profile.city ? `${profile.city}, ` : ""}{profile.country}
                                        </p>
                                    </div>
                                )}
                                {profile?.website && (
                                    <div className="space-y-1">
                                        <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Website</p>
                                        <a href={profile.website} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline flex items-center gap-2">
                                            <Globe className="w-3 h-3" />
                                            {profile.website.replace(/^https?:\/\//, "")}
                                        </a>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Main Editor */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <Card className="shadow-sm">
                                <CardHeader>
                                    <CardTitle>{t("profileInfo")}</CardTitle>
                                    <CardDescription>{t("profileInfoDesc")}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="firstName">{t("firstName")}</Label>
                                            <Input
                                                id="firstName"
                                                value={formData.firstName}
                                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                                placeholder="John"
                                                className="bg-gray-50/50 dark:bg-gray-900/50"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="lastName">{t("lastName")}</Label>
                                            <Input
                                                id="lastName"
                                                value={formData.lastName}
                                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                                placeholder="Doe"
                                                className="bg-gray-50/50 dark:bg-gray-900/50"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="country">{t("country")}</Label>
                                            <Input
                                                id="country"
                                                value={formData.country}
                                                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                                placeholder="United States"
                                                className="bg-gray-50/50 dark:bg-gray-900/50"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="city">{t("city")}</Label>
                                            <Input
                                                id="city"
                                                value={formData.city}
                                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                                placeholder="San Francisco"
                                                className="bg-gray-50/50 dark:bg-gray-900/50"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="bio">{t("bio")}</Label>
                                        <Textarea
                                            id="bio"
                                            value={formData.bio}
                                            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                            placeholder={t("bioPlaceholder")}
                                            className="resize-none h-32 bg-gray-50/50 dark:bg-gray-900/50"
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="shadow-sm">
                                <CardHeader>
                                    <CardTitle>{t("socialLinks")}</CardTitle>
                                    <CardDescription>{t("socialLinksDesc")}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="twitter">{t("twitter")}</Label>
                                            <Input
                                                id="twitter"
                                                value={formData.twitter}
                                                onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                                                placeholder="@username"
                                                className="bg-gray-50/50 dark:bg-gray-900/50"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="linkedin">{t("linkedin")}</Label>
                                            <Input
                                                id="linkedin"
                                                value={formData.linkedin}
                                                onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                                                placeholder="username"
                                                className="bg-gray-50/50 dark:bg-gray-900/50"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="github">{t("github")}</Label>
                                            <Input
                                                id="github"
                                                value={formData.github}
                                                onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                                                placeholder="username"
                                                className="bg-gray-50/50 dark:bg-gray-900/50"
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="flex justify-end sticky bottom-6 z-10">
                                <Button
                                    type="submit"
                                    disabled={saving}
                                    size="lg"
                                    className="px-8 shadow-xl hover:shadow-2xl transition-all"
                                >
                                    {saving ? tCommon("saving") : tCommon("save")}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
