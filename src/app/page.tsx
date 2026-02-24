"use client";

import { useState, useEffect, useCallback } from "react";
import {
  MetaTagEditor,
  MetaTagState,
  defaultMetaTags,
} from "@/components/MetaTagEditor";
import { SnsPreview } from "@/components/SnsPreview";
import { CodeOutput } from "@/components/CodeOutput";
import { SaveTemplateModal } from "@/components/SaveTemplateModal";
import { Toast } from "@/components/Toast";

export default function Home() {
  const [meta, setMeta] = useState<MetaTagState>(defaultMetaTags);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("snapmeta_template");
    if (saved) {
      try {
        setMeta({ ...defaultMetaTags, ...JSON.parse(saved) });
      } catch { /* ignore */ }
      sessionStorage.removeItem("snapmeta_template");
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  return (
    <>
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      {showSaveModal && (
        <SaveTemplateModal
          meta={meta}
          onClose={() => setShowSaveModal(false)}
          onSaved={showToast}
        />
      )}

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Hero */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">
            <span className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] bg-clip-text text-transparent">
              SnapMeta
            </span>
          </h1>
          <p className="mt-2 text-[var(--muted)]">
            OGPメタタグを入力して、SNSでの表示をリアルタイムプレビュー。コードをワンクリックでコピー。
          </p>
        </div>

        {/* Main Layout */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Left: Editor + Code */}
          <div className="space-y-6">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold">メタタグ入力</h2>
                <button
                  onClick={() => setShowSaveModal(true)}
                  className="rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:opacity-90"
                >
                  テンプレート保存
                </button>
              </div>
              <MetaTagEditor meta={meta} onChange={setMeta} />
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
              <h2 className="text-base font-semibold mb-3">生成コード</h2>
              <CodeOutput meta={meta} onCopy={showToast} />
            </div>
          </div>

          {/* Right: Previews */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="text-base font-semibold mb-4">
              SNSプレビュー
            </h2>
            <SnsPreview meta={meta} />
          </div>
        </div>
      </div>
    </>
  );
}
