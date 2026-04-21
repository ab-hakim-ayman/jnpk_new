// src/models/user.model.ts
/**
 * User Model
 *
 * This model works in camelCase only.
 * Naming transformation happens at the API boundary (Controller).
 */
import {
  PrismaClient,
  User as PrismaUser,
  Prisma,
} from "@/generated/prisma";
import bcrypt from "bcryptjs";

/**
 * User data transfer object for Service layer (camelCase only)
 */
export interface UserData {
  username: string;
  email: string;
  phone?: string;
  password?: string;
  role?: string;
  status?: string;
  secondaryEmail?: string;
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  emailVerifiedAt?: Date;
  phoneVerifiedAt?: Date;
  isActive?: boolean;
  isStaff?: boolean;
}

// Input types for create and update operations
export type CreateUserInput = Pick<
  UserData,
  | "username"
  | "email"
  | "password"
  | "role"
  | "status"
  | "phone"
  | "secondaryEmail"
  | "isActive"
  | "isStaff"
>;
export type UpdateUserInput = Partial<UserData>;

export class UserModel {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async findAll(): Promise<PrismaUser[]> {
    return this.prisma.user.findMany({ where: { deletedAt: null } });
  }

  async findById(id: string): Promise<PrismaUser | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByUUID(uuid: string): Promise<PrismaUser | null> {
    return this.prisma.user.findUnique({ where: { uuid } });
  }

  async findByEmail(email: string): Promise<PrismaUser | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByPhone(phone: string): Promise<PrismaUser | null> {
    return this.prisma.user.findUnique({ where: { phone } });
  }

  async create(data: CreateUserInput): Promise<PrismaUser> {
    // Hash the password before saving to database
    if (!data.password) {
      throw new Error("Password is required for user creation");
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const createData: Prisma.UserCreateInput = {
      username: data.username,
      email: data.email,
      passwordHash: hashedPassword,
      role: data.role || "User",
      status: data.status || "Active",
      isActive: data.isActive ?? true,
      isStaff: data.isStaff ?? false,
    };

    // Optional fields - only add if provided
    if (data.phone) createData.phone = data.phone;
    if (data.secondaryEmail) createData.secondaryEmail = data.secondaryEmail;

    return this.prisma.user.create({
      data: createData,
    });
  }

  async update(id: string, data: UpdateUserInput): Promise<PrismaUser> {
    // Handle password hashing if provided
    const updateData: Prisma.UserUpdateInput = {};

    if (data.password) {
      (updateData as Record<string, unknown>).passwordHash = await bcrypt.hash(
        data.password,
        12,
      );
    }

    // Map camelCase fields to Prisma update input
    if (data.username !== undefined) updateData.username = data.username;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.secondaryEmail !== undefined)
      updateData.secondaryEmail = data.secondaryEmail;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.isStaff !== undefined) updateData.isStaff = data.isStaff;
    if (data.isEmailVerified !== undefined)
      updateData.isEmailVerified = data.isEmailVerified;
    if (data.isPhoneVerified !== undefined)
      updateData.isPhoneVerified = data.isPhoneVerified;
    if (data.emailVerifiedAt !== undefined)
      updateData.emailVerifiedAt = data.emailVerifiedAt;
    if (data.phoneVerifiedAt !== undefined)
      updateData.phoneVerifiedAt = data.phoneVerifiedAt;

    return this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  async softDelete(id: string): Promise<PrismaUser> {
    return this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Sanitize user object - removes sensitive fields before returning to API
   * CRITICAL: Must be called before returning user data to clients
   */
  sanitize(user: PrismaUser): Omit<PrismaUser, "passwordHash"> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  /**
   * Sanitize array of users
   */
  sanitizeMany(users: PrismaUser[]): Omit<PrismaUser, "passwordHash">[] {
    return users.map((user) => this.sanitize(user));
  }
}
