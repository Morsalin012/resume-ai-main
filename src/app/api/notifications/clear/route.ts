import { getLocalSessionUser, getLocalDatabase, isLocalDemoEnabled } from "@/lib/local-auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo API is disabled in production." },
      { status: 503 }
    );
  }

  const user = getLocalSessionUser(request);
  if (!user) {
    return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  }

  getLocalDatabase()
    .prepare("DELETE FROM notifications WHERE user_id = ?")
    .run(user.id);
  return NextResponse.json({ detail: "Notifications cleared." });
}
