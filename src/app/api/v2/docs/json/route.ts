import { NextResponse } from "next/server";
import { swaggerSpec } from "@/features/shared/lib/swagger";

export async function GET() {
  return NextResponse.json(swaggerSpec, {
    headers: {
      "Cache-Control": "no-store, must-revalidate",
    },
  });
}
