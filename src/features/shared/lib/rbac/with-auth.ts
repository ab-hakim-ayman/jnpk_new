// src/lib/rbac/with-auth.ts
import { NextRequest, NextResponse } from "next/server";
import { AuthUser, Role } from "./types";
import * as jose from "jose";
import { getAuthUser } from "@/features/shared/lib/auth";

// JWT secret for direct header validation
const JWT_SECRET =
  process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production";
const jwtSecret = new TextEncoder().encode(JWT_SECRET);

/**
 * Extract authenticated user from request headers (set by middleware)
 * Or validate JWT token from Authorization header
 *
 * For API testing: Pass these headers directly:
 * - x-user-id-test: The user ID
 * - x-user-role-test: USER, MODERATOR, ADMIN, or SUPER_ADMIN
 *
 * Or use Authorization: Bearer <token> header
 */
export async function getAuthUserFromHeaders(
  request: NextRequest,
): Promise<AuthUser | null> {
  // First check middleware-set headers
  let userId = request.headers.get("x-user-id");
  let userRole = request.headers.get("x-user-role") as Role | null;

  // For API testing: also accept direct test headers
  if (!userId) {
    userId = request.headers.get("x-user-id-test");
  }
  if (!userRole) {
    userRole = request.headers.get("x-user-role-test") as Role | null;
  }

  // If no headers, try to validate JWT from Authorization header
  if (!userId) {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      try {
        const { payload } = await jose.jwtVerify(token, jwtSecret);
        userId = payload.userId as string;
        userRole = payload.userRole as string as Role;
        console.log("[withAuth] JWT validated:", { userId, userRole });
      } catch (e) {
        console.log("[withAuth] JWT validation failed:", e);
      }
    }
  }

  // Fallback: resolve auth from HttpOnly cookies (browser requests)
  if (!userId) {
    const cookieAuth = await getAuthUser(request);
    if (cookieAuth?.userId) {
      userId = cookieAuth.userId;
      userRole = (cookieAuth.userRole || Role.USER) as Role;
      console.log("[withAuth] Cookie auth resolved:", { userId, userRole });
    }
  }

  console.log("[withAuth] Auth result:", { userId, userRole });

  if (!userId || !userRole) {
    return null;
  }

  // Validate role is a valid Role enum value
  const validRoles = Object.values(Role).map((r) => r.toUpperCase());
  if (!validRoles.includes(userRole.toUpperCase())) {
    return null;
  }

  return { id: userId, role: userRole.toUpperCase() as Role };
}

/**
 * Create 401 Unauthorized response
 */
function createUnauthorizedResponse(message = "Authentication required") {
  return NextResponse.json(
    { error: message, code: "UNAUTHORIZED" },
    { status: 401 },
  );
}

/**
 * Base context interface for all handlers
 */
export interface HandlerContext {
  user: AuthUser;
  params: Record<string, string>;
}

/**
 * withAuth - Higher-order handler that ensures authentication
 *
 * @param handler - Route handler function
 * @returns Wrapped handler that enforces authentication
 *
 * Usage:
 * const handler = async ({ user }: HandlerContext) => {
 *   return NextResponse.json({ user: user.id });
 * };
 *
 * export const GET = withAuth(handler);
 */
export function withAuth(
  handler: (request: NextRequest, context: HandlerContext) => Promise<Response>,
) {
  return async function authHandler(
    request: NextRequest,
    context: { params?: Promise<Record<string, string>> },
  ) {
    // Get authenticated user from headers (set by middleware)
    const user = await getAuthUserFromHeaders(request);

    if (!user) {
      return createUnauthorizedResponse();
    }

    // Call the handler with authenticated user context
    const params = context.params ? await context.params : {};
    return handler(request, { user, params });
  };
}

/**
 * Context for optional auth handlers
 */
export interface HandlerContextOptional {
  user: AuthUser | null;
  params: Record<string, string>;
}

/**
 * withAuthOptional - Handler that gets user if authenticated, but doesn't require it
 *
 * @param handler - Route handler function
 * @returns Wrapped handler that may have authenticated user
 *
 * Usage:
 * const handler = async ({ user }: HandlerContextOptional) => {
 *   if (!user) return NextResponse.json({ guest: true });
 *   return NextResponse.json({ user: user.id });
 * };
 *
 * export const GET = withAuthOptional(handler);
 */
export function withAuthOptional(
  handler: (
    request: NextRequest,
    context: HandlerContextOptional,
  ) => Promise<Response>,
) {
  return async function authHandler(
    request: NextRequest,
    context: { params?: Promise<Record<string, string>> },
  ) {
    const user = await getAuthUserFromHeaders(request);
    const params = context.params ? await context.params : {};
    return handler(request, { user, params });
  };
}

/**
 * Require user to be authenticated - standalone check
 * Can be used inside any handler
 *
 * @throws Error if user is not authenticated
 */
export async function requireAuth(request: NextRequest): Promise<AuthUser> {
  const user = await getAuthUserFromHeaders(request);
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}
