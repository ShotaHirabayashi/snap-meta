import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock global fetch for analyze route
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

import { POST } from "@/app/api/analyze/route";
import { NextRequest } from "next/server";

function createRequest(body: object): NextRequest {
  return new NextRequest(new URL("http://localhost:3000/api/analyze"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/analyze", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("URLが空の場合 400 を返す", async () => {
    const req = createRequest({});
    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("URL is required");
  });

  it("不正なURL形式の場合 400 を返す", async () => {
    const req = createRequest({ url: "not-a-url" });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Invalid URL format");
  });

  it("正常なURLでステータス200を返す", async () => {
    const html = `
      <html>
        <head>
          <title>Test Page</title>
          <meta name="description" content="A test description" />
          <meta property="og:title" content="OG Test" />
          <meta property="og:description" content="OG desc" />
          <meta property="og:image" content="https://example.com/image.jpg" />
          <meta property="og:url" content="https://example.com" />
          <meta property="og:type" content="website" />
          <meta name="twitter:card" content="summary_large_image" />
        </head>
        <body></body>
      </html>
    `;

    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve(html),
    });

    const req = createRequest({ url: "https://example.com" });
    const res = await POST(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data).toHaveProperty("metaTags");
    expect(data).toHaveProperty("issues");
    expect(data).toHaveProperty("suggestions");
    expect(data.metaTags.title).toBe("Test Page");
    expect(data.metaTags.ogTitle).toBe("OG Test");
    expect(data.metaTags.ogImage).toBe("https://example.com/image.jpg");
  });

  it("メタタグがない場合にissuesを報告する", async () => {
    const html = `<html><head></head><body></body></html>`;
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve(html),
    });

    const req = createRequest({ url: "https://example.com" });
    const res = await POST(req);
    const data = await res.json();

    expect(data.issues.length).toBeGreaterThan(0);
    const errorIssues = data.issues.filter(
      (i: { type: string }) => i.type === "error"
    );
    expect(errorIssues.length).toBeGreaterThan(0);
  });

  it("fetchが失敗した場合 422 を返す", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    });

    const req = createRequest({ url: "https://example.com/notfound" });
    const res = await POST(req);
    expect(res.status).toBe(422);
  });
});
