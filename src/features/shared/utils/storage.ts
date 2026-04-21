/**
 * @deprecated Authentication tokens are now stored in memory (React Context)
 * and refresh tokens are stored in HttpOnly cookies.
 * This file is kept for non-auth localStorage operations only.
 */

// Token storage functions removed - now using memory-based storage + HttpOnly cookies
// See: src/contexts/AuthContext.tsx for the new authentication flow

// Helper for other localStorage operations (non-auth data)
export const setItem = (key: string, value: string) =>
  localStorage.setItem(key, value);
export const getItem = (key: string) => localStorage.getItem(key);
export const removeItem = (key: string) => localStorage.removeItem(key);
