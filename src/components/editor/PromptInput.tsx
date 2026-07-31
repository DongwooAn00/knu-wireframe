interface PromptInputProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  onSubmit: () => void;
}

export function PromptInput({
  prompt,
  onPromptChange,
  onSubmit,
}: PromptInputProps) {
  function resizeTextarea(element: HTMLTextAreaElement) {
    element.style.height = "40px";
    element.style.height = `${Math.min(element.scrollHeight, 128)}px`;
    element.style.overflowY = element.scrollHeight > 128 ? "auto" : "hidden";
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
              onSubmit();
            }
          }}
          placeholder="만들고 싶은 화면을 설명해 주세요. 예: 상품 이미지와 가격, 구매 버튼이 있는 상세 화면"
          aria-label="화면 생성 프롬프트"
          className="h-10 max-h-32 min-h-10 flex-1 resize-none overflow-hidden rounded-xl border-0 bg-slate-50 px-4 py-2.5 text-sm leading-5 text-slate-700 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-100"
        />
        <button
          type="button"
          onClick={onSubmit}
          disabled={!prompt.trim()}
          className="h-10 shrink-0 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          화면 생성
        </button>
      </div>
    </section>
  );
}
