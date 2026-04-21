import { PrismaClient } from "@/generated/prisma";
import { UserModel, UserData } from "@/features/shared/models/user.model";
import { ProfileModel } from "@/features/shared/models/profile.model";
import { toCamelCase, toSnakeCase } from "@/features/shared/lib/transformers/api";

const prisma = new PrismaClient();
const userModel = new UserModel(prisma);
const profileModel = new ProfileModel(prisma);

export const UserService = {
  listUsers: async () => {
    const users = await userModel.findAll();
    // ✅ FIXED: Sanitize users before returning
    return userModel.sanitizeMany(users);
  },

  getUserById: async (id: string) => {
    const user = await userModel.findById(id);
    if (!user) return null;
    // ✅ FIXED: Sanitize user before returning
    return userModel.sanitize(user);
  },

  createUser: async (payload: Record<string, unknown>) => {
    // ✅ FIXED: Transform snake_case to camelCase
    const data = toCamelCase<Omit<UserData, "password"> & { password: string }>(
      payload,
    );
    const user = await userModel.create(data);

    // ✅ Auto-create profile for new user
    try {
      await profileModel.create({ userId: user.id });
    } catch (profileError) {
      console.error("[UserService] Failed to create profile:", profileError);
      // Continue even if profile creation fails - user is still created
    }

    return userModel.sanitize(user);
  },

  updateUser: async (id: string, payload: Record<string, unknown>) => {
    // ✅ FIXED: Transform snake_case to camelCase
    const data = toCamelCase<Partial<UserData>>(payload);
    const user = await userModel.update(id, data);
    return userModel.sanitize(user);
  },

  patchUser: async (id: string, payload: Record<string, unknown>) => {
    // ✅ FIXED: Transform snake_case to camelCase
    const data = toCamelCase<Partial<UserData>>(payload);
    const user = await userModel.update(id, data);
    return userModel.sanitize(user);
  },

  deleteUser: async (id: string) => userModel.softDelete(id),

  getMe: async (id: string) => {
    const user = await userModel.findById(id);
    if (!user) return null;
    // ✅ FIXED: Sanitize user before returning
    return userModel.sanitize(user);
  },

  updateMe: async (id: string, payload: Record<string, unknown>) => {
    // ✅ FIXED: Transform snake_case to camelCase
    const data = toCamelCase<Partial<UserData>>(payload);
    const user = await userModel.update(id, data);
    return userModel.sanitize(user);
  },

  changeUsername: async (id: string, username: string) =>
    userModel.update(id, { username }),

  changePassword: async (id: string, password: string) => {
    return userModel.update(id, { password });
  },

  deactivateMe: async (id: string) =>
    userModel.update(id, { status: "inactive" }),

  reactivateMe: async (id: string) =>
    userModel.update(id, { status: "active" }),

  // API v2 required methods
  getAllUsers: async () => {
    const users = await userModel.findAll();
    // ✅ FIXED: Sanitize users before returning
    return userModel.sanitizeMany(users);
  },

  searchUsers: async (query: Record<string, string>) => {
    const users = await userModel.findAll();

    let filtered = [...users];

    // Filter by search query (q)
    if (query.q) {
      const q = query.q.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.email?.toLowerCase().includes(q) ||
          u.username?.toLowerCase().includes(q) ||
          u.phone?.includes(q),
      );
    }

    // Filter by role
    if (query.role) {
      filtered = filtered.filter((u) => u.role === query.role);
    }

    // Filter by status
    if (query.status) {
      filtered = filtered.filter((u) => u.status === query.status);
    }

    // ✅ FIXED: Sanitize users before returning
    return userModel.sanitizeMany(filtered);
  },

  assignRole: async (id: string, role: string) =>
    userModel.update(id, { role }),

  deactivateAccount: async (id: string) =>
    userModel.update(id, { status: "inactive" }),

  updatePassword: async (id: string, password: string) => {
    return userModel.update(id, { password: password });
  },

  reactivateAccount: async (id: string) =>
    userModel.update(id, { status: "active" }),

  updateUsername: async (id: string, username: string) =>
    userModel.update(id, { username }),

  getActivity: async (id: string) => {
    const user = await userModel.findById(id);
    if (!user) return [];

    const activities = [];

    // Use updatedAt as fallback for activity timestamp
    if (user.updatedAt) {
      activities.push({
        id: `user-activity-${user.id}-${user.updatedAt.getTime()}`,
        action: "account_update",
        resource: "user",
        timestamp: user.updatedAt,
      });
    }

    // Use createdAt for account creation activity
    if (user.createdAt) {
      activities.push({
        id: `user-created-${user.id}-${user.createdAt.getTime()}`,
        action: "account_created",
        resource: "user",
        timestamp: user.createdAt,
      });
    }

    // Check for account deletion (soft delete)
    if (user.deletedAt) {
      activities.push({
        id: `deactivate-${user.id}-${user.deletedAt.getTime()}`,
        action: "deactivate_account",
        resource: "user",
        timestamp: user.deletedAt,
      });
    }

    return activities.sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
    );
  },
};
