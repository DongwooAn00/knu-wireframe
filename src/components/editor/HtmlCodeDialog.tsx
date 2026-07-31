"use client";

import { useState } from "react";
import { normalizeHtmlDocument } from "@/lib/html-screen";

interface HtmlCodeDialogProps {
  html: string;
  onApply: (html: string) => void;
  onClose: () => void;
}

export function HtmlCodeDialog({
  html,
  onApply,
  onClose,
}: HtmlCodeDialogProps) {
  const [source, setSource] = useState(html);
  const [error, setError] = useState("");

  function apply() {
    try {
      onApply(normalizeHtmlDocument(source));
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "HTML을 적용하지 못했습니다.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 px-5 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">HTML 화면 편집</h2>
            <p className="mt-1 text-sm text-slate-500">
              AI가 생성한 완성 HTML을 붙여넣거나 현재 코드를 직접 수정하세요.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-2xl text-slate-400">
            ×
          </button>
        </header>
        <div className="min-h-0 flex-1 p-5">
          <textarea
            autoFocus
            spellCheck={false}
            value={source}
            onChange={(event) => {
              setSource(event.target.value);
              setError("");
            }}
            className="h-[62vh] min-h-96 w-full resize-none rounded-xl bg-slate-950 p-4 font-mono text-xs leading-5 text-slate-100 outline-none focus:ring-3 focus:ring-blue-100"
          />
          <div className="mt-3 flex min-h-5 justify-between gap-4 text-xs">
            <span className="text-slate-400">
              script와 인라인 이벤트는 안전을 위해 적용 시 제거됩니다.
            </span>
            {error && <span className="font-semibold text-red-600">{error}</span>}
          </div>
        </div>
        <footer className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
          >
            취소
          </button>
          <button
            type="button"
            onClick={apply}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            현재 화면에 적용
          </button>
        </footer>
      </section>
    </div>
  );
}
