import type { ScreenDocument, ScreenVersion } from "@/types/screen";

const MAX_HISTORY_LENGTH = 30;

export function initializeScreenHistory(
  screen: ScreenDocument,
  label = "초기 화면",
): ScreenDocument {
  if (!screen.html || screen.history?.length) return screen;
  const history = [createVersion(screen.html, label)];
  return { ...screen, history, historyIndex: 0 };
}

export function recordHtmlVersion(
  screen: ScreenDocument,
  html: string,
  label: string,
  request?: string,
): ScreenDocument {
  let history = getHistory(screen);
  let index = getHistoryIndex(screen, history);
  history = history.slice(0, index + 1);

  if (screen.html && history[index]?.html !== screen.html) {
    history.push(createVersion(screen.html, "변경 전 상태"));
    index = history.length - 1;
  }

  if (history[index]?.html === html) {
    return { ...screen, html, history, historyIndex: index };
  }

  history.push(createVersion(html, label, request));
  if (history.length > MAX_HISTORY_LENGTH) {
    history = history.slice(history.length - MAX_HISTORY_LENGTH);
  }

  return {
    ...screen,
    renderMode: "html",
    html,
    history,
    historyIndex: history.length - 1,
  };
}

export function undoScreenHistory(
  screen: ScreenDocument,
): ScreenDocument | null {
  let history = getHistory(screen);
  let index = getHistoryIndex(screen, history);

  if (screen.html && history[index]?.html !== screen.html) {
    history = history.slice(0, index + 1);
    history.push(createVersion(screen.html, "현재 편집 상태"));
    index = history.length - 1;
  }

  if (index <= 0) return null;
  const nextIndex = index - 1;
  return {
    ...screen,
    html: history[nextIndex].html,
    history,
    historyIndex: nextIndex,
  };
}

export function redoScreenHistory(
  screen: ScreenDocument,
): ScreenDocument | null {
  const history = getHistory(screen);
  const index = getHistoryIndex(screen, history);
  if (index >= history.length - 1) return null;

  const nextIndex = index + 1;
  return {
    ...screen,
    html: history[nextIndex].html,
    history,
    historyIndex: nextIndex,
  };
}

export function restoreScreenVersion(
  screen: ScreenDocument,
  index: number,
): ScreenDocument | null {
  const history = getHistory(screen);
  if (!history[index]) return null;
  return {
    ...screen,
    html: history[index].html,
    history,
    historyIndex: index,
  };
}

export function canUndoScreen(screen: ScreenDocument): boolean {
  const history = getHistory(screen);
  const index = getHistoryIndex(screen, history);
  return index > 0 || Boolean(screen.html && history[index]?.html !== screen.html);
}

export function canRedoScreen(screen: ScreenDocument): boolean {
  const history = getHistory(screen);
  return getHistoryIndex(screen, history) < history.length - 1;
}

function getHistory(screen: ScreenDocument): ScreenVersion[] {
  if (screen.history?.length) return [...screen.history];
  return screen.html ? [createVersion(screen.html, "초기 화면")] : [];
}

function getHistoryIndex(
  screen: ScreenDocument,
  history: ScreenVersion[],
): number {
  return Math.min(
    Math.max(screen.historyIndex ?? history.length - 1, 0),
    Math.max(history.length - 1, 0),
  );
}

function createVersion(
  html: string,
  label: string,
  request?: string,
): ScreenVersion {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    createdAt: new Date().toISOString(),
    label,
    request,
    html,
  };
}
