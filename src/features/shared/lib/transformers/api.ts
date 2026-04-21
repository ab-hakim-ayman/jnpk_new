// src/lib/transformers/api.ts
/**
 * API Boundary Transformers
 *
 * Naming Convention:
 * - API (Frontend ↔ Backend): snake_case
 * - Service/Model Layer: camelCase
 * - Database: snake_case (via Prisma @map)
 *
 * These transformers handle the boundary between API (snake_case)
 * and Service/Model (camelCase) layers.
 */

/**
 * Converts snake_case object keys to camelCase
 * Used to transform API payloads to Service/Model format
 */
export function toCamelCase<T>(
  obj: Record<string, unknown> | null | undefined,
): T {
  if (obj === null || obj === undefined) {
    return obj as T;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => toCamelCase<unknown>(item)) as T;
  }

  if (typeof obj !== "object") {
    return obj as T;
  }

  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    const camelKey = snakeToCamel(key);

    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      // Handle nested objects (but not Date objects)
      if (!(value instanceof Date)) {
        result[camelKey] = toCamelCase(value as Record<string, unknown>);
      } else {
        result[camelKey] = value;
      }
    } else if (Array.isArray(value)) {
      result[camelKey] = value.map((item) =>
        typeof item === "object" && item !== null ? toCamelCase(item) : item,
      );
    } else {
      result[camelKey] = value;
    }
  }

  return result as T;
}

/**
 * Converts camelCase object keys to snake_case
 * Used to transform Service/Model responses to API format
 */
export function toSnakeCase<T>(
  obj: Record<string, unknown> | null | undefined,
): T {
  if (obj === null || obj === undefined) {
    return obj as T;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => toSnakeCase<unknown>(item)) as T;
  }

  if (typeof obj !== "object") {
    return obj as T;
  }

  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    const snakeKey = camelToSnake(key);

    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      if (!(value instanceof Date)) {
        result[snakeKey] = toSnakeCase(value as Record<string, unknown>);
      } else {
        result[snakeKey] = value;
      }
    } else if (Array.isArray(value)) {
      result[snakeKey] = value.map((item) =>
        typeof item === "object" && item !== null ? toSnakeCase(item) : item,
      );
    } else {
      result[snakeKey] = value;
    }
  }

  return result as T;
}

/**
 * Converts a snake_case string to camelCase
 */
function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

/**
 * Converts a camelCase string to snake_case
 */
function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * User-specific transformers
 * Handles user-related field transformations
 */
export const userTransformers = {
  /**
   * Transform API create user payload to service format
   */
  toServiceCreate(payload: Record<string, unknown>) {
    return toCamelCase<{
      username?: string;
      email: string;
      phone?: string;
      password?: string;
      role?: string;
      status?: string;
      secondaryEmail?: string;
      isActive?: boolean;
    }>(payload);
  },

  /**
   * Transform API update user payload to service format
   */
  toServiceUpdate(payload: Record<string, unknown>) {
    return toCamelCase<{
      username?: string;
      email?: string;
      phone?: string;
      password?: string;
      role?: string;
      status?: string;
      secondaryEmail?: string;
      isActive?: boolean;
      isEmailVerified?: boolean;
      isPhoneVerified?: boolean;
    }>(payload);
  },

  /**
   * Transform service user response to API response format
   */
  toApiResponse(user: Record<string, unknown>) {
    return toSnakeCase(user);
  },
};

/**
 * Profile-specific transformers
 */
export const profileTransformers = {
  /**
   * Transform API profile payload to service format
   */
  toServiceCreate(payload: Record<string, unknown>) {
    return toCamelCase<{
      userId: string;
      firstName?: string;
      lastName?: string;
      bio?: string;
      avatar?: string;
      cover?: string;
      gender?: string;
      dateOfBirth?: Date;
      country?: string;
      city?: string;
      postalCode?: string;
      address?: string;
      occupation?: string;
      education?: string;
      company?: string;
      website?: string;
      socialLinksJSON?: Record<string, string>;
    }>(payload);
  },

  /**
   * Transform API profile update payload to service format
   */
  toServiceUpdate(payload: Record<string, unknown>) {
    return toCamelCase<{
      firstName?: string;
      lastName?: string;
      bio?: string;
      avatar?: string;
      cover?: string;
      gender?: string;
      dateOfBirth?: Date;
      country?: string;
      city?: string;
      postalCode?: string;
      address?: string;
      occupation?: string;
      education?: string;
      company?: string;
      website?: string;
      socialLinksJSON?: Record<string, string>;
      visibility?: string;
      isVerified?: boolean;
      verificationNote?: string;
      adminNotes?: string;
    }>(payload);
  },

  /**
   * Transform service profile response to API response format
   */
  toApiResponse(profile: Record<string, unknown>) {
    return toSnakeCase(profile);
  },
};

/**
 * Auth-specific transformers
 */
export const authTransformers = {
  /**
   * Transform password change payload
   */
  toServicePasswordChange(payload: Record<string, unknown>) {
    return {
      oldPassword: payload.old_password,
      newPassword: payload.new_password,
    };
  },

  /**
   * Transform reset password payload
   */
  toServiceResetPassword(payload: Record<string, unknown>) {
    return {
      otpCode: payload.otp_code,
      newPassword: payload.new_password,
    };
  },

  /**
   * Transform OTP verification payload
   */
  toServiceVerifyOtp(payload: Record<string, unknown>) {
    return {
      otpType: payload.otp_type,
      otpCode: payload.otp_code,
    };
  },

  /**
   * Transform MFA payload
   */
  toServiceMfa(payload: Record<string, unknown>) {
    return {
      factorType: payload.factor_type,
      code: payload.code,
    };
  },
};
