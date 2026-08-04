import {
  extractHtmlScreenSpecs,
  sanitizeGeneratedHtml,
  type HtmlScreenSpec,
} from "@/lib/html-screen";

const STRUCTURAL_REQUEST =
  /(전체|화면\s*전반|레이아웃|구조|섹션|영역).*(추가|삭제|변경|수정|재구성)|(?:추가|삭제|이동|재배치).*(섹션|영역|메뉴|헤더|푸터)/;
const TOKEN_PATTERN = /[가-힣]{2,}|[a-z0-9]{2,}/g;
const STOP_WORDS = new Set([
  "기능",
  "사용자",
  "화면",
  "요소",
  "버튼",
  "입력",
  "동작",
  "표시",
  "변경",
  "수정",
]);
const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

export interface HtmlPatchRegion {
  spec: HtmlScreenSpec;
  html: string;
  styles: string;
  start: number;
  end: number;
}

export function findHtmlPatchRegion(
  request: string,
  html: string,
  preferredSpecId?: string,
): HtmlPatchRegion | null {
  if (STRUCTURAL_REQUEST.test(normalize(request))) return null;

  const specs = extractHtmlScreenSpecs(html);
  const spec =
    findBestMatchingSpec(request, specs) ??
    (isContextualFollowUp(request)
      ? specs.find((candidate) => candidate.id === preferredSpecId)
      : undefined);
  if (!spec) return null;

  const range = findElementRange(html, spec.id);
  if (!range) return null;

  return {
    spec,
    html: html.slice(range.start, range.end),
    styles: extractStyleContext(html),
    ...range,
  };
}

function isContextualFollowUp(request: string): boolean {
  const normalizedRequest = request.trim();
  if (!normalizedRequest || normalizedRequest.length > 60) return false;

  return /^(조금|좀|더|이거|이것|이건|여기|해당|방금|같은|그대로|반대로)|조금|좀\s*더|색(?:상)?|크기|간격|글씨|정렬|위치|진하게|연하게|넓게|좁게|높게|낮게|둥글게|동일하게|같이|(?:해|해줘|바꿔|바꿔줘|수정해|수정해줘)$/.test(
    normalizedRequest,
  );
}

export function applyHtmlRegionPatch(
  sourceHtml: string,
  region: HtmlPatchRegion,
  replacementHtml: string,
): string {
  const sanitizedReplacement = sanitizeGeneratedHtml(
    stripMarkdownFence(replacementHtml),
  ).trim();
  const replacementRange = findElementRange(
    sanitizedReplacement,
    region.spec.id,
  );

  if (!replacementRange) {
    throw new Error(
      `수정 결과에 기존 기능 ID(${region.spec.id})가 포함되어 있지 않습니다.`,
    );
  }

  const replacement = sanitizedReplacement.slice(
    replacementRange.start,
    replacementRange.end,
  );
  return `${sourceHtml.slice(0, region.start)}${replacement}${sourceHtml.slice(region.end)}`;
}

function findBestMatchingSpec(
  request: string,
  specs: HtmlScreenSpec[],
): HtmlScreenSpec | null {
  const normalizedRequest = normalize(request);
  let best: { spec: HtmlScreenSpec; score: number } | null = null;

  for (const spec of specs) {
    const normalizedName = normalize(spec.name);
    let score =
      normalizedName.length >= 2 && normalizedRequest.includes(normalizedName)
        ? 12
        : 0;

    const searchable = `${spec.name} ${spec.purpose} ${spec.action}`;
    const tokens = searchable.toLowerCase().match(TOKEN_PATTERN) ?? [];
    for (const token of new Set(tokens)) {
      const normalizedToken = normalize(token);
      if (
        normalizedToken.length >= 2 &&
        !STOP_WORDS.has(normalizedToken) &&
        normalizedRequest.includes(normalizedToken)
      ) {
        score += Math.min(normalizedToken.length, 5);
      }
    }

    if (!best || score > best.score) best = { spec, score };
  }

  return best && best.score >= 4 ? best.spec : null;
}

function findElementRange(
  html: string,
  specId: string,
): { start: number; end: number } | null {
  const openingTagPattern = /<([a-z][\w-]*)\b[^>]*>/gi;
  let openingMatch: RegExpExecArray | null;

  while ((openingMatch = openingTagPattern.exec(html))) {
    if (!hasSpecId(openingMatch[0], specId)) continue;

    const tagName = openingMatch[1].toLowerCase();
    const start = openingMatch.index;
    const openingEnd = openingTagPattern.lastIndex;
    if (VOID_ELEMENTS.has(tagName) || /\/\s*>$/.test(openingMatch[0])) {
      return { start, end: openingEnd };
    }

    const tagPattern = new RegExp(`<\\/?${escapeRegExp(tagName)}\\b[^>]*>`, "gi");
    tagPattern.lastIndex = openingEnd;
    let depth = 1;
    let tagMatch: RegExpExecArray | null;

    while ((tagMatch = tagPattern.exec(html))) {
      if (/^<\//.test(tagMatch[0])) {
        depth -= 1;
        if (depth === 0) return { start, end: tagPattern.lastIndex };
      } else if (!/\/\s*>$/.test(tagMatch[0])) {
        depth += 1;
      }
    }

    return null;
  }

  return null;
}

function hasSpecId(openingTag: string, specId: string): boolean {
  const match = openingTag.match(
    /\bdata-spec-id\s*=\s*(?:"([^"]*)"|'([^']*)')/i,
  );
  return (match?.[1] ?? match?.[2]) === specId;
}

function extractStyleContext(html: string): string {
  return Array.from(html.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi))
    .map((match) => match[0])
    .join("\n")
    .slice(0, 30_000);
}

function stripMarkdownFence(value: string): string {
  const trimmed = value.trim();
  const fenced = trimmed.match(/^```(?:html)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, "");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
