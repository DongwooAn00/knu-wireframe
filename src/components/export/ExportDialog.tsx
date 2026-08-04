"use client";

import { useState } from "react";
import type {
  ProjectDocument,
  ScreenDocument,
  ScreenNode,
} from "@/types/screen";
import {
  ensureScreenRoot,
  getDocumentedScreenNodes,
} from "@/lib/screen-tree";
import {
  extractHtmlScreenSpecs,
  type HtmlScreenSpec,
} from "@/lib/html-screen";
import { ComponentDetailSlide, ExportSlide } from "./ExportSlide";

interface ExportDialogProps {
  project: ProjectDocument;
  onClose: () => void;
}

function safeFileName(value: string) {
  return value.replace(/[\\/:*?"<>|]/g, "_").trim() || "화면설계서";
}

interface ExportPage {
  type: "overview" | "details";
  screen: ScreenDocument;
  pageNumber: number;
  components?: Array<ScreenNode | HtmlScreenSpec>;
  componentOffset?: number;
  detailPage?: number;
  detailPageCount?: number;
}

function createExportPages(project: ProjectDocument) {
  const pages: ExportPage[] = [];
  let pageNumber = 0;

  project.screens.forEach((screen) => {
    pages.push({
      type: "overview",
      screen,
      pageNumber: ++pageNumber,
    });

    const components =
      screen.renderMode === "html" && screen.html
        ? extractHtmlScreenSpecs(screen.html)
        : getDocumentedScreenNodes(ensureScreenRoot(screen));
    const chunks = Array.from(
      { length: Math.ceil(components.length / 6) },
      (_, index) => components.slice(index * 6, index * 6 + 6),
    );

    chunks.forEach((chunk, index) => {
      pages.push({
        type: "details",
        screen,
        pageNumber: ++pageNumber,
        components: chunk,
        componentOffset: index * 6,
        detailPage: index + 1,
        detailPageCount: chunks.length,
      });
    });
  });

  return pages;
}

export function ExportDialog({ project, onClose }: ExportDialogProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState("");
  const exportPages = createExportPages(project);

  async function captureSlides() {
    const { toPng } = await import("html-to-image");
    await document.fonts.ready;

    const previewFrames = Array.from(
      document.querySelectorAll<HTMLIFrameElement>(
        "[data-export-slide] [data-html-preview-frame]",
      ),
    );
    await Promise.all(
      previewFrames.map(
        (frame) =>
          new Promise<void>((resolve) => {
            if (frame.contentDocument?.readyState === "complete") {
              resolve();
              return;
            }
            frame.addEventListener("load", () => resolve(), { once: true });
          }),
      ),
    );
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-export-slide]"),
    );

    const images: string[] = [];

    for (const node of nodes) {
      const frame = node.querySelector<HTMLIFrameElement>(
        "[data-html-preview-frame]",
      );
      let replacement: HTMLImageElement | null = null;

      if (frame?.contentDocument?.documentElement) {
        const frameImage = await toPng(frame.contentDocument.documentElement, {
          width: 1216,
          height: 720,
          pixelRatio: 1,
          backgroundColor: "#ffffff",
          cacheBust: true,
        });
        replacement = document.createElement("img");
        replacement.src = frameImage;
        replacement.className = frame.className;
        replacement.style.objectFit = "cover";
        frame.insertAdjacentElement("beforebegin", replacement);
        frame.style.display = "none";
      }

      images.push(
        await toPng(node, {
          width: 1280,
          height: 720,
          pixelRatio: 1.5,
          backgroundColor: "#f6f7f9",
          cacheBust: true,
        }),
      );

      if (frame) frame.style.display = "";
      replacement?.remove();
    }

    return images;
  }

  async function exportPdf(images: string[]) {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "px",
      format: [1280, 720],
      hotfixes: ["px_scaling"],
      compress: true,
    });

    images.forEach((image, index) => {
      if (index > 0) pdf.addPage([1280, 720], "landscape");
      pdf.addImage(image, "PNG", 0, 0, 1280, 720, undefined, "FAST");
    });

    pdf.save(`${safeFileName(project.name)}_화면설계서.pdf`);
  }

  async function handleExport() {
    setIsExporting(true);
    setError("");

    try {
      const images = await captureSlides();
      if (images.length === 0) throw new Error("내보낼 화면이 없습니다.");

      await exportPdf(images);
    } catch (exportError) {
      console.error(exportError);
      setError("파일을 만들지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <>
      <div className="fixed left-[-20000px] top-0">
        {exportPages.map((page) =>
          page.type === "overview" ? (
            <ExportSlide
              key={`${page.screen.id}-overview`}
              project={project}
              screen={page.screen}
              pageNumber={page.pageNumber}
            />
          ) : (
            <ComponentDetailSlide
              key={`${page.screen.id}-details-${page.detailPage}`}
              project={project}
              screen={page.screen}
              components={page.components ?? []}
              componentOffset={page.componentOffset ?? 0}
              pageNumber={page.pageNumber}
              detailPage={page.detailPage ?? 1}
              detailPageCount={page.detailPageCount ?? 1}
            />
          ),
        )}
      </div>

      <div
        className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 px-5 backdrop-blur-[2px]"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isExporting) onClose();
        }}
      >
        <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                화면설계서 내보내기
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                화면 {project.screens.length}개 · 총 {exportPages.length}페이지
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isExporting}
              aria-label="내보내기 닫기"
              className="grid size-8 place-items-center rounded-lg text-xl text-slate-400 hover:bg-slate-100 disabled:cursor-not-allowed"
            >
              ×
            </button>
          </div>

          <div className="mt-6 flex items-center gap-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-red-500 text-xs font-bold text-white">
              PDF
            </span>
            <div>
              <p className="text-sm font-bold text-slate-800">
                PDF 화면설계서
              </p>
              <p className="mt-1 text-xs text-slate-500">
                공유와 인쇄에 적합한 가로형 문서
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">
            화면 개요 다음에 기능 설명 표가 이어집니다. 기능이 많으면
            설명 표가 6개 단위로 자동 분할됩니다.
          </div>

          {error && <p className="mt-3 text-xs text-red-600">{error}</p>}

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isExporting}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting}
              className="min-w-28 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:bg-blue-400"
            >
              {isExporting ? "파일 생성 중…" : "다운로드"}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
