import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { authTransformers } from "@/features/shared/lib/transformers/api";

/**
 * POST - Request password reset
 */
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const result = await AuthService.forgetPassword(email);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

/**
 * PATCH - Reset password using OTP
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, otp_code, new_password } = body;

    if (!email || !otp_code || !new_password) {
      return NextResponse.json({ error: "Email, OTP code and new password are required" }, { status: 400 });
    }

    await AuthService.resetPasswordWithEmail(email, otp_code, new_password);

    return NextResponse.json({ message: "Password reset successfully" });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
