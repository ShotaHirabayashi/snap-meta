import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the db module directly
const mockAll = vi.fn().mockReturnValue([]);
const mockGet = vi.fn().mockReturnValue({ total: 0 });
const mockRun = vi.fn().mockReturnValue({ lastInsertRowid: 1 });
const mockPrepare = vi.fn().mockReturnValue({
  all: mockAll,
  get: mockGet,
  run: mockRun,
});

vi.mock("@/lib/db", () => ({
  getDb: vi.fn().mockImplementation(() => ({
    prepare: mockPrepare,
  })),
}));

vi.mock("nanoid", () => ({
  nanoid: vi.fn().mockReturnValue("abc1234567"),
}));

import { GET, POST } from "@/app/api/templates/route";
import { NextRequest } from "next/server";

function createRequest(url: string, options?: RequestInit): NextRequest {
  return new NextRequest(new URL(url, "http://localhost:3000"), options);
}

describe("GET /api/templates", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockReturnValue({ total: 0 });
    mockAll.mockReturnValue([]);
  });

  it("ステータス200を返す", async () => {
    const req = createRequest("http://localhost:3000/api/templates");
    const res = await GET(req);
    expect(res.status).toBe(200);
  });

  it("正しいレスポンス構造を返す", async () => {
    const req = createRequest("http://localhost:3000/api/templates");
    const res = await GET(req);
    const data = await res.json();
    expect(data).toHaveProperty("templates");
    expect(data).toHaveProperty("total");
    expect(data).toHaveProperty("page");
    expect(data).toHaveProperty("totalPages");
  });

  it("カテゴリフィルターが動作する", async () => {
    const req = createRequest(
      "http://localhost:3000/api/templates?category=blog"
    );
    await GET(req);
    const sql = mockPrepare.mock.calls[0][0];
    expect(sql).toContain("WHERE category = ?");
  });

  it("ソートパラメータが動作する (newest)", async () => {
    const req = createRequest(
      "http://localhost:3000/api/templates?sort=newest"
    );
    await GET(req);
    const sql = mockPrepare.mock.calls[1][0];
    expect(sql).toContain("created_at DESC");
  });

  it("ソートパラメータが動作する (popular - デフォルト)", async () => {
    const req = createRequest("http://localhost:3000/api/templates");
    await GET(req);
    const sql = mockPrepare.mock.calls[1][0];
    expect(sql).toContain("use_count DESC");
  });
});

describe("POST /api/templates", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRun.mockReturnValue({ lastInsertRowid: 1 });
  });

  it("正常にテンプレートを作成し201を返す", async () => {
    const req = createRequest("http://localhost:3000/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Template",
        category: "blog",
        metaTags: { title: "Test" },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data).toHaveProperty("id");
    expect(data).toHaveProperty("slug");
    expect(data).toHaveProperty("createdAt");
  });

  it("name が欠けている場合 400 を返す", async () => {
    const req = createRequest("http://localhost:3000/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ metaTags: { title: "Test" } }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("metaTags が欠けている場合 400 を返す", async () => {
    const req = createRequest("http://localhost:3000/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
