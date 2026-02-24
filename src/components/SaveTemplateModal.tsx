"use client";

import { useState } from "react";
import { MetaTagState } from "./MetaTagEditor";

type Props = {
  meta: MetaTagState;
  onClose: () => void;
  onSaved: (msg: string) => void;
};

const categories = [
  { value: "blog", label: "ブログ記事" },
  { value: "landing", label: "ランディングページ" },
  { value: "ec", label: "EC商品" },
  { value: "portfolio", label: "ポートフォリオ" },
  { value: "news", label: "ニュース記事" },
  { value: "other", label: "その他" },
];

export function SaveTemplateModal({ meta, onClose, onSaved }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("blog");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), category, metaTags: meta }),
      });
      if (res.ok) {
        onSaved("テンプレートを保存しました");
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-md rounded-xl bg-[var(--card)] p-6 shadow-2xl">
        <h2 className="text-lg font-bold mb-4">テンプレートとして保存</h2>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
              テンプレート名
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例: ブログ記事用OGPテンプレート"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--foreground)] placeholder-[var(--muted)] outline-none focus:border-[var(--color-primary)]"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--muted)]">
              カテゴリ
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--color-primary)]"
            >
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--muted)] hover:text-white transition-colors"
          >
            キャンセル
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || saving}
            className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
          >
            {saving ? "保存中..." : "保存"}
          </button>
        </div>
      </div>
    </div>
  );
}
