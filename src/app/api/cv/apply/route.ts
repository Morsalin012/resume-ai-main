import {
  getLocalDatabase,
  getLocalSessionUser,
  isLocalDemoEnabled,
  readJsonObject,
} from "@/lib/local-auth";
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

  const body = await readJsonObject(request);
  if (body && body.cv !== undefined && body.cv !== null) {
    return NextResponse.json(
      { detail: "CV attachments are not supported by the local demo." },
      { status: 501 }
    );
  }
  const postId =
    typeof body?.post === "number" ? body.post : Number(body?.post);
  if (!Number.isSafeInteger(postId) || postId < 1) {
    return NextResponse.json({ detail: "A valid job post is required." }, { status: 400 });
  }

  const database = getLocalDatabase();
  const post = database
    .prepare("SELECT id, user_id, is_job_circular FROM posts WHERE id = ?")
    .get(postId) as
    | { id: number; user_id: number; is_job_circular: number }
    | undefined;

  if (!post || !post.is_job_circular) {
    return NextResponse.json({ detail: "Job post not found." }, { status: 404 });
  }
  if (post.user_id === user.id) {
    return NextResponse.json({ detail: "You cannot apply to your own job post." }, { status: 400 });
  }

  const existing = database
    .prepare("SELECT id FROM applications WHERE post_id = ? AND user_id = ?")
    .get(postId, user.id);
  if (existing) {
    return NextResponse.json({ detail: "You have already applied to this job." }, { status: 409 });
  }

  const result = database
    .prepare("INSERT INTO applications (post_id, user_id) VALUES (?, ?)")
    .run(postId, user.id);
  database
    .prepare("INSERT INTO notifications (user_id, title) VALUES (?, ?)")
    .run(
      post.user_id,
      `${user.first_name} ${user.last_name} applied to your job post.`
    );

  return NextResponse.json(
    { id: Number(result.lastInsertRowid), status: "Applied" },
    { status: 201 }
  );
}
