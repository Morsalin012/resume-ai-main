import { isLocalDemoEnabled } from "@/lib/local-auth";
import { getLocalCategoryBySlug } from "@/lib/local-data";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo API is disabled in production." },
      { status: 503 }
    );
  }

  const slug = new URL(request.url).searchParams.get("slung");
  if (!slug) {
    return NextResponse.json({ detail: "A category is required." }, { status: 400 });
  }

  const category = getLocalCategoryBySlug(slug);
  if (!category) {
    return NextResponse.json({ detail: "Category not found." }, { status: 404 });
  }

  return NextResponse.json({ category });
}
