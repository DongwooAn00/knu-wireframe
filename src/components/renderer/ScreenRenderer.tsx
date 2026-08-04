"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef } from "react";
import type { ScreenDocument } from "@/types/screen";
import { ScreenNodeRenderer } from "./ScreenNodeRenderer";
import { ensureScreenRoot } from "@/lib/screen-tree";
import { createSelectablePreviewHtml } from "@/lib/html-screen";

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
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const syncSelectedElement = useCallback(() => {
    const document = iframeRef.current?.contentDocument;
    if (!document) return;

    document.querySelectorAll("[data-preview-selected]").forEach((element) => {
      element.removeAttribute("data-preview-selected");
    });
    if (!selectedComponentId) return;

    const selectedElement = Array.from(
      document.querySelectorAll("[data-spec-id]"),
    ).find(
      (element) =>
        element.getAttribute("data-spec-id") === selectedComponentId,
    );
    selectedElement?.setAttribute("data-preview-selected", "");
  }, [selectedComponentId]);

  const syncComponentNumberBadges = useCallback(() => {
    const document = iframeRef.current?.contentDocument;
    const frameWindow = iframeRef.current?.contentWindow;
    if (!document || !frameWindow) return;

    document
      .querySelectorAll("[data-preview-number-badge]")
      .forEach((badge) => badge.remove());
    if (!showComponentNumbers || !componentNumbers) return;

    document.querySelectorAll<HTMLElement>("[data-spec-id]").forEach((element) => {
      const specId = element.getAttribute("data-spec-id");
      const number = specId ? componentNumbers[specId] : undefined;
      if (!number) return;

      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const badge = document.createElement("span");
      badge.setAttribute("data-preview-number-badge", "");
      badge.textContent = String(number);
      Object.assign(badge.style, {
        position: "absolute",
        left: `${Math.max(2, rect.left + frameWindow.scrollX - 10)}px`,
        top: `${Math.max(2, rect.top + frameWindow.scrollY - 10)}px`,
        zIndex: "2147483647",
        display: "grid",
        width: "24px",
        height: "24px",
        placeItems: "center",
        border: "2px solid #ffffff",
        borderRadius: "999px",
        color: "#ffffff",
        background: "#2563eb",
        boxShadow: "0 2px 6px rgba(15, 23, 42, 0.24)",
        fontFamily: "Arial, sans-serif",
        fontSize: "11px",
        fontWeight: "700",
        lineHeight: "1",
        pointerEvents: "none",
      });
      document.body.appendChild(badge);
    });
  }, [componentNumbers, showComponentNumbers]);

  function connectHtmlPreview() {
    const document = iframeRef.current?.contentDocument;
    if (!document) return;

    function blockInteraction(event: Event) {
      const target = event.target as Element | null;
      if (!target || target.nodeType !== 1) return;

      const specElement = target.closest<HTMLElement>("[data-spec-id]");
      const interactiveElement = target.closest(
        "a, button, input, select, textarea, label, summary, form, [role='button'], [contenteditable]",
      );
      if (!specElement && !interactiveElement) return;

      event.preventDefault();
      event.stopPropagation();
      if (specElement) {
        const specId = specElement.getAttribute("data-spec-id");
        if (specId) onSelectComponent(specId);
      }
    }

    function blockSubmit(event: Event) {
      event.preventDefault();
      event.stopPropagation();
    }

    document.addEventListener("pointerdown", blockInteraction, true);
    document.addEventListener("click", blockInteraction, true);
    document.addEventListener("submit", blockSubmit, true);
    syncSelectedElement();
    syncComponentNumberBadges();
  }

  useEffect(() => {
    syncSelectedElement();
  }, [syncSelectedElement]);

  useEffect(() => {
    syncComponentNumberBadges();
  }, [syncComponentNumberBadges]);

  if (screen.renderMode === "html" && screen.html) {
    return (
      <iframe
        ref={iframeRef}
        data-html-preview-frame
        title={`${screen.title} 미리보기`}
        srcDoc={createSelectablePreviewHtml(screen.html)}
        sandbox="allow-same-origin"
        onLoad={connectHtmlPreview}
        className="block h-full min-h-0 w-full border-0 bg-white"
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
