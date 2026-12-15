import {
  deleteLocalSession,
  expiredLocalSessionCookie,
  isLocalDemoEnabled,
} from "@/lib/local-auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo authentication API is disabled in production." },
      { status: 503 }
    );
  }

  deleteLocalSession(request);
  const response = NextResponse.json({ detail: "Logged out." });
  response.headers.set("Set-Cookie", expiredLocalSessionCookie());
  return response;
}
