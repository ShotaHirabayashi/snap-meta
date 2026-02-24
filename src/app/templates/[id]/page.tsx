"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { SnsPreview } from "@/components/SnsPreview";
import { MetaTagState, defaultMetaTags } from "@/components/MetaTagEditor";

type Template = {
  id: number;
  slug: string;
  name: string;
  category: string;
  meta_tags: string;
  use_count: number;
  created_at: string;
};

const categoryLabels: Record<string, string> = {
  blog: "ブログ記事",
  landing: "LP",
  ec: "EC商品",
  portfolio: "ポートフォリオ",
  news: "ニュース記事",
  other: "その他",
};

export default function TemplateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const res = await fetch(`/api/templates/${id}`);
        if (!res.ok) {
          setError(true);
          return;
        }
        const data = await res.json();
        setTemplate(data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchTemplate();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="h-64 animate-pulse rounded-xl bg-[var(--card)]" />
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 text-center">
        <h1 className="text-xl font-bold">テンプレートが見つかりません</h1>
        <button
          onClick={() => router.push("/templates")}
          className="mt-4 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white"
        >
          テンプレート一覧に戻る
        </button>
      </div>
    );
  }

  let metaTags: MetaTagState;
  try {
    metaTags = { ...defaultMetaTags, ...JSON.parse(template.meta_tags) };
  } catch {
    metaTags = defaultMetaTags;
  }

  const handleUseTemplate = () => {
    sessionStorage.setItem("snapmeta_template", JSON.stringify(metaTags));
    router.push("/");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <button
        onClick={() => router.push("/templates")}
        className="mb-4 text-sm text-[var(--muted)] hover:text-white transition-colors"
      >
        &larr; テンプレート一覧に戻る
      </button>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-[var(--color-primary)]/10 px-2 py-0.5 text-xs font-medium text-[var(--color-primary)]">
              {categoryLabels[template.category] || template.category}
            </span>
            <h1 className="mt-2 text-xl font-bold">{template.name}</h1>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {template.use_count}回使用 &middot;{" "}
              {new Date(template.created_at).toLocaleDateString("ja-JP")}
            </p>
          </div>
          <button
            onClick={handleUseTemplate}
            className="rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            このテンプレートを使う
          </button>
        </div>
      </div>

      {/* Meta Tags Info */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-sm font-semibold mb-3">設定値</h2>
          <div className="space-y-2">
            {Object.entries(metaTags)
              .filter(([, v]) => v)
              .map(([key, value]) => (
                <div key={key} className="flex gap-2 text-xs">
                  <span className="shrink-0 font-mono text-[var(--color-primary)]">
                    {key}
                  </span>
                  <span className="text-[var(--muted)] truncate">{value}</span>
                </div>
              ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-sm font-semibold mb-3">プレビュー</h2>
          <SnsPreview meta={metaTags} />
        </div>
      </div>
    </div>
  );
}
