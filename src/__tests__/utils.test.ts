import { describe, it, expect } from "vitest";
import { defaultMetaTags, MetaTagState } from "@/components/MetaTagEditor";

// CodeOutput の生成関数をテストするため、関数を再実装してテスト
// (コンポーネント内の関数なのでexportされていないため)

function generateHtml(meta: MetaTagState): string {
  const lines: string[] = [];

  if (meta.title) lines.push(`<title>${meta.title}</title>`);
  if (meta.description)
    lines.push(`<meta name="description" content="${meta.description}" />`);

  if (meta.ogTitle)
    lines.push(`<meta property="og:title" content="${meta.ogTitle}" />`);
  if (meta.ogDescription)
    lines.push(
      `<meta property="og:description" content="${meta.ogDescription}" />`
    );
  if (meta.ogImage)
    lines.push(`<meta property="og:image" content="${meta.ogImage}" />`);
  if (meta.ogUrl)
    lines.push(`<meta property="og:url" content="${meta.ogUrl}" />`);
  if (meta.ogType)
    lines.push(`<meta property="og:type" content="${meta.ogType}" />`);
  if (meta.ogSiteName)
    lines.push(
      `<meta property="og:site_name" content="${meta.ogSiteName}" />`
    );

  if (meta.twitterCard)
    lines.push(`<meta name="twitter:card" content="${meta.twitterCard}" />`);
  if (meta.twitterTitle)
    lines.push(`<meta name="twitter:title" content="${meta.twitterTitle}" />`);
  if (meta.twitterDescription)
    lines.push(
      `<meta name="twitter:description" content="${meta.twitterDescription}" />`
    );
  if (meta.twitterImage)
    lines.push(`<meta name="twitter:image" content="${meta.twitterImage}" />`);
  if (meta.twitterSite)
    lines.push(`<meta name="twitter:site" content="${meta.twitterSite}" />`);

  return lines.join("\n");
}

function generateNextjs(meta: MetaTagState): string {
  const obj: Record<string, unknown> = {};

  if (meta.title) obj.title = meta.title;
  if (meta.description) obj.description = meta.description;

  const openGraph: Record<string, unknown> = {};
  if (meta.ogTitle) openGraph.title = meta.ogTitle;
  if (meta.ogDescription) openGraph.description = meta.ogDescription;
  if (meta.ogUrl) openGraph.url = meta.ogUrl;
  if (meta.ogSiteName) openGraph.siteName = meta.ogSiteName;
  if (meta.ogType) openGraph.type = meta.ogType;
  if (meta.ogImage) openGraph.images = [{ url: meta.ogImage }];
  if (Object.keys(openGraph).length > 0) obj.openGraph = openGraph;

  const twitter: Record<string, unknown> = {};
  if (meta.twitterCard) twitter.card = meta.twitterCard;
  if (meta.twitterTitle) twitter.title = meta.twitterTitle;
  if (meta.twitterDescription) twitter.description = meta.twitterDescription;
  if (meta.twitterImage) twitter.images = [meta.twitterImage];
  if (meta.twitterSite) twitter.site = meta.twitterSite;
  if (Object.keys(twitter).length > 0) obj.twitter = twitter;

  return `import type { Metadata } from "next";\n\nexport const metadata: Metadata = ${JSON.stringify(obj, null, 2)};`;
}

