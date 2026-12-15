import {
  getLocalDatabase,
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

  const rows = getLocalDatabase()
    .prepare("SELECT post_id FROM applications WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id) as Array<{ post_id: number }>;
  const postsById = new Map<number, Record<string, unknown>>();
  for (const post of listLocalPosts({ currentUserId: user.id })) {
    if (typeof post.id === "number") {
      postsById.set(post.id, post);
    }
  }

  return NextResponse.json({
    posts: rows
      .map((row) => postsById.get(row.post_id))
      .filter((post): post is Record<string, unknown> => post !== undefined),
  });
}
