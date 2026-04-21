import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

/**
 * @swagger
 * /api/v2/auth/login:
 *   post:
 *     summary: User login
 *     description: Authenticate user and return user data. Tokens are set as HttpOnly cookies.
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             email: admin@example.com
 *             password: password123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(req: NextRequest) {
  try {
    // Parse request body
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }

    // Validate required fields
    if (!body.email || !body.password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    console.log("[Login] Attempting login for:", body.email);

    let result;
    try {
      result = await AuthService.login(body.email, body.password);
    } catch (err: any) {
      const errorMsg = err.message || "";
      if (errorMsg.includes("ACCOUNT_DEACTIVATED")) {
        return NextResponse.json({
          error: "ACCOUNT_DEACTIVATED",
          message: "Your account is deactivated. Please reactivate to continue.",
          can_reactivate: true,
        }, { status: 403 });
      }
      throw err;
    }

    // Debug: Check result
    console.log(
      "[Login] Success, has tokens:",
      !!result.accessToken,
      !!result.refreshToken,
    );

    // Get tokens from result
    const { user, accessToken, refreshToken } = result;

    // Check if MFA is required
    if ("mfa_required" in result && result.mfa_required) {
      return NextResponse.json({
        mfa_required: true,
        mfa_temp_token: result.mfa_temp_token,
        factor_type: result.factor_type,
      });
    }

    console.log("[Login] Success - User:", user.id);
    console.log("[Login] Access token exists:", !!accessToken);
    console.log("[Login] Refresh token exists:", !!refreshToken);

    // Response with user and tokens
    const responseBody = toSnakeCase({ user, accessToken, refreshToken });
    const response = NextResponse.json(responseBody);

    // Set both tokens as HttpOnly cookies
    // Use lax for localhost compatibility
    const isProduction = process.env.NODE_ENV === "production";

    // Access token - short lived (15 min)
    response.cookies.set({
      name: "access_token",
      value: accessToken,
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: 15 * 60,
      path: "/",
    });

    // Refresh token - long lived (7 days)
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
    const locale = getLocaleFromHeaders(req.headers) || "en";
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.loginFailed");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
