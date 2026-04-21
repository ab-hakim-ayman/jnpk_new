import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

/**
 * POST - Request reactivation OTP
 */
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const result = await AuthService.requestReactivation(email);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

/**
 * PATCH - Verify OTP & reactivate (auto login)
 */
export async function PATCH(req: NextRequest) {
  try {
    const { email, otp_code } = await req.json();

    if (!email || !otp_code) {
      return NextResponse.json({ error: "Email and OTP code are required" }, { status: 400 });
    }

    await AuthService.reactivateAccount(email, otp_code);

    return NextResponse.json({ 
      message: "Account reactivated successfully. You can now login.",
      requires_login: true 
    });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
