import { NextRequest, NextResponse } from "next/server";
import { UserService } from "@/features/auth/services/user.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { withRole, HandlerContext, Role } from "@/features/shared/lib/rbac";

/**
 * @swagger
 * /api/v2/users:
 *   get:
 *     summary: List all users
 *     description: Get all users (Admin only)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *   post:
 *     summary: Create new user
 *     description: Create a new user manually (Admin only)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *     responses:
 *       201:
 *         description: User created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 */

// GET - List users (Admin)
async function listUsersHandler(_request: Request, { user }: HandlerContext) {
  try {
    const users = await UserService.listUsers();
    return NextResponse.json(toSnakeCase({ data: users }));
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(null);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const GET = withRole(Role.ADMIN, listUsersHandler);

// POST - Create user manually (Admin)
async function createUserHandler(req: Request, { user }: HandlerContext) {
  try {
    const body = await req.json();
    const newUser = await UserService.createUser(body);
    return NextResponse.json(toSnakeCase({ user: newUser }), { status: 201 });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const POST = withRole(Role.ADMIN, createUserHandler);
