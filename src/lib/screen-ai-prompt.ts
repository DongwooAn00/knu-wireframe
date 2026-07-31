import type { ScreenDocument } from "@/types/screen";

export const SCREEN_DOCUMENT_JSON_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "ScreenDocument AI Response",
  type: "object",
  additionalProperties: false,
  required: ["title", "description", "layout", "root"],
  properties: {
    title: { type: "string", minLength: 1 },
    description: { type: "string", minLength: 1 },
    layout: {
      type: "object",
      additionalProperties: false,
      required: [
        "canvasMode",
        "type",
        "backgroundColor",
        "contentBackgroundColor",
        "maxWidth",
        "padding",
        "gap",
        "contentBorderRadius",
        "contentShadow",
      ],
      properties: {
        canvasMode: { enum: ["panel", "fullscreen"] },
        type: { enum: ["centered", "stack", "grid"] },
        backgroundColor: { type: "string" },
        contentBackgroundColor: { type: "string" },
        maxWidth: { type: "string" },
        padding: { type: "string" },
        gap: { type: "string" },
        contentBorderRadius: { type: "string" },
        contentShadow: { type: "string" },
      },
    },
    root: { $ref: "#/$defs/node" },
  },
  $defs: {
    node: {
      type: "object",
      additionalProperties: false,
      required: ["id", "type", "name", "props", "style", "spec"],
      properties: {
        id: { type: "string", minLength: 1 },
        type: {
          enum: [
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
          ],
        },
        name: { type: "string", minLength: 1 },
        props: { type: "object" },
        style: { type: "object" },
        spec: {
          type: "object",
          additionalProperties: false,
          required: ["include", "purpose", "action"],
          properties: {
            include: { type: "boolean" },
            purpose: { type: "string", minLength: 1 },
            action: { type: "string", minLength: 1 },
            validation: { type: "string" },
            group: { type: "string" },
            priority: { enum: ["primary", "secondary"] },
          },
        },
        children: {
          type: "array",
          items: { $ref: "#/$defs/node" },
        },
      },
    },
  },
} as const;

export function buildScreenGenerationPrompt(
  request: string,
  currentScreen: ScreenDocument,
): string {
  return `당신은 대학 내부 서비스의 화면설계서를 만드는 UI 설계 AI입니다.

사용자 요청:
${request.trim()}

작성 규칙:
1. 응답은 설명이나 Markdown 코드 블록 없이 JSON 객체 하나만 출력합니다.
2. 아래 JSON Schema를 반드시 만족해야 합니다.
3. 모든 노드 id는 영문 소문자 kebab-case로 만들고 화면 안에서 중복되지 않게 합니다.
4. page, section, group, stack, grid 같은 레이아웃 노드로 화면 계층을 표현합니다.
5. 기능 설명이 필요한 노드는 spec.include를 true로 설정합니다.
6. purpose는 컴포넌트의 목적, action은 사용자 조작 후 동작을 한국어로 작성합니다.
7. 입력 요소에는 validation을 작성합니다.
8. 실제 API 호출이나 백엔드 구현은 만들지 말고 화면과 기능 명세만 설계합니다.
9. CSS 크기 값은 "16px", "100%", "1fr"처럼 단위를 포함한 문자열로 작성합니다.
10. 현재 화면은 참고만 하고 사용자 요청에 맞춰 전체 JSON을 반환합니다.

현재 화면 정보:
- 제목: ${currentScreen.title}
- 화면 형태: ${currentScreen.layout.canvasMode}
- 레이아웃: ${currentScreen.layout.type}

JSON Schema:
${JSON.stringify(SCREEN_DOCUMENT_JSON_SCHEMA, null, 2)}`;
}
