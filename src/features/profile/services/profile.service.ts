import { PrismaClient } from "@/generated/prisma";
import { ProfileModel, ProfileData } from "@/features/shared/models/profile.model";
import { toCamelCase } from "@/features/shared/lib/transformers/api";

const prisma = new PrismaClient();
const profileModel = new ProfileModel(prisma);

export class ProfileService {
  /**
   * Get profile by user ID
   */
  static async getProfile(userId: string) {
    const profile = await profileModel.findByUserId(userId);
    if (!profile) throw new Error("Profile not found");
    return profile;
  }

  /**
   * Update full profile (PUT)
   */
  static async updateProfile(userId: string, payload: Record<string, unknown>) {
    const profile = await profileModel.findByUserId(userId);
    if (!profile) throw new Error("Profile not found");
    // Transform snake_case to camelCase
    const data = toCamelCase<Partial<ProfileData>>(payload);
    return profileModel.update(profile.id, data);
  }

  /**
   * Partial update profile (PATCH)
   */
  static async partialUpdateProfile(
    userId: string,
    payload: Record<string, unknown>,
  ) {
    const profile = await profileModel.findByUserId(userId);
    if (!profile) throw new Error("Profile not found");
    // Transform snake_case to camelCase
    const data = toCamelCase<Partial<ProfileData>>(payload);
    return profileModel.update(profile.id, data);
  }

  /**
   * Update avatar
   */
  static async updateAvatar(userId: string, avatarUrl: string) {
    const profile = await profileModel.findByUserId(userId);
    if (!profile) throw new Error("Profile not found");
    return profileModel.update(profile.id, { avatar: avatarUrl });
  }

  /**
   * Remove avatar
   */
  static async deleteAvatar(userId: string) {
    const profile = await profileModel.findByUserId(userId);
    if (!profile) throw new Error("Profile not found");
    return profileModel.update(profile.id, { avatar: undefined });
  }

  /**
   * Update cover photo
   */
  static async updateCover(userId: string, coverUrl: string) {
    const profile = await profileModel.findByUserId(userId);
    if (!profile) throw new Error("Profile not found");
    return profileModel.update(profile.id, { cover: coverUrl });
  }

  /**
   * Remove cover photo
   */
  static async deleteCover(userId: string) {
    const profile = await profileModel.findByUserId(userId);
    if (!profile) throw new Error("Profile not found");
    return profileModel.update(profile.id, { cover: undefined });
  }

  /**
   * Check availability for username/email/phone
   */
  static async checkAvailability(options: {
    username?: string;
    email?: string;
    phone?: string;
  }) {
    const { username, email, phone } = options;

    const result: Record<string, boolean> = {};

    if (username) {
      const exists = await prisma.user.findUnique({ where: { username } });
      result.username = !exists;
    }

    if (email) {
      const exists = await prisma.user.findUnique({ where: { email } });
      result.email = !exists;
    }

    if (phone) {
      const exists = await prisma.user.findUnique({ where: { phone } });
      result.phone = !exists;
    }

    return result;
  }

  /**
   * Get social links JSON
   */
  static async getSocialLinks(userId: string) {
    const profile = await profileModel.findByUserId(userId);
    if (!profile) throw new Error("Profile not found");
    return profile.socialLinksJSON ?? {};
  }

  /**
   * Search profiles (Admin)
   */
  static async searchProfiles(query: Record<string, string>) {
    const q = query.q?.trim();
    const isVerifiedRaw = query.is_verified?.trim().toLowerCase();
    const where: Record<string, unknown> = {
      deletedAt: null,
    };
    const andConditions: Record<string, unknown>[] = [];

    if (q) {
      andConditions.push({
        OR: [
          { firstName: { contains: q, mode: "insensitive" } },
          { lastName: { contains: q, mode: "insensitive" } },
          { bio: { contains: q, mode: "insensitive" } },
          {
            user: {
              is: {
                username: { contains: q, mode: "insensitive" },
              },
            },
          },
          {
            user: {
              is: {
                email: { contains: q, mode: "insensitive" },
              },
            },
          },
        ],
      });
    }

    if (isVerifiedRaw === "true" || isVerifiedRaw === "false") {
      andConditions.push({ isVerified: isVerifiedRaw === "true" });
    }

    if (andConditions.length > 0) {
      where.AND = andConditions;
    }

    return prisma.profile.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Get all profiles (Public)
   */
  static async getAllProfiles() {
    return prisma.profile.findMany();
  }

  /**
   * Get profile by ID (Public)
   */
  static async getProfileById(profileId: string) {
    const profile = await profileModel.findById(profileId);
    if (!profile) throw new Error("Profile not found");
    return profile;
  }

  /**
   * Verify profile (Admin)
   */
  static async verifyProfile(
    profileId: string,
    isVerified: boolean,
    verificationNote?: string,
  ) {
    // ✅ FIXED: Use camelCase for model
    return profileModel.update(profileId, {
      isVerified,
      verificationNote,
    });
  }

  /**
   * Admin notes (Admin)
   */
  static async addAdminNotes(profileId: string, adminNotes: string) {
    // ✅ FIXED: Use camelCase for model
    return profileModel.update(profileId, { adminNotes });
  }

  /**
   * Remove inappropriate avatar (Admin)
   */
  static async removeProfileAvatar(profileId: string) {
    return profileModel.update(profileId, { avatar: undefined });
  }

  /**
   * Remove inappropriate cover (Admin)
   */
  static async removeProfileCover(profileId: string) {
    return profileModel.update(profileId, { cover: undefined });
  }
}
