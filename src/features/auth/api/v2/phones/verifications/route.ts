import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

/**
 * POST - Send phone verification OTP
 * Body: { phone?: string } - if phone provided, send to new phone for change flow
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { phone } = body;

    const result = await AuthService.requestPhoneVerification(
      payload.userId,
      phone,
    );
    return NextResponse.json(result, { status: 200 });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * PATCH - Verify phone using OTP
 */
export async function PATCH(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { otp_code } = await req.json();
    if (!otp_code) {
      return NextResponse.json(
        { error: "OTP code is required" },
        { status: 400 },
      );
    }

    const result = await AuthService.confirmPhoneVerification(
      payload.userId,
      otp_code,
    );
    return NextResponse.json(result, { status: 200 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "";
    if (errorMsg.includes("No pending") || errorMsg.includes("Invalid")) {
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = errorMsg || i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}