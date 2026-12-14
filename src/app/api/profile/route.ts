import {
  getLocalProfile,
  getLocalUserByIdentifier,
  updateLocalProfile,
} from "@/lib/local-data";
import {
  getLocalSessionUser,
  isLocalDemoEnabled,
  readJsonObject,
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

  const identifier = new URL(request.url).searchParams.get("u");
  if (!identifier) {
    return NextResponse.json(
      { detail: "A username or user ID is required." },
      { status: 400 }
    );
  }

  const user = getLocalUserByIdentifier(identifier);
  if (!user) {
    return NextResponse.json({ detail: "Profile not found." }, { status: 404 });
  }

  return NextResponse.json({ user, profile: getLocalProfile(user.id) });
}

const PROFILE_FIELDS = new Set([
  "title",
  "bio",
  "location",
  "website",
  "phone_numbers",
  "social_media",
  "experiences",
  "educations",
  "skills",
  "languages",
  "interests",
  "projects",
  "certifications",
  "achievements",
]);

export async function PATCH(request: Request) {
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
  const updates = body?.profile;
  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates) ||
    Object.keys(updates).length === 0
  ) {
    return NextResponse.json({ detail: "Profile updates are required." }, { status: 400 });
  }

  for (const [field, value] of Object.entries(updates)) {
    if (!PROFILE_FIELDS.has(field)) {
      return NextResponse.json({ detail: `Unsupported profile field: ${field}.` }, { status: 400 });
    }

    if (["title", "bio", "location", "website"].includes(field)) {
      if (typeof value !== "string" || value.length > 2000) {
        return NextResponse.json(
          { detail: `${field} must be text no longer than 2,000 characters.` },
          { status: 400 }
        );
      }
    } else if (field === "social_media") {
      if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value) ||
        Object.values(value).some(
          (item) => typeof item !== "string" || item.length > 500
        )
      ) {
        return NextResponse.json(
          { detail: "Social media links must be a map of short text values." },
          { status: 400 }
        );
      }
    } else if (
      !Array.isArray(value) ||
      value.length > 100 ||
      value.some(
        (item) =>
          typeof item !== "string" &&
          (typeof item !== "object" || item === null || Array.isArray(item))
      )
    ) {
      return NextResponse.json(
        { detail: `${field} must be a list of text values or objects.` },
        { status: 400 }
      );
    }
  }

  const profile = updateLocalProfile(
    user.id,
    updates as Record<string, unknown>
  );
  return NextResponse.json({ user, profile });
}
