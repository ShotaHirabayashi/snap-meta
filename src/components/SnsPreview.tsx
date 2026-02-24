"use client";

import { MetaTagState } from "./MetaTagEditor";

type Props = {
  meta: MetaTagState;
};

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "example.com";
  }
}

function TwitterPreview({ meta }: Props) {
  const title = meta.twitterTitle || meta.ogTitle || meta.title || "Page Title";
  const desc =
    meta.twitterDescription ||
    meta.ogDescription ||
    meta.description ||
    "Page description will appear here...";
  const image = meta.twitterImage || meta.ogImage;
  const domain = extractDomain(meta.ogUrl || "https://example.com");

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)]">
      {image ? (
        <div className="h-[150px] w-full bg-[var(--card)] flex items-center justify-center text-[var(--muted)] text-xs">
          <img
            src={image}
            alt="OG Preview"
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
              (e.target as HTMLImageElement).parentElement!.innerHTML =
                '<span class="text-xs text-[var(--muted)]">🖼 ' + image + '</span>';
            }}
          />
        </div>
      ) : (
        <div className="flex h-[150px] w-full items-center justify-center bg-[var(--card)] text-[var(--muted)] text-xs">
          画像未設定
        </div>
      )}
      <div className="bg-[var(--card)] p-3">
        <p className="text-xs text-[var(--muted)]">{domain}</p>
        <p className="mt-0.5 text-sm font-medium leading-tight text-[var(--foreground)] line-clamp-1">
          {title}
        </p>
        <p className="mt-0.5 text-xs text-[var(--muted)] line-clamp-2">
          {desc}
        </p>
      </div>
    </div>
  );
}

function FacebookPreview({ meta }: Props) {
  const title = meta.ogTitle || meta.title || "Page Title";
  const desc =
    meta.ogDescription ||
    meta.description ||
    "Page description will appear here...";
  const image = meta.ogImage;
  const domain = extractDomain(meta.ogUrl || "https://example.com").toUpperCase();

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--border)]">
      {image ? (
        <div className="h-[160px] w-full bg-[var(--card)] flex items-center justify-center text-[var(--muted)] text-xs">
          <img
            src={image}
            alt="OG Preview"
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
              (e.target as HTMLImageElement).parentElement!.innerHTML =
                '<span class="text-xs text-[var(--muted)]">🖼 ' + image + '</span>';
            }}
          />
        </div>
      ) : (
        <div className="flex h-[160px] w-full items-center justify-center bg-[var(--card)] text-[var(--muted)] text-xs">
          画像未設定
        </div>
      )}
      <div className="bg-[#1a1a2e] p-3">
        <p className="text-[11px] text-[#606770] uppercase">{domain}</p>
        <p className="mt-1 text-sm font-semibold leading-tight text-[#e4e6eb] line-clamp-2">
          {title}
        </p>
        <p className="mt-0.5 text-xs text-[#b0b3b8] line-clamp-1">{desc}</p>
      </div>
    </div>
  );
}

function LinkedInPreview({ meta }: Props) {
  const title = meta.ogTitle || meta.title || "Page Title";
  const image = meta.ogImage;

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--border)]">
      {image ? (
        <div className="h-[130px] w-full bg-[var(--card)] flex items-center justify-center">
          <img
            src={image}
            alt="OG Preview"
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
              (e.target as HTMLImageElement).parentElement!.innerHTML =
                '<span class="text-xs text-[var(--muted)]">🖼 ' + image + '</span>';
            }}
          />
        </div>
      ) : (
        <div className="flex h-[130px] w-full items-center justify-center bg-[var(--card)] text-[var(--muted)] text-xs">
          画像未設定
        </div>
      )}
      <div className="bg-[#1b1f23] p-3">
        <p className="text-sm font-semibold text-white line-clamp-2">{title}</p>
      </div>
    </div>
  );
}

function SlackPreview({ meta }: Props) {
  const title = meta.ogTitle || meta.title || "Page Title";
  const desc =
    meta.ogDescription ||
    meta.description ||
    "Page description will appear here...";
  const siteName = meta.ogSiteName || extractDomain(meta.ogUrl || "https://example.com");
  const image = meta.ogImage;

  return (
    <div className="flex gap-0 overflow-hidden rounded-lg">
      <div className="w-1 shrink-0 bg-[#36c5f0]" />
      <div className="flex-1 bg-[var(--card)] p-3">
        <p className="text-xs font-bold text-[#36c5f0]">{siteName}</p>
        <p className="mt-1 text-sm font-bold text-blue-400 hover:underline line-clamp-1">
          {title}
        </p>
        <p className="mt-0.5 text-xs text-[var(--muted)] line-clamp-2">{desc}</p>
        {image && (
          <div className="mt-2 h-[80px] w-[150px] overflow-hidden rounded">
            <img
              src={image}
              alt="Slack preview"
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function GooglePreview({ meta }: Props) {
  const title = meta.title || meta.ogTitle || "Page Title";
  const desc =
    meta.description ||
    meta.ogDescription ||
    "Page description will appear here...";
  const url = meta.ogUrl || "https://example.com";

  return (
    <div className="rounded-lg bg-[#202124] p-4">
      <p className="text-sm text-[#bdc1c6]">{url}</p>
      <p className="mt-1 text-lg font-normal text-[#8ab4f8] line-clamp-1">
        {title}
      </p>
      <p className="mt-1 text-sm text-[#bdc1c6] line-clamp-2">{desc}</p>
    </div>
  );
}

const previews = [
  { key: "twitter", label: "Twitter / X", Component: TwitterPreview },
  { key: "facebook", label: "Facebook", Component: FacebookPreview },
  { key: "linkedin", label: "LinkedIn", Component: LinkedInPreview },
  { key: "slack", label: "Slack", Component: SlackPreview },
  { key: "google", label: "Google検索", Component: GooglePreview },
] as const;

export function SnsPreview({ meta }: Props) {
  return (
    <div className="space-y-6">
      {previews.map(({ key, label, Component }) => (
        <div key={key}>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            {label}
          </h3>
          <Component meta={meta} />
        </div>
      ))}
    </div>
  );
}
