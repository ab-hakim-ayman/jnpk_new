import { NextRequest, NextResponse } from "next/server";
import { UserService } from "@/features/auth/services/user.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { withRole, HandlerContext, Role } from "@/features/shared/lib/rbac";

// GET - Search users (Admin)
async function searchUsersHandler(request: Request, { user }: HandlerContext) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const role = searchParams.get("role") || "";
    const status = searchParams.get("status") || "";

    // Build search query object
    const query: Record<string, string> = {};
    if (q) query.q = q;
    if (role) query.role = role;
    if (status) query.status = status;

    const users = await UserService.searchUsers(query);

    // Manual pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedUsers = users.slice(startIndex, endIndex);

    const totalPages = Math.ceil(users.length / limit);

    return NextResponse.json(
      toSnakeCase({
        data: paginatedUsers,
        pagination: {
          page,
          limit,
          total: users.length,
          total_pages: totalPages,
        },
        query: {
          q,
          role,
          status,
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

export const GET = withRole(Role.ADMIN, searchUsersHandler);
