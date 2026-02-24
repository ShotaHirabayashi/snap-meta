import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { nanoid } from "nanoid";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const category = searchParams.get("category");
  const sort = searchParams.get("sort") || "popular";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "20", 10);
  const offset = (page - 1) * limit;

  const db = getDb();

  let whereClause = "";
  const params: unknown[] = [];

  if (category && category !== "all") {
    whereClause = "WHERE category = ?";
    params.push(category);
  }

  const orderBy = sort === "newest" ? "created_at DESC" : "use_count DESC";

  const countRow = db
    .prepare(`SELECT COUNT(*) as total FROM templates ${whereClause}`)
    .get(...params) as { total: number };
  const total = countRow?.total ?? 0;

  const templates = db
    .prepare(
      `SELECT * FROM templates ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return NextResponse.json({
    templates,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, category, metaTags } = body;

    if (!name || !metaTags) {
      return NextResponse.json(
        { error: "name and metaTags are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const slug = nanoid(10);

    const stmt = db.prepare(
      `INSERT INTO templates (slug, name, category, meta_tags) VALUES (?, ?, ?, ?)`
    );
    const result = stmt.run(
      slug,
      name,
      category || "other",
      JSON.stringify(metaTags)
    );

    return NextResponse.json(
      {
        id: result.lastInsertRowid,
        slug,
        createdAt: new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create template" },
      { status: 500 }
    );
  }
}
