import type { ScreenDocument } from "@/types/screen";

export type ScreenRequestMode = "create" | "update";

const RECREATE_PATTERNS = [
  /새\s*화면/,
  /처음부터/,
  /완전히\s*(?:새로|다시)/,
  /전면\s*(?:재구성|개편)/,
  /전체를?\s*(?:새로|다시)\s*(?:만들|구성|작성)/,
];

const BLANK_SCREEN_MARKERS = [
  "AI 화면 생성을 기다리고 있습니다.",
  'class="empty"',
  "class='empty'",
];

export function detectScreenRequestMode(
  request: string,
  screen: ScreenDocument,
): ScreenRequestMode {
  if (isBlankScreen(screen)) return "create";

  const normalizedRequest = request.trim().replace(/\s+/g, " ");
  if (RECREATE_PATTERNS.some((pattern) => pattern.test(normalizedRequest))) {
    return "create";
  }

  return "update";
}

export function isBlankScreen(screen: ScreenDocument): boolean {
  if (screen.renderMode !== "html" || !screen.html?.trim()) return false;

  return BLANK_SCREEN_MARKERS.some((marker) => screen.html?.includes(marker));
}
