"use client";

import { useEffect, useState } from "react";
import { createInertPreviewHtml } from "@/lib/html-screen";
import type { UdcCatalogItem } from "@/types/knowledge";

interface UdcSelectorProps {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}

export function UdcSelector({
  selectedIds,
  onChange,
  disabled = false,
}: UdcSelectorProps) {
  const [udcs, setUdcs] = useState<UdcCatalogItem[]>([]);
  const [previewUdc, setPreviewUdc] = useState<UdcCatalogItem | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadUdcs() {
      try {
        const response = await fetch("/api/knowledge/udcs", {
          signal: controller.signal,
        });
        const result = (await response.json()) as {
          udcs?: UdcCatalogItem[];
          error?: string;
        };
        if (!response.ok || !result.udcs) {
          throw new Error(result.error || "UDC 목록을 불러오지 못했습니다.");
        }
        setUdcs(result.udcs);
      } catch (caught) {
        if (controller.signal.aborted) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "UDC 목록을 불러오지 못했습니다.",
        );
      }
    }

    void loadUdcs();
    return () => controller.abort();
  }, []);

  function toggleUdc(id: string) {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    );
  }

  if (error) {
    return <p className="px-2 pt-2 text-xs text-amber-600">{error}</p>;
  }

  if (!udcs.length) {
    return (
      <p className="px-2 pt-2 text-xs text-slate-400">
        UDC 목록을 불러오는 중...
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 px-1 pt-2">
        <span className="mr-1 text-[11px] font-bold text-slate-400">
          사용할 UDC
        </span>
        {udcs.map((udc) => {
          const selected = selectedIds.includes(udc.id);
          return (
            <div
              key={udc.id}
              className={`flex items-center overflow-hidden rounded-lg border text-xs transition ${
                selected
                  ? "border-blue-200 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <label className="flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 font-semibold">
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={disabled}
                  onChange={() => toggleUdc(udc.id)}
                  className="size-3.5 accent-blue-600"
                />
                {udc.title}
              </label>
              <button
                type="button"
                onClick={() => setPreviewUdc(udc)}
                disabled={disabled}
                aria-label={`${udc.title} 미리보기`}
                className="border-l border-current/10 px-2 py-1.5 font-medium opacity-70 hover:bg-white/70 hover:opacity-100"
              >
                미리보기
              </button>
            </div>
          );
        })}
      </div>

      {previewUdc && (
        <UdcPreviewDialog
          udc={previewUdc}
          selected={selectedIds.includes(previewUdc.id)}
          onToggle={() => toggleUdc(previewUdc.id)}
          onClose={() => setPreviewUdc(null)}
        />
      )}
    </>
  );
}

function UdcPreviewDialog({
  udc,
  selected,
  onToggle,
  onClose,
}: {
  udc: UdcCatalogItem;
  selected: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const previewDocument = createInertPreviewHtml(`<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>body { margin: 0; padding: 24px; background: #f4f5f7; }</style>
</head>
<body>${udc.componentHtml}</body>
</html>`);

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="udc-preview-title"
        className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-5 border-b border-slate-200 px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="udc-preview-title"
                className="text-lg font-bold text-slate-900"
              >
                {udc.title}
              </h2>
              <code className="rounded bg-slate-100 px-2 py-1 text-[11px] text-slate-500">
                @{udc.id}
              </code>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              {udc.description || "공통 화면 구성요소 미리보기입니다."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="UDC 미리보기 닫기"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-2xl text-slate-400 hover:bg-slate-100"
          >
            ×
          </button>
        </header>

        <div className="min-h-0 flex-1 bg-slate-100 p-4">
          <iframe
            title={`${udc.title} UDC 미리보기`}
            srcDoc={previewDocument}
            sandbox=""
            className="h-full w-full rounded-xl border border-slate-200 bg-white"
          />
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-slate-200 px-6 py-4">
          <p className="text-xs text-slate-400">
            선택하면 다음 AI 생성 요청에 필수 UDC로 포함됩니다.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={onToggle}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${
                selected
                  ? "bg-slate-700 text-white"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              {selected ? "선택 해제" : "이 UDC 사용"}
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
