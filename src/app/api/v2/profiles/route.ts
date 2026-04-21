import { NextRequest, NextResponse } from "next/server";
import { ProfileService } from "@/features/profile/services/profile.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

/**
 * @swagger
 * /api/v2/profiles:
 *   get:
 *     summary: List public profiles
 *     description: Get all public profiles (Public access)
 *     tags:
 *       - Profiles
 *     responses:
 *       200:
 *         description: Profiles list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Profile'
 */

// GET - List public profiles (Public)
export async function GET() {
  try {
    // ✅ FIXED: Implement getAllProfiles in ProfileService
    const profiles = await ProfileService.getAllProfiles();
    // Transform to snake_case for API response
    return NextResponse.json(toSnakeCase({ data: profiles }));
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(null);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
