import { NextRequest, NextResponse } from "next/server";
import { ProfileService } from "@/features/profile/services/profile.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { withRole, HandlerContext, Role } from "@/features/shared/lib/rbac";

/**
 * DELETE - Remove profile avatar (Admin)
 */
async function removeAvatarHandler(
  request: Request,
  { params, user }: HandlerContext,
) {
  try {
    const profileId = params.id;
    const updated = await ProfileService.removeProfileAvatar(profileId);
    return NextResponse.json(toSnakeCase(updated));
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(request.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const DELETE = withRole(Role.ADMIN, removeAvatarHandler);
