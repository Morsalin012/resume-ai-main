import {
  getLocalDatabase,
  getLocalSessionUser,
  isLocalDemoEnabled,
} from "@/lib/local-auth";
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
    .prepare(
      `SELECT a.id, a.status, a.feedback_initial, a.feedback_final, a.post_id
       FROM applications a WHERE a.user_id = ?`
    )
    .all(user.id) as Array<{
    id: number;
    status: string;
    feedback_initial: string | null;
    feedback_final: string | null;
    post_id: number;
  }>;

  return NextResponse.json({
    feedback: rows.map((row) => ({
      id: row.id,
      initial: row.feedback_initial,
      final: row.feedback_final
        ? JSON.parse(row.feedback_final)
        : null,
      cv: {
        id: row.id,
        status: row.status,
        post: { id: row.post_id },
      },
    })),
  });
}
