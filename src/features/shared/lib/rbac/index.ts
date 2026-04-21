// src/lib/rbac/index.ts
/**
 * RBAC (Role-Based Access Control) Library
 *
 * Clean architecture for authentication and authorization
 * - Middleware: Authentication only (JWT verification)
 * - API Layer: Authorization (role checks)
 */

// Types and enums
export * from "./types";

// Authentication wrapper
export * from "./with-auth";

// Role-based authorization
export * from "./with-role";
