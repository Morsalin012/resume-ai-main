import { getLocalSessionUser, isLocalDemoEnabled } from "@/lib/local-auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo authentication API is disabled in production." },
      { status: 503 }
    );
  }

  if (!getLocalSessionUser(request)) {
    return NextResponse.json({ detail: "Session is not valid." }, { status: 401 });
  }

  return NextResponse.json({ detail: "Session is valid." });
}
