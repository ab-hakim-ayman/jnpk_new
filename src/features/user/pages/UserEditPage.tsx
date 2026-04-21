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
            router.push(`/dashboard/users/${userId}`);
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
            router.push(`/dashboard/users/${userId}`);
        } catch (err: any) {
            setError(err.message || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleRoleUpdate = async (newRole: string) => {
        try {
            await userApi.updateUserRole(userId, newRole);
            setFormData((prev) => ({ ...prev, role: newRole }));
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
                <h1 className="text-2xl font-bold text-gray-900">Edit User</h1>
                <Link
                    href={`/dashboard/users/${userId}`}
                    className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                    Cancel
                </Link>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-md">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Full Update Form */}
                <form
                    onSubmit={handleSubmit}
                    className="bg-white shadow rounded-lg p-6"
                >
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                        Full Update (PUT)
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Username
                            </label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Secondary Email
                            </label>
                            <input
                                type="email"
                                name="secondary_email"
                                value={formData.secondary_email}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="suspended">Suspended</option>
                            </select>
                        </div>

                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                name="is_active"
                                id="is_active"
                                checked={formData.is_active}
                                onChange={handleChange}
                                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                            />
                            <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                                Active Account
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? "Updating..." : "Full Update (PUT)"}
                        </button>
                    </div>
                </form>

                {/* Quick Actions */}
                <div className="space-y-6">
                    {/* Role Update */}
                    <div className="bg-white shadow rounded-lg p-6">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">
                            Quick Role Change
                        </h2>
                        <div className="flex gap-2 flex-wrap">
                            {["user", "moderator", "admin"].map((role) => (
                                <button
                                    key={role}
                                    onClick={() => handleRoleUpdate(role)}
                                    disabled={formData.role === role}
                                    className={`px-4 py-2 rounded-md ${formData.role === role
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                        } disabled:opacity-50`}
                                >
                                    {role.charAt(0).toUpperCase() + role.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Partial Update */}
                    <form
                        onSubmit={handlePatchSubmit}
                        className="bg-white shadow rounded-lg p-6"
                    >
                        <h2 className="text-lg font-medium text-gray-900 mb-4">
                            Partial Update (PATCH)
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Secondary Email
                                </label>
                                <input
                                    type="email"
                                    name="secondary_email"
                                    value={formData.secondary_email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:opacity-50"
                            >
                                {loading ? "Updating..." : "Partial Update (PATCH)"}
                            </button>
                        </div>
                    </form>

                    {/* Danger Zone */}
                    <div className="bg-white shadow rounded-lg p-6 border border-red-200">
                        <h2 className="text-lg font-medium text-red-600 mb-4">
                            Danger Zone
                        </h2>
                        <button
                            onClick={async () => {
                                if (!confirm("Are you sure you want to archive this user?"))
                                    return;
                                try {
                                    await userApi.deleteUser(userId);
                                    router.push("/dashboard/users");
                                } catch (err: any) {
                                    alert(err.message || "Failed to delete user");
                                }
                            }}
                            className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                        >
                            Archive User (DELETE)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
