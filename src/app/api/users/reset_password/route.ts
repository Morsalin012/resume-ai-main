import { isLocalDemoEnabled } from "@/lib/local-auth";
import { NextResponse } from "next/server";

export async function POST() {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo API is disabled in production." },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { detail: "Password reset requires an email delivery provider, which is not configured." },
    { status: 501 }
  );
}
