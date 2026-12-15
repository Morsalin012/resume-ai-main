import { isLocalDemoEnabled } from "@/lib/local-auth";
import { NextResponse } from "next/server";

interface RouteContext {
  params: { provider: string };
}

export async function POST(_request: Request, { params }: RouteContext) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo API is disabled in production." },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { detail: `${params.provider} sign-in requires OAuth client credentials.` },
    { status: 501 }
  );
}
