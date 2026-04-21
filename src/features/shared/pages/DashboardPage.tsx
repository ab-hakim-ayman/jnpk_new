"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { UserResponse } from "@/types/responses/user";
import { ProfileResponse } from "@/types/responses/profile";
import * as userApi from "@/lib/api/user";
import * as profileApi from "@/lib/api/profile";

type ProfileSearchResponse = {
  data?: ProfileResponse[];
  pagination?: {
    total?: number;
  };
};

type DashboardStats = {
  totalUsers: number;
  activeUsers: number;
  totalProfiles: number;
  verifiedProfiles: number;
};

type ActivityItem = {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
};

function timeAgo(timestamp?: string) {
  if (!timestamp) return "Unknown time";
  const date = new Date(timestamp);
  const diffMs = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < minute) return "Just now";
  if (diffMs < hour) return `${Math.floor(diffMs / minute)} minutes ago`;
  if (diffMs < day) return `${Math.floor(diffMs / hour)} hours ago`;
  return `${Math.floor(diffMs / day)} days ago`;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalProfiles: 0,
    verifiedProfiles: 0,
  });
  const [recentUsers, setRecentUsers] = useState<UserResponse[]>([]);
  const [recentProfiles, setRecentProfiles] = useState<ProfileResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(null);

        const [usersRaw, profilesRaw] = await Promise.all([
          userApi.listUsers(),
          profileApi.searchProfiles({ page: 1, limit: 5 }),
        ]);

        const users = Array.isArray(usersRaw) ? usersRaw : (usersRaw as any)?.data || [];
        const profiles = Array.isArray(profilesRaw) ? profilesRaw : (profilesRaw as any)?.data || [];

        const totalUsers = users.length;
        const activeUsers = users.filter(
          (u: UserResponse) => u.is_active || u.status?.toLowerCase() === "active",
        ).length;
        const totalProfiles = profiles.length;

        const sortedUsers = [...users].sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );

        setStats({
          totalUsers,
          activeUsers,
          totalProfiles,
          verifiedProfiles: 0 // Placeholder or actual if available
        });
        setRecentUsers(sortedUsers.slice(0, 5));
        setRecentProfiles(Array.isArray(profiles) ? profiles.slice(0, 5) : []);
      } catch (err: any) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const recentActivity: ActivityItem[] = useMemo(() => {
    const userActivities: ActivityItem[] = recentUsers.map((user) => ({
      id: `user-${user.id}`,
      title: "New user registered",
      subtitle: user.email || user.username,
      timestamp: user.created_at,
    }));

    const profileActivities: ActivityItem[] = recentProfiles.map((profile) => ({
      id: `profile-${profile.id}`,
      title: profile.is_verified ? "Profile verified" : "Profile updated",
      subtitle: `${profile.first_name || ""} ${profile.last_name || ""}`.trim()
        ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim()
        : `Profile ID: ${profile.id}`,
      timestamp: profile.updated_at || profile.created_at,
    }));

    return [...userActivities, ...profileActivities]
      .sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      )
      .slice(0, 6);
  }, [recentUsers, recentProfiles]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-md">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">
              Total Users
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">
              {loading ? "..." : stats.totalUsers.toLocaleString()}
            </dd>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">
              Active Users
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">
              {loading ? "..." : stats.activeUsers.toLocaleString()}
            </dd>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">
              Total Profiles
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">
              {loading ? "..." : stats.totalProfiles.toLocaleString()}
            </dd>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">
              Verified Profiles
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">
              {loading ? "..." : stats.verifiedProfiles.toLocaleString()}
            </dd>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            User Management
          </h2>
          <div className="space-y-3">
            <Link
              href="/dashboard/users"
              className="block w-full text-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              View All Users
            </Link>
            <Link
              href="/dashboard/users/create"
              className="block w-full text-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
            >
              Create New User
            </Link>
            <Link
              href="/dashboard/users"
              className="block w-full text-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Search & Manage Users
            </Link>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Profile Management
          </h2>
          <div className="space-y-3">
            <Link
              href="/dashboard/profiles"
              className="block w-full text-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              View All Profiles
            </Link>
            <Link
              href="/dashboard/profiles/verify"
              className="block w-full text-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
            >
              Pending Verifications
            </Link>
            <Link
              href="/dashboard/profiles"
              className="block w-full text-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Search & Manage Profiles
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {loading ? (
            <div className="text-sm text-gray-500">Loading activity...</div>
          ) : recentActivity.length === 0 ? (
            <div className="text-sm text-gray-500">No recent activity found.</div>
          ) : (
            recentActivity.map((activity, index) => (
              <div
                key={activity.id}
                className={`flex items-center justify-between py-2 ${index !== recentActivity.length - 1 ? "border-b" : ""
                  }`}
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                  <p className="text-sm text-gray-500">{activity.subtitle}</p>
                </div>
                <span className="text-sm text-gray-500">
                  {timeAgo(activity.timestamp)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
