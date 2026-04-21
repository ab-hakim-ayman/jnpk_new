import { prisma } from "@/features/shared/lib/prisma";
import redis, { REDIS_KEYS, CACHE_TTL } from "@/features/shared/lib/redis";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { authenticator } from "@otplib/preset-default";
import { AuthModel } from "@/features/shared/models/auth.model";
import { UserModel, UserData } from "@/features/shared/models/user.model";
import { ProfileModel } from "@/features/shared/models/profile.model";
import {
  sendEmail,
  sendSms,
  getEmailVerificationTemplate,
  getPhoneVerificationTemplate,
  getSmsVerificationTemplate,
  getEmailChangeNotificationTemplate,
} from "@/features/shared/lib/email";

const authModel = new AuthModel(prisma);
const userModel = new UserModel(prisma);
const profileModel = new ProfileModel(prisma);

interface JwtPayload {
  userId: string;
  iat?: number;
  exp?: number;
}

export class AuthService {
  // 1. Register
  static async register(payload: {
    email: string;
    password: string;
    username?: string;
  }) {
    // ✅ Use proper camelCase for model
    const userData: UserData = {
      username: payload.username || payload.email,
      email: payload.email,
      password: payload.password,
    };
    const user = await userModel.create(userData);

    // ✅ Auto-create profile for new user
    try {
      await profileModel.create({ userId: user.id });
      console.log(
        "[AuthService] Profile created successfully for user:",
        user.id,
      );
    } catch (profileError) {
      console.error("[AuthService] Failed to create profile:", profileError);
      // Continue even if profile creation fails - user is still registered
    }

    // ✅ Auto-create session for new user (login them in)
    // Include userRole in token for RBAC (uppercase for enum)
    const tokenPayload = {
      userId: user.id,
      userRole: (user.role || "USER").toUpperCase(),
    };
    const accessToken = jwt.sign(tokenPayload, process.env.JWT_SECRET!, {
      expiresIn: "15m",
    });
    const refreshToken = jwt.sign(
      tokenPayload,
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: "7d" },
    );
    await authModel.createSession({ userId: user.id, refreshToken });

