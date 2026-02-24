"use client";

import { useState } from "react";

export type MetaTagState = {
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

export const defaultMetaTags: MetaTagState = {
  title: "",
  description: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  ogUrl: "",
  ogType: "website",
  ogSiteName: "",
  twitterCard: "summary_large_image",
  twitterTitle: "",
  twitterDescription: "",
  twitterImage: "",
  twitterSite: "",
};

type Props = {
  meta: MetaTagState;
  onChange: (meta: MetaTagState) => void;
};

type Tab = "basic" | "ogp" | "twitter";

function InputField({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  textarea,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
  textarea?: boolean;
}) {
  const charCount = value.length;
  const isOverLimit = maxLength ? charCount > maxLength : false;

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs font-medium text-[var(--muted)]">
          {label}
        </label>
        {maxLength && (
          <span
            className={`text-xs ${
              isOverLimit ? "text-red-400" : "text-[var(--muted)]"
            }`}
          >
            {charCount}/{maxLength}
          </span>
        )}
      </div>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--foreground)] placeholder-[var(--muted)] outline-none transition-colors focus:border-[var(--color-primary)]"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--foreground)] placeholder-[var(--muted)] outline-none transition-colors focus:border-[var(--color-primary)]"
        />
      )}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--color-primary)]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const tabItems: { key: Tab; label: string }[] = [
  { key: "basic", label: "Basic" },
  { key: "ogp", label: "OGP" },
  { key: "twitter", label: "Twitter" },
];

export function MetaTagEditor({ meta, onChange }: Props) {
  const [tab, setTab] = useState<Tab>("basic");

  const update = (field: keyof MetaTagState, value: string) => {
    onChange({ ...meta, [field]: value });
  };

  return (
    <div>
      <div className="flex gap-1 mb-4">
        {tabItems.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? "bg-[var(--color-primary)] text-white"
                : "bg-[var(--card)] text-[var(--muted)] hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {tab === "basic" && (
          <>
            <InputField
              label="Title"
              value={meta.title}
              onChange={(v) => update("title", v)}
              placeholder="ページタイトル"
              maxLength={60}
            />
            <InputField
              label="Description"
              value={meta.description}
              onChange={(v) => update("description", v)}
              placeholder="ページの説明文"
              maxLength={160}
              textarea
            />
            <InputField
              label="Canonical URL"
              value={meta.ogUrl}
              onChange={(v) => update("ogUrl", v)}
              placeholder="https://example.com/page"
            />
          </>
        )}

        {tab === "ogp" && (
          <>
            <InputField
              label="og:title"
              value={meta.ogTitle}
              onChange={(v) => update("ogTitle", v)}
              placeholder="OGPタイトル（空欄の場合titleを使用）"
              maxLength={60}
            />
            <InputField
              label="og:description"
              value={meta.ogDescription}
              onChange={(v) => update("ogDescription", v)}
              placeholder="OGP説明文（空欄の場合descriptionを使用）"
              maxLength={160}
              textarea
            />
            <InputField
              label="og:image"
              value={meta.ogImage}
              onChange={(v) => update("ogImage", v)}
              placeholder="https://example.com/og-image.jpg"
            />
            <SelectField
              label="og:type"
              value={meta.ogType}
              onChange={(v) => update("ogType", v)}
              options={[
                { value: "website", label: "website" },
                { value: "article", label: "article" },
                { value: "product", label: "product" },
                { value: "profile", label: "profile" },
              ]}
            />
            <InputField
              label="og:site_name"
              value={meta.ogSiteName}
              onChange={(v) => update("ogSiteName", v)}
              placeholder="サイト名"
            />
          </>
        )}

        {tab === "twitter" && (
          <>
            <SelectField
              label="twitter:card"
              value={meta.twitterCard}
              onChange={(v) => update("twitterCard", v)}
              options={[
                { value: "summary", label: "summary" },
                { value: "summary_large_image", label: "summary_large_image" },
              ]}
            />
            <InputField
              label="twitter:title"
              value={meta.twitterTitle}
              onChange={(v) => update("twitterTitle", v)}
              placeholder="Twitterカードタイトル（空欄の場合og:titleを使用）"
              maxLength={70}
            />
            <InputField
              label="twitter:description"
              value={meta.twitterDescription}
              onChange={(v) => update("twitterDescription", v)}
              placeholder="Twitterカード説明文"
              maxLength={200}
              textarea
            />
            <InputField
              label="twitter:image"
              value={meta.twitterImage}
              onChange={(v) => update("twitterImage", v)}
              placeholder="Twitter用画像URL（空欄の場合og:imageを使用）"
            />
            <InputField
              label="twitter:site"
              value={meta.twitterSite}
              onChange={(v) => update("twitterSite", v)}
              placeholder="@username"
            />
          </>
        )}
      </div>
    </div>
  );
}
