import { NextResponse } from "next/server";
import { ProfileService } from "@/features/profile/services/profile.service";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

// GET - Check username/email availability (Public)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");
    const email = searchParams.get("email");
    const phone = searchParams.get("phone");

    // ✅ Use ProfileService for availability check
    const result = await ProfileService.checkAvailability({
      username: username || undefined,
      email: email || undefined,
      phone: phone || undefined,
    });

    return NextResponse.json({
      username_available: result.username,
      email_available: result.email,
      phone_available: result.phone,
    });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(request.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
