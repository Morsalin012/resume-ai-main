import {
  getLocalSessionUser,
  isLocalDemoEnabled,
} from "@/lib/local-auth";
import { listLocalPosts } from "@/lib/local-data";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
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

  return NextResponse.json({
    posts: listLocalPosts({ authorId: user.id, currentUserId: user.id }),
  });
}
