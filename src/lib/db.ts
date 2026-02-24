import Database from "better-sqlite3";
import path from "path";

const DB_PATH =
  process.env.NODE_ENV === "production"
    ? path.join("/tmp", "snapmeta.db")
    : path.join(process.cwd(), "data", "snapmeta.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  const fs = require("fs");
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'other',
      meta_tags TEXT NOT NULL,
      use_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS analyses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      result TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category);
    CREATE INDEX IF NOT EXISTS idx_templates_use_count ON templates(use_count DESC);
    CREATE INDEX IF NOT EXISTS idx_templates_slug ON templates(slug);
    CREATE INDEX IF NOT EXISTS idx_analyses_url ON analyses(url);
  `);

  return db;
}

export type MetaTags = {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogUrl: string;
  ogType: string;
  ogSiteName: string;
  twitterCard: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterSite: string;
};

export type Template = {
  id: number;
  slug: string;
  name: string;
  category: string;
  meta_tags: string;
  use_count: number;
  created_at: string;
  updated_at: string;
};
