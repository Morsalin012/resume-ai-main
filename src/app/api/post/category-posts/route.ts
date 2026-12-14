import { isLocalDemoEnabled, getLocalSessionUser } from "@/lib/local-auth";
import { getLocalCategoryBySlug, listLocalPosts } from "@/lib/local-data";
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
  if (!slug || !getLocalCategoryBySlug(slug)) {
    return NextResponse.json({ detail: "Category not found." }, { status: 404 });
  }

  const currentUser = getLocalSessionUser(request);
  return NextResponse.json({
    posts: listLocalPosts({
      categorySlug: slug,
      currentUserId: currentUser?.id,
    }),
  });
}
