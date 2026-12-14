import "server-only";

import {
  getLocalDatabase,
  type PublicUser,
} from "@/lib/local-auth";

interface CategoryRow {
  id: number;
  name: string;
  slug: string;
}

export function getLocalUserByIdentifier(
  identifier: string
): PublicUser | undefined {
  return getLocalDatabase()
    .prepare(
      `SELECT id, first_name, last_name, email, username
       FROM users
       WHERE username = ? COLLATE NOCASE OR CAST(id AS TEXT) = ?`
    )
    .get(identifier, identifier) as PublicUser | undefined;
}

export function getLocalProfile(userId: number): Record<string, unknown> {
  const row = getLocalDatabase()
    .prepare("SELECT data_json FROM profiles WHERE user_id = ?")
    .get(userId) as { data_json: string } | undefined;

  const defaultProfile: Record<string, unknown> = {
    title: "",
    bio: "",
    location: "",
    website: "",
    phone_numbers: [],
    social_media: {},
    experiences: [],
    educations: [],
    skills: [],
    languages: [],
    interests: [],
    projects: [],
    certifications: [],
    achievements: [],
  };
  if (!row) return defaultProfile;

  const profile: unknown = JSON.parse(row.data_json);
  if (typeof profile !== "object" || profile === null || Array.isArray(profile)) {
    return defaultProfile;
  }
  return { ...defaultProfile, ...(profile as Record<string, unknown>) };
}

export function updateLocalProfile<T extends object>(
  userId: number,
  updates: T
): Record<string, unknown> {
  const profile = { ...getLocalProfile(userId), ...updates };
  getLocalDatabase()
    .prepare("INSERT OR REPLACE INTO profiles (user_id, data_json) VALUES (?, ?)")
    .run(userId, JSON.stringify(profile));
  return profile;
}

export function listLocalCategories(): Array<{
  id: number;
  name: string;
  slung: string;
}> {
  const rows = getLocalDatabase()
    .prepare("SELECT id, name, slug FROM categories ORDER BY name")
    .all() as Record<string, unknown>[];

  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    slung: String(row.slug),
  }));
}

export function createLocalCategory(name: string): {
  id: number;
  name: string;
  slung: string;
} | undefined {
  const normalizedName = name.trim();
  const slug = normalizedName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (!normalizedName || !slug) {
    throw new Error("Enter a category name containing letters or numbers.");
  }

  const database = getLocalDatabase();
  const existing = database
    .prepare("SELECT 1 FROM categories WHERE name = ? COLLATE NOCASE OR slug = ? COLLATE NOCASE")
    .get(normalizedName, slug);
  if (existing) {
    return undefined;
  }

  const result = database
    .prepare("INSERT INTO categories (name, slug) VALUES (?, ?)")
    .run(normalizedName, slug);

  return {
    id: Number(result.lastInsertRowid),
    name: normalizedName,
    slung: slug,
  };
}

export function getLocalCategoryBySlug(
  slug: string
): { id: number; name: string; slung: string } | undefined {
  const category = getLocalDatabase()
    .prepare("SELECT id, name, slug FROM categories WHERE slug = ? COLLATE NOCASE")
    .get(slug) as CategoryRow | undefined;

  return category
    ? { id: category.id, name: category.name, slung: category.slug }
    : undefined;
}

export function listLocalPosts(options: {
  currentUserId?: number;
  categorySlug?: string;
  authorId?: number;
} = {}): Array<Record<string, unknown>> {
  const conditions: string[] = [];
  const parameters: (string | number | null)[] = [];

  if (options.categorySlug) {
    conditions.push("c.slug = ?");
    parameters.push(options.categorySlug);
  }
  if (options.authorId !== undefined) {
    conditions.push("p.user_id = ?");
    parameters.push(options.authorId);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";
  const rows = getLocalDatabase()
    .prepare(
      `SELECT p.id, p.user_id, u.first_name, u.last_name, u.email, u.username,
              c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
              p.content, p.is_job_circular, p.created_at,
              CASE WHEN ? IS NOT NULL AND EXISTS (
                SELECT 1 FROM applications a
                WHERE a.post_id = p.id AND a.user_id = ?
              ) THEN 1 ELSE 0 END AS is_applied
       FROM posts p
       JOIN users u ON u.id = p.user_id
       LEFT JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ORDER BY p.created_at DESC, p.id DESC`
    )
    .all(
      options.currentUserId ?? null,
      options.currentUserId ?? null,
      ...parameters
    ) as Record<string, unknown>[];

  return rows.map((row) => {
    const categoryId =
      row.category_id === null ? null : Number(row.category_id);
    return {
      id: Number(row.id),
      user: {
        id: Number(row.user_id),
        first_name: String(row.first_name),
        last_name: String(row.last_name),
        email: String(row.email),
        username: String(row.username),
      },
      category: categoryId
      ? {
          id: categoryId,
          name: String(row.category_name),
          slung: String(row.category_slug),
        }
      : null,
      content: String(row.content),
      is_job_circular: Boolean(row.is_job_circular),
      is_applied: Boolean(row.is_applied),
      formatted_time: formatLocalTime(String(row.created_at)),
      created_at: String(row.created_at),
    };
  });
}

export function formatLocalTime(timestamp: string): string {
  const date = new Date(`${timestamp.replace(" ", "T")}Z`);
  return Number.isNaN(date.getTime()) ? timestamp : date.toLocaleString();
}

export function getLocalPostOwner(postId: number): number | undefined {
  const row = getLocalDatabase()
    .prepare("SELECT user_id FROM posts WHERE id = ?")
    .get(postId) as { user_id: number } | undefined;
  return row?.user_id;
}
