import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

/**
 * POST - Send generic OTP
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { otp_type } = await req.json().catch(() => ({}));
    const result = await AuthService.otpRequest(
      payload.userId,
      otp_type || "general",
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
 * PATCH - Resend OTP
 */
export async function PATCH_RESEND(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { otp_type } = await req.json().catch(() => ({}));
    const result = await AuthService.otpResend(
      payload.userId,
      otp_type || "general",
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
 * PATCH - Verify OTP
 */
export async function PATCH_VERIFY(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { otp_type, otp_code } = await req.json();
    if (!otp_code) {
      return NextResponse.json(
        { error: "OTP code is required" },
        { status: 400 },
      );
    }

    await AuthService.otpVerify(
      payload.userId,
      otp_code,
      otp_type || "general",
    );
    return NextResponse.json(
      { message: "OTP verified successfully" },
      { status: 200 },
    );
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
