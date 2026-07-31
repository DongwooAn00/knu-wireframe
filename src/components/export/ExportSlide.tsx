import type {
  ProjectDocument,
  ScreenDocument,
  ScreenNode,
} from "@/types/screen";
import { ScreenRenderer } from "@/components/renderer/ScreenRenderer";
import {
  ensureScreenRoot,
  getDocumentedScreenNodes,
} from "@/lib/screen-tree";
import {
  extractHtmlScreenSpecs,
  type HtmlScreenSpec,
} from "@/lib/html-screen";

interface ExportSlideProps {
  project: ProjectDocument;
  screen: ScreenDocument;
  pageNumber: number;
}

export function ExportSlide({
  project,
  screen,
  pageNumber,
}: ExportSlideProps) {
  const documentedComponents =
    screen.renderMode === "html" && screen.html
      ? extractHtmlScreenSpecs(screen.html)
      : getDocumentedScreenNodes(ensureScreenRoot(screen));
  const componentNumbers = Object.fromEntries(
    documentedComponents.map((component, index) => [component.id, index + 1]),
  );
  const sourceWidth = 1216;
  const sourceHeight = 720;
  const previewWidth = 1216;
  const previewHeight = 463;
  const fitScale = Math.min(
    previewWidth / sourceWidth,
    previewHeight / sourceHeight,
  );
  const previewScale =
    screen.template === "kpad-send" ? Math.min(0.6, fitScale) : fitScale;
  const scaledWidth = sourceWidth * previewScale;
  const scaledHeight = sourceHeight * previewScale;

  return (
    <article
      data-export-slide
      className="h-[720px] w-[1280px] overflow-hidden bg-[#f6f7f9] p-8 text-slate-800"
    >
      <SlideHeader
        projectName={project.name}
        screenTitle={screen.title}
        pageNumber={pageNumber}
        pageLabel="화면 개요"
      />

      <section className="mt-4 h-[500px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex h-9 items-center justify-between border-b border-slate-200 px-4">
          <h2 className="text-xs font-bold text-slate-700">화면 미리보기</h2>
          <p className="text-[9px] text-slate-400">
            번호가 표시된 요소는 다음 페이지에서 상세 기능을 확인할 수
            있습니다.
          </p>
        </div>
        <div className="relative h-[463px] overflow-hidden bg-slate-100">
          <div
            style={{
              position: "absolute",
              width: `${sourceWidth}px`,
              height: `${sourceHeight}px`,
              left: `${(previewWidth - scaledWidth) / 2}px`,
              top: `${Math.max(0, (previewHeight - scaledHeight) / 2)}px`,
              transform: `scale(${previewScale})`,
              transformOrigin: "top left",
            }}
          >
            <ScreenRenderer
              screen={screen}
              selectedComponentId=""
              onSelectComponent={() => undefined}
              showComponentNumbers
              componentNumbers={componentNumbers}
            />
          </div>
        </div>
      </section>

      <section className="mt-4 h-[92px] overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-700">화면 전체 설명</h2>
          <span className="text-[9px] text-slate-400">
            기능 컴포넌트 {documentedComponents.length}개
          </span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-[10px] leading-4 text-slate-600">
          {screen.description}
        </p>
      </section>
    </article>
  );
}

interface ComponentDetailSlideProps {
  project: ProjectDocument;
  screen: ScreenDocument;
  components: Array<ScreenNode | HtmlScreenSpec>;
  componentOffset: number;
  pageNumber: number;
  detailPage: number;
  detailPageCount: number;
}

export function ComponentDetailSlide({
  project,
  screen,
  components,
  componentOffset,
  pageNumber,
  detailPage,
  detailPageCount,
}: ComponentDetailSlideProps) {
  return (
    <article
      data-export-slide
      className="h-[720px] w-[1280px] overflow-hidden bg-[#f6f7f9] p-8 text-slate-800"
    >
      <SlideHeader
        projectName={project.name}
        screenTitle={screen.title}
        pageNumber={pageNumber}
        pageLabel={`기능 상세 ${detailPage}/${detailPageCount}`}
      />

      <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid h-10 grid-cols-[54px_170px_1fr_1fr_1fr] items-center gap-0 bg-slate-800 px-3 text-[10px] font-bold text-white">
          <span className="text-center">번호</span>
          <span>컴포넌트</span>
          <span>목적</span>
          <span>동작</span>
          <span>유효성·예외 처리</span>
        </div>
        {components.map((component, index) => (
          <div
            key={component.id}
            className="grid min-h-[88px] grid-cols-[54px_170px_1fr_1fr_1fr] gap-0 border-t border-slate-200 px-3 py-3 text-[10px] leading-[15px]"
          >
            <div className="flex justify-center">
              <span className="grid size-6 place-items-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                {componentOffset + index + 1}
              </span>
            </div>
            <div className="pr-4">
              <p className="font-bold text-slate-800">{component.name}</p>
              <p className="mt-1 text-[8px] font-semibold text-slate-400 uppercase">
                {"tagName" in component ? component.tagName : component.type}
              </p>
            </div>
            <p className="border-l border-slate-100 px-4 text-slate-600">
              {getComponentField(component, "purpose") || "-"}
            </p>
            <p className="border-l border-slate-100 px-4 text-slate-600">
              {getComponentField(component, "action") || "-"}
            </p>
            <p className="border-l border-slate-100 px-4 text-slate-600">
              {getComponentField(component, "validation") || "-"}
            </p>
          </div>
        ))}
      </section>

      <p className="mt-4 text-right text-[9px] text-slate-400">
        화면의 번호와 기능 상세 표의 번호가 서로 연결됩니다.
      </p>
    </article>
  );
}

function getComponentField(
  component: ScreenNode | HtmlScreenSpec,
  field: "purpose" | "action" | "validation",
) {
  return "tagName" in component ? component[field] : component.spec[field];
}

interface SlideHeaderProps {
  projectName: string;
  screenTitle: string;
  pageNumber: number;
  pageLabel: string;
}

function SlideHeader({
  projectName,
  screenTitle,
  pageNumber,
  pageLabel,
}: SlideHeaderProps) {
  return (
    <header className="flex h-12 items-start justify-between">
      <div>
        <p className="text-[11px] font-bold tracking-[0.18em] text-blue-600 uppercase">
          {projectName}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
          {screenTitle}
          <span className="ml-3 align-middle text-xs font-semibold text-slate-400">
            {pageLabel}
          </span>
        </h1>
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <span className="grid size-7 place-items-center rounded-lg bg-blue-600 font-bold text-white">
          F
        </span>
        <span>FrameFlow 화면설계서 · {pageNumber}</span>
      </div>
    </header>
  );
}
