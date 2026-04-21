// src/lib/rbac/types.ts

/**
 * Role hierarchy - higher number = more permissions
 * Extend this enum to add more roles
 */
export enum Role {
  USER = "USER",
  MODERATOR = "MODERATOR",
  ADMIN = "ADMIN",
  SUPER_ADMIN = "SUPER_ADMIN",
}

/**
 * Role level mapping for hierarchy checks
 */
export const ROLE_LEVELS: Record<Role, number> = {
  [Role.USER]: 1,
  [Role.MODERATOR]: 2,
  [Role.ADMIN]: 3,
  [Role.SUPER_ADMIN]: 4,
} as const;

/**
 * Authenticated user context passed from middleware
 */
export interface AuthUser {
  id: string;
  role: Role;
}

/**
 * API route handler context
 */
export interface AuthContext {
  user: AuthUser;
}

/**
 * Check if user has minimum required role
 * Case-insensitive comparison
 */
export function hasRole(userRole: Role, requiredRole: Role): boolean {
  console.log("[hasRole] Checking:", {
    userRole,
    requiredRole,
    userRoleType: typeof userRole,
  });

  // Convert Role enum to string key for lookup
  const userRoleStr =
    typeof userRole === "string" ? userRole : String(userRole);
  const requiredRoleStr =
    typeof requiredRole === "string" ? requiredRole : String(requiredRole);

  const userLevel = ROLE_LEVELS[userRoleStr as Role] ?? 0;
  const requiredLevel = ROLE_LEVELS[requiredRoleStr as Role] ?? 0;

  console.log("[hasRole] Levels:", {
    userLevel,
    requiredLevel,
    result: userLevel >= requiredLevel,
  });
  return userLevel >= requiredLevel;
}

/**
 * Check if user has specific role exactly
 */
export function isRole(userRole: Role, targetRole: Role): boolean {
  return userRole === targetRole;
}
