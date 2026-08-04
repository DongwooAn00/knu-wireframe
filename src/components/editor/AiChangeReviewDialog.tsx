"use client";

import type { ScreenRequestMode } from "@/lib/screen-request-mode";
import { createInertPreviewHtml } from "@/lib/html-screen";

interface AiChangeReviewDialogProps {
  screenTitle: string;
  beforeHtml: string;
  afterHtml: string;
  operation: ScreenRequestMode;
  patch: {
    targetSpecId: string;
    targetName: string;
    summary?: string;
  } | null;
  summary: string;
  knowledgeSources: string[];
  onApply: () => void;
  onClose: () => void;
}

export function AiChangeReviewDialog({
  screenTitle,
  beforeHtml,
  afterHtml,
  operation,
  patch,
  summary,
  knowledgeSources,
  onApply,
  onClose,
}: AiChangeReviewDialogProps) {
  const changeSize = calculateChangeSize(beforeHtml, afterHtml);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-4 backdrop-blur-[2px]">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-change-review-title"
        className="flex h-[92vh] w-full max-w-[1500px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-6 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="ai-change-review-title"
                className="text-lg font-bold text-slate-900"
              >
                AI 변경 내용 확인
              </h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                {patch
                  ? "부분 수정"
                  : operation === "create"
                    ? "신규 생성"
                    : "전체 수정"}
              </span>
            </div>
            <p className="mt-1 truncate text-sm text-slate-500">
              {screenTitle} · 적용하기 전 원본과 수정안을 비교해 주세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="변경 내용 확인 닫기"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-2xl text-slate-400 hover:bg-slate-100"
          >
            ×
          </button>
        </header>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-slate-200 bg-slate-50 px-6 py-3 text-xs">
          {patch ? (
            <>
              <span className="font-semibold text-slate-700">
                수정 대상: {patch.targetName}
              </span>
              <span className="font-mono text-slate-400">
                {patch.targetSpecId}
              </span>
              {patch.summary && (
                <span className="text-slate-500">{patch.summary}</span>
              )}
            </>
          ) : (
            <>
              <span className="text-slate-600">{summary}</span>
              <span className="text-slate-400">
                기존 구성 중 유지할 항목을 함께 확인해 주세요.
              </span>
            </>
          )}
          <span className="ml-auto text-slate-400">
            변경량 약 {changeSize.toLocaleString("ko-KR")}자
          </span>
        </div>

        <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto bg-slate-100 p-4 lg:grid-cols-2 lg:overflow-hidden">
          <PreviewPanel label="변경 전" html={beforeHtml} />
          <PreviewPanel label="변경 후" html={afterHtml} isAfter />
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
          <p className="text-xs text-slate-400">
            참고 지식 {knowledgeSources.length}개 · 취소하면 기존 화면은
            변경되지 않습니다.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="button"
              onClick={onApply}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              변경 내용 적용
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

function PreviewPanel({
  label,
  html,
  isAfter = false,
}: {
  label: string;
  html: string;
  isAfter?: boolean;
}) {
  return (
    <section className="flex min-h-[480px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white lg:min-h-0">
      <div
        className={`flex h-10 shrink-0 items-center border-b px-4 text-xs font-bold ${
          isAfter
            ? "border-blue-100 bg-blue-50 text-blue-700"
            : "border-slate-200 bg-white text-slate-600"
        }`}
      >
        {label}
      </div>
      <iframe
        title={`${label} 화면 미리보기`}
        srcDoc={createInertPreviewHtml(html)}
        sandbox=""
        className="min-h-0 flex-1 border-0 bg-white"
      />
    </section>
  );
}

function calculateChangeSize(before: string, after: string): number {
  let prefixLength = 0;
  const maxPrefix = Math.min(before.length, after.length);
  while (
    prefixLength < maxPrefix &&
    before[prefixLength] === after[prefixLength]
  ) {
    prefixLength += 1;
  }

  let suffixLength = 0;
  while (
    suffixLength < before.length - prefixLength &&
    suffixLength < after.length - prefixLength &&
    before[before.length - suffixLength - 1] ===
      after[after.length - suffixLength - 1]
  ) {
    suffixLength += 1;
  }

  return (
    before.length -
    prefixLength -
    suffixLength +
    (after.length - prefixLength - suffixLength)
  );
}
