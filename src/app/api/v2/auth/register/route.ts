import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

/**
 * @swagger
 * /api/v2/auth/register:
 *   post:
 *     summary: User registration
 *     description: Register a new user account. Tokens are set as HttpOnly cookies.
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           example:
 *             email: user@example.com
 *             username: johndoe
 *             password: securepassword123
 *     responses:
 *       201:
 *         description: Registration successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Validation error or user already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await AuthService.register(body);

    // Create response with user only (tokens are in cookies)
    const { user, accessToken, refreshToken } = result;
    const responseBody = toSnakeCase({ user });

    const response = NextResponse.json(responseBody, { status: 201 });

    // Set tokens as HttpOnly cookies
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
    const locale = getLocaleFromHeaders(req.headers);
    const { t } = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : t("Messages.registerFailed");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
