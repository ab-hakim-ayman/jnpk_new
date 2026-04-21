import { NextRequest, NextResponse } from "next/server";
import { UserService } from "@/features/auth/services/user.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

// DELETE - Deactivate my account (User)
export async function DELETE(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await UserService.deactivateMe(payload.userId);
    return NextResponse.json(
      { message: "Account deactivated successfully" },
      { status: 200 },
    );
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
