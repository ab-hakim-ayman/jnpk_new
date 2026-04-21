// src/models/auth.model.ts
/**
 * Auth Model
 *
 * This model works in camelCase only.
 * Naming transformation happens at the API boundary (Controller).
 */
import {
  PrismaClient,
  Session,
  OTP,
  MFA,
  Prisma,
} from "@/generated/prisma";

export interface MFARecord {
  id: string;
  userId: string;
  factorType: string; // 'google_authenticator'
  secret: string;
  recoveryCodes: string[]; // hashed codes
  isEnabled: boolean;
  enabledAt?: Date;
  lastUsedAt?: Date;
  lastVerifiedAt?: Date;
  attempts: number;
  createdAt: Date;
  expiresAt?: Date; // for pending setups
}


export class AuthModel {
  constructor(private prisma: PrismaClient) { }

  /* ================= SESSION ================= */

  async createSession(data: {
    userId: string;
    refreshToken: string;
    ipAddress?: string;
    deviceType?: string;
    userAgent?: string;
    geoLocation?: string;
    expiresAt?: Date;
  }): Promise<Session> {
    return this.prisma.session.create({
      data: {
        userId: data.userId,
        refreshToken: data.refreshToken,
        ipAddress: data.ipAddress,
        deviceType: data.deviceType,
        userAgent: data.userAgent,
        geoLocation: data.geoLocation,
        expiresAt: data.expiresAt,
        loginAt: new Date(),
        isActive: true,
        isRevoked: false,
      },
    });
  }

  async updateSession(
    sessionId: string,
    data: Prisma.SessionUpdateInput,
  ): Promise<Session> {
    return this.prisma.session.update({
      where: { id: sessionId },
      data,
    });
  }

  async findSessionById(sessionId: string): Promise<Session | null> {
    return this.prisma.session.findUnique({
      where: { id: sessionId },
    });
  }

