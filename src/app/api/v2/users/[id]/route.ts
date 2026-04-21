import { NextRequest, NextResponse } from "next/server";
import { UserService } from "@/features/auth/services/user.service";
import { toSnakeCase } from "@/features/shared/lib/transformers/api";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { withRole, HandlerContext, Role } from "@/features/shared/lib/rbac";

// GET - Get user by ID (Admin)
async function getUserHandler(
  request: Request,
  { params, user }: HandlerContext,
) {
  try {
    const targetUser = await UserService.getUserById(params.id);
    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json(toSnakeCase(targetUser));
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(request.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const GET = withRole(Role.ADMIN, getUserHandler);

// PUT - Full update user (Admin)
async function updateUserHandler(
  request: Request,
  { params, user }: HandlerContext,
) {
  try {
    const body = await request.json();
    const updated = await UserService.updateUser(params.id, body);
    return NextResponse.json(toSnakeCase({ user: updated }));
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(request.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const PUT = withRole(Role.ADMIN, updateUserHandler);

// PATCH - Partial update/reactivate (Admin)
async function patchUserHandler(
  request: Request,
  { params, user }: HandlerContext,
) {
  try {
    const body = await request.json();
    const updated = await UserService.patchUser(params.id, body);
    return NextResponse.json(toSnakeCase({ user: updated }));
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(request.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const PATCH = withRole(Role.ADMIN, patchUserHandler);

// DELETE - Soft delete/archive (Admin)
async function deleteUserHandler(
  request: Request,
  { params, user }: HandlerContext,
) {
  try {
    await UserService.deleteUser(params.id);
    return NextResponse.json({ message: "User archived successfully" });
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(request.headers);
    const i18n = getTranslations(locale);
    const message = i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export const DELETE = withRole(Role.ADMIN, deleteUserHandler);
