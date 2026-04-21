import { NextRequest } from "next/server";
import * as jose from "jose";
import { Role } from "./rbac/types";

interface AuthPayload {
  userId: string;
  userRole?: Role;
}

const JWT_SECRET =
  process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production";
const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET ||
  "your-super-secret-refresh-key-change-in-production";
const secret = new TextEncoder().encode(JWT_SECRET);
const refreshSecret = new TextEncoder().encode(JWT_REFRESH_SECRET);

/**
 * Get authenticated user from request - validates token from cookies directly
 * Returns userId and userRole for RBAC
 *
 * @param req - NextRequest object
 * @returns AuthPayload with userId and userRole, or null if not authenticated
 *
 * Note: Middleware handles token refresh - this is for server-side validation only
 */
export async function getAuthUser(
  req: NextRequest,
): Promise<AuthPayload | null> {
  // First, try Authorization header (for DFK and other clients)
  const authHeader = req.headers.get("authorization");
  if (authHeader != null && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    if (token.length > 0) {
      try {
        const { payload } = await jose.jwtVerify(token, secret);
        const userId = payload.userId as string;
        const userRole = (payload.userRole as Role) || Role.USER;
        if (userId) {
          return { userId, userRole };
        }
      } catch {
        // Fall through to cookie check
      }
    }
  }

  // Try to get access token from cookies
  let token = req.cookies.get("access_token")?.value;

  // If no access token, try to refresh using refresh token
  if (!token) {
    const refreshToken = req.cookies.get("refresh_token")?.value;
    if (refreshToken) {
      try {
        const { payload } = await jose.jwtVerify(refreshToken, refreshSecret);
        const userId = payload.userId as string;
        const userRole = (payload.userRole as Role) || Role.USER;
        if (userId) {
          return { userId, userRole };
        }
      } catch {
        return null;
      }
    }
    return null;
  }

  // Validate access token
  try {
    const { payload } = await jose.jwtVerify(token, secret);
    const userId = payload.userId as string;
    const userRole = (payload.userRole as Role) || Role.USER;
    if (!userId) return null;
    return { userId, userRole };
  } catch {
    return null;
  }
}

/**
 * Check if user is authenticated on client side
 * Makes an API call to validate the session
 */
export async function checkClientAuth(): Promise<AuthPayload | null> {
  try {
    const response = await fetch("/api/v2/auth/sessions/me", {
      credentials: "include",
    });

    // If not authorized, user is not logged in - return null silently
    if (response.status === 401) {
      return null;
    }

    if (response.ok) {
      const data = await response.json();
      return {
        userId: data.id,
        userRole: (data.role as Role) || Role.USER,
      };
    }

    return null;
  } catch {
    // Network errors - return null silently
    return null;
  }
}

/**
 * Require authentication - returns user or throws
 *
 * @throws Error if not authenticated
 */
export async function requireAuth(req: NextRequest): Promise<AuthPayload> {
  const user = await getAuthUser(req);
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}
