"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Template = {
  id: number;
  slug: string;
  name: string;
  category: string;
  meta_tags: string;
  use_count: number;
  created_at: string;
};

const categories = [
  { value: "all", label: "すべて" },
  { value: "blog", label: "ブログ記事" },
  { value: "landing", label: "LP" },
  { value: "ec", label: "EC商品" },
  { value: "portfolio", label: "ポートフォリオ" },
  { value: "news", label: "ニュース記事" },
  { value: "other", label: "その他" },
];

const categoryLabels: Record<string, string> = {
  blog: "ブログ記事",
  landing: "LP",
  ec: "EC商品",
  portfolio: "ポートフォリオ",
  news: "ニュース記事",
  other: "その他",
};

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<"popular" | "newest">("popular");

  useEffect(() => {
    const fetchTemplates = async () => {
      setLoading(true);
      const params = new URLSearchParams({ sort });
      if (category !== "all") params.set("category", category);
      const res = await fetch(`/api/templates?${params}`);
      const data = await res.json();
      setTemplates(data.templates || []);
      setLoading(false);
    };
    fetchTemplates();
  }, [category, sort]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">テンプレート一覧</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          公開テンプレートを使って素早くメタタグを設定できます
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                category === c.value
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-[var(--card)] text-[var(--muted)] hover:text-white"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-1">
          <button
            onClick={() => setSort("popular")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              sort === "popular"
                ? "bg-[var(--card)] text-white"
                : "text-[var(--muted)] hover:text-white"
            }`}
          >
            人気順
          </button>
          <button
            onClick={() => setSort("newest")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              sort === "newest"
                ? "bg-[var(--card)] text-white"
                : "text-[var(--muted)] hover:text-white"
            }`}
          >
            新着順
          </button>
        </div>
      </div>

      {/* Template Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-xl bg-[var(--card)]"
            />
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <p className="text-[var(--muted)]">
            テンプレートがまだありません
          </p>
          <Link
            href="/"
            className="mt-3 inline-block rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            エディタでテンプレートを作成
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => {
            const metaTags = JSON.parse(template.meta_tags);
            return (
              <Link
                key={template.id}
                href={`/templates/${template.slug}`}
                className="group rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 transition-colors hover:border-[var(--color-primary)]/50 hover:bg-[var(--card-hover)]"
              >
                <div className="flex items-start justify-between">
                  <span className="rounded-full bg-[var(--color-primary)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--color-primary)]">
                    {categoryLabels[template.category] || template.category}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {template.use_count}回使用
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold group-hover:text-[var(--color-primary)] transition-colors">
                  {template.name}
                </h3>
                <p className="mt-1 text-xs text-[var(--muted)] line-clamp-2">
                  {metaTags.title || metaTags.ogTitle || "タイトル未設定"}
                </p>
                {metaTags.description && (
                  <p className="mt-1 text-xs text-[var(--muted)] line-clamp-2 opacity-60">
                    {metaTags.description}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
