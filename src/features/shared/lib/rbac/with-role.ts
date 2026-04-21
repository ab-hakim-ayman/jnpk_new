// src/lib/rbac/with-role.ts
import { NextResponse } from "next/server";
import { Role, hasRole, AuthUser } from "./types";
import { getAuthUserFromHeaders, HandlerContext } from "./with-auth";

/**
 * Create 403 Forbidden response
 */
function createForbiddenResponse(message = "Insufficient permissions") {
  return NextResponse.json(
    { error: message, code: "FORBIDDEN" },
    { status: 403 },
  );
}

/**
 * Create 401 Unauthorized response (for role check when user not authenticated)
 */
function createUnauthorizedResponse(message = "Authentication required") {
  return NextResponse.json(
    { error: message, code: "UNAUTHORIZED" },
    { status: 401 },
  );
}

/**
 * withRole - Higher-order handler that enforces minimum role requirement
 *
 * @param requiredRole - Minimum role required to access the route
 * @param handler - Route handler function
 * @returns Wrapped handler that enforces role-based access
 *
 * Usage:
 * const handler = async ({ user }: HandlerContext) => {
 *   return NextResponse.json({ message: "Admin only!" });
 * };
 *
 * export const GET = withRole(Role.ADMIN, handler);
 */
export function withRole(
  requiredRole: Role,
  handler: (request: Request, context: HandlerContext) => Promise<Response>,
) {
  return async function roleHandler(
    request: Request,
    context: { params?: Promise<Record<string, string>> },
  ) {
    // Debug: Log the request headers
    const headers = request.headers;
    console.log(
      "[withRole] Request headers:",
      Object.fromEntries(headers.entries()),
    );

    // Get authenticated user from headers (now async to support JWT validation)
    const user = await getAuthUserFromHeaders(request as any);
    console.log("[withRole] User from headers:", user);

    if (!user) {
      console.log("[withRole] No user found - returning 401");
      return createUnauthorizedResponse();
    }

    // Check role hierarchy
    if (!hasRole(user.role, requiredRole)) {
      console.log("[withRole] Role check failed - returning 403");
      return createForbiddenResponse(
        `Role '${user.role}' is not authorized. Required: ${requiredRole}`,
      );
    }

    const params = context.params ? await context.params : {};
    console.log("[withRole] Access granted! User role:", user.role);
    return handler(request, { user, params });
  };
}

/**
 * withExactRole - Handler that enforces exact role match (not hierarchy)
 *
 * @param targetRole - Exact role required
 * @param handler - Route handler function
 * @returns Wrapped handler with exact role check
 *
 * Usage:
 * const handler = async ({ user }: HandlerContext) => {
 *   return NextResponse.json({ message: "Super admin only!" });
 * };
 *
 * export const DELETE = withExactRole(Role.SUPER_ADMIN, handler);
 */
export function withExactRole(
  targetRole: Role,
  handler: (request: Request, context: HandlerContext) => Promise<Response>,
) {
  return async function exactRoleHandler(
    request: Request,
    context: { params?: Promise<Record<string, string>> },
  ) {
    const user = await getAuthUserFromHeaders(request as any);

    if (!user) {
      return createUnauthorizedResponse();
    }

    if (user.role.toUpperCase() !== targetRole.toUpperCase()) {
      return createForbiddenResponse(
        `Role '${user.role}' is not authorized for this action. Required: ${targetRole}`,
      );
    }

    const params = context.params ? await context.params : {};
    return handler(request, { user, params });
  };
}

/**
 * withRoles - Handler that allows access if user has ANY of the specified roles
 *
 * @param allowedRoles - Array of allowed roles
 * @param handler - Route handler function
 * @returns Wrapped handler with role list check
 *
 * Usage:
 * const handler = async ({ user }: HandlerContext) => {
 *   return NextResponse.json({ message: "Admin or Moderator!" });
 * };
 *
 * export const GET = withRoles([Role.ADMIN, Role.MODERATOR], handler);
 */
export function withRoles(
  allowedRoles: Role[],
  handler: (request: Request, context: HandlerContext) => Promise<Response>,
) {
  return async function rolesHandler(
    request: Request,
    context: { params?: Promise<Record<string, string>> },
  ) {
    const user = await getAuthUserFromHeaders(request as any);

    if (!user) {
      return createUnauthorizedResponse();
    }

    if (!allowedRoles.includes(user.role)) {
      return createForbiddenResponse(
        `Role '${user.role}' is not in allowed list: ${allowedRoles.join(", ")}`,
      );
    }

    const params = context.params ? await context.params : {};
    return handler(request, { user, params });
  };
}

/**
 * Role check result
 */
export interface RoleCheckResult {
  allowed: boolean;
  user?: AuthUser;
}

/**
 * checkRole - Standalone role check function
 * Use inside any handler for custom logic
 *
 * @returns RoleCheckResult with allowed flag
 */
export function checkRole(user: AuthUser, requiredRole: Role): RoleCheckResult {
  return {
    allowed: hasRole(user.role, requiredRole),
    user,
  };
}

/**
 * checkExactRole - Standalone exact role check
 */
export function checkExactRole(
  user: AuthUser,
  targetRole: Role,
): RoleCheckResult {
  return {
    allowed: user.role === targetRole,
    user,
  };
}
