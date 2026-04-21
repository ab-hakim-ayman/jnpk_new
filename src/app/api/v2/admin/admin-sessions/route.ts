import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { Role } from "@/features/shared/lib/rbac/types";
import { prisma } from "@/features/shared/lib/prisma";
import { AuthModel } from "@/features/shared/models/auth.model";

const authModel = new AuthModel(prisma);

/**
 * GET /api/v2/admin/sessions
 * List all sessions with pagination and filters
 */
export async function GET(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (payload.userRole !== Role.ADMIN && payload.userRole !== Role.SUPER_ADMIN) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const userId = searchParams.get("user_id") || undefined;
    const isActive = searchParams.get("is_active");

    const where: any = {};
    if (userId) {
      where.userId = userId;
    }
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true";
    }

    const skip = (page - 1) * limit;
    const [sessions, total] = await Promise.all([
      prisma.session.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              username: true,
            },
          },
        },
      }),
      prisma.session.count({ where }),
    ]);

    return NextResponse.json({
      sessions: sessions.map((s) => ({
        id: s.id,
        user_id: s.userId,
        user_email: s.user?.email,
        user_username: s.user?.username,
        device: s.device,
        ip: s.ip,
        location: s.location,
        is_active: s.isActive,
        created_at: s.createdAt,
        updated_at: s.updatedAt,
      })),
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}