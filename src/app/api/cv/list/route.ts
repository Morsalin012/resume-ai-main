import {
  getLocalDatabase,
  getLocalSessionUser,
  isLocalDemoEnabled,
} from "@/lib/local-auth";
import { getLocalPostOwner } from "@/lib/local-data";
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

  const rawPostId = new URL(request.url).searchParams.get("post");
  const postId = Number(rawPostId);
  if (!rawPostId || !Number.isSafeInteger(postId) || postId < 1) {
    return NextResponse.json({ detail: "A valid job post is required." }, { status: 400 });
  }

  const ownerId = getLocalPostOwner(postId);
  if (ownerId === undefined) {
    return NextResponse.json({ detail: "Job post not found." }, { status: 404 });
  }
  if (ownerId !== user.id) {
    return NextResponse.json({ detail: "You cannot view these applications." }, { status: 403 });
  }

  const rows = getLocalDatabase()
    .prepare(
      `SELECT a.id, a.status, a.created_at,
              u.id AS user_id, u.first_name, u.last_name, u.email, u.username
       FROM applications a
       JOIN users u ON u.id = a.user_id
       WHERE a.post_id = ?
       ORDER BY a.created_at DESC, a.id DESC`
    )
    .all(postId) as Array<{
    id: number;
    status: string;
    created_at: string;
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    username: string;
  }>;

  return NextResponse.json({
    applications: rows.map((row) => ({
      id: row.id,
      status: row.status,
      created_at: row.created_at,
      post: { id: postId },
      user: {
        id: row.user_id,
        first_name: row.first_name,
        last_name: row.last_name,
        email: row.email,
        username: row.username,
      },
    })),
  });
}
