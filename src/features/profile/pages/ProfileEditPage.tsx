"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ProfileResponse } from "@/types/responses/profile";
import * as profileApi from "@/lib/api/profile";

type ProfileWithUser = ProfileResponse & {
    user?: {
        id: string;
        username?: string;
        email?: string;
    };
};

export default function EditProfilePage() {
    const params = useParams();
    const router = useRouter();
    const profileId = params.id as string;

    const [profile, setProfile] = useState<ProfileWithUser | null>(null);
    const [adminNotes, setAdminNotes] = useState("");
    const [verificationNote, setVerificationNote] = useState("");
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (profileId) {
            fetchProfile();
        }
    }, [profileId]);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch(`/api/v2/profiles/${profileId}`);
            if (!response.ok) throw new Error("Failed to load profile");
            const data = await response.json();
            setProfile(data);
            setAdminNotes(data.admin_notes || "");
            setVerificationNote(data.verification_note || "");
        } catch (err: any) {
            setError(err.message || "Failed to load profile");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyToggle = async (nextValue: boolean) => {
        try {
            setActionLoading(true);
            setError(null);
            setSuccess(null);
            await profileApi.verifyProfile(profileId, {
                is_verified: nextValue,
                verification_note: verificationNote || "Updated verification from admin panel",
            });
            await fetchProfile();
            setSuccess(nextValue ? "Profile verified successfully" : "Profile unverified successfully");
        } catch (err: any) {
            setError(err.message || "Failed to update verification");
        } finally {
            setActionLoading(false);
        }
    };

    const handleSaveNotes = async () => {
        try {
            setActionLoading(true);
            setError(null);
            setSuccess(null);
            await profileApi.addProfileNotes(profileId, { admin_notes: adminNotes });
            await fetchProfile();
            setSuccess("Admin notes updated");
        } catch (err: any) {
            setError(err.message || "Failed to update notes");
        } finally {
            setActionLoading(false);
        }
    };

    const handleRemoveAvatar = async () => {
        if (!confirm("Remove avatar for this profile?")) return;
        try {
            setActionLoading(true);
            setError(null);
            setSuccess(null);
            await profileApi.removeProfileAvatar(profileId);
            await fetchProfile();
            setSuccess("Avatar removed");
        } catch (err: any) {
            setError(err.message || "Failed to remove avatar");
        } finally {
            setActionLoading(false);
        }
    };

    const handleRemoveCover = async () => {
        if (!confirm("Remove cover photo for this profile?")) return;
        try {
            setActionLoading(true);
            setError(null);
            setSuccess(null);
            await profileApi.removeProfileCover(profileId);
            await fetchProfile();
            setSuccess("Cover removed");
        } catch (err: any) {
            setError(err.message || "Failed to remove cover");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading moderation tools...</div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="space-y-4 p-6">
                <p className="text-red-600">{error || "Profile not found"}</p>
                <Link href="/dashboard/profiles" className="text-blue-600 hover:text-blue-800">
                    Back to Profiles
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Moderate Profile</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Editing: {profile.user?.username || "Unknown"} ({profile.user?.email || "N/A"})
                    </p>
                </div>
                <Link
                    href={`/dashboard/profiles/${profileId}`}
                    className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-black"
                >
                    Back to Details
                </Link>
            </div>

            {error && <div className="p-4 rounded-md bg-red-50 text-red-700">{error}</div>}
            {success && <div className="p-4 rounded-md bg-green-50 text-green-700">{success}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                    <div className="bg-white shadow rounded-lg p-6 space-y-4">
                        <h2 className="text-lg font-medium text-gray-900 border-b pb-2">Verification Control</h2>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Current Status:</span>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full uppercase ${profile.is_verified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                                }`}>
                                {profile.is_verified ? "Verified" : "Pending"}
                            </span>
                        </div>
                        <textarea
                            value={verificationNote}
                            onChange={(e) => setVerificationNote(e.target.value)}
                            placeholder="Internal verification note"
                            rows={3}
                            className="w-full border border-gray-300 rounded-md p-3 text-sm"
                        />
                        <div className="flex gap-2">
                            <button
                                disabled={actionLoading || profile.is_verified}
                                onClick={() => handleVerifyToggle(true)}
                                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
                            >
                                Verify Profile
                            </button>
                            <button
                                disabled={actionLoading || !profile.is_verified}
                                onClick={() => handleVerifyToggle(false)}
                                className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:opacity-50 transition-colors"
                            >
                                Revoke Verification
                            </button>
                        </div>
                    </div>

                    <div className="bg-white shadow rounded-lg p-6 space-y-4 border border-red-200">
                        <h2 className="text-lg font-medium text-red-700 border-b pb-2">Media Moderation</h2>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={handleRemoveAvatar}
                                disabled={actionLoading}
                                className="w-full px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-md hover:bg-red-100 disabled:opacity-50 transition-colors"
                            >
                                Force Remove Avatar
                            </button>
                            <button
                                onClick={handleRemoveCover}
                                disabled={actionLoading}
                                className="w-full px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-md hover:bg-red-100 disabled:opacity-50 transition-colors"
                            >
                                Force Remove Cover
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-white shadow rounded-lg p-6 space-y-4 flex flex-col">
                    <h2 className="text-lg font-medium text-gray-900 border-b pb-2">Admin Internal Notes</h2>
                    <textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="Add internal notes about this user's profile behavior, history, or issues..."
                        className="flex-1 w-full border border-gray-300 rounded-md p-3 text-sm"
                        style={{ minHeight: "200px" }}
                    />
                    <button
                        onClick={handleSaveNotes}
                        disabled={actionLoading}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                        Save Admin Notes
                    </button>
                </div>
            </div>
        </div>
    );
}
