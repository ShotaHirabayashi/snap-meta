"use client";

import { useState } from "react";
import { SnsPreview } from "@/components/SnsPreview";
import { MetaTagState, defaultMetaTags } from "@/components/MetaTagEditor";

type Issue = {
  type: "error" | "warning" | "info";
  message: string;
};

type Suggestion = {
  field: string;
  message: string;
};

type AnalysisResult = {
  metaTags: MetaTagState;
  issues: Issue[];
  suggestions: Suggestion[];
};

export default function AnalyzePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "解析に失敗しました");
        return;
      }
      setResult(data);
    } catch {
      setError("ネットワークエラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  const issueIcon = (type: Issue["type"]) => {
    switch (type) {
      case "error":
        return "!";
      case "warning":
        return "!";
      case "info":
        return "i";
    }
  };

  const issueColor = (type: Issue["type"]) => {
    switch (type) {
      case "error":
        return "text-red-400 bg-red-400/10 border-red-400/30";
      case "warning":
        return "text-yellow-400 bg-yellow-400/10 border-yellow-400/30";
      case "info":
        return "text-blue-400 bg-blue-400/10 border-blue-400/30";
    }
  };

  const metaTags: MetaTagState = result?.metaTags
    ? { ...defaultMetaTags, ...result.metaTags }
    : defaultMetaTags;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">URL解析</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          URLを入力してOGPメタタグの設定状況を確認し、改善提案を受け取れます
        </p>
      </div>

      {/* URL Input */}
      <div className="flex gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
          placeholder="https://example.com"
          className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--input)] px-4 py-3 text-sm text-[var(--foreground)] placeholder-[var(--muted)] outline-none transition-colors focus:border-[var(--color-primary)]"
        />
        <button
          onClick={handleAnalyze}
          disabled={loading || !url.trim()}
          className="rounded-lg bg-[var(--color-primary)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
        >
          {loading ? "解析中..." : "解析"}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Left: Issues + Suggestions + Meta Tags */}
          <div className="space-y-6">
            {/* Issues */}
            {result.issues.length > 0 && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                <h2 className="text-sm font-semibold mb-3">
                  検出された問題 ({result.issues.length})
                </h2>
                <div className="space-y-2">
                  {result.issues.map((issue, i) => (
                    <div
                      key={i}
                      className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${issueColor(issue.type)}`}
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-current/20 text-[10px] font-bold">
                        {issueIcon(issue.type)}
                      </span>
                      <span>{issue.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {result.suggestions.length > 0 && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                <h2 className="text-sm font-semibold mb-3">改善提案</h2>
                <div className="space-y-2">
                  {result.suggestions.map((s, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-3 text-xs text-emerald-400"
                    >
                      <span className="font-mono font-bold">{s.field}</span>:{" "}
                      {s.message}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Extracted Meta Tags */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
              <h2 className="text-sm font-semibold mb-3">取得したメタタグ</h2>
              <div className="space-y-1.5">
                {Object.entries(result.metaTags)
                  .filter(([, v]) => v)
                  .map(([key, value]) => (
                    <div key={key} className="flex gap-2 text-xs">
                      <span className="shrink-0 font-mono text-[var(--color-primary)]">
                        {key}
                      </span>
                      <span className="text-[var(--muted)] truncate">
                        {value}
                      </span>
                    </div>
                  ))}
                {Object.values(result.metaTags).every((v) => !v) && (
                  <p className="text-xs text-[var(--muted)]">
                    メタタグが検出されませんでした
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right: SNS Preview */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="text-sm font-semibold mb-3">SNSプレビュー</h2>
            <SnsPreview meta={metaTags} />
          </div>
        </div>
      )}
    </div>
  );
}