    // ✅ Sanitize user before returning
    const safeUser = userModel.sanitize(user);
    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  }

  // 2. Login
  static async login(email: string, password: string) {
    const user = await userModel.findByEmail(email);
    if (!user || !user.passwordHash) throw new Error("Invalid credentials");

    // Check account status
    if (!user.isActive || user.status === "Deactivated") {
      throw new Error("ACCOUNT_DEACTIVATED:Your account is deactivated. Please reactivate to continue.");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new Error("Invalid credentials");

    // Check if MFA is enabled for this user
    const mfa = await authModel.findActiveMFA(user.id);
    const mfaEnabled = !!mfa && mfa.isEnabled;

    // If MFA is enabled, require MFA verification before issuing tokens
    if (mfaEnabled) {
      // Generate temp token for MFA verification (valid for 5 minutes)
      const mfaTempToken = jwt.sign(
        { userId: user.id, purpose: "mfa_verify", temp: true },
        process.env.JWT_SECRET!,
        { expiresIn: "5m" }
      );
      return {
        mfa_required: true,
        mfa_temp_token: mfaTempToken,
        factor_type: mfa.factorType,
      };
    }

    // No MFA - issue full tokens
    const tokenPayload = {
      userId: user.id,
      userRole: (user.role || "USER").toUpperCase(),
    };
    const accessToken = jwt.sign(tokenPayload, process.env.JWT_SECRET!, {
      expiresIn: "15m",
    });
    const refreshToken = jwt.sign(
      tokenPayload,
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: "7d" },
    );

    await authModel.createSession({ userId: user.id, refreshToken });

    // ✅ Sanitize user before returning
    const safeUser = userModel.sanitize(user);
    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  }

  // 3. Logout (current session)
  static async logout(userId: string, refreshToken: string) {
    const session = await authModel.findSessionByRefreshToken(
      userId,
      refreshToken,
    );
    if (!session) throw new Error("Session not found");

    // ✅ Mark in DB
    await authModel.updateSession(session.id, {
      isRevoked: true,
      isActive: false,
      revokedAt: new Date(),
    });

    // ✅ Blacklist in Redis (optional but good for performance-critical systems)
    await redis.set(
      REDIS_KEYS.SESSION_BLACKLIST(session.id),
      "revoked",
      "EX",
      CACHE_TTL.SESSION_BLACKLIST,
    );
  }

  // 4. Logout all sessions
  static async logoutAll(userId: string) {
    await authModel.revokeAllSessions(userId);
    // In a high-security context, we would list all active session IDs
    // and blacklist them in Redis as well.
  }

  // 5. Refresh token
  static async refreshToken(token: string) {
    try {
      const payload = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET!,
      ) as JwtPayload;

      const user = await userModel.findById(payload.userId);
      if (!user) throw new Error("User not found");

      // ✅ Verify session is active in DB
      const session = await authModel.findSessionByRefreshToken(user.id, token);
      if (!session || session.isRevoked || !session.isActive) {
        throw new Error("Session revoked");
      }

      const newAccessToken = jwt.sign(
        { userId: user.id, userRole: (user.role || "USER").toUpperCase() },
        process.env.JWT_SECRET!,
        { expiresIn: "15m" },
      );

      return { accessToken: newAccessToken };
    } catch (err) {
      throw new Error(
        err instanceof Error ? err.message : "Invalid refresh token",
      );
    }
  }

  // 6. Revoke token (admin/user)
  static async revokeToken(userId: string, token: string) {
    const session = await authModel.findSessionByRefreshToken(userId, token);
    if (!session) throw new Error("Token not found");
    await authModel.updateSession(session.id, {
      isRevoked: true,
      isActive: false,
      revokedAt: new Date(),
    });

    // ✅ Blacklist in Redis
    await redis.set(
      REDIS_KEYS.SESSION_BLACKLIST(session.id),
      "revoked",
      "EX",
      CACHE_TTL.SESSION_BLACKLIST,
    );
  }

  // 7. Request password reset
  static async forgetPassword(email: string) {
    const user = await userModel.findByEmail(email);
    if (!user) {
      // ✅ Security best practice: return success even if user not found to prevent user enumeration
      return {
        message:
          "If an account exists with this email, a reset OTP has been sent.",
      };
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in DB for audit
    await authModel.createOTP({
      userId: user.id,
      otpType: "password",
      otpCode,
      otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    // ✅ Store in Redis for fast verification
    await redis.set(
      REDIS_KEYS.OTP(user.id, "password"),
      otpCode,
      "EX",
      CACHE_TTL.OTP,
    );

    return { message: "Password reset OTP sent to your email" };
  }

  // 8. Reset password
  static async resetPasswordWithEmail(
    email: string,
    otpCode: string,
    newPassword: string,
  ) {
    const user = await userModel.findByEmail(email);
    if (!user) throw new Error("User not found");

    // ✅ Check Redis first
    const cachedOtp = await redis.get(REDIS_KEYS.OTP(user.id, "password"));
    if (!cachedOtp || cachedOtp !== otpCode) {
      // Fallback to DB if Redis is unavailable or expired
      const otp = await authModel.findValidOtp(user.id, "password");
      if (!otp || otp.otpCode !== otpCode)
        throw new Error("Invalid or expired OTP");
      await authModel.markOtpUsed(otp.id);
    } else {
      await redis.del(REDIS_KEYS.OTP(user.id, "password"));
      // Also mark used in DB
      const otp = await authModel.findValidOtp(user.id, "password");
      if (otp) await authModel.markOtpUsed(otp.id);
    }

    return userModel.update(user.id, { password: newPassword });
  }

  // 9. Verify password
  static async verifyPassword(userId: string, password: string) {
    const user = await userModel.findById(userId);
    if (!user || !user.passwordHash) throw new Error("User not found");
    return bcrypt.compare(password, user.passwordHash);
  }

  // 10. Change password
  static async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await userModel.findById(userId);
    if (!user || !user.passwordHash) throw new Error("User not found");
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) throw new Error("Current password invalid");
    return userModel.update(userId, { password: newPassword });
  }

  // 11. Get logged-in user
  static async me(userId: string) {
    const user = await userModel.findById(userId);
    if (!user) return null;
    // ✅ FIXED: Sanitize user before returning
    return userModel.sanitize(user);
  }

  // 12. Request email verification
  static async requestEmailVerification(userId: string, newEmail?: string) {
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpType = newEmail ? "email_change" : "email";
    let emailToSend = "";

    if (newEmail) {
      const existing = await userModel.findByEmail(newEmail);
      if (existing) throw new Error("Email already in use");
      await redis.set(
        REDIS_KEYS.PENDING_EMAIL_CHANGE(userId),
        newEmail,
        "EX",
        CACHE_TTL.OTP_EMAIL_CHANGE,
      );
      emailToSend = newEmail;
    } else {
      const user = await userModel.findById(userId);
      if (!user?.email) throw new Error("No email on file");
      emailToSend = user.email;
    }

    await authModel.createOTP({
      userId,
      otpType,
      otpCode,
      otpExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    await redis.set(
      REDIS_KEYS.OTP(userId, otpType),
      otpCode,
      "EX",
      newEmail ? CACHE_TTL.OTP_EMAIL_CHANGE : CACHE_TTL.OTP,
    );

    if (emailToSend) {
      console.log("[Email] Sending verification to:", emailToSend, "OTP:", otpCode);
      try {
        const template = getEmailVerificationTemplate(otpCode, otpType);
        const result = await sendEmail({
          to: emailToSend,
          subject: template.subject,
          html: template.html,
        });
        console.log("[Email] Send result:", result);
        if (!result.success) {
          throw new Error("Email sending failed");
        }
      } catch (emailError) {
        console.error("[Email] Failed:", emailError);
        await redis.del(REDIS_KEYS.OTP(userId, otpType));
        throw new Error("Failed to send verification email. Please check the email address and try again.");
      }
    } else {
      console.log("[Email] No email to send to");
    }

    return { message: "Email verification OTP sent", otp_expires_in: 900 };
  }

  // 13. Confirm email verification
  static async confirmEmailVerification(userId: string, otpCode: string) {
    const pendingEmail = await redis.get(REDIS_KEYS.PENDING_EMAIL_CHANGE(userId));
    const otpType = pendingEmail ? "email_change" : "email";
    
    const cachedOtp = await redis.get(REDIS_KEYS.OTP(userId, otpType));

    if (!cachedOtp || cachedOtp !== otpCode) {
      const otp = await authModel.findValidOtp(userId, otpType);
      if (!otp || otp.otpCode !== otpCode)
        throw new Error("Invalid or expired OTP");
      await authModel.markOtpUsed(otp.id);
    } else {
      await redis.del(REDIS_KEYS.OTP(userId, otpType));
      const otp = await authModel.findValidOtp(userId, otpType);
      if (otp) await authModel.markOtpUsed(otp.id);
    }

    if (pendingEmail) {
      const user = await userModel.findById(userId);
      const oldEmail = user?.email;
      await userModel.update(userId, { email: pendingEmail });
      await redis.del(REDIS_KEYS.PENDING_EMAIL_CHANGE(userId));

      if (oldEmail) {
        const notification = getEmailChangeNotificationTemplate(oldEmail, pendingEmail);
        await sendEmail({
          to: oldEmail,
          subject: notification.subject,
          html: notification.html,
        }).catch(console.error);
      }

      return { message: "Email changed successfully", old_email: oldEmail, new_email: pendingEmail };
    }

    return userModel.update(userId, {
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
    });
  }

  // 14. Change email - initiate verification flow (don't change email yet)
  static async changeEmail(userId: string, newEmail: string) {
    const pendingEmail = await redis.get(REDIS_KEYS.PENDING_EMAIL_CHANGE(userId));
    if (pendingEmail && pendingEmail === newEmail) {
      return { pending: true, message: "Verification pending" };
    }
    const existing = await userModel.findByEmail(newEmail);
    if (existing) throw new Error("Email already in use");
    // Just check - don't change email yet, verification will do that
    return { pending: true, message: "Verification pending" };
  }

  // 14b. Check pending email change
  static async getPendingEmailChange(userId: string): Promise<string | null> {
    return redis.get(REDIS_KEYS.PENDING_EMAIL_CHANGE(userId));
  }

  // 14c. Cancel pending email change
  static async cancelPendingEmailChange(userId: string) {
    await redis.del(REDIS_KEYS.PENDING_EMAIL_CHANGE(userId));
  }

  // 15. Request phone verification
  static async requestPhoneVerification(userId: string, newPhone?: string) {
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpType = newPhone ? "phone_change" : "phone";

    if (newPhone) {
      const existing = await userModel.findByPhone(newPhone);
      if (existing) throw new Error("Phone already in use");
      await redis.set(
        REDIS_KEYS.PENDING_PHONE_CHANGE(userId),
        newPhone,
        "EX",
        CACHE_TTL.OTP_EMAIL_CHANGE,
      );
    }

    await authModel.createOTP({
      userId,
      otpType,
      otpCode,
      otpExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    await redis.set(
      REDIS_KEYS.OTP(userId, otpType),
      otpCode,
      "EX",
      newPhone ? CACHE_TTL.OTP_EMAIL_CHANGE : CACHE_TTL.OTP,
    );

    const user = await userModel.findById(userId);
    const userEmail = user?.email;
    let phoneToSend = newPhone || user?.phone;

    if (!phoneToSend) {
      throw new Error("No phone number to verify");
    }

    // Format phone number for international SMS - Bangladesh = +880
    let normalizedPhone = phoneToSend.replace(/[\s-]/g, "");
    if (normalizedPhone.startsWith("0")) {
      normalizedPhone = "+880" + normalizedPhone.substring(1);
    } else if (!normalizedPhone.startsWith("+")) {
      normalizedPhone = "+880" + normalizedPhone;
    }
    phoneToSend = normalizedPhone;

    console.log("[Phone] Sending SMS to:", phoneToSend, "OTP:", otpCode);

    try {
      const template = getSmsVerificationTemplate(otpCode, otpType);
      console.log("[Phone] Before sendSms call");
      const result = await sendSms({
        to: phoneToSend,
        message: template.message,
      });
      console.log("[Phone] SMS Result:", result);
      if (!result.success) {
        // Fallback to email if SMS fails
        console.log("[Phone] SMS failed, trying email fallback");
        if (userEmail) {
          const emailTemplate = getPhoneVerificationTemplate(otpCode, otpType);
          await sendEmail({
            to: userEmail,
            subject: emailTemplate.subject,
            html: emailTemplate.html,
          });
          console.log("[Phone] Email fallback sent!");
        } else {
          throw new Error("SMS sending failed");
        }
      } else {
        console.log("[Phone] SUCCESS! SMS sent!");
      }
    } catch (smsError: any) {
      console.error("[Phone] Failed:", smsError);
      // Try fallback to email
      if (userEmail) {
        try {
          const emailTemplate = getPhoneVerificationTemplate(otpCode, otpType);
          await sendEmail({
            to: userEmail,
            subject: emailTemplate.subject,
            html: emailTemplate.html,
          });
        } catch (emailError) {
          await redis.del(REDIS_KEYS.OTP(userId, otpType));
          throw new Error("Failed to send verification. Please try again.");
        }
      } else {
        await redis.del(REDIS_KEYS.OTP(userId, otpType));
        throw new Error("Failed to send verification. Please try again.");
      }
    }

    return { message: "Phone verification OTP sent", otp_expires_in: 900 };
  }

  // 16. Confirm phone verification
  static async confirmPhoneVerification(userId: string, otpCode: string) {
    const pendingPhone = await redis.get(REDIS_KEYS.PENDING_PHONE_CHANGE(userId));
    const otpType = pendingPhone ? "phone_change" : "phone";
    
    const cachedOtp = await redis.get(REDIS_KEYS.OTP(userId, otpType));

    if (!cachedOtp || cachedOtp !== otpCode) {
      const otp = await authModel.findValidOtp(userId, otpType);
      if (!otp || otp.otpCode !== otpCode)
        throw new Error("Invalid or expired OTP");
      await authModel.markOtpUsed(otp.id);
    } else {
      await redis.del(REDIS_KEYS.OTP(userId, otpType));
      const otp = await authModel.findValidOtp(userId, otpType);
      if (otp) await authModel.markOtpUsed(otp.id);
    }

    if (pendingPhone) {
      const user = await userModel.findById(userId);
      const oldPhone = user?.phone;
      await userModel.update(userId, { 
        phone: pendingPhone,
        isPhoneVerified: true,
        phoneVerifiedAt: new Date()
      });
      await redis.del(REDIS_KEYS.PENDING_PHONE_CHANGE(userId));
      return { message: "Phone changed and verified successfully", old_phone: oldPhone, new_phone: pendingPhone };
    }

    return userModel.update(userId, {
      isPhoneVerified: true,
      phoneVerifiedAt: new Date(),
    });
  }

  // 17. Change phone - initiate verification flow (don't change phone yet)
  static async changePhone(userId: string, newPhone: string) {
    const pendingPhone = await redis.get(REDIS_KEYS.PENDING_PHONE_CHANGE(userId));
    if (pendingPhone && pendingPhone === newPhone) {
      return { pending: true, message: "Verification pending" };
    }
    const existing = await userModel.findByPhone(newPhone);
    if (existing) throw new Error("Phone already in use");
    // Just return pending - don't change phone yet
    return { pending: true, message: "Verification pending" };
  }

  // 17b. Check pending phone change
  static async getPendingPhoneChange(userId: string): Promise<string | null> {
    return redis.get(REDIS_KEYS.PENDING_PHONE_CHANGE(userId));
  }

  // 17c. Cancel pending phone change
  static async cancelPendingPhoneChange(userId: string) {
    await redis.del(REDIS_KEYS.PENDING_PHONE_CHANGE(userId));
  }

  // 18. OTP request (Generic)
  static async otpRequest(userId: string, type: string = "general") {
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    await authModel.createOTP({
      userId,
      otpType: type,
      otpCode,
      otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    // ✅ Redis
    await redis.set(REDIS_KEYS.OTP(userId, type), otpCode, "EX", CACHE_TTL.OTP);

    return { message: "OTP sent successfully" };
  }

  // 19. OTP resend
  static async otpResend(userId: string, type: string = "general") {
    return this.otpRequest(userId, type);
  }

  // 20. OTP verify (Generic)
  static async otpVerify(
    userId: string,
    otpCode: string,
    type: string = "general",
  ) {
    const cachedOtp = await redis.get(REDIS_KEYS.OTP(userId, type));

    if (!cachedOtp || cachedOtp !== otpCode) {
      const otp = await authModel.findValidOtp(userId, type);
      if (!otp || otp.otpCode !== otpCode)
        throw new Error("Invalid or expired OTP");
      await authModel.markOtpUsed(otp.id);
    } else {
      await redis.del(REDIS_KEYS.OTP(userId, type));
      const otp = await authModel.findValidOtp(userId, type);
      if (otp) await authModel.markOtpUsed(otp.id);
    }
    return true;
  }

  // ✅ GET - Get MFA setup status
  /**
   * ✅ GET - Get MFA setup status
   */
  static async getMFASetup(userId: string) {
    // Check if user has active MFA
    const activeMFA = await authModel.findActiveMFA(userId);

    if (activeMFA && activeMFA.isEnabled) {
      return {
        mfa_enabled: true,
        enabled_at: activeMFA.enabledAt,
        factor_type: activeMFA.factorType,
      };
    }

    // Check for pending MFA setup
    const pendingMFA = await authModel.findPendingMFA(userId);

    if (pendingMFA && !pendingMFA.isEnabled) {
      const qrCodeUrl = await this.generateQRCode(pendingMFA.secret, userId);
      return {
        mfa_enabled: false,
        setup_pending: true,
        secret_key: pendingMFA.secret,
        qr_code_url: qrCodeUrl,
        expires_at: pendingMFA.expiresAt,
        message: "Complete verification to enable MFA",
      };
    }

    // No MFA setup found
    return {
      mfa_enabled: false,
      setup_available: true,
      supported_factors: ["google_authenticator"],
    };
  }

  /**
   * ✅ POST - Initialize MFA setup (Enable MFA - Step 1)
   */
  static async initializeMFA(userId: string, factorType: string) {
    // Check if MFA already enabled
    const existingMFA = await authModel.findActiveMFA(userId);
    if (existingMFA && existingMFA.isEnabled) {
      throw new Error("MFA is already enabled for this account");
    }

    // Delete any pending setup first
    const pendingMFA = await authModel.findPendingMFA(userId);
    if (pendingMFA) {
      await authModel.deleteMFA(pendingMFA.id);
    }

    // Generate TOTP secret
    const secret = authenticator.generateSecret();

    // Generate recovery codes (8 codes)
    const recoveryCodes = this.generateRecoveryCodes(8);

    // Hash recovery codes for storage
    const hashedRecoveryCodes = await Promise.all(
      recoveryCodes.map((code) => bcrypt.hash(code, 10))
    );

    // Create MFA record (pending state)
    const mfaRecord = await authModel.createMFA({
      userId: userId,
      factorType: factorType,
      secret: secret,
      recoveryCodesJSON: hashedRecoveryCodes,
      expiresAt: new Date(Date.now() + 30 * 60000), // 30 minutes expiry
    });

    // Generate QR code URL
    const qrCodeUrl = await this.generateQRCode(secret, userId);

    return {
      mfa_id: mfaRecord.id,
      secret_key: secret,
      qr_code_url: qrCodeUrl,
      backup_codes: recoveryCodes, // Plain text (show once)
      expires_in: 30, // minutes
    };
  }

  /**
   * ✅ PATCH - Verify and activate MFA (Enable MFA - Step 2)
   */
  static async verifyAndActivateMFA(
    userId: string,
    factorType: string,
    code: string
  ) {
    // Find pending MFA setup
    const pendingMFA = await authModel.findPendingMFA(userId);

    if (!pendingMFA) {
      throw new Error(
        "No pending MFA setup found. Please initialize MFA first."
      );
    }

    // Check expiry
    if (pendingMFA.expiresAt && pendingMFA.expiresAt < new Date()) {
      await authModel.deleteMFA(pendingMFA.id);
      throw new Error("MFA setup has expired. Please restart the setup process.");
    }

    // Check attempts (if attempts field exists in schema)
    if (pendingMFA.attempts && pendingMFA.attempts >= 5) {
      await authModel.deleteMFA(pendingMFA.id);
      throw new Error(
        "Too many failed attempts. Please restart MFA setup."
      );
    }

    // Verify TOTP code
    const isValid = authenticator.verify({
      token: code,
      secret: pendingMFA.secret,
    });

    if (!isValid) {
      // Increment failed attempts (if attempts field exists)
      if (pendingMFA.attempts !== undefined) {
        await authModel.incrementMFAAttempts(pendingMFA.id);
      }
      throw new Error("Invalid verification code. Please try again.");
    }

    // Activate MFA
    await authModel.activateMFA(pendingMFA.id);

    // Log security event (implement this method if needed)
    await this.logSecurityEvent(userId, "MFA_ENABLED");

    return {
      success: true,
      message: "MFA has been enabled successfully",
    };
  }

  /**
   * ✅ DELETE - Disable MFA
   */
  static async disableMFA(userId: string, factorType: string, code: string) {
    // Find active MFA
    const activeMFA = await authModel.findActiveMFA(userId);

    if (!activeMFA || !activeMFA.isEnabled) {
      throw new Error("MFA is not enabled for this account");
    }

    // Verify code (TOTP or backup code)
    const isValid = await this.verifyLoginMFA(userId, code);

    if (!isValid.valid) {
      throw new Error("Invalid verification code. MFA remains enabled.");
    }

    // Disable MFA (soft delete)
    await authModel.disableMFA(activeMFA.id);

    // Log security event
    await this.logSecurityEvent(userId, "MFA_DISABLED");

    return {
      success: true,
      message: "MFA has been disabled successfully",
    };
  }

  /**
   * Verify MFA code during login (supports TOTP and backup codes)
   */
  static async verifyLoginMFA(userId: string, code: string): Promise<{ valid: boolean; error?: string }> {
    const activeMFA = await authModel.findActiveMFA(userId);

    if (!activeMFA || !activeMFA.isEnabled) {
      return { valid: false, error: "MFA is not enabled" };
    }

    // Try TOTP first
    const totpValid = authenticator.verify({
      token: code,
      secret: activeMFA.secret,
    });

    if (totpValid) {
      return { valid: true };
    }

    // Try backup code
    if (activeMFA.recoveryCodesJSON) {
      const recoveryCodes = activeMFA.recoveryCodesJSON as string[];
      const codeIndex = recoveryCodes.findIndex(
        (hashedCode) => bcrypt.compareSync(code, hashedCode)
      );

      if (codeIndex !== -1) {
        // Remove used backup code
        recoveryCodes.splice(codeIndex, 1);
        await authModel.updateMFA(activeMFA.id, {
          recoveryCodesJSON: recoveryCodes,
        });
        return { valid: true };
      }
    }

    return { valid: false, error: "Invalid verification code" };
  }

  /**
   * ✅ Helper: Generate QR code
   */
  private static async generateQRCode(
    secret: string,
    userId: string
  ): Promise<string> {
    const issuer = process.env.APP_NAME || "YourAppName";
    const email = await this.getUserEmail(userId);
    const otpauth = authenticator.keyuri(email, issuer, secret);
    const QRCode = require("qrcode");
    const qrCodeBase64 = await QRCode.toDataURL(otpauth);
    return qrCodeBase64;
  }

  /**
   * ✅ Helper: Generate recovery codes
   */
  private static generateRecoveryCodes(count: number): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const array = new Uint8Array(8);
      crypto.getRandomValues(array);
      const code = Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
      const formatted = `${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}`;
      codes.push(formatted);
    }
    return codes;
  }

  /**
   * ✅ Helper: Get user email
   */
  private static async getUserEmail(userId: string): Promise<string> {
    const user = await userModel.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }
    return user.email;
  }

  /**
   * ✅ Helper: Log security events
   */
  private static async logSecurityEvent(
    userId: string,
    eventType: string
  ): Promise<void> {
    try {
      // Implement your security logging logic here
      // Example: Save to database
      // await prisma.securityLog.create({
      //   data: {
      //     userId: userId,
      //     eventType: eventType,
      //     timestamp: new Date(),
      //   },
      // });
      console.log(`[Security] User ${userId}: ${eventType}`);
    } catch (error) {
      // Don't throw error for logging failures
      console.error("Failed to log security event:", error);
    }
  }

  /**
   * ✅ Helper: Verify recovery code (for login when device lost)
   */
  static async verifyRecoveryCode(
    userId: string,
    recoveryCode: string
  ): Promise<boolean> {
    const mfa = await authModel.findActiveMFA(userId);
    if (!mfa || !mfa.isEnabled) return false;

    // Get recovery codes from JSON field
    const recoveryCodes = mfa.recoveryCodesJSON as string[];

    if (!recoveryCodes || recoveryCodes.length === 0) return false;

    for (let i = 0; i < recoveryCodes.length; i++) {
      const isValid = await bcrypt.compare(recoveryCode, recoveryCodes[i]);
      if (isValid) {
        // Remove used recovery code
        recoveryCodes.splice(i, 1);
        await authModel.updateMFA(mfa.id, {
          recoveryCodesJSON: recoveryCodes,
        });
        return true;
      }
    }

    return false;
  }

  /**
   * ✅ Helper: Get remaining backup codes count
   */
  static async getRemainingBackupCodesCount(userId: string): Promise<number> {
    const mfa = await authModel.findActiveMFA(userId);
    if (!mfa || !mfa.isEnabled) return 0;

    const recoveryCodes = mfa.recoveryCodesJSON as string[];
    return recoveryCodes ? recoveryCodes.length : 0;
  }

  /**
   * ✅ Helper: Generate new backup codes (when user requests)
   */
  static async regenerateBackupCodes(userId: string): Promise<string[]> {
    const mfa = await authModel.findActiveMFA(userId);
    if (!mfa || !mfa.isEnabled) {
      throw new Error("MFA is not enabled for this account");
    }

    // Generate new recovery codes
    const newRecoveryCodes = this.generateRecoveryCodes(8);

    // Hash new codes
    const hashedRecoveryCodes = await Promise.all(
      newRecoveryCodes.map((code) => bcrypt.hash(code, 10))
    );

    // Update MFA record
    await authModel.updateMFA(mfa.id, {
      recoveryCodesJSON: hashedRecoveryCodes,
    });

    return newRecoveryCodes; // Return plain text codes to show user
  }

  // 25. Get current session
  static async getCurrentSession(userId: string) {
    const sessions = await authModel.findSessionsByUserId(userId);
    return sessions[0]; // Return most recent session
  }

  // Get all user sessions
  static async getAllUserSessions(userId: string) {
    const sessions = await authModel.findSessionsByUserId(userId);
    return sessions.map((s) => ({
      id: s.id,
      device: s.device,
      ip: s.ip,
      location: s.location,
      is_active: s.isActive,
      created_at: s.createdAt,
      updated_at: s.updatedAt,
    }));
  }

  // 26. Logout all keep current
  static async logoutAllKeepCurrent(userId: string) {
    const sessions = await authModel.findSessionsByUserId(userId);
    // Keep the most recent session, revoke all others
    for (let i = 1; i < sessions.length; i++) {
      await authModel.revokeSession(sessions[i].id);
    }
  }

  // 27. Request reactivation
  static async requestReactivation(email: string) {
    return this.forgetPassword(email); // Reuse forgetPassword
  }

  // 28. Reactivate account
  static async reactivateAccount(email: string, otpCode: string) {
    const user = await userModel.findByEmail(email);
    if (!user) throw new Error("User not found");
    const otp = await authModel.findValidOtp(user.id, "reactivation");
    if (!otp || otp.otpCode !== otpCode) throw new Error("Invalid OTP");
    await authModel.markOtpUsed(otp.id);

    await userModel.update(user.id, { status: "Active", isActive: true });

    return { message: "Account reactivated successfully" };
  }

  // 28b. Request reactivation OTP
  static async requestReactivation(email: string) {
    const user = await userModel.findByEmail(email);
    if (!user) {
      return { message: "If the account exists, a verification code has been sent." };
    }

    if (user.status === "Active" && user.isActive) {
      return { message: "Account is already active. Please login." };
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    await authModel.createOTP({
      userId: user.id,
      otpType: "reactivation",
      otpCode,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await redis.set(
      REDIS_KEYS.OTP(user.id, "reactivation"),
      otpCode,
      "EX",
      CACHE_TTL.OTP,
    );

    const { sendEmail, getEmailVerificationTemplate } = await import("@/features/shared/lib/email");
    const template = getEmailVerificationTemplate(otpCode, "reactivation");
    await sendEmail({
      to: user.email,
      subject: template.subject,
      html: template.html,
    });

    return { message: "Verification code sent to your email." };
  }

  // 28c. Deactivate account (with password)
  static async deactivateAccount(userId: string, password: string) {
    const user = await userModel.findById(userId);
    if (!user || !user.passwordHash) {
      throw new Error("User not found");
    }

    const bcrypt = await import("bcryptjs");
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      throw new Error("Invalid password");
    }

    await userModel.update(userId, { status: "Deactivated", isActive: false });

    await authModel.revokeAllSessions(userId);

    return { message: "Account deactivated successfully" };
  }

  // 29. Revoke specific session
  static async revokeSession(
    sessionId: string,
    requesterUserId: string,
    isAdmin = false,
  ) {
    const session = await authModel.findSessionById(sessionId);
    if (!session) throw new Error("Session not found");
    if (session.userId !== requesterUserId && !isAdmin) {
      throw new Error("Unauthorized");
    }
    return authModel.revokeSession(sessionId);
  }
}
