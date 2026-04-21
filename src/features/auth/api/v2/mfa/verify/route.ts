import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { UserModel } from "@/features/shared/models/user.model";
import { prisma } from "@/features/shared/lib/prisma";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import jwt from "jsonwebtoken";

const userModel = new UserModel(prisma);

/**
 * POST /api/v2/auth/mfa/verify
 * Verify MFA code during login and issue tokens
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mfa_temp_token, code } = body;

    if (!mfa_temp_token || !code) {
      return NextResponse.json(
        { error: "MFA temp token and code are required" },
        { status: 400 }
      );
    }

    // Verify temp token
    let decoded: any;
    try {
      decoded = jwt.verify(mfa_temp_token, process.env.JWT_SECRET!);
    } catch {
      return NextResponse.json(
        { error: "Invalid or expired session. Please login again." },
        { status: 401 }
      );
    }

    if (decoded.purpose !== "mfa_verify" || !decoded.temp) {
      return NextResponse.json(
        { error: "Invalid token purpose" },
        { status: 401 }
      );
    }

    const userId = decoded.userId;
    const user = await userModel.findById(userId);
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 401 }
      );
    }

    // Verify MFA code
    const result = await AuthService.verifyLoginMFA(userId, code);

    if (!result.valid) {
      return NextResponse.json(
        { error: result.error || "Invalid MFA code" },
        { status: 401 }
      );
    }

    // Code valid - issue full tokens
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
      { expiresIn: "7d" }
    );

    // Create session
    const authModel = (await import("@/features/shared/models/auth.model")).default;
    const { AuthModel } = await import("@/features/shared/models/auth.model");
    const auth = new AuthModel(prisma);
    await auth.createSession({ userId: user.id, refreshToken });

    // Sanitize user
    const safeUser = userModel.sanitize(user);

    const responseBody = {
      user: safeUser,
      access_token: accessToken,
      refresh_token: refreshToken,
    };

    const response = NextResponse.json(responseBody);

    // Set cookies
    const isProduction = process.env.NODE_ENV === "production";
    response.cookies.set({
      name: "access_token",
      value: accessToken,
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: 15 * 60,
      path: "/",
    });

    response.cookies.set({
      name: "refresh_token",
      value: refreshToken,
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error occurred" },
      { status: 500 }
    );
  }
}