import { NextRequest, NextResponse } from "next/server";
import { ProfileService } from "@/features/profile/services/profile.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { withRole, HandlerContext, Role } from "@/features/shared/lib/rbac";

// GET - Search profiles (Admin)
async function searchProfilesHandler(
  request: Request,
  { user }: HandlerContext,
) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const is_verified = searchParams.get("is_verified") || "";

    // Build search query object
    const query: Record<string, string> = {};
    if (q) query.q = q;
    if (is_verified) query.is_verified = is_verified;

    const profiles = await ProfileService.searchProfiles(query);

    // Manual pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedProfiles = profiles.slice(startIndex, endIndex);

    const totalPages = Math.ceil(profiles.length / limit);

    return NextResponse.json(
      toSnakeCase({
        data: paginatedProfiles,
        pagination: {
          page,
          limit,
          total: profiles.length,
          total_pages: totalPages,
        },
        query: {
          q,
          is_verified,
        },
      }),
    );
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(request.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const GET = withRole(Role.ADMIN, searchProfilesHandler);
