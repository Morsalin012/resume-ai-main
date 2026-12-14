import {
  createLocalUser,
  isLocalDemoEnabled,
  localUserExists,
  readJsonObject,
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
  if (!body) {
    return NextResponse.json({ detail: "Invalid JSON request body." }, { status: 400 });
  }

  const { first_name, last_name, email, username, password, re_password } = body;
  if (
    typeof first_name !== "string" ||
    typeof last_name !== "string" ||
    typeof email !== "string" ||
    typeof username !== "string" ||
    typeof password !== "string" ||
    typeof re_password !== "string"
  ) {
    return NextResponse.json(
      { detail: "Complete all fields with valid values." },
      { status: 400 }
    );
  }

  const firstName = first_name.trim();
  const lastName = last_name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();

  if (
    !firstName ||
    !lastName ||
    firstName.length > 150 ||
    lastName.length > 150 ||
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    normalizedUsername.length < 3 ||
    normalizedUsername.length > 150 ||
    !/^[a-zA-Z0-9._-]+$/.test(normalizedUsername) ||
    password.length < 8 ||
    password.length > 128
  ) {
    return NextResponse.json(
      { detail: "Check your details. Passwords must be 8–128 characters." },
      { status: 400 }
    );
  }

  if (password !== re_password) {
    return NextResponse.json({ detail: "Passwords do not match." }, { status: 400 });
  }

  if (localUserExists(normalizedEmail, normalizedUsername)) {
    return NextResponse.json(
      { detail: "That email or username is already registered." },
      { status: 409 }
    );
  }

  const user = createLocalUser({
    firstName,
    lastName,
    email: normalizedEmail,
    username: normalizedUsername,
    password,
  });

  return NextResponse.json(user, { status: 201 });
}
