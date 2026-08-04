import type { ScreenCanvasMode } from "@/types/screen";

export interface HtmlScreenSpec {
  id: string;
  name: string;
  purpose: string;
  action: string;
  validation: string;
  tagName: string;
}

export type HtmlElementEditField = "text" | "label";

export interface HtmlElementEditableValues {
  tagName: string;
  label?: string;
  labelField?: HtmlElementEditField;
}

export function createBlankScreenHtml(
  title: string,
  canvasMode: ScreenCanvasMode,
): string {
  const safeTitle = escapeHtml(title);
  const contentWidth = canvasMode === "panel" ? "560px" : "1200px";

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: Arial, "Noto Sans KR", sans-serif;
      color: #0f172a;
      background: #f1f5f9;
      padding: 32px;
    }
    .screen {
      width: 100%;
      max-width: ${contentWidth};
      min-height: ${canvasMode === "panel" ? "360px" : "calc(100vh - 64px)"};
      margin: 0 auto;
      padding: 32px;
      border: 1px solid #e2e8f0;
      border-radius: ${canvasMode === "panel" ? "16px" : "12px"};
      background: #ffffff;
      box-shadow: 0 12px 36px rgba(15, 23, 42, 0.08);
    }
    h1 { margin: 0; font-size: 28px; }
    p { color: #64748b; line-height: 1.6; }
    .empty {
      display: grid;
      min-height: 240px;
      place-items: center;
      margin-top: 24px;
      border: 1px dashed #cbd5e1;
      border-radius: 12px;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <main class="screen">
    <h1>${safeTitle}</h1>
    <p>아래 프롬프트에 만들 화면을 설명하면 AI가 이 페이지 전체를 구성합니다.</p>
    <section class="empty">AI 화면 생성을 기다리고 있습니다.</section>
  </main>
</body>
</html>`;
}

export function sanitizeGeneratedHtml(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<(?:iframe|object|embed|base)\b[^>]*>[\s\S]*?<\/(?:iframe|object|embed)>/gi, "")
    .replace(/<(?:iframe|object|embed|base)\b[^>]*\/?>/gi, "")
    .replace(/<meta\b[^>]*http-equiv\s*=\s*(?:"refresh"|'refresh'|refresh)[^>]*>/gi, "")
    .replace(/<link\b[^>]*rel\s*=\s*(?:"stylesheet"|'stylesheet'|stylesheet)[^>]*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(?:srcdoc|formaction|action)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript\s*:/gi, "");
}

export function createInertPreviewHtml(html: string): string {
  const sanitizedHtml = preparePreviewHtml(html);
  const previewSafetyStyle = `<style data-preview-safety>
    a, button, input, select, textarea, label, summary, [role="button"], [contenteditable] {
      pointer-events: none !important;
      user-select: none !important;
    }
  </style>`;

  return sanitizedHtml
    .replace(
      /<head\b([^>]*)>/i,
      `<head$1>${previewSafetyStyle}`,
    )
    .replace(/<body\b([^>]*)>/i, (_match, attributes: string) => {
      const inertAttributes = /\binert\b/i.test(attributes)
        ? attributes
        : `${attributes} inert`;
      return `<body${inertAttributes}>`;
    });
}

export function createSelectablePreviewHtml(html: string): string {
  const selectionStyle = `<style data-preview-selection>
    [data-spec-id] { cursor: pointer !important; }
    [data-preview-selected] {
      outline: 3px solid #2563eb !important;
      outline-offset: 2px !important;
    }
  </style>`;

  return preparePreviewHtml(html).replace(
    /<head\b([^>]*)>/i,
    `<head$1>${selectionStyle}`,
  );
}

function preparePreviewHtml(html: string): string {
  return sanitizeGeneratedHtml(html)
    .replace(/<button\b([^>]*)>/gi, (_match, attributes: string) => {
      const inertAttributes = /\btype\s*=/i.test(attributes)
        ? attributes.replace(
            /\btype\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
            'type="button"',
          )
        : `${attributes} type="button"`;
      return `<button${inertAttributes}>`;
    })
    .replace(
      /<input\b([^>]*\btype\s*=\s*)(?:"submit"|'submit'|submit|"image"|'image'|image)([^>]*)>/gi,
      '<input$1"button"$2>',
    )
    .replace(/<a\b([^>]*)>/gi, (_match, attributes: string) => {
      const inertAttributes = /\bhref\s*=/i.test(attributes)
        ? attributes.replace(
            /\bhref\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
            'href="#"',
          )
        : attributes;
      return `<a${inertAttributes}>`;
    })
    .replace(/<form\b([^>]*)>/gi, (_match, attributes: string) => {
      const inertAttributes = /\baction\s*=/i.test(attributes)
        ? attributes.replace(
            /\baction\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i,
            'action="about:blank"',
          )
        : `${attributes} action="about:blank"`;
      return `<form${inertAttributes}>`;
    });
}

export function normalizeHtmlDocument(source: string): string {
  let html = source.trim().replace(/^\uFEFF/, "");
  if (!html) throw new Error("HTML 코드가 비어 있습니다.");
  if (html.length > 1_500_000) {
    throw new Error("HTML 크기는 1.5MB를 초과할 수 없습니다.");
  }

  const fenced = html.match(/^```(?:html)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) html = fenced[1].trim();

  const documentStart = html.search(/<!doctype html>|<html[\s>]/i);
  if (documentStart > 0) html = html.slice(documentStart);

  if (
    !/<html[\s>]/i.test(html) ||
    !/<body[\s>]/i.test(html) ||
    !/<\/body>/i.test(html) ||
    !/<\/html>/i.test(html)
  ) {
    throw new Error(
      "완전한 HTML 문서가 필요합니다. html과 body의 시작·종료 태그를 포함해 주세요.",
    );
  }

  const sanitized = sanitizeGeneratedHtml(html);
  const specs = extractHtmlScreenSpecs(sanitized);
  const allSpecIds = Array.from(
    sanitized.matchAll(
      /\bdata-spec-id\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
    ),
    (match) => match[1] ?? match[2] ?? "",
  );

  if (allSpecIds.some((id) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))) {
    throw new Error("data-spec-id는 영문 소문자 kebab-case로 작성해야 합니다.");
  }
  if (new Set(allSpecIds).size !== allSpecIds.length) {
    throw new Error("중복된 data-spec-id가 있습니다.");
  }
  if (allSpecIds.length && specs.length !== allSpecIds.length) {
    throw new Error("기능 명세 속성을 읽을 수 없는 HTML 요소가 있습니다.");
  }

  return sanitized;
}

