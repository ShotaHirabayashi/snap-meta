import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: vi.fn().mockReturnValue("/"),
  useRouter: vi.fn().mockReturnValue({
    push: vi.fn(),
    back: vi.fn(),
    replace: vi.fn(),
  }),
}));

// Mock next/link
vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
    [key: string]: unknown;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// Mock sessionStorage
const mockSessionStorage = {
  getItem: vi.fn().mockReturnValue(null),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};
Object.defineProperty(window, "sessionStorage", {
  value: mockSessionStorage,
});

import Home from "@/app/page";
import AnalyzePage from "@/app/analyze/page";

describe("Home ページ", () => {
  it("エラーなくレンダリングされる", () => {
    render(<Home />);
    expect(screen.getByText("SnapMeta")).toBeInTheDocument();
  });

  it("メイン見出しを表示する", () => {
    render(<Home />);
    expect(screen.getByText("メタタグ入力")).toBeInTheDocument();
    expect(screen.getByText("生成コード")).toBeInTheDocument();
    expect(screen.getByText("SNSプレビュー")).toBeInTheDocument();
  });

  it("テンプレート保存ボタンを表示する", () => {
    render(<Home />);
    expect(screen.getByText("テンプレート保存")).toBeInTheDocument();
  });
});

describe("AnalyzePage ページ", () => {
  it("エラーなくレンダリングされる", () => {
    render(<AnalyzePage />);
    expect(screen.getByText("URL解析")).toBeInTheDocument();
  });

  it("URL入力フィールドを表示する", () => {
    render(<AnalyzePage />);
    expect(
      screen.getByPlaceholderText("https://example.com")
    ).toBeInTheDocument();
  });

  it("解析ボタンを表示する", () => {
    render(<AnalyzePage />);
    expect(screen.getByText("解析")).toBeInTheDocument();
  });
});
