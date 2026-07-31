import type { ScreenDocument } from "@/types/screen";
import { ScreenRenderer } from "@/components/renderer/ScreenRenderer";

interface ScreenPreviewProps {
  screen: ScreenDocument;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
}

export function ScreenPreview({
  screen,
  selectedComponentId,
  onSelectComponent,
}: ScreenPreviewProps) {
  return (
    <section className="flex h-[520px] min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:h-[calc(100vh-280px)] lg:min-h-[500px] lg:max-h-[680px]">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 px-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">화면 미리보기</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {screen.title} 화면 · Desktop
          </p>
        </div>
        <span className="text-xs text-slate-400">
          요소를 클릭해 설명을 편집하세요
        </span>
      </header>

      <div className="min-h-0 flex-1 overflow-auto">
        <ScreenRenderer
          screen={screen}
          selectedComponentId={selectedComponentId}
          onSelectComponent={onSelectComponent}
        />
      </div>
    </section>
  );
}