  async findSessionsByUserId(userId: string): Promise<Session[]> {
    return this.prisma.session.findMany({
      where: {
        userId,
        deletedAt: null,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findActiveSessionsByUserId(userId: string): Promise<Session[]> {
    return this.prisma.session.findMany({
      where: {
        userId,
        isActive: true,
        isRevoked: false,
        deletedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { lastActiveAt: "desc" },
    });
  }

  async findSessionByRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<Session | null> {
    return this.prisma.session.findFirst({
      where: {
        userId,
        refreshToken,
        isRevoked: false,
        deletedAt: null,
      },
    });
  }

  async revokeSession(sessionId: string): Promise<Session> {
    return this.prisma.session.update({
      where: { id: sessionId },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        isActive: false,
      },
    });
  }

  async revokeAllSessions(userId: string) {
    return this.prisma.session.updateMany({
      where: {
        userId,
        isRevoked: false,
        deletedAt: null,
      },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        isActive: false,
      },
    });
  }

  /* ================= OTP ================= */

  async createOTP(data: {
    userId: string;
    otpType: string;
    otpCode: string;
    otpExpiresAt: Date;
  }): Promise<OTP> {
    return this.prisma.oTP.create({
      data: {
        userId: data.userId,
        otpType: data.otpType,
        otpCode: data.otpCode,
        otpExpiresAt: data.otpExpiresAt,
        isOtpUsed: false,
      },
    });
  }

  async updateOtp(otpId: string, data: Prisma.OTPUpdateInput): Promise<OTP> {
    return this.prisma.oTP.update({
      where: { id: otpId },
      data,
    });
  }

  async findValidOtp(userId: string, otpType: string): Promise<OTP | null> {
    return this.prisma.oTP.findFirst({
      where: {
        userId,
        otpType,
        isOtpUsed: false,
        deletedAt: null,
        otpExpiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOtpByCode(otpCode: string, otpType: string): Promise<OTP | null> {
    return this.prisma.oTP.findFirst({
      where: {
        otpCode,
        otpType,
        isOtpUsed: false,
        deletedAt: null,
        otpExpiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async markOtpUsed(otpId: string): Promise<OTP> {
    return this.prisma.oTP.update({
      where: { id: otpId },
      data: {
        isOtpUsed: true,
        otpUsedAt: new Date(),
      },
    });
  }

  /* ================= MFA ================= */

  async findActiveMFA(userId: string): Promise<MFA | null> {
    return this.prisma.mFA.findFirst({
      where: {
        userId: userId,
        isEnabled: true,
        deletedAt: null,
      },
    });
  }

  /**
   * Find pending MFA setup (not yet enabled, not expired)
   */
  async findPendingMFA(userId: string): Promise<MFA | null> {
    return this.prisma.mFA.findFirst({
      where: {
        userId: userId,
        isEnabled: false,
        deletedAt: null,
        expiresAt: {
          gt: new Date(), // Not expired
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Find MFA by ID
   */
  async findMFAById(mfaId: string): Promise<MFA | null> {
    return this.prisma.mFA.findUnique({
      where: {
        id: mfaId,
        deletedAt: null,
      },
    });
  }

  /**
   * Create new MFA setup (pending state)
   */
  async createMFA(data: {
    userId: string;
    factorType: string;
    secret: string;
    recoveryCodesJSON: Prisma.InputJsonValue;
    expiresAt: Date;
  }): Promise<MFA> {
    return this.prisma.mFA.create({
      data: {
        userId: data.userId,
        factorType: data.factorType,
        secret: data.secret,
        recoveryCodesJSON: data.recoveryCodesJSON,
        expiresAt: data.expiresAt,
        isEnabled: false,
        attempts: 0,
      },
    });
  }

  /**
   * Update MFA (generic update)
   */
  async updateMFA(mfaId: string, data: Prisma.MFAUpdateInput): Promise<MFA> {
    return this.prisma.mFA.update({
      where: { id: mfaId },
      data,
    });
  }

  /**
   * Activate MFA after successful verification
   */
  async activateMFA(mfaId: string): Promise<MFA> {
    return this.prisma.mFA.update({
      where: { id: mfaId },
      data: {
        isEnabled: true,
        enabledAt: new Date(),
        lastVerifiedAt: new Date(),
        expiresAt: null, // Clear expiry for activated MFA
        attempts: 0, // Reset attempts
      },
    });
  }

  /**
   * Disable MFA (soft delete)
   */
  async disableMFA(mfaId: string): Promise<MFA> {
    return this.prisma.mFA.update({
      where: { id: mfaId },
      data: {
        isEnabled: false,
        enabledAt: null,
        deletedAt: new Date(),
      },
    });
  }

  /**
   * Delete MFA (hard delete)
   */
  async deleteMFA(mfaId: string): Promise<MFA> {
    return this.prisma.mFA.delete({
      where: { id: mfaId },
    });
  }

  /**
   * Increment failed attempts counter
   */
  async incrementMFAAttempts(mfaId: string): Promise<MFA> {
    // First get current MFA
    const mfa = await this.prisma.mFA.findUnique({
      where: { id: mfaId },
    });

    if (!mfa) {
      throw new Error('MFA not found');
    }

    return this.prisma.mFA.update({
      where: { id: mfaId },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });
  }

  /**
   * Update last used timestamp (when user logs in with MFA)
   */
  async updateMFALastUsed(mfaId: string): Promise<MFA> {
    return this.prisma.mFA.update({
      where: { id: mfaId },
      data: {
        lastUsedAt: new Date(),
      },
    });
  }

  /**
   * Update last verified timestamp (when user verifies MFA)
   */
  async updateMFALastVerified(mfaId: string): Promise<MFA> {
    return this.prisma.mFA.update({
      where: { id: mfaId },
      data: {
        lastVerifiedAt: new Date(),
      },
    });
  }

  /**
   * Delete expired pending MFA setups (cleanup job)
   */
  async deleteExpiredPendingMFA(): Promise<number> {
    const result = await this.prisma.mFA.deleteMany({
      where: {
        isEnabled: false,
        expiresAt: {
          lt: new Date(), // Expired
        },
        deletedAt: null,
      },
    });

    return result.count;
  }

  /**
   * Get all MFA methods for a user (including disabled)
   */
  async getUserMFAMethods(userId: string): Promise<MFA[]> {
    return this.prisma.mFA.findMany({
      where: {
        userId: userId,
        deletedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Check if user has MFA enabled
   */
  async isMFAEnabled(userId: string): Promise<boolean> {
    const mfa = await this.findActiveMFA(userId);
    return !!mfa;
  }

  /**
   * Get MFA setup status for a user
   */
  async getMFASetupStatus(userId: string): Promise<{
    hasMFA: boolean;
    isEnabled: boolean;
    hasPendingSetup: boolean;
    pendingExpiry?: Date;
  }> {
    const activeMFA = await this.findActiveMFA(userId);
    const pendingMFA = await this.findPendingMFA(userId);

    return {
      hasMFA: !!activeMFA || !!pendingMFA,
      isEnabled: !!activeMFA,
      hasPendingSetup: !!pendingMFA,
      pendingExpiry: pendingMFA?.expiresAt || undefined,
    };
  }
}
