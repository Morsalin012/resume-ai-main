import { getLocalSessionUser, getLocalDatabase, isLocalDemoEnabled } from "@/lib/local-auth";
import { formatLocalTime } from "@/lib/local-data";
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

  const notifications = getLocalDatabase()
    .prepare(
      `SELECT id, title, is_read, created_at
       FROM notifications WHERE user_id = ?
       ORDER BY created_at DESC, id DESC`
    )
    .all(user.id) as Array<{
    id: number;
    title: string;
    is_read: number;
    created_at: string;
  }>;

  return NextResponse.json(
    notifications.map((notification) => ({
      ...notification,
      is_read: Boolean(notification.is_read),
      formatted_time: formatLocalTime(notification.created_at),
    }))
  );
}
