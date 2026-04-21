// src/models/profile.model.ts
/**
 * Profile Model
 *
 * This model works in camelCase only.
 * Naming transformation happens at the API boundary (Controller).
 */
import {
  PrismaClient,
  Profile as PrismaProfile,
  Prisma,
} from "@/generated/prisma";

/**
 * Profile data transfer object for Service layer (camelCase only)
 */
export interface ProfileData {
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
  visibility?: string;
  isVerified?: boolean;
  verificationNote?: string;
  adminNotes?: string;
}

export class ProfileModel {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(payload: ProfileData): Promise<PrismaProfile> {
    const createData: Prisma.ProfileCreateInput = {
      user: { connect: { id: payload.userId } },
    };

    // Map all optional fields
    if (payload.firstName) createData.firstName = payload.firstName;
    if (payload.lastName) createData.lastName = payload.lastName;
    if (payload.bio) createData.bio = payload.bio;
    if (payload.avatar) createData.avatar = payload.avatar;
    if (payload.cover) createData.cover = payload.cover;
    if (payload.gender) createData.gender = payload.gender;
    if (payload.dateOfBirth) createData.dateOfBirth = payload.dateOfBirth;
    if (payload.country) createData.country = payload.country;
    if (payload.city) createData.city = payload.city;
    if (payload.postalCode) createData.postalCode = payload.postalCode;
    if (payload.address) createData.address = payload.address;
    if (payload.occupation) createData.occupation = payload.occupation;
    if (payload.education) createData.education = payload.education;
    if (payload.company) createData.company = payload.company;
    if (payload.website) createData.website = payload.website;
    if (payload.socialLinksJSON)
      createData.socialLinksJSON = payload.socialLinksJSON;
    if (payload.visibility) createData.visibility = payload.visibility;

    return this.prisma.profile.create({
      data: createData,
    });
  }

  async findById(id: string): Promise<PrismaProfile | null> {
    return this.prisma.profile.findUnique({ where: { id } });
  }

  async findByUserId(userId: string): Promise<PrismaProfile | null> {
    return this.prisma.profile.findUnique({ where: { userId } });
  }

  async update(id: string, data: Partial<ProfileData>): Promise<PrismaProfile> {
    const updateData: Prisma.ProfileUpdateInput = {};

    // Map camelCase fields to Prisma update input
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.bio !== undefined) updateData.bio = data.bio;
    if (data.avatar !== undefined) updateData.avatar = data.avatar;
    if (data.cover !== undefined) updateData.cover = data.cover;
    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.dateOfBirth !== undefined)
      updateData.dateOfBirth = data.dateOfBirth;
    if (data.country !== undefined) updateData.country = data.country;
    if (data.city !== undefined) updateData.city = data.city;
    if (data.postalCode !== undefined) updateData.postalCode = data.postalCode;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.occupation !== undefined) updateData.occupation = data.occupation;
    if (data.education !== undefined) updateData.education = data.education;
    if (data.company !== undefined) updateData.company = data.company;
    if (data.website !== undefined) updateData.website = data.website;
    if (data.socialLinksJSON !== undefined)
      updateData.socialLinksJSON = data.socialLinksJSON;
    if (data.visibility !== undefined) updateData.visibility = data.visibility;
    if (data.isVerified !== undefined) updateData.isVerified = data.isVerified;
    if (data.verificationNote !== undefined)
      updateData.verificationNote = data.verificationNote;
    if (data.adminNotes !== undefined) updateData.adminNotes = data.adminNotes;

    return this.prisma.profile.update({ where: { id }, data: updateData });
  }

  async softDelete(id: string): Promise<PrismaProfile> {
    return this.prisma.profile.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
