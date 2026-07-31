import type { CSSProperties } from "react";
import type { ScreenDocument } from "@/types/screen";
import { ScreenNodeRenderer } from "./ScreenNodeRenderer";
import { ensureScreenRoot } from "@/lib/screen-tree";
import { sanitizeGeneratedHtml } from "@/lib/html-screen";

interface ScreenRendererProps {
  screen: ScreenDocument;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
  showComponentNumbers?: boolean;
  componentNumbers?: Record<string, number>;
}

export function ScreenRenderer({
  screen,
  selectedComponentId,
  onSelectComponent,
  showComponentNumbers = false,
  componentNumbers,
}: ScreenRendererProps) {
  if (screen.renderMode === "html" && screen.html) {
    return (
      <iframe
        data-html-preview-frame
        title={`${screen.title} 미리보기`}
        srcDoc={sanitizeGeneratedHtml(screen.html)}
        sandbox="allow-same-origin"
        className="block h-full min-h-[720px] w-full border-0 bg-white"
      />
    );
  }

  const layoutStyle: CSSProperties = {
    backgroundColor: screen.layout.backgroundColor,
    padding:
      screen.layout.canvasMode === "fullscreen"
        ? "0"
        : screen.layout.padding,
  };
  const contentStyle: CSSProperties = {
    width: "100%",
    maxWidth:
      screen.layout.canvasMode === "fullscreen"
        ? "100%"
        : screen.layout.maxWidth,
    minHeight:
      screen.layout.canvasMode === "fullscreen" ? "100%" : undefined,
    backgroundColor: screen.layout.contentBackgroundColor,
    borderRadius:
      screen.layout.canvasMode === "fullscreen"
        ? "0"
        : screen.layout.contentBorderRadius,
    boxShadow:
      screen.layout.canvasMode === "fullscreen"
        ? "none"
        : screen.layout.contentShadow,
    padding: screen.layout.padding,
    gap: screen.layout.gap,
    display: screen.layout.type === "grid" ? "grid" : "flex",
    flexDirection: screen.layout.type === "grid" ? undefined : "column",
    justifyContent:
      screen.layout.canvasMode === "fullscreen" &&
      screen.layout.type === "centered"
        ? "center"
        : undefined,
    gridTemplateColumns:
      screen.layout.type === "grid" ? "repeat(2, minmax(0, 1fr))" : undefined,
  };

  return (
    <div
      style={layoutStyle}
      className={`flex min-h-full w-full ${
        screen.layout.type === "centered"
          ? "items-center justify-center"
          : "items-start justify-center"
      }`}
    >
      <div style={contentStyle}>
        <ScreenNodeRenderer
          node={ensureScreenRoot(screen)}
          selectedComponentId={selectedComponentId}
          onSelectComponent={onSelectComponent}
          showComponentNumbers={showComponentNumbers}
          componentNumbers={componentNumbers}
        />
      </div>
    </div>
  );
}
