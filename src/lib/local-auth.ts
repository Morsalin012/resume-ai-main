import "server-only";

import { randomBytes, scryptSync, createHash, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

export interface PublicUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  username: string;
}

interface UserRecord extends PublicUser {
  password_salt: string;
  password_hash: string;
}

const SESSION_COOKIE = "resume_ai_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

const globalForLocalAuth = globalThis as typeof globalThis & {
  localAuthDatabase?: DatabaseSync;
};

function initializeDatabase(database: DatabaseSync): void {
  database.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      username TEXT NOT NULL COLLATE NOCASE UNIQUE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS profiles (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data_json TEXT NOT NULL DEFAULT '{}'
    );
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL COLLATE NOCASE UNIQUE,
      slug TEXT NOT NULL COLLATE NOCASE UNIQUE
    );
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      content TEXT NOT NULL,
      is_job_circular INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'Applied',
      feedback_initial TEXT,
      feedback_final TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(post_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    INSERT OR IGNORE INTO categories (name, slug) VALUES
      ('General', 'general'),
      ('Jobs', 'jobs');
    INSERT OR IGNORE INTO profiles (user_id)
      SELECT id FROM users;
  `);
}

function getDatabase(): DatabaseSync {
  if (process.env.NODE_ENV === "production") {
    throw new Error("The local demo authentication API is disabled in production.");
  }

  if (globalForLocalAuth.localAuthDatabase) {
    initializeDatabase(globalForLocalAuth.localAuthDatabase);
    return globalForLocalAuth.localAuthDatabase;
  }

  const dataDirectory = join(process.cwd(), ".local-data");
  mkdirSync(dataDirectory, { recursive: true });

  const database = new DatabaseSync(join(dataDirectory, "resume-ai.sqlite"));
  initializeDatabase(database);

  globalForLocalAuth.localAuthDatabase = database;
  return database;
}

export function getLocalDatabase(): DatabaseSync {
  return getDatabase();
}

export function isLocalDemoEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

export async function readJsonObject(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return null;
    }
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function findLocalUserByEmail(email: string): UserRecord | undefined {
  return getDatabase()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as UserRecord | undefined;
}

export function localUserExists(email: string, username: string): boolean {
  return Boolean(
    getDatabase()
      .prepare("SELECT 1 FROM users WHERE email = ? OR username = ?")
      .get(email, username)
  );
}

export function createLocalUser(input: {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
}): PublicUser {
  const salt = randomBytes(16).toString("hex");
  const passwordHash = scryptSync(input.password, salt, 64).toString("hex");
  const database = getDatabase();
  const result = database
    .prepare(
      `INSERT INTO users
        (first_name, last_name, email, username, password_salt, password_hash)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.firstName,
      input.lastName,
      input.email,
      input.username,
      salt,
      passwordHash
    );

  database
    .prepare("INSERT INTO profiles (user_id) VALUES (?)")
    .run(Number(result.lastInsertRowid));

  return {
    id: Number(result.lastInsertRowid),
    first_name: input.firstName,
    last_name: input.lastName,
    email: input.email,
    username: input.username,
  };
}

export function verifyLocalPassword(
  user: UserRecord,
  password: string
): boolean {
  const expectedHash = Buffer.from(user.password_hash, "hex");
  const actualHash = scryptSync(password, user.password_salt, 64);
  return (
    expectedHash.length === actualHash.length &&
    timingSafeEqual(expectedHash, actualHash)
  );
}

export function createLocalSession(userId: number): {
  token: string;
  maxAge: number;
} {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const database = getDatabase();
  const now = Math.floor(Date.now() / 1000);

  database.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now);
  database
    .prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(tokenHash, userId, now + SESSION_TTL_SECONDS);

  return { token, maxAge: SESSION_TTL_SECONDS };
}

function sessionToken(request: Request): string | undefined {
  const cookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));

  return cookie?.slice(SESSION_COOKIE.length + 1);
}

export function getLocalSessionUser(
  request: Request
): PublicUser | undefined {
  const token = sessionToken(request);
  if (!token) {
    return undefined;
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const now = Math.floor(Date.now() / 1000);

  return getDatabase()
    .prepare(
      `SELECT users.id, users.first_name, users.last_name, users.email, users.username
       FROM sessions
       JOIN users ON users.id = sessions.user_id
       WHERE sessions.token_hash = ? AND sessions.expires_at > ?`
    )
    .get(tokenHash, now) as PublicUser | undefined;
}

export function deleteLocalSession(request: Request): void {
  const token = sessionToken(request);
  if (!token) {
    return;
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  getDatabase().prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
}

export function localSessionCookie(token: string, maxAge: number): string {
  return `${SESSION_COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}`;
}

export function expiredLocalSessionCookie(): string {
  return `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`;
}
