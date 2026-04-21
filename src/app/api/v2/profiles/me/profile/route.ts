import { NextRequest, NextResponse } from "next/server";
import { ProfileService } from "@/features/profile/services/profile.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

/**
 * GET - Get my profile
 */
export async function GET(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const profile = await ProfileService.getProfile(payload.userId);
    return NextResponse.json(toSnakeCase(profile), { status: 200 });
  } catch (err: unknown) {
    console.error("[Profile API] Error:", err);
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * PUT - Replace my profile
 */
export async function PUT(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const updated = await ProfileService.updateProfile(payload.userId, body);
    return NextResponse.json(toSnakeCase(updated), { status: 200 });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * PATCH - Partial update my profile
 */
export async function PATCH(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const updated = await ProfileService.partialUpdateProfile(
      payload.userId,
      body,
    );
    return NextResponse.json(toSnakeCase(updated), { status: 200 });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
