"use client";

import { useMemo } from "react";
import {
  extractHtmlScreenSpecs,
  getHtmlElementEditableValues,
  type HtmlElementEditableValues,
  type HtmlElementEditField,
  type HtmlScreenSpec,
} from "@/lib/html-screen";

interface HtmlSpecPanelProps {
  html: string;
  selectedSpecId: string;
  onSelectSpec: (id: string) => void;
  onUpdateSpec: (
    id: string,
    field: "name" | "purpose" | "action" | "validation",
    value: string,
  ) => void;
  onUpdateElement: (
    id: string,
    field: HtmlElementEditField,
    value: string,
  ) => void;
}

export function HtmlSpecPanel({
  html,
  selectedSpecId,
  onSelectSpec,
  onUpdateSpec,
  onUpdateElement,
}: HtmlSpecPanelProps) {
  const specs = useMemo(() => extractHtmlScreenSpecs(html), [html]);
  const selected = specs.find(({ id }) => id === selectedSpecId) ?? specs[0];
  const elementValues = useMemo(
    () =>
      selected ? getHtmlElementEditableValues(html, selected.id) : null,
    [html, selected],
  );

  return (
    <aside className="flex h-[520px] min-h-0 flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-sm lg:row-span-2 lg:h-full lg:self-stretch">
      <header className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-800">기능 명세</h2>
        <p className="mt-1 text-xs text-slate-400">
          HTML에 표시된 주요 기능 {specs.length}개
        </p>
      </header>

      <div className="shrink-0 border-b border-slate-200 p-3">
        {specs.length ? (
          <div className="space-y-1">
            {specs.map((spec, index) => (
              <button
                key={spec.id}
                type="button"
                onClick={() => onSelectSpec(spec.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ${
                  spec.id === selected?.id
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-blue-600 text-[9px] font-bold text-white">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs font-semibold">
                  {spec.name}
                </span>
                <span className="text-[9px] uppercase text-slate-400">
                  {spec.tagName}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs leading-5 text-slate-400">
            기능 명세가 없습니다. AI가 주요 요소에 data-spec-* 속성을 추가하면
            여기에 자동으로 표시됩니다.
          </p>
        )}
      </div>

      <div className="shrink-0 p-5">
        {selected ? (
          <div className="space-y-6">
            {elementValues && (
              <ElementFields
                values={elementValues}
                onChange={(field, value) =>
                  onUpdateElement(selected.id, field, value)
                }
              />
            )}
            <SpecFields
              spec={selected}
              onChange={(field, value) =>
                onUpdateSpec(selected.id, field, value)
              }
            />
          </div>
        ) : (
          <div className="grid min-h-32 place-items-center text-xs text-slate-400">
            편집할 기능을 선택해 주세요.
          </div>
        )}
      </div>
    </aside>
  );
}

function ElementFields({
  values,
  onChange,
}: {
  values: HtmlElementEditableValues;
  onChange: (field: HtmlElementEditField, value: string) => void;
}) {
  return (
    <section className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold text-slate-700">화면 라벨 편집</h3>
          <p className="mt-1 text-[11px] text-slate-400">
            미리보기에 표시되는 문구를 직접 수정합니다.
          </p>
        </div>
        <code className="rounded bg-white px-2 py-1 text-[10px] text-slate-400">
          {values.tagName}
        </code>
      </div>

      {values.label !== undefined && values.labelField ? (
        <TextField
          label="화면 표시 라벨"
          value={values.label}
          onChange={(value) => onChange(values.labelField!, value)}
        />
      ) : (
        <p className="rounded-lg bg-white px-3 py-2 text-[11px] leading-5 text-slate-400">
          아이콘이나 여러 하위 요소가 포함된 복잡한 HTML은 구조 보호를 위해
          라벨 직접 편집을 제공하지 않습니다.
        </p>
      )}
    </section>
  );
}

function SpecFields({
  spec,
  onChange,
}: {
  spec: HtmlScreenSpec;
  onChange: (
    field: "name" | "purpose" | "action" | "validation",
    value: string,
  ) => void;
}) {
  return (
    <div className="space-y-4">
      <TextField
        label="기능 이름"
        value={spec.name}
        onChange={(value) => onChange("name", value)}
      />
      <TextArea
        label="목적"
        value={spec.purpose}
        onChange={(value) => onChange("purpose", value)}
      />
      <TextArea
        label="동작"
        value={spec.action}
        onChange={(value) => onChange("action", value)}
      />
      <TextArea
        label="유효성 및 예외 처리"
        value={spec.validation}
        onChange={(value) => onChange("validation", value)}
      />
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 min-h-20 w-full resize-none rounded-lg border border-slate-200 p-3 text-sm leading-6 font-normal outline-none focus:border-blue-500"
      />
    </label>
  );
}
