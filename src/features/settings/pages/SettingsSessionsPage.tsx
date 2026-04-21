"use client";

import { useState } from "react";
import * as authApi from "@/lib/api/auth";

export default function AdminSessionsPage() {
  const [sessionId, setSessionId] = useState("");
  const [keepCurrent, setKeepCurrent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleRevokeById = async () => {
    if (!sessionId.trim()) {
      setError("Session ID is required");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      await authApi.revokeSession(sessionId.trim());

      setSuccess("Session revoked successfully");
      setSessionId("");
    } catch (err: any) {
      setError(err.message || "Failed to revoke session");
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutAll = async () => {
    if (!confirm("This will revoke all your active sessions. Continue?")) return;

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      await authApi.logoutAllSessions({ keepCurrent });

      setSuccess(
        keepCurrent
          ? "All other sessions revoked successfully"
          : "All sessions logged out successfully",
      );
    } catch (err: any) {
      setError(err.message || "Failed to logout all sessions");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Session Management</h1>
        <p className="text-sm text-gray-500 mt-1">
          Revoke a specific session ID or invalidate all sessions.
        </p>
      </div>

      {error && <div className="p-4 rounded-md bg-red-50 text-red-700">{error}</div>}
      {success && (
        <div className="p-4 rounded-md bg-green-50 text-green-700">{success}</div>
      )}

      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-medium text-gray-900">Revoke Specific Session</h2>
        <input
          type="text"
          value={sessionId}
          onChange={(e) => setSessionId(e.target.value)}
          placeholder="Paste session ID"
          className="w-full border border-gray-300 rounded-md p-3"
        />
        <button
          onClick={handleRevokeById}
          disabled={loading}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
        >
          Revoke Session
        </button>
      </div>

      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-medium text-gray-900">Logout All Sessions</h2>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={keepCurrent}
            onChange={(e) => setKeepCurrent(e.target.checked)}
          />
          Keep current session active
        </label>
        <button
          onClick={handleLogoutAll}
          disabled={loading}
          className="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-900 disabled:opacity-50"
        >
          Logout All
        </button>
      </div>
    </div>
  );
}
