import {
  getLocalSessionUser,
  isLocalDemoEnabled,
} from "@/lib/local-auth";
import { getLocalProfile, getLocalUserByIdentifier } from "@/lib/local-data";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PROFILE_SECTIONS = [
  "experiences",
  "educations",
  "skills",
  "projects",
  "languages",
  "certifications",
  "achievements",
];

export async function GET(request: Request) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo API is disabled in production." },
      { status: 503 }
    );
  }

  if (!getLocalSessionUser(request)) {
    return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  }

  const identifier = new URL(request.url).searchParams.get("u");
  if (!identifier) {
    return NextResponse.json({ detail: "A user ID is required." }, { status: 400 });
  }

  const user = getLocalUserByIdentifier(identifier);
  if (!user) {
    return NextResponse.json({ detail: "Profile not found." }, { status: 404 });
  }

  const profile = getLocalProfile(user.id);
  const sections = Object.fromEntries(
    PROFILE_SECTIONS.map((section) => [section, ""])
  );

  return NextResponse.json({
    profile: {
      ...profile,
      ...Object.fromEntries(
        PROFILE_SECTIONS.map((section) => [
          section,
          Array.isArray(profile[section]) ? profile[section] : [],
        ])
      ),
    },
    summary: { summary: sections },
  });
}
