import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();

  const template = db
    .prepare("SELECT * FROM templates WHERE id = ? OR slug = ?")
    .get(id, id);

  if (!template) {
    return NextResponse.json(
      { error: "Template not found" },
      { status: 404 }
    );
  }

  db.prepare(
    "UPDATE templates SET use_count = use_count + 1 WHERE id = ? OR slug = ?"
  ).run(id, id);

  return NextResponse.json(template);
}
