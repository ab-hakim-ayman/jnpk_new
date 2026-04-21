import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

/**
 * @swagger
 * /api/v2/auth/tokens/refresh:
 *   post:
 *     summary: Refresh access token
 *     description: Issue a new access token using a valid refresh token from cookies
 *     tags:
 *       - Auth
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 *       401:
 *         description: Invalid or expired refresh token
 */
export async function POST(req: NextRequest) {
  try {
    // First, try from Authorization header (for DFK and other clients)
    let refreshToken: string | undefined;
    
    const authHeader = req.headers.get("authorization");
    if (authHeader != null && authHeader.startsWith("Bearer ")) {
      // For refresh, the body must contain refresh_token
      const body = await req.json().catch(() => ({}));
      refreshToken = body.refresh_token;
    }
    
    // Try cookie if no header
    if (!refreshToken) {
      refreshToken = req.cookies.get("refresh_token")?.value;
    }
    
    // Try body as last resort
    if (!refreshToken) {
      const body = await req.json().catch(() => ({}));
      refreshToken = body.refresh_token;
    }

    if (!refreshToken) {
      return NextResponse.json(
        { error: "Refresh token is required" },
        { status: 401 },
      );
    }

    const { accessToken } = await AuthService.refreshToken(refreshToken);

    const response = NextResponse.json({
      access_token: accessToken,
    });

    // Also update the access_token cookie - use same settings as login
    const isProduction = process.env.NODE_ENV === "production";
    const sameSite = isProduction ? "none" : "lax";

    response.cookies.set({
      name: "access_token",
      value: accessToken,
      httpOnly: true,
      secure: isProduction,
      sameSite,
      maxAge: 15 * 60, // 15 minutes
      path: "/",
    });

    return response;
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
