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

export default function AdminProfileDetailPage() {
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
        <div className="text-gray-500">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="space-y-4">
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
          <h1 className="text-2xl font-bold text-gray-900">Profile Details</h1>
          <p className="text-sm text-gray-500 mt-1">
            {profile.user?.username || "Unknown user"} ({profile.user?.email || "N/A"})
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/profiles/${profileId}/edit`}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
          >
            Moderate Profile
          </Link>
          <button
            onClick={() => router.push("/dashboard/profiles")}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-black"
          >
            Back
          </button>
        </div>
      </div>

      {error && <div className="p-4 rounded-md bg-red-50 text-red-700">{error}</div>}
      {success && (
        <div className="p-4 rounded-md bg-green-50 text-green-700">{success}</div>
      )}

      {/* Profile Overview (READ ONLY) */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">Profile Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Profile ID</p>
            <p className="mt-1 text-sm text-gray-900 break-all">{profile.id}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Full Name</p>
            <p className="mt-1 text-sm text-gray-900">{profile.first_name} {profile.last_name}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Bio</p>
            <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{profile.bio || "N/A"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Country</p>
            <p className="mt-1 text-sm text-gray-900">{profile.country || "N/A"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">City</p>
            <p className="mt-1 text-sm text-gray-900">{profile.city || "N/A"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Address</p>
            <p className="mt-1 text-sm text-gray-900">{profile.address || "N/A"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Website</p>
            <p className="mt-1 text-sm text-gray-900">
              {profile.website ? (
                <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  {profile.website}
                </a>
              ) : "N/A"}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Birth Date</p>
            <p className="mt-1 text-sm text-gray-900">{profile.date_of_birth || "N/A"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Gender</p>
            <p className="mt-1 text-sm text-gray-900 capitalize">{profile.gender || "N/A"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Occupation</p>
            <p className="mt-1 text-sm text-gray-900">{profile.occupation || "N/A"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Visibility</p>
            <p className="mt-1 text-sm text-gray-900 capitalize">{profile.visibility}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Verification Status</p>
            <p className="mt-1">
              <span className={`px-2 py-1 text-xs font-semibold rounded-full uppercase ${profile.is_verified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                }`}>
                {profile.is_verified ? "Verified" : "Pending"}
              </span>
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Created At</p>
            <p className="mt-1 text-sm text-gray-900">{new Date(profile.created_at).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Updated At</p>
            <p className="mt-1 text-sm text-gray-900">{new Date(profile.updated_at).toLocaleString()}</p>
          </div>
        </div>

        {/* Social Links */}
        <div className="mt-6">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Social Links</p>
          {profile.social_links_json && Object.keys(profile.social_links_json).length > 0 ? (
            <div className="flex gap-4 flex-wrap">
              {Object.entries(profile.social_links_json).map(([platform, url]) => (
                <a
                  key={platform}
                  href={url as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-md text-sm hover:bg-gray-200 capitalize"
                >
                  {platform}
                </a>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No social links provided</p>
          )}
        </div>
      </div>

      {/* Admin Notes Preview (Read Only) */}
      {profile.admin_notes && (
        <div className="bg-white shadow rounded-lg p-6 space-y-2">
          <h2 className="text-lg font-medium text-gray-900 border-b pb-2">Admin Notes</h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{profile.admin_notes}</p>
        </div>
      )}
    </div>
  );
}
