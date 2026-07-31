import type {
  ScreenDocument,
  ScreenLayout,
  ScreenNode,
  ScreenNodeType,
} from "@/types/screen";

const NODE_TYPES = new Set<ScreenNodeType>([
  "text",
  "input",
  "button",
  "link",
  "image",
  "card",
  "page",
  "section",
  "group",
  "stack",
  "grid",
  "two-column",
  "panel",
  "form-row",
  "select",
  "text-input",
  "filter-panel",
  "rich-editor",
  "file-upload",
  "data-table",
  "toolbar",
]);

export function serializeScreenDocument(screen: ScreenDocument): string {
  return JSON.stringify(
    {
      title: screen.title,
      description: screen.description,
      template: screen.template,
      layout: screen.layout,
      root: screen.root,
    },
    null,
    2,
  );
}

export function parseScreenDocumentJson(
  source: string,
  currentScreen: ScreenDocument,
): ScreenDocument {
  let value: unknown;
  const normalizedSource = normalizeJsonSource(source);

  try {
    value = JSON.parse(normalizedSource);
  } catch (error) {
    throw new Error(formatJsonSyntaxError(error, normalizedSource));
  }

  if (!isRecord(value)) {
    throw new Error("최상위 값은 JSON 객체여야 합니다.");
  }

  const title = requireString(value.title, "title");
  const description = requireString(value.description, "description");
  const layout = parseLayout(value.layout, currentScreen.layout);
  const usedIds = new Set<string>();
  const root = parseNode(value.root, "root", usedIds);

  return {
    ...currentScreen,
    title,
    description,
    layout,
    root,
    components: undefined,
  };
}

function normalizeJsonSource(source: string): string {
  let normalized = source.trim().replace(/^\uFEFF/, "");

  const fencedMatch = normalized.match(
    /^```(?:json)?\s*([\s\S]*?)\s*```$/i,
  );
  if (fencedMatch) {
    normalized = fencedMatch[1].trim();
  }

  if (!normalized.startsWith("{") || !normalized.endsWith("}")) {
    const firstBrace = normalized.indexOf("{");
    const lastBrace = normalized.lastIndexOf("}");

    if (firstBrace >= 0 && lastBrace > firstBrace) {
      normalized = normalized.slice(firstBrace, lastBrace + 1);
    }
  }

  return normalized;
}

function formatJsonSyntaxError(error: unknown, source: string): string {
  if (!(error instanceof SyntaxError)) {
    return "JSON 문법이 올바르지 않습니다.";
  }

  const positionMatch = error.message.match(/position\s+(\d+)/i);
  if (!positionMatch) {
    return `JSON 문법이 올바르지 않습니다. ${error.message}`;
  }

  const position = Number(positionMatch[1]);
  const precedingText = source.slice(0, position);
  const line = precedingText.split("\n").length;
  const lastLineBreak = precedingText.lastIndexOf("\n");
  const column = position - lastLineBreak;

  return `JSON ${line}행 ${column}열 부근의 문법이 올바르지 않습니다.`;
}

function parseLayout(value: unknown, fallback: ScreenLayout): ScreenLayout {
  if (!isRecord(value)) {
    throw new Error("layout은 객체여야 합니다.");
  }

  const canvasMode = value.canvasMode;
  const type = value.type;
  if (canvasMode !== "panel" && canvasMode !== "fullscreen") {
    throw new Error('layout.canvasMode는 "panel" 또는 "fullscreen"이어야 합니다.');
  }
  if (type !== "centered" && type !== "stack" && type !== "grid") {
    throw new Error('layout.type은 "centered", "stack", "grid" 중 하나여야 합니다.');
  }

  return {
    canvasMode,
    type,
    backgroundColor: optionalString(value.backgroundColor, fallback.backgroundColor),
    contentBackgroundColor: optionalString(
      value.contentBackgroundColor,
      fallback.contentBackgroundColor,
    ),
    maxWidth: optionalString(value.maxWidth, fallback.maxWidth),
    padding: optionalString(value.padding, fallback.padding),
    gap: optionalString(value.gap, fallback.gap),
    contentBorderRadius: optionalString(
      value.contentBorderRadius,
      fallback.contentBorderRadius,
    ),
    contentShadow: optionalString(value.contentShadow, fallback.contentShadow),
  };
}

function parseNode(
  value: unknown,
  path: string,
  usedIds: Set<string>,
): ScreenNode {
  if (!isRecord(value)) {
    throw new Error(`${path}는 객체여야 합니다.`);
  }

  const id = requireString(value.id, `${path}.id`);
  if (usedIds.has(id)) {
    throw new Error(`중복된 노드 id가 있습니다: ${id}`);
  }
  usedIds.add(id);

  const type = requireString(value.type, `${path}.type`) as ScreenNodeType;
  if (!NODE_TYPES.has(type)) {
    throw new Error(`지원하지 않는 노드 타입입니다: ${type}`);
  }

  if (!isRecord(value.props)) {
    throw new Error(`${path}.props는 객체여야 합니다.`);
  }
  if (!isRecord(value.style)) {
    throw new Error(`${path}.style은 객체여야 합니다.`);
  }
  if (!isRecord(value.spec)) {
    throw new Error(`${path}.spec은 객체여야 합니다.`);
  }
  if (typeof value.spec.include !== "boolean") {
    throw new Error(`${path}.spec.include는 boolean이어야 합니다.`);
  }

  const children = value.children;
  if (children !== undefined && !Array.isArray(children)) {
    throw new Error(`${path}.children은 배열이어야 합니다.`);
  }

  return {
    id,
    type,
    name: requireString(value.name, `${path}.name`),
    props: { ...value.props },
    style: { ...value.style },
    spec: {
      ...value.spec,
      include: value.spec.include,
      purpose: requireString(value.spec.purpose, `${path}.spec.purpose`),
      action: requireString(value.spec.action, `${path}.spec.action`),
      validation:
        typeof value.spec.validation === "string"
          ? value.spec.validation
          : undefined,
      group:
        typeof value.spec.group === "string" ? value.spec.group : undefined,
      priority:
        value.spec.priority === "primary" ||
        value.spec.priority === "secondary"
          ? value.spec.priority
          : undefined,
    },
    children: children?.map((child, index) =>
      parseNode(child, `${path}.children[${index}]`, usedIds),
    ),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(value: unknown, path: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${path}는 비어 있지 않은 문자열이어야 합니다.`);
  }
  return value;
}

function optionalString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}
