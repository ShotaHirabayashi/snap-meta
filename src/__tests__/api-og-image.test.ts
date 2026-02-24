import { describe, it, expect, vi } from "vitest";

// Mock next/og ImageResponse
vi.mock("next/og", () => ({
  ImageResponse: class MockImageResponse {
    body: null = null;
    status: number;
    headers: Headers;
    constructor(_element: unknown, options?: { width?: number; height?: number }) {
      this.status = 200;
      this.headers = new Headers({ "content-type": "image/png" });
      // Store dimensions for test verification
      (this as Record<string, unknown>)._width = options?.width;
      (this as Record<string, unknown>)._height = options?.height;
    }
  },
}));

import { GET } from "@/app/api/og-image/route";
import { NextRequest } from "next/server";

function createRequest(params: Record<string, string> = {}): NextRequest {
  const url = new URL("http://localhost:3000/api/og-image");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return new NextRequest(url);
}

describe("GET /api/og-image", () => {
  it("ステータス200を返す", async () => {
    const req = createRequest();
    const res = await GET(req);
    expect(res.status).toBe(200);
  });

  it("デフォルトパラメータで画像を生成する", async () => {
    const req = createRequest();
    const res = await GET(req);
    expect(res.status).toBe(200);
  });

  it("カスタムパラメータで画像を生成する", async () => {
    const req = createRequest({
      title: "Custom Title",
      subtitle: "Custom Subtitle",
      bgColor: "#ff0000",
      textColor: "#00ff00",
      accentColor: "#0000ff",
    });
    const res = await GET(req);
    expect(res.status).toBe(200);
  });
});
