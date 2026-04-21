"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { UserResponse } from "@/types/responses/user";
import * as userApi from "@/lib/api/user";

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  const [user, setUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    secondary_email: "",
    phone: "",
    role: "user",
    status: "active",
    is_active: true,
  });

  useEffect(() => {
    if (userId) {
      fetchUser();
    }
  }, [userId]);

  const fetchUser = async () => {
    try {
      const data = await userApi.getUser(userId);
      setUser(data);
      setFormData({
        email: data.email,
        username: data.username,
        secondary_email: data.secondary_email || "",
        phone: data.phone || "",
        role: data.role,
        status: data.status,
        is_active: data.is_active,
      });
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await userApi.updateUser(userId, formData as any);
      router.push("/dashboard/users");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handlePatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await userApi.patchUser(userId, formData as any);
      router.push("/dashboard/users");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (newRole: string) => {
    try {
      await userApi.updateUserRole(userId, newRole);
      const data = await userApi.getUser(userId);
      setUser(data);
      alert("Role updated successfully");
    } catch (err: any) {
      alert(err.message || "Failed to update role");
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">User Details</h1>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/users/${userId}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Edit User
          </Link>
          <Link
            href="/dashboard/users"
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-black"
          >
            Back to Users
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-md">
          {error}
        </div>
      )}

      {/* User Overview (READ ONLY) */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">User Information</h2>
        {user && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">User ID</p>
              <p className="mt-1 text-sm text-gray-900 break-all">{user.id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Username</p>
              <p className="mt-1 text-sm text-gray-900">{user.username}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Primary Email</p>
              <p className="mt-1 text-sm text-gray-900 break-all">{user.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Secondary Email</p>
              <p className="mt-1 text-sm text-gray-900">{user.secondary_email || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Phone</p>
              <p className="mt-1 text-sm text-gray-900">{user.phone || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Role</p>
              <p className="mt-1">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 uppercase">
                  {user.role}
                </span>
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Status</p>
              <p className="mt-1">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full uppercase ${user.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  }`}>
                  {user.status}
                </span>
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Account Active</p>
              <p className="mt-1 text-sm text-gray-900">{user.is_active ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Staff Member</p>
              <p className="mt-1 text-sm text-gray-900">{user.is_staff ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Email Verified</p>
              <p className="mt-1 text-sm text-gray-900">{user.is_email_verified ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Phone Verified</p>
              <p className="mt-1 text-sm text-gray-900">{user.is_phone_verified ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Created At</p>
              <p className="mt-1 text-sm text-gray-900">{new Date(user.created_at).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Updated At</p>
              <p className="mt-1 text-sm text-gray-900">{new Date(user.updated_at).toLocaleString()}</p>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Role Change</h2>
        <div className="flex gap-2">
          {["user", "moderator", "admin"].map((role) => (
            <button
              key={role}
              onClick={() => handleRoleUpdate(role)}
              disabled={user?.role === role}
              className={`px-4 py-2 rounded-md ${user?.role === role
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                } disabled:opacity-50 transition-colors`}
            >
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
