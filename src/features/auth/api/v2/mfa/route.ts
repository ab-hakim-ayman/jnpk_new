import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "@/features/auth/services/auth.service";
import { getAuthUser } from "@/features/shared/lib/auth";
import { getTranslations, getLocaleFromHeaders } from "@/features/shared/lib/i18n";

// app/api/v2/auth/mfa/route.ts

/**
 * GET - Get MFA setup info
 */
export async function GET(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ✅ স্পেসিফিকেশন অনুযায়ী: কোন body লাগবে না
    const mfaInfo = await AuthService.getMFASetup(payload.userId);
    return NextResponse.json(mfaInfo, { status: 200 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error occurred" },
      { status: 500 }
    );
  }
}

/**
 * POST - Initialize MFA setup (Enable MFA)
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ✅ স্পেসিফিকেশন অনুযায়ী: { "factor_type": "google_authenticator" }
    const { factor_type } = await req.json();

    if (!factor_type || factor_type !== "google_authenticator") {
      return NextResponse.json(
        { error: "Invalid factor type. Only 'google_authenticator' is supported" },
        { status: 400 }
      );
    }

    const result = await AuthService.initializeMFA(payload.userId, factor_type);
    return NextResponse.json(result, { status: 200 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error occurred" },
      { status: 500 }
    );
  }
}

/**
 * PATCH - Verify and activate MFA
 */
export async function PATCH(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ✅ স্পেসিফিকেশন অনুযায়ী: { "factor_type": "google_authenticator", "code": "123456" }
    const { factor_type, code } = await req.json();

    if (!factor_type || !code) {
      return NextResponse.json(
        { error: "Factor type and code are required" },
        { status: 400 }
      );
    }

    const result = await AuthService.verifyAndActivateMFA(
      payload.userId,
      factor_type,
      code
    );

    return NextResponse.json(result, { status: 200 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error occurred" },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Disable MFA
 */
export async function DELETE(req: NextRequest) {
  try {
    const payload = await getAuthUser(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ✅ স্পেসিফিকেশন অনুযায়ী: { "factor_type": "google_authenticator", "code": "123456" }
    const { factor_type, code } = await req.json();

    if (!factor_type || !code) {
      return NextResponse.json(
        { error: "Factor type and code are required" },
        { status: 400 }
      );
    }

    const result = await AuthService.disableMFA(
      payload.userId,
      factor_type,
      code
    );

    return NextResponse.json(result, { status: 200 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error occurred" },
      { status: 500 }
    );
  }
}