import { isLocalDemoEnabled } from "@/lib/local-auth";
import { listLocalCategories } from "@/lib/local-data";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo API is disabled in production." },
      { status: 503 }
    );
  }

  return NextResponse.json({ categories: listLocalCategories() });
}
