import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

// GET - List all user's sessions
export async function GET(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sessions = await AuthService.getAllUserSessions(payload.userId);
    return NextResponse.json({ sessions }, { status: 200 });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE - Logout all sessions
export async function DELETE(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const keepCurrent = body.keep_current ?? false;

    if (keepCurrent) {
      await AuthService.logoutAllKeepCurrent(payload.userId);
    } else {
      await AuthService.logoutAll(payload.userId);
    }

    const response = NextResponse.json(
      { message: "All sessions logged out" },
      { status: 200 },
    );

    if (!keepCurrent) {
      // Clear cookies
      const isProduction = process.env.NODE_ENV === "production";
      response.cookies.set({
        name: "access_token",
        value: "",
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        maxAge: 0,
        path: "/",
      });
      response.cookies.set({
        name: "refresh_token",
        value: "",
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        maxAge: 0,
        path: "/",
      });
    }

    return response;
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
