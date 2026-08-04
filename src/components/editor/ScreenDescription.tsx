interface ScreenDescriptionProps {
  description: string;
  onChange: (value: string) => void;
}

export function ScreenDescription({
  description,
  onChange,
}: ScreenDescriptionProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid lg:grid-cols-[120px_minmax(0,1fr)]">
      <div className="flex items-center justify-center border-b border-slate-200 px-4 py-2.5 text-center lg:border-r lg:border-b-0">
        <h2 className="text-sm leading-5 font-semibold text-slate-800">
          화면
          <br />
          설명
        </h2>
      </div>
      <textarea
        aria-label="화면 전체 설명"
        value={description}
        onChange={(event) => onChange(event.target.value)}
        rows={2}
        className="min-h-16 w-full resize-none px-4 py-2.5 text-sm leading-5 text-slate-700 outline-none placeholder:text-slate-400 lg:h-full"
      />
    </section>
  );
}
