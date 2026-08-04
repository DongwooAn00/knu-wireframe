"use client";

import type { ScreenDocument } from "@/types/screen";

interface ScreenHistoryDialogProps {
  screen: ScreenDocument;
  onRestore: (index: number) => void;
  onClose: () => void;
}

export function ScreenHistoryDialog({
  screen,
  onRestore,
  onClose,
}: ScreenHistoryDialogProps) {
  const history = screen.history ?? [];
  const activeIndex = screen.historyIndex ?? history.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 px-5 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">화면 변경 이력</h2>
            <p className="mt-1 text-sm text-slate-500">
              최근 HTML 변경 상태를 최대 30개까지 보관합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="변경 이력 닫기"
            className="grid size-8 place-items-center rounded-lg text-xl text-slate-400 hover:bg-slate-100"
          >
            ×
          </button>
        </header>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {history.length ? (
            [...history].reverse().map((version, reverseIndex) => {
              const index = history.length - reverseIndex - 1;
              const isActive = index === activeIndex;
              return (
                <button
                  key={version.id}
                  type="button"
                  onClick={() => onRestore(index)}
                  className={`mb-1 flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3 text-left transition ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">
                      {version.label}
                    </span>
                    {version.request && (
                      <span className="mt-1 block truncate text-xs text-slate-400">
                        {version.request}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {new Intl.DateTimeFormat("ko-KR", {
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(version.createdAt))}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="p-8 text-center text-sm text-slate-400">
              아직 저장된 HTML 변경 이력이 없습니다.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