export function extractHtmlScreenSpecs(html: string): HtmlScreenSpec[] {
  const specs: HtmlScreenSpec[] = [];
  const tagPattern = /<([a-z][\w-]*)\b([^>]*\bdata-spec-id\s*=\s*(?:"[^"]*"|'[^']*')[^>]*)>/gi;
  let match: RegExpExecArray | null;

  while ((match = tagPattern.exec(html))) {
    const attributes = parseAttributes(match[2]);
    const id = attributes["data-spec-id"];
    if (!id || specs.some((spec) => spec.id === id)) continue;

    specs.push({
      id,
      name: attributes["data-spec-name"] || id,
      purpose: attributes["data-spec-purpose"] || "",
      action: attributes["data-spec-action"] || "",
      validation: attributes["data-spec-validation"] || "",
      tagName: match[1].toLowerCase(),
    });
  }

  return specs;
}

export function updateHtmlScreenSpec(
  html: string,
  specId: string,
  field: "name" | "purpose" | "action" | "validation",
  value: string,
): string {
  const parser = new DOMParser();
  const document = parser.parseFromString(html, "text/html");
  const element = Array.from(document.querySelectorAll("[data-spec-id]")).find(
    (candidate) => candidate.getAttribute("data-spec-id") === specId,
  );
  if (!element) return html;

  element.setAttribute(`data-spec-${field}`, value);
  return `<!doctype html>\n${document.documentElement.outerHTML}`;
}

export function getHtmlElementEditableValues(
  html: string,
  specId: string,
): HtmlElementEditableValues | null {
  const document = new DOMParser().parseFromString(html, "text/html");
  const element = findSpecElement(document, specId);
  if (!(element instanceof HTMLElement)) return null;

  const tagName = element.tagName.toLowerCase();
  const canEditText =
    [
      "button",
      "a",
      "label",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "p",
      "span",
      "th",
      "td",
      "option",
    ].includes(tagName) && element.children.length === 0;
  const elementId = element.getAttribute("id");
  const label = elementId
    ? Array.from(document.querySelectorAll("label[for]")).find(
        (candidate) => candidate.getAttribute("for") === elementId,
      )
    : null;

  const linkedLabel =
    label && label.children.length === 0
      ? label.textContent?.trim() ?? ""
      : undefined;
  const elementText = canEditText ? element.textContent?.trim() ?? "" : undefined;

  return {
    tagName,
    label: elementText ?? linkedLabel,
    labelField:
      elementText !== undefined
        ? "text"
        : linkedLabel !== undefined
          ? "label"
          : undefined,
  };
}

export function updateHtmlScreenElement(
  html: string,
  specId: string,
  field: HtmlElementEditField,
  value: string,
): string {
  const document = new DOMParser().parseFromString(html, "text/html");
  const element = findSpecElement(document, specId);
  if (!(element instanceof HTMLElement)) return html;

  if (field === "text") {
    if (element.children.length > 0) return html;
    element.textContent = value;
  } else if (field === "label") {
    const elementId = element.getAttribute("id");
    const label = elementId
      ? Array.from(document.querySelectorAll("label[for]")).find(
          (candidate) => candidate.getAttribute("for") === elementId,
        )
      : null;
    if (!(label instanceof HTMLElement) || label.children.length > 0) return html;
    label.textContent = value;
  }

  return `<!doctype html>\n${document.documentElement.outerHTML}`;
}

function findSpecElement(document: Document, specId: string): Element | null {
  return Array.from(document.querySelectorAll("[data-spec-id]")).find(
    (candidate) => candidate.getAttribute("data-spec-id") === specId,
  ) ?? null;
}

function parseAttributes(source: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  const pattern = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source))) {
    attributes[match[1].toLowerCase()] = decodeHtml(match[2] ?? match[3] ?? "");
  }
  return attributes;
}

function decodeHtml(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
