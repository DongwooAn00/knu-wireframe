"use client";

import { useEffect, useState } from "react";
import type { ScreenDocument } from "@/types/screen";
import { ScreenRenderer } from "@/components/renderer/ScreenRenderer";

interface ScreenPreviewProps {
  screen: ScreenDocument;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
}

export function ScreenPreview({
  screen,
  selectedComponentId,
  onSelectComponent,
}: ScreenPreviewProps) {
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  useEffect(() => {
    if (!isFullscreenOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsFullscreenOpen(false);
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreenOpen]);

  return (
    <>
      <section className="flex h-[520px] min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:h-full">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 px-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">화면 미리보기</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {screen.title} 화면 · Desktop
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsFullscreenOpen(true)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            전체 화면 보기
          </button>
        </header>

        <div
          className={`min-h-0 flex-1 ${
            screen.renderMode === "html" ? "overflow-hidden" : "overflow-auto"
          }`}
        >
          <ScreenRenderer
            screen={screen}
            selectedComponentId={selectedComponentId}
            onSelectComponent={onSelectComponent}
          />
        </div>
      </section>

      {isFullscreenOpen && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-slate-950">
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-700 bg-slate-900 px-5 text-white">
            <div>
              <p className="text-sm font-bold">{screen.title}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                전체 화면 미리보기 · ESC로 닫기
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreenOpen(false)}
              className="rounded-lg border border-slate-600 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              닫기
            </button>
          </header>
          <div
            className={`min-h-0 flex-1 bg-white ${
              screen.renderMode === "html"
                ? "overflow-hidden"
                : "overflow-auto"
            }`}
          >
            <ScreenRenderer
              screen={screen}
              selectedComponentId=""
              onSelectComponent={() => undefined}
            />
          </div>
        </div>
      )}
    </>
  );
}