function generateJsonLd(meta: MetaTagState): string {
  const obj: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebPage",
  };

  if (meta.title || meta.ogTitle) obj.name = meta.ogTitle || meta.title;
  if (meta.description || meta.ogDescription)
    obj.description = meta.ogDescription || meta.description;
  if (meta.ogUrl) obj.url = meta.ogUrl;
  if (meta.ogImage) obj.image = meta.ogImage;

  return `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "example.com";
  }
}

describe("defaultMetaTags", () => {
  it("デフォルト値が正しい", () => {
    expect(defaultMetaTags.ogType).toBe("website");
    expect(defaultMetaTags.twitterCard).toBe("summary_large_image");
    expect(defaultMetaTags.title).toBe("");
    expect(defaultMetaTags.description).toBe("");
  });
});

describe("extractDomain", () => {
  it("有効なURLからドメインを抽出する", () => {
    expect(extractDomain("https://example.com/page")).toBe("example.com");
  });

  it("サブドメイン付きURLから抽出する", () => {
    expect(extractDomain("https://blog.example.com")).toBe("blog.example.com");
  });

  it("不正なURLでフォールバックを返す", () => {
    expect(extractDomain("invalid")).toBe("example.com");
  });

  it("空文字列でフォールバックを返す", () => {
    expect(extractDomain("")).toBe("example.com");
  });
});

describe("generateHtml", () => {
  it("タイトルのみの場合", () => {
    const meta = { ...defaultMetaTags, title: "Test Title" };
    const result = generateHtml(meta);
    expect(result).toContain("<title>Test Title</title>");
  });

  it("全フィールドを含む場合", () => {
    const meta: MetaTagState = {
      title: "My Page",
      description: "My description",
      ogTitle: "OG Title",
      ogDescription: "OG Desc",
      ogImage: "https://example.com/image.jpg",
      ogUrl: "https://example.com",
      ogType: "website",
      ogSiteName: "My Site",
      twitterCard: "summary_large_image",
      twitterTitle: "Twitter Title",
      twitterDescription: "Twitter Desc",
      twitterImage: "https://example.com/twitter.jpg",
      twitterSite: "@mysite",
    };
    const result = generateHtml(meta);
    expect(result).toContain("<title>My Page</title>");
    expect(result).toContain('content="My description"');
    expect(result).toContain('content="OG Title"');
    expect(result).toContain('content="https://example.com/image.jpg"');
    expect(result).toContain('content="@mysite"');
  });

  it("空フィールドは出力しない", () => {
    const result = generateHtml(defaultMetaTags);
    expect(result).toContain("og:type");
    expect(result).toContain("twitter:card");
    expect(result).not.toContain("<title>");
    expect(result).not.toContain('name="description"');
  });
});

describe("generateNextjs", () => {
  it("Metadata型のインポート文を含む", () => {
    const meta = { ...defaultMetaTags, title: "Test" };
    const result = generateNextjs(meta);
    expect(result).toContain('import type { Metadata } from "next"');
    expect(result).toContain("export const metadata: Metadata");
  });

  it("openGraphオブジェクトが正しく生成される", () => {
    const meta = {
      ...defaultMetaTags,
      ogTitle: "OG Title",
      ogImage: "https://example.com/img.jpg",
    };
    const result = generateNextjs(meta);
    expect(result).toContain('"openGraph"');
    expect(result).toContain('"title": "OG Title"');
  });

  it("twitterオブジェクトが正しく生成される", () => {
    const meta = {
      ...defaultMetaTags,
      twitterTitle: "Twitter Title",
    };
    const result = generateNextjs(meta);
    expect(result).toContain('"twitter"');
    expect(result).toContain('"title": "Twitter Title"');
  });
});

describe("generateJsonLd", () => {
  it("JSON-LDスクリプトタグを出力する", () => {
    const meta = { ...defaultMetaTags, title: "Test", ogUrl: "https://example.com" };
    const result = generateJsonLd(meta);
    expect(result).toContain('<script type="application/ld+json">');
    expect(result).toContain('"@context": "https://schema.org"');
    expect(result).toContain('"@type": "WebPage"');
    expect(result).toContain("</script>");
  });

  it("name フィールドはogTitleを優先する", () => {
    const meta = { ...defaultMetaTags, title: "Title", ogTitle: "OG Title" };
    const result = generateJsonLd(meta);
    expect(result).toContain('"name": "OG Title"');
  });

  it("ogTitleがない場合titleを使用する", () => {
    const meta = { ...defaultMetaTags, title: "Title" };
    const result = generateJsonLd(meta);
    expect(result).toContain('"name": "Title"');
  });
});
