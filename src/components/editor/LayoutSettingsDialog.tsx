"use client";

import type { ScreenLayout } from "@/types/screen";

interface LayoutSettingsDialogProps {
  layout: ScreenLayout;
  onChange: (changes: Partial<ScreenLayout>) => void;
  onClose: () => void;
}

export function LayoutSettingsDialog({
  layout,
  onChange,
  onClose,
}: LayoutSettingsDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 px-5 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <header className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">화면 디자인</h2>
            <p className="mt-1 text-sm text-slate-500">
              화면 전체 레이아웃과 콘텐츠 영역을 설정합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="화면 디자인 닫기"
            className="grid size-8 place-items-center rounded-lg text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ×
          </button>
        </header>

        <div className="space-y-6 p-6">
          <div>
            <h3 className="text-xs font-bold tracking-wide text-slate-700 uppercase">
              레이아웃
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-slate-500">
                화면 형태
                <select
                  value={layout.canvasMode}
                  onChange={(event) =>
                    onChange({
                      canvasMode: event.target
                        .value as ScreenLayout["canvasMode"],
                    })
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="fullscreen">전체 화면</option>
                  <option value="panel">팝업 화면</option>
                </select>
              </label>
              <label className="block text-xs font-semibold text-slate-500">
                배치 방식
                <select
                  value={layout.type}
                  onChange={(event) =>
                    onChange({
                      type: event.target.value as ScreenLayout["type"],
                    })
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="centered">화면 중앙</option>
                  <option value="stack">위에서부터</option>
                  <option value="grid">2열 그리드</option>
                </select>
              </label>
              <LayoutTextField
                label="콘텐츠 최대 너비"
                value={layout.maxWidth}
                placeholder="448px"
                onChange={(maxWidth) => onChange({ maxWidth })}
              />
              <LayoutTextField
                label="화면 여백"
                value={layout.padding}
                placeholder="40px"
                onChange={(padding) => onChange({ padding })}
              />
              <LayoutTextField
                label="요소 간격"
                value={layout.gap}
                placeholder="20px"
                onChange={(gap) => onChange({ gap })}
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h3 className="text-xs font-bold tracking-wide text-slate-700 uppercase">
              색상
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <LayoutColorField
                label="화면 배경"
                value={layout.backgroundColor}
                fallback="#f1f5f9"
                onChange={(backgroundColor) => onChange({ backgroundColor })}
              />
              <LayoutColorField
                label="콘텐츠 배경"
                value={layout.contentBackgroundColor}
                fallback="#ffffff"
                onChange={(contentBackgroundColor) =>
                  onChange({ contentBackgroundColor })
                }
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h3 className="text-xs font-bold tracking-wide text-slate-700 uppercase">
              콘텐츠 카드
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <LayoutTextField
                label="모서리"
                value={layout.contentBorderRadius}
                placeholder="16px"
                onChange={(contentBorderRadius) =>
                  onChange({ contentBorderRadius })
                }
              />
              <LayoutTextField
                label="그림자"
                value={layout.contentShadow}
                placeholder="0 18px 50px rgba(...)"
                onChange={(contentShadow) => onChange({ contentShadow })}
              />
            </div>
          </div>

          <div
            className="rounded-xl p-5"
            style={{ backgroundColor: layout.backgroundColor }}
          >
            <div
              className="mx-auto h-24 border border-black/5"
              style={{
                maxWidth: layout.maxWidth,
                backgroundColor: layout.contentBackgroundColor,
                borderRadius: layout.contentBorderRadius,
                boxShadow: layout.contentShadow,
              }}
            />
            <p className="mt-3 text-center text-[11px] font-medium text-slate-500">
              레이아웃 미리보기
            </p>
          </div>
        </div>

        <footer className="sticky bottom-0 flex justify-end border-t border-slate-200 bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            완료
          </button>
        </footer>
      </section>
    </div>
  );
}

interface LayoutTextFieldProps {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

function LayoutTextField({
  label,
  value,
  placeholder,
  onChange,
}: LayoutTextFieldProps) {
  return (
    <label className="block text-xs font-semibold text-slate-500">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-700 outline-none placeholder:text-slate-300 focus:border-blue-500"
      />
    </label>
  );
}

interface LayoutColorFieldProps {
  label: string;
  value: string;
  fallback: string;
  onChange: (value: string) => void;
}

function LayoutColorField({
  label,
  value,
  fallback,
  onChange,
}: LayoutColorFieldProps) {
  const colorValue = /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;

  return (
    <label className="block text-xs font-semibold text-slate-500">
      {label}
      <span className="mt-1.5 flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-2">
        <input
          type="color"
          value={colorValue}
          onChange={(event) => onChange(event.target.value)}
          className="size-6 cursor-pointer border-0 bg-transparent p-0"
        />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 text-xs font-normal text-slate-700 uppercase outline-none"
        />
      </span>
    </label>
  );
}
