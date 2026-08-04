import type { ScreenRequestMode } from "@/lib/screen-request-mode";
import { UdcSelector } from "./UdcSelector";

interface PromptInputProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
  error?: string;
  requestMode?: ScreenRequestMode;
  conversationHint?: string;
  selectedUdcIds?: string[];
  onSelectedUdcIdsChange?: (ids: string[]) => void;
}

export function PromptInput({
  prompt,
  onPromptChange,
  onSubmit,
  isSubmitting = false,
  error,
  requestMode = "create",
  conversationHint,
  selectedUdcIds = [],
  onSelectedUdcIdsChange,
}: PromptInputProps) {
  const actionLabel = requestMode === "create" ? "화면 생성" : "화면 수정";

  function resizeTextarea(element: HTMLTextAreaElement) {
    element.style.height = "40px";
    element.style.height = `${Math.min(element.scrollHeight, 180)}px`;
    element.style.overflowY = element.scrollHeight > 180 ? "auto" : "hidden";
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-2.5 shadow-[0_8px_30px_rgba(15,23,42,0.08)]">
      <div className="flex items-end gap-3">
        <textarea
          rows={1}
          value={prompt}
          onChange={(event) => {
            onPromptChange(event.target.value);
            resizeTextarea(event.currentTarget);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              if (!isSubmitting) onSubmit();
            }
          }}
          placeholder="화면을 설명해 주세요. UDC 강제 사용 예: @member-selector를 사용해줘"
          aria-label="화면 생성 프롬프트"
          className="h-10 min-h-10 max-h-[180px] flex-1 resize-none overflow-hidden rounded-xl border-0 bg-slate-50 px-4 py-2.5 text-sm leading-5 text-slate-700 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-100"
        />
        <button
          type="button"
          onClick={onSubmit}
          disabled={!prompt.trim() || isSubmitting}
          className="h-10 shrink-0 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isSubmitting
            ? requestMode === "create"
              ? "생성 중..."
              : "수정 중..."
            : actionLabel}
        </button>
      </div>
      {onSelectedUdcIdsChange && (
        <UdcSelector
          selectedIds={selectedUdcIds}
          onChange={onSelectedUdcIdsChange}
          disabled={isSubmitting}
        />
      )}
      {error && (
        <p role="alert" className="px-2 pt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
      {!error && conversationHint && (
        <p className="truncate px-2 pt-2 text-xs text-slate-400">
          연속 수정 중 · {conversationHint}
        </p>
      )}
    </section>
  );
}
