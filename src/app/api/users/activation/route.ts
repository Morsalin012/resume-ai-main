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
    { detail: "Local demo accounts are active immediately; email activation is not configured." },
    { status: 501 }
  );
}
