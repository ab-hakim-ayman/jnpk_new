import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

export async function POST(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const refreshToken = req.cookies.get("refreshToken")?.value;
    if (!refreshToken) {
      return NextResponse.json({ error: "No session found" }, { status: 400 });
    }

    await AuthService.logout(payload.userId, refreshToken);

    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);

    const response = NextResponse.json(
      { message: i18n.t("Auth.loggedOut") },
      { status: 200 }
    );

    response.cookies.set("accessToken", "", { maxAge: -1, path: "/" });
    response.cookies.set("refreshToken", "", { maxAge: -1, path: "/" });

    return response;
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}