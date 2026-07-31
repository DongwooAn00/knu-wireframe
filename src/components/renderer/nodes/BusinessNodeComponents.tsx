import type { ReactNode } from "react";
import type {
  DataTableNodeProps,
  FileUploadNodeProps,
  FilterPanelNodeProps,
  FormRowNodeProps,
  PanelNodeProps,
  RichEditorNodeProps,
  ScreenNode,
  SelectNodeProps,
  TextInputNodeProps,
  ToolbarNodeProps,
} from "@/types/screen";

export interface BusinessNodeComponentProps {
  node: ScreenNode;
  children?: ReactNode;
}

export function PanelNode({
  node,
  children,
}: BusinessNodeComponentProps) {
  const props = node.props as PanelNodeProps;

  return (
    <section
      style={node.style}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <header className="flex min-h-11 items-center justify-between border-b border-slate-200 bg-slate-50 px-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">{props.title}</h3>
          {props.description && (
            <p className="mt-0.5 text-[11px] text-slate-400">
              {props.description}
            </p>
          )}
        </div>
        {props.collapsible && (
          <span className="text-xs text-slate-400">접기</span>
        )}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function FormRowNode({
  node,
  children,
}: BusinessNodeComponentProps) {
  const props = node.props as FormRowNodeProps;

  return (
    <div
      style={{
        ...node.style,
        gridTemplateColumns: `${props.labelWidth ?? "140px"} minmax(0, 1fr)`,
      }}
      className="grid min-h-11 border-b border-slate-200 last:border-b-0"
    >
      <div className="flex items-center bg-slate-50 px-4 text-xs font-semibold text-slate-700">
        {props.label}
        {props.required && <span className="ml-1 text-red-500">*</span>}
      </div>
      <div className="min-w-0 p-2">
        {children}
        {props.helpText && (
          <p className="mt-1 text-[10px] text-slate-400">{props.helpText}</p>
        )}
      </div>
    </div>
  );
}

export function SelectNode({ node }: BusinessNodeComponentProps) {
  const props = node.props as SelectNodeProps;

  return (
    <label className="block" style={node.style}>
      {props.label && (
        <span className="mb-1.5 block text-xs font-semibold text-slate-600">
          {props.label}
          {props.required && <span className="ml-1 text-red-500">*</span>}
        </span>
      )}
      <select
        value={props.value ?? ""}
        disabled={props.disabled}
        onChange={() => undefined}
        className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-700 outline-none focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
      >
        {props.placeholder && (
          <option value="">{props.placeholder}</option>
        )}
        {props.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function TextInputNode({ node }: BusinessNodeComponentProps) {
  const props = node.props as TextInputNodeProps;

  return (
    <label className="block" style={node.style}>
      {props.label && (
        <span className="mb-1.5 block text-xs font-semibold text-slate-600">
          {props.label}
          {props.required && <span className="ml-1 text-red-500">*</span>}
        </span>
      )}
      <input
        type={props.inputType ?? "text"}
        value={props.value ?? ""}
        readOnly
        disabled={props.disabled}
        placeholder={props.placeholder}
        className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-500 disabled:bg-slate-100"
      />
    </label>
  );
}

export function FilterPanelNode({
  node,
  children,
}: BusinessNodeComponentProps) {
  const props = node.props as FilterPanelNodeProps;

  return (
    <section
      style={node.style}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      {props.title && (
        <header className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700">
          {props.title}
        </header>
      )}
      <div
        className="grid gap-px bg-slate-200 p-px"
        style={{
          gridTemplateColumns: `repeat(${props.columns ?? 4}, minmax(0, 1fr))`,
        }}
      >
        {children}
      </div>
    </section>
  );
}

export function ToolbarNode({
  node,
  children,
}: BusinessNodeComponentProps) {
  const props = node.props as ToolbarNodeProps;
  const justifyContent = {
    left: "flex-start",
    center: "center",
    right: "flex-end",
    between: "space-between",
  }[props.align ?? "right"];

  return (
    <div
      style={{ ...node.style, justifyContent }}
      className="flex flex-wrap items-center gap-2"
    >
      {children}
    </div>
  );
}

export function RichEditorNode({ node }: BusinessNodeComponentProps) {
  const props = node.props as RichEditorNodeProps;
  const tools = props.toolbar ?? [
    "Source",
    "↶",
    "↷",
    "B",
    "I",
    "U",
    "x₂",
    "x²",
    "≡",
    "☷",
    "🔗",
    "▦",
  ];

  return (
    <div style={node.style}>
      {props.label && (
        <p className="mb-1.5 text-xs font-semibold text-slate-600">
          {props.label}
        </p>
      )}
      <div className="flex min-h-12 flex-wrap content-center gap-1 rounded-t-lg border border-slate-300 bg-slate-100 px-2 py-1.5">
        {tools.map((tool) => (
          <span
            key={tool}
            className="grid h-6 min-w-7 place-items-center rounded border border-slate-300 bg-white px-1 text-[10px] text-slate-600"
          >
            {tool}
          </span>
        ))}
      </div>
      <div
        className="rounded-b-lg border border-t-0 border-slate-300 bg-white p-3 text-xs text-slate-400"
        style={{ minHeight: props.minHeight ?? "180px" }}
      >
        {props.placeholder}
      </div>
    </div>
  );
}

export function FileUploadNode({ node }: BusinessNodeComponentProps) {
  const props = node.props as FileUploadNodeProps;

  return (
    <div style={node.style}>
      <div className="flex items-center gap-2">
        <div className="h-9 min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs leading-9 text-slate-400">
          선택된 파일 없음
        </div>
        <button
          type="button"
          className="h-9 shrink-0 rounded-lg border border-blue-600 bg-white px-3 text-xs font-semibold text-blue-700"
        >
          {props.multiple ? "파일 추가" : "파일 선택"}
        </button>
      </div>
      <p className="mt-1.5 text-[10px] text-slate-400">
        {props.accept?.join(", ") || "모든 파일"}
        {props.maxSizeMb ? ` · 최대 ${props.maxSizeMb}MB` : ""}
      </p>
    </div>
  );
}

export function DataTableNode({ node }: BusinessNodeComponentProps) {
  const props = node.props as DataTableNodeProps;
  const columns = [
    ...(props.selectable
      ? [{ key: "__select", label: "선택", width: "60px" }]
      : []),
    ...props.columns,
  ];
  const gridTemplateColumns = columns
    .map((column) => column.width ?? "minmax(100px, 1fr)")
    .join(" ");
  const rows = props.rows ?? [];

  return (
    <div style={node.style} className="overflow-hidden rounded-lg border border-slate-200">
      <div
        className="grid border-y-2 border-slate-700 bg-blue-50 text-center text-[11px] font-bold text-slate-700"
        style={{ gridTemplateColumns }}
      >
        {columns.map((column) => (
          <span key={column.key} className="border-r border-slate-300 px-2 py-2 last:border-r-0">
            {column.key === "__select" ? "□ 선택" : column.label}
          </span>
        ))}
      </div>
      {rows.length > 0 ? (
        rows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="grid border-b border-slate-200 text-center text-[11px] text-slate-600 last:border-b-0"
            style={{ gridTemplateColumns }}
          >
            {columns.map((column) => (
              <span key={column.key} className="border-r border-slate-200 px-2 py-2 last:border-r-0">
                {column.key === "__select" ? "□" : String(row[column.key] ?? "")}
              </span>
            ))}
          </div>
        ))
      ) : (
        <div className="grid min-h-48 place-items-center bg-white text-xs text-slate-400">
          {props.emptyMessage ?? "조회된 데이터가 없습니다."}
        </div>
      )}
    </div>
  );
}
