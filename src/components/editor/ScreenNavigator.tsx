"use client";

import { useState } from "react";
import type { ScreenCanvasMode, ScreenDocument } from "@/types/screen";

interface ScreenNavigatorProps {
  screens: ScreenDocument[];
  activeScreenId: string;
  onSelect: (screenId: string) => void;
  onAdd: (
    title: string,
    canvasMode: ScreenCanvasMode,
  ) => void;
  onDelete: (screenId: string) => void;
}

export function ScreenNavigator({
  screens,
  activeScreenId,
  onSelect,
  onAdd,
  onDelete,
}: ScreenNavigatorProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [canvasMode, setCanvasMode] =
    useState<ScreenCanvasMode>("fullscreen");

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    onAdd(title.trim(), canvasMode);
    setTitle("");
    setIsAdding(false);
  }

  return (
    <>
      <nav className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm lg:h-full lg:min-h-0 lg:flex-col lg:items-stretch lg:overflow-x-hidden lg:overflow-y-auto">
        <span className="shrink-0 px-2 py-1 text-xs font-semibold text-slate-400">
          화면
        </span>
        {screens.map((screen, index) => (
          <button
            key={screen.id}
            type="button"
            onClick={() => onSelect(screen.id)}
            className={`group flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold transition lg:w-full ${
              screen.id === activeScreenId
                ? "bg-blue-50 text-blue-700"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <span className="grid size-5 place-items-center rounded-md bg-white text-[10px] text-slate-400 shadow-sm">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 truncate">{screen.title}</span>
            {screen.id === activeScreenId && screens.length > 1 && (
              <span
                role="button"
                tabIndex={0}
                aria-label={`${screen.title} 화면 삭제`}
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(screen.id);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    onDelete(screen.id);
                  }
                }}
                className="ml-1 rounded px-1 text-slate-400 hover:bg-red-50 hover:text-red-500"
              >
                ×
              </span>
            )}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="shrink-0 rounded-xl border border-dashed border-blue-300 px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 lg:mt-1 lg:w-full"
        >
          + 화면 추가
        </button>
      </nav>

      {isAdding && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 px-5 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsAdding(false);
          }}
        >
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-slate-900">새 화면 추가</h2>
            <p className="mt-1 text-sm text-slate-500">
              프로젝트에 추가할 화면의 이름을 입력하세요.
            </p>
            <label className="mt-6 block text-sm font-semibold text-slate-700">
              화면 이름
              <input
                autoFocus
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="예: 회원가입"
                className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
              />
            </label>
            <fieldset className="mt-5">
              <legend className="text-sm font-semibold text-slate-700">
                화면 형태
              </legend>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {[
                  {
                    id: "fullscreen" as const,
                    name: "전체 화면",
                    description: "페이지 영역을 가득 사용",
                  },
                  {
                    id: "panel" as const,
                    name: "팝업 화면",
                    description: "중앙 카드 형태로 표시",
                  },
                ].map((mode) => (
                  <label
                    key={mode.id}
                    className={`cursor-pointer rounded-xl border p-3 transition ${
                      canvasMode === mode.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="canvas-mode"
                      value={mode.id}
                      checked={canvasMode === mode.id}
                      onChange={() => setCanvasMode(mode.id)}
                      className="sr-only"
                    />
                    <span className="block text-xs font-bold text-slate-700">
                      {mode.name}
                    </span>
                    <span className="mt-1 block text-[10px] text-slate-400">
                      {mode.description}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                화면 추가
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
