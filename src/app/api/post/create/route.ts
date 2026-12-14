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
  if (
    !body ||
    typeof body.content !== "string" ||
    body.content.trim().length === 0 ||
    body.content.length > 10000 ||
    typeof body.is_job_circular !== "boolean" ||
    (body.category !== "" && typeof body.category !== "string")
  ) {
    return NextResponse.json(
      { detail: "Enter post text up to 10,000 characters and select valid options." },
      { status: 400 }
    );
  }

  const database = getLocalDatabase();
  let categoryId: number | null = null;
  if (body.category) {
    const category = database
      .prepare("SELECT id FROM categories WHERE slug = ? COLLATE NOCASE")
      .get(body.category) as { id: number } | undefined;
    if (!category) {
      return NextResponse.json({ detail: "Category not found." }, { status: 400 });
    }
    categoryId = category.id;
  }

  const result = database
    .prepare(
      `INSERT INTO posts (user_id, category_id, content, is_job_circular)
       VALUES (?, ?, ?, ?)`
    )
    .run(user.id, categoryId, body.content.trim(), Number(body.is_job_circular));

  return NextResponse.json({ id: Number(result.lastInsertRowid) }, { status: 201 });
}
