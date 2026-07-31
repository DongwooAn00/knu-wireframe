interface ScreenDescriptionProps {
  description: string;
  lastSavedAt: Date | null;
  onChange: (value: string) => void;
}

export function ScreenDescription({
  description,
  lastSavedAt,
  onChange,
}: ScreenDescriptionProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">화면 전체 설명</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            화면의 목적과 주요 흐름을 기록합니다.
          </p>
        </div>
        <span
          className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
          title={
            lastSavedAt
              ? `${lastSavedAt.toLocaleTimeString("ko-KR")}에 저장됨`
              : "브라우저에 자동 저장됩니다"
          }
        >
          {lastSavedAt ? "자동 저장됨" : "자동 저장 대기"}
        </span>
      </div>
      <textarea
        aria-label="화면 전체 설명"
        value={description}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-28 w-full resize-none rounded-b-2xl px-5 py-4 text-sm leading-6 text-slate-700 outline-none placeholder:text-slate-400"
      />
    </section>
  );
}
