import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { UserModel } from "@/features/shared/models/user.model";
import { prisma } from "@/features/shared/lib/prisma";
import bcrypt from "bcryptjs";

const userModel = new UserModel(prisma);

/**
 * GET - Get pending email change status
 */
export async function GET(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pendingEmail = await AuthService.getPendingEmailChange(payload.userId);
    return NextResponse.json(
      { pending_email: pendingEmail, has_pending: !!pendingEmail },
      { status: 200 },
    );
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * PATCH - Change email - starts verification flow after password check
 */
export async function PATCH(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { new_email, password } = await req.json();
    if (!new_email || !password) {
      return NextResponse.json(
        { error: "New email and password are required" },
        { status: 400 },
      );
    }

    const user = await userModel.findById(payload.userId);
    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return NextResponse.json(
        { error: "Invalid password" },
        { status: 401 },
      );
    }

    const result = await AuthService.changeEmail(payload.userId, new_email);
    if (result && "pending" in result) {
      await AuthService.requestEmailVerification(payload.userId, new_email);
      return NextResponse.json(
        { message: "Verification code sent to your new email", pending_email: new_email },
        { status: 200 },
      );
    }

    return NextResponse.json(
      { message: "Email updated successfully" },
      { status: 200 },
    );
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * DELETE - Cancel pending email change
 */
export async function DELETE(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await AuthService.cancelPendingEmailChange(payload.userId);
    return NextResponse.json(
      { message: "Pending email change cancelled" },
      { status: 200 },
    );
  } catch (err: unknown) {
    const locale = getLocaleFromHeaders(req.headers);
    const i18n = getTranslations(locale);
    const message =
      err instanceof Error ? err.message : i18n.t("Messages.errorOccurred");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
