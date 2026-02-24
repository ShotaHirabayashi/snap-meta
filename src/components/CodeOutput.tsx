"use client";

import { useState } from "react";
import { MetaTagState } from "./MetaTagEditor";

type Props = {
  meta: MetaTagState;
  onCopy: (msg: string) => void;
};

type OutputFormat = "html" | "nextjs" | "jsonld";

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

const tabs: { key: OutputFormat; label: string }[] = [
  { key: "html", label: "HTML" },
  { key: "nextjs", label: "Next.js" },
  { key: "jsonld", label: "JSON-LD" },
];

export function CodeOutput({ meta, onCopy }: Props) {
  const [format, setFormat] = useState<OutputFormat>("html");

  const code =
    format === "html"
      ? generateHtml(meta)
      : format === "nextjs"
        ? generateNextjs(meta)
        : generateJsonLd(meta);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    onCopy("コードをクリップボードにコピーしました");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFormat(tab.key)}
              className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                format === tab.key
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-[var(--card)] text-[var(--muted)] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          onClick={handleCopy}
          className="rounded-lg bg-[var(--card)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--card-hover)] hover:text-white"
        >
          コピー
        </button>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-[#111113] p-4 text-xs leading-relaxed text-emerald-400 font-mono">
        <code>{code || "// メタタグを入力すると、ここにコードが表示されます"}</code>
      </pre>
    </div>
  );
}
