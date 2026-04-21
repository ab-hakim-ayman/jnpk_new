import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { Role } from "@/features/shared/lib/rbac/types";

// DELETE /api/v2/auth/sessions/{id}
// Revoke a specific session by ID
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: sessionId } = await params;
    const isAdmin =
      payload.userRole === Role.ADMIN || payload.userRole === Role.SUPER_ADMIN;
    await AuthService.revokeSession(sessionId, payload.userId, isAdmin);
    return NextResponse.json(
      { message: "Session revoked successfully" },
      { status: 200 },
    );
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
