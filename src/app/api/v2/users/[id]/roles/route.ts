import { NextRequest, NextResponse } from "next/server";
import { UserService } from "@/features/auth/services/user.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { withRole, HandlerContext, Role } from "@/features/shared/lib/rbac";

/**
 * PATCH - Assign role to user (Admin only)
 */
async function assignRoleHandler(
  request: Request,
  { params, user }: HandlerContext,
) {
  try {
    const { role } = await request.json();
    if (!role) {
      return NextResponse.json({ error: "Role is required" }, { status: 400 });
    }

    const targetUserId = params.id;
    const updated = await UserService.assignRole(targetUserId, role);

    return NextResponse.json(toSnakeCase({ user: updated }));
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(request.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const PATCH = withRole(Role.ADMIN, assignRoleHandler);
