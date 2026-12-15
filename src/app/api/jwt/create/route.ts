import {
  createLocalSession,
  findLocalUserByEmail,
  isLocalDemoEnabled,
  localSessionCookie,
  readJsonObject,
  verifyLocalPassword,
} from "@/lib/local-auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo authentication API is disabled in production." },
      { status: 503 }
    );
  }

  const body = await readJsonObject(request);
  if (!body || typeof body.email !== "string" || typeof body.password !== "string") {
    return NextResponse.json(
      { detail: "Email and password are required." },
      { status: 400 }
    );
  }

  const email = body.email.trim().toLowerCase();
  const user = findLocalUserByEmail(email);
  if (
    !user ||
    body.password.length > 128 ||
    !verifyLocalPassword(user, body.password)
  ) {
    return NextResponse.json(
      { detail: "Email or password is incorrect." },
      { status: 401 }
    );
  }

  const session = createLocalSession(user.id);
  const response = NextResponse.json({ detail: "Logged in." });
  response.headers.set(
    "Set-Cookie",
    localSessionCookie(session.token, session.maxAge)
  );
  return response;
}
