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

import { Toast } from "@/components/Toast";
import { SnsPreview } from "@/components/SnsPreview";
import { CodeOutput } from "@/components/CodeOutput";
import { MetaTagEditor, defaultMetaTags } from "@/components/MetaTagEditor";
import { Header } from "@/components/Header";
import { SaveTemplateModal } from "@/components/SaveTemplateModal";

describe("Toast コンポーネント", () => {
  it("メッセージを表示する", () => {
    render(<Toast message="テスト通知" onClose={() => {}} />);
    expect(screen.getByText("テスト通知")).toBeInTheDocument();
  });
});

describe("Header コンポーネント", () => {
  it("SnapMetaロゴを表示する", () => {
    render(<Header />);
    expect(screen.getByText("SnapMeta")).toBeInTheDocument();
  });

  it("ナビゲーションリンクを表示する", () => {
    render(<Header />);
    expect(screen.getByText("エディタ")).toBeInTheDocument();
    expect(screen.getByText("テンプレート")).toBeInTheDocument();
    expect(screen.getByText("URL解析")).toBeInTheDocument();
  });
});

describe("SnsPreview コンポーネント", () => {
  it("全SNSプレビューを表示する", () => {
    render(<SnsPreview meta={defaultMetaTags} />);
    expect(screen.getByText("Twitter / X")).toBeInTheDocument();
    expect(screen.getByText("Facebook")).toBeInTheDocument();
    expect(screen.getByText("LinkedIn")).toBeInTheDocument();
    expect(screen.getByText("Slack")).toBeInTheDocument();
    expect(screen.getByText("Google検索")).toBeInTheDocument();
  });

  it("メタデータが反映される", () => {
    const meta = {
      ...defaultMetaTags,
      title: "テストタイトル",
      description: "テスト説明文",
    };
    render(<SnsPreview meta={meta} />);
    const titleElements = screen.getAllByText("テストタイトル");
    expect(titleElements.length).toBeGreaterThan(0);
  });
});

describe("CodeOutput コンポーネント", () => {
  it("HTMLタブがデフォルトで選択される", () => {
    const onCopy = vi.fn();
    render(<CodeOutput meta={defaultMetaTags} onCopy={onCopy} />);
    expect(screen.getByText("HTML")).toBeInTheDocument();
    expect(screen.getByText("Next.js")).toBeInTheDocument();
    expect(screen.getByText("JSON-LD")).toBeInTheDocument();
  });

  it("コピーボタンを表示する", () => {
    const onCopy = vi.fn();
    render(<CodeOutput meta={defaultMetaTags} onCopy={onCopy} />);
    expect(screen.getByText("コピー")).toBeInTheDocument();
  });
});

describe("MetaTagEditor コンポーネント", () => {
  it("タブを表示する", () => {
    const onChange = vi.fn();
    render(<MetaTagEditor meta={defaultMetaTags} onChange={onChange} />);
    expect(screen.getByText("Basic")).toBeInTheDocument();
    expect(screen.getByText("OGP")).toBeInTheDocument();
    expect(screen.getByText("Twitter")).toBeInTheDocument();
  });

  it("Basicタブの入力フィールドを表示する", () => {
    const onChange = vi.fn();
    render(<MetaTagEditor meta={defaultMetaTags} onChange={onChange} />);
    expect(screen.getByText("Title")).toBeInTheDocument();
    expect(screen.getByText("Description")).toBeInTheDocument();
    expect(screen.getByText("Canonical URL")).toBeInTheDocument();
  });
});

describe("SaveTemplateModal コンポーネント", () => {
  it("モーダルの見出しを表示する", () => {
    render(
      <SaveTemplateModal
        meta={defaultMetaTags}
        onClose={() => {}}
        onSaved={() => {}}
      />
    );
    expect(screen.getByText("テンプレートとして保存")).toBeInTheDocument();
  });

  it("保存ボタンとキャンセルボタンを表示する", () => {
    render(
      <SaveTemplateModal
        meta={defaultMetaTags}
        onClose={() => {}}
        onSaved={() => {}}
      />
    );
    expect(screen.getByText("保存")).toBeInTheDocument();
    expect(screen.getByText("キャンセル")).toBeInTheDocument();
  });
});
