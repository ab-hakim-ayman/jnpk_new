import { NextRequest, NextResponse } from "next/server";
import { ProfileService } from "@/features/profile/services/profile.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { withRole, HandlerContext, Role } from "@/features/shared/lib/rbac";

/**
 * PATCH - Update admin notes for profile (Admin)
 */
async function updateNotesHandler(
  request: Request,
  { params, user }: HandlerContext,
) {
  try {
    const { admin_notes } = await request.json();
    const profileId = params.id;

    if (admin_notes === undefined) {
      return NextResponse.json(
        { error: "Admin notes are required" },
        { status: 400 },
      );
    }

    const updated = await ProfileService.addAdminNotes(profileId, admin_notes);
    return NextResponse.json(toSnakeCase(updated));
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(request.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const PATCH = withRole(Role.ADMIN, updateNotesHandler);
