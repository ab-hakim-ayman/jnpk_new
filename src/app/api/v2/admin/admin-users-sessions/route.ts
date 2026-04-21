import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { Role } from "@/features/shared/lib/rbac/types";
import { prisma } from "@/features/shared/lib/prisma";
import { AuthModel } from "@/features/shared/models/auth.model";

const authModel = new AuthModel(prisma);

/**
 * GET /api/v2/admin/users/{userId}/sessions
 * List all sessions for a specific user
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (payload.userRole !== Role.ADMIN && payload.userRole !== Role.SUPER_ADMIN) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { userId } = await params;
    const sessions = await AuthService.getAllUserSessions(userId);

    return NextResponse.json({ sessions }, { status: 200 });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}