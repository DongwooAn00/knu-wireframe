"use client";

import { useState } from "react";
import {
  parseScreenDocumentJson,
  serializeScreenDocument,
} from "@/lib/screen-document-json";
import type { ScreenDocument } from "@/types/screen";

interface JsonImportDialogProps {
  screen: ScreenDocument;
  onApply: (screen: ScreenDocument) => void;
  onClose: () => void;
}

export function JsonImportDialog({
  screen,
  onApply,
  onClose,
}: JsonImportDialogProps) {
  const [source, setSource] = useState(() => serializeScreenDocument(screen));
  const [error, setError] = useState("");

  function handleApply() {
    try {
      onApply(parseScreenDocumentJson(source, screen));
      onClose();
    } catch (parseError) {
      setError(
        parseError instanceof Error
          ? parseError.message
          : "JSON을 적용하지 못했습니다.",
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 px-5 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              ScreenDocument JSON 테스트
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              현재 화면 JSON을 직접 수정하거나 AI가 만든 JSON으로 교체해 보세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="JSON 편집기 닫기"
            className="grid size-8 place-items-center rounded-lg text-xl text-slate-400 hover:bg-slate-100"
          >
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
            className="h-[58vh] min-h-80 w-full resize-none rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-5 text-slate-100 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
            aria-label="ScreenDocument JSON"
          />
          <div className="mt-3 flex min-h-5 items-center justify-between gap-4">
            <p className="text-xs text-slate-400">
              필수값: title, description, layout, root · 노드 id는 화면 안에서 고유해야 합니다.
            </p>
            {error && (
              <p className="text-right text-xs font-semibold text-red-600">
                {error}
              </p>
            )}
          </div>
        </div>

        <footer className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={() => {
              setSource(serializeScreenDocument(screen));
              setError("");
            }}
            className="mr-auto rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            현재 JSON으로 초기화
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            현재 화면에 적용
          </button>
        </footer>
      </section>
    </div>
  );
}
