"use client";

import { useState } from "react";

interface AiPromptDialogProps {
  prompt: string;
  onOpenJson: () => void;
  onClose: () => void;
}

export function AiPromptDialog({
  prompt,
  onOpenJson,
  onClose,
}: AiPromptDialogProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setCopyError("");
    } catch {
      setCopyError("자동 복사에 실패했습니다. 요청문을 직접 선택해 복사해 주세요.");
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
              AI 화면 생성 요청문
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              이 요청문을 AI에 전달한 뒤, 반환된 JSON을 화면에 적용하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="AI 요청문 닫기"
            className="grid size-8 place-items-center rounded-lg text-xl text-slate-400 hover:bg-slate-100"
          >
            ×
          </button>
        </header>

        <div className="min-h-0 flex-1 p-5">
          <textarea
            readOnly
            spellCheck={false}
            value={prompt}
            className="h-[58vh] min-h-80 w-full resize-none rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-5 text-slate-100 outline-none"
            aria-label="AI 화면 생성 요청문"
          />
          <div className="mt-3 flex min-h-5 items-center justify-between">
            <p className="text-xs text-slate-400">
              API 연결 후에는 이 요청문을 서버에서 AI 모델로 자동 전송합니다.
            </p>
            {copyError && <p className="text-xs text-red-600">{copyError}</p>}
          </div>
        </div>

        <footer className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={copyPrompt}
            className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
          >
            {copied ? "복사 완료" : "요청문 복사"}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenJson();
            }}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            결과 JSON 적용하기
          </button>
        </footer>
      </section>
    </div>
  );
}
