import {
  getLocalSessionUser,
  isLocalDemoEnabled,
  readJsonObject,
} from "@/lib/local-auth";
import { createLocalCategory } from "@/lib/local-data";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo API is disabled in production." },
      { status: 503 }
    );
  }
  if (!getLocalSessionUser(request)) {
    return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  }

  const body = await readJsonObject(request);
  if (!body || typeof body.category !== "string") {
    return NextResponse.json(
      { detail: "A category name is required." },
      { status: 400 }
    );
  }

  const name = body.category.trim();
  if (!name || name.length > 80 || !/[a-z0-9]/i.test(name)) {
    return NextResponse.json(
      { detail: "Category names must contain letters or numbers and be 80 characters or fewer." },
      { status: 400 }
    );
  }

  const category = createLocalCategory(name);
  if (!category) {
    return NextResponse.json({ detail: "That category already exists." }, { status: 409 });
  }
  return NextResponse.json({ category }, { status: 201 });
}
