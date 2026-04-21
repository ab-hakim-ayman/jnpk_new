import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";
import { UserModel } from "@/features/shared/models/user.model";
import { prisma } from "@/features/shared/lib/prisma";
import bcrypt from "bcryptjs";

const userModel = new UserModel(prisma);

/**
 * GET - Get pending phone change status
 */
export async function GET(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pendingPhone = await AuthService.getPendingPhoneChange(payload.userId);
    return NextResponse.json(
      { pending_phone: pendingPhone, has_pending: !!pendingPhone },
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
 * PATCH - Change phone - starts verification flow after password check
 */
export async function PATCH(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { new_phone, password } = await req.json();
    if (!new_phone || !password) {
      return NextResponse.json(
        { error: "New phone number and password are required" },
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

    const result = await AuthService.changePhone(payload.userId, new_phone);
    if (result && "pending" in result) {
      await AuthService.requestPhoneVerification(payload.userId, new_phone);
      return NextResponse.json(
        { message: "Verification code sent to your phone", pending_phone: new_phone },
        { status: 200 },
      );
    }

    return NextResponse.json(
      { message: "Phone number updated successfully" },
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
 * DELETE - Cancel pending phone change
 */
export async function DELETE(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await AuthService.cancelPendingPhoneChange(payload.userId);
    return NextResponse.json(
      { message: "Pending phone change cancelled" },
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
