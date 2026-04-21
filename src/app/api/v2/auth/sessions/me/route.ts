import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

export async function GET(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const session = await AuthService.getCurrentSession(payload.userId);
    return NextResponse.json(session || { message: "No active session" }, {
      status: 200,
    });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the refresh token from the HttpOnly cookie
    const refreshToken = req.cookies.get("refresh_token")?.value;

    // Try to logout but don't fail if session not found (might be already expired)
    if (refreshToken) {
      try {
        await AuthService.logout(payload.userId, refreshToken);
      } catch (err) {
        console.error("[Logout] Error:", err);
        // Continue anyway - maybe session was already invalidated
      }
    }

    const response = NextResponse.json(
      { message: "Logged out successfully" },
      { status: 200 },
    );

    // Clear the cookies - use same settings as login
    const isProduction = process.env.NODE_ENV === "production";
    const sameSite = isProduction ? "none" : "lax";

    response.cookies.set({
      name: "refresh_token",
      value: "",
      httpOnly: true,
      secure: isProduction,
      sameSite,
      maxAge: 0,
      path: "/",
    });
    response.cookies.set({
      name: "access_token",
      value: "",
      httpOnly: true,
      secure: isProduction,
      sameSite,
      maxAge: 0,
      path: "/",
    });

    return response;
  } catch (err: unknown) {
    console.error("[Logout] DELETE error:", err);
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
