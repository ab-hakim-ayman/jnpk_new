import { ReactNode } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import * as jose from "jose";

async function verifyAdminAccess() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  if (!accessToken) {
    redirect("/auth/login?from=/dashboard");
  }

  try {
    const JWT_SECRET = process.env.JWT_SECRET!;
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jose.jwtVerify(accessToken, secret);
    const userRole = ((payload.userRole as string) || "").toLowerCase();

    if (userRole !== "admin") {
      redirect("/?unauthorized=1");
    }
  } catch {
    // Token invalid or expired - try refresh token
    const refreshToken = cookieStore.get("refresh_token")?.value;
    if (!refreshToken) {
      redirect("/auth/login?from=/dashboard");
    }

    // For simplicity, redirect to login if refresh also fails
    // In production, you'd implement token refresh logic
    redirect("/auth/login?from=/dashboard");
  }
}

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Server-side admin role check
  await verifyAdminAccess();

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Admin Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/dashboard" className="text-xl font-bold text-gray-900">
                Admin Dashboard
              </Link>
              <nav className="ml-10 flex space-x-4">
                <Link
                  href="/dashboard"
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/users"
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Users
                </Link>
                <Link
                  href="/dashboard/profiles"
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Profiles
                </Link>
                <Link
                  href="/dashboard/sessions"
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Sessions
                </Link>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/profile"
                className="text-gray-700 hover:text-gray-900 text-sm font-medium"
              >
                My Profile
              </Link>
              <Link
                href="/auth/logout"
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Logout
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
