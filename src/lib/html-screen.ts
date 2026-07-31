import type { ScreenCanvasMode } from "@/types/screen";

export interface HtmlScreenSpec {
  id: string;
  name: string;
  purpose: string;
  action: string;
  validation: string;
  tagName: string;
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
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript\s*:/gi, "");
}

export function normalizeHtmlDocument(source: string): string {
  let html = source.trim().replace(/^\uFEFF/, "");
  const fenced = html.match(/^```(?:html)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) html = fenced[1].trim();

  const documentStart = html.search(/<!doctype html>|<html[\s>]/i);
  if (documentStart > 0) html = html.slice(documentStart);

  if (!/<html[\s>]/i.test(html) || !/<body[\s>]/i.test(html)) {
    throw new Error("완전한 HTML 문서가 필요합니다. html과 body 태그를 포함해 주세요.");
  }

  return sanitizeGeneratedHtml(html);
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
