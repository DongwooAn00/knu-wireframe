"use client";

import { useState } from "react";
import {
  findScreenNode,
  getDocumentedScreenNodes,
} from "@/lib/screen-tree";
import type {
  ScreenComponentDescription,
  ScreenComponentStyle,
  ScreenNode,
  ScreenNodeProps,
  ScreenNodeType,
} from "@/types/screen";

type PanelTab = "spec" | "structure" | "design";

interface ComponentPanelProps {
  root: ScreenNode;
  selectedComponentId: string;
  onSelectComponent: (componentId: string) => void;
  onUpdateComponent: (
    componentId: string,
    changes: Partial<{ name: string; label: string }>,
  ) => void;
  onUpdateNodeProps: (
    nodeId: string,
    changes: Partial<ScreenNodeProps>,
  ) => void;
  onUpdateDescription: (
    componentId: string,
    field: keyof ScreenComponentDescription,
    value: string,
  ) => void;
  onUpdateStyle: (
    componentId: string,
    changes: Partial<ScreenComponentStyle>,
  ) => void;
  onUpdateDocumentation: (componentId: string, include: boolean) => void;
}

const typeLabels: Partial<Record<ScreenNodeType, string>> = {
  page: "Page",
  section: "Section",
  group: "Group",
  stack: "Stack",
  grid: "Grid",
  "two-column": "2 Columns",
  panel: "Panel",
  "form-row": "Form Row",
  "filter-panel": "Filter",
  toolbar: "Toolbar",
  text: "Text",
  input: "Input",
  "text-input": "Text Input",
  select: "Select",
  button: "Button",
  link: "Link",
  image: "Image",
  card: "Card",
  "rich-editor": "Editor",
  "file-upload": "File",
  "data-table": "Table",
};

export function ComponentPanel({
  root,
  selectedComponentId,
  onSelectComponent,
  onUpdateComponent,
  onUpdateNodeProps,
  onUpdateDescription,
  onUpdateStyle,
  onUpdateDocumentation,
}: ComponentPanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>("spec");
  const treeNodes = root.children ?? [];
  const selectedNode = findScreenNode(root, selectedComponentId);
  const documentedNodes = getDocumentedScreenNodes(root);

  return (
    <aside className="flex h-[520px] min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:h-[calc(100vh-280px)] lg:min-h-[500px] lg:max-h-[680px]">
      <header className="border-b border-slate-200 px-4 pt-4">
        <h2 className="px-1 text-sm font-semibold text-slate-800">
          화면설계 편집
        </h2>
        <div className="mt-3 grid grid-cols-3">
          <TabButton
            active={activeTab === "spec"}
            onClick={() => setActiveTab("spec")}
          >
            기능 명세
          </TabButton>
          <TabButton
            active={activeTab === "structure"}
            onClick={() => setActiveTab("structure")}
          >
            화면 구조
          </TabButton>
          <TabButton
            active={activeTab === "design"}
            onClick={() => setActiveTab("design")}
          >
            디자인
          </TabButton>
        </div>
      </header>

      {activeTab === "spec" && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="max-h-52 overflow-y-auto border-b border-slate-200 p-3">
            <p className="px-2 pb-2 text-[11px] font-semibold text-slate-400">
              주요 기능 · {documentedNodes.length}
            </p>
            <div className="space-y-1">
              {documentedNodes.map((node, index) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectComponent(node.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                    node.id === selectedComponentId
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-blue-600 text-[9px] font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs font-semibold">
                    {node.name}
                  </span>
                  <span className="text-[9px] text-slate-400">
                    {typeLabels[node.type] ?? node.type}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {selectedNode && selectedNode.spec.include ? (
              <SpecEditor
                node={selectedNode}
                onUpdateComponent={onUpdateComponent}
                onUpdateNodeProps={onUpdateNodeProps}
                onUpdateDescription={onUpdateDescription}
                onUpdateDocumentation={onUpdateDocumentation}
              />
            ) : (
              <EmptyMessage>편집할 주요 기능을 선택하세요.</EmptyMessage>
            )}
          </div>
        </div>
      )}

      {activeTab === "structure" && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto border-b border-slate-200 p-3">
            <p className="px-2 pb-2 text-[11px] font-semibold text-slate-400">
              전체 노드 · {countNodes(treeNodes)}
            </p>
            {treeNodes.map((node) => (
              <TreeNodeButton
                key={node.id}
                node={node}
                depth={0}
                selectedId={selectedComponentId}
                onSelect={onSelectComponent}
              />
            ))}
          </div>
          <div className="max-h-48 overflow-y-auto p-5">
            {selectedNode ? (
              <StructureEditor
                node={selectedNode}
                onUpdateComponent={onUpdateComponent}
                onUpdateNodeProps={onUpdateNodeProps}
                onUpdateDocumentation={onUpdateDocumentation}
              />
            ) : (
              <EmptyMessage>확인할 화면 노드를 선택하세요.</EmptyMessage>
            )}
          </div>
        </div>
      )}

      {activeTab === "design" && (
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {selectedNode ? (
            <DesignEditor node={selectedNode} onUpdateStyle={onUpdateStyle} />
          ) : (
            <EmptyMessage>디자인을 수정할 노드를 선택하세요.</EmptyMessage>
          )}
        </div>
      )}
    </aside>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-b-2 px-2 py-2.5 text-xs font-semibold transition ${
        active
          ? "border-blue-600 text-blue-700"
          : "border-transparent text-slate-400 hover:text-slate-700"
      }`}
    >
      {children}
    </button>
  );
}

function SpecEditor({
  node,
  onUpdateComponent,
  onUpdateNodeProps,
  onUpdateDescription,
  onUpdateDocumentation,
}: {
  node: ScreenNode;
  onUpdateComponent: ComponentPanelProps["onUpdateComponent"];
  onUpdateNodeProps: ComponentPanelProps["onUpdateNodeProps"];
  onUpdateDescription: ComponentPanelProps["onUpdateDescription"];
  onUpdateDocumentation: ComponentPanelProps["onUpdateDocumentation"];
}) {
  const displayKey = getDisplayKey(node);

  return (
    <div className="space-y-4">
      <NodeSummary node={node} />
      <TextField
        label="기능 이름"
        value={node.name}
        onChange={(name) => onUpdateComponent(node.id, { name })}
      />
      {displayKey && (
        <TextField
          label={displayKey === "title" ? "영역 제목" : "화면 표시 문구"}
          value={String(node.props[displayKey] ?? "")}
          onChange={(value) =>
            onUpdateNodeProps(node.id, { [displayKey]: value })
          }
        />
      )}
      <DescriptionField
        label="목적"
        value={node.spec.purpose}
        onChange={(value) =>
          onUpdateDescription(node.id, "purpose", value)
        }
      />
      <DescriptionField
        label="동작"
        value={node.spec.action}
        onChange={(value) => onUpdateDescription(node.id, "action", value)}
      />
      <DescriptionField
        label="유효성 및 예외 처리"
        value={node.spec.validation ?? ""}
        placeholder="해당 사항이 없으면 비워두세요."
        onChange={(value) =>
          onUpdateDescription(node.id, "validation", value)
        }
      />
      <button
        type="button"
        onClick={() => onUpdateDocumentation(node.id, false)}
        className="w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
      >
        기능 명세에서 제외
      </button>
    </div>
  );
}

function StructureEditor({
  node,
  onUpdateComponent,
  onUpdateNodeProps,
  onUpdateDocumentation,
}: {
  node: ScreenNode;
  onUpdateComponent: ComponentPanelProps["onUpdateComponent"];
  onUpdateNodeProps: ComponentPanelProps["onUpdateNodeProps"];
  onUpdateDocumentation: ComponentPanelProps["onUpdateDocumentation"];
}) {
  const displayKey = getDisplayKey(node);

  return (
    <div className="space-y-3">
      <NodeSummary node={node} />
      <TextField
        label="노드 이름"
        value={node.name}
        onChange={(name) => onUpdateComponent(node.id, { name })}
      />
      {displayKey && (
        <TextField
          label={displayKey === "title" ? "영역 제목" : "표시 문구"}
          value={String(node.props[displayKey] ?? "")}
          onChange={(value) =>
            onUpdateNodeProps(node.id, { [displayKey]: value })
          }
        />
      )}
      {!node.spec.include && (
        <button
          type="button"
          onClick={() => onUpdateDocumentation(node.id, true)}
          className="w-full rounded-lg border border-blue-200 bg-blue-50 py-2 text-xs font-semibold text-blue-700"
        >
          주요 기능 명세에 추가
        </button>
      )}
    </div>
  );
}

function DesignEditor({
  node,
  onUpdateStyle,
}: {
  node: ScreenNode;
  onUpdateStyle: ComponentPanelProps["onUpdateStyle"];
}) {
  return (
    <div className="space-y-4">
      <NodeSummary node={node} />
      <p className="text-[11px] text-slate-400">
        변경 내용은 미리보기에 즉시 반영됩니다.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <StyleTextField
          label="너비"
          value={node.style.width}
          placeholder="100%"
          onChange={(width) => onUpdateStyle(node.id, { width })}
        />
        <StyleTextField
          label="높이"
          value={node.style.height}
          placeholder="44px"
          onChange={(height) => onUpdateStyle(node.id, { height })}
        />
        <StyleTextField
          label="내부 여백"
          value={node.style.padding}
          placeholder="16px"
          onChange={(padding) => onUpdateStyle(node.id, { padding })}
        />
        <StyleTextField
          label="외부 여백"
          value={node.style.margin}
          placeholder="0"
          onChange={(margin) => onUpdateStyle(node.id, { margin })}
        />
        <StyleTextField
          label="글자 크기"
          value={node.style.fontSize}
          placeholder="14px"
          onChange={(fontSize) => onUpdateStyle(node.id, { fontSize })}
        />
        <StyleTextField
          label="모서리"
          value={node.style.borderRadius}
          placeholder="8px"
          onChange={(borderRadius) =>
            onUpdateStyle(node.id, { borderRadius })
          }
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <ColorField
          label="글자색"
          value={node.style.color}
          fallback="#334155"
          onChange={(color) => onUpdateStyle(node.id, { color })}
        />
        <ColorField
          label="배경색"
          value={node.style.backgroundColor}
          fallback="#ffffff"
          onChange={(backgroundColor) =>
            onUpdateStyle(node.id, { backgroundColor })
          }
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-[11px] font-semibold text-slate-500">
          글자 굵기
          <select
            value={node.style.fontWeight ?? "400"}
            onChange={(event) =>
              onUpdateStyle(node.id, { fontWeight: event.target.value })
            }
            className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none"
          >
            <option value="400">보통</option>
            <option value="500">중간</option>
            <option value="600">두껍게</option>
            <option value="700">매우 두껍게</option>
          </select>
        </label>
        <label className="block text-[11px] font-semibold text-slate-500">
          글자 정렬
          <select
            value={node.style.textAlign ?? "left"}
            onChange={(event) =>
              onUpdateStyle(node.id, {
                textAlign: event.target
                  .value as ScreenComponentStyle["textAlign"],
              })
            }
            className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none"
          >
            <option value="left">왼쪽</option>
            <option value="center">가운데</option>
            <option value="right">오른쪽</option>
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <StyleTextField
          label="테두리 색"
          value={node.style.borderColor}
          placeholder="#cbd5e1"
          onChange={(borderColor) =>
            onUpdateStyle(node.id, { borderColor })
          }
        />
        <StyleTextField
          label="테두리 두께"
          value={node.style.borderWidth}
          placeholder="1px"
          onChange={(borderWidth) =>
            onUpdateStyle(node.id, { borderWidth })
          }
        />
      </div>
    </div>
  );
}

function NodeSummary({ node }: { node: ScreenNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500">
        {typeLabels[node.type] ?? node.type}
      </span>
      <span className="min-w-0 truncate text-[10px] text-slate-400">
        {node.id}
      </span>
    </div>
  );
}

function TabularLabel({ node }: { node: ScreenNode }) {
  return <>{typeLabels[node.type] ?? node.type}</>;
}

function TreeNodeButton({
  node,
  depth,
  selectedId,
  onSelect,
}: {
  node: ScreenNode;
  depth: number;
  selectedId: string;
  onSelect: (nodeId: string) => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={() => onSelect(node.id)}
        style={{ paddingLeft: `${10 + depth * 14}px` }}
        className={`flex w-full items-center gap-2 rounded-lg py-2 pr-2 text-left transition ${
          node.id === selectedId
            ? "bg-blue-50 text-blue-700"
            : "text-slate-600 hover:bg-slate-50"
        }`}
      >
        <span className="w-3 shrink-0 text-center text-[10px] text-slate-300">
          {node.children?.length ? "▾" : "·"}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs font-medium">
          {node.name}
        </span>
        <span className="shrink-0 text-[9px] text-slate-400">
          <TabularLabel node={node} />
        </span>
      </button>
      {node.children?.map((child) => (
        <TreeNodeButton
          key={child.id}
          node={child}
          depth={depth + 1}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </>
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
        className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-700 outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
      />
    </label>
  );
}

function DescriptionField({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 min-h-20 w-full resize-none rounded-lg border border-slate-200 p-3 text-sm leading-6 font-normal text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
      />
    </label>
  );
}

function EmptyMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-28 place-items-center rounded-xl border border-dashed border-slate-200 px-4 text-center text-xs text-slate-400">
      {children}
    </div>
  );
}

function StyleTextField({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value?: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-[11px] font-semibold text-slate-500">
      {label}
      <input
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal text-slate-700 outline-none placeholder:text-slate-300 focus:border-blue-500"
      />
    </label>
  );
}

function ColorField({
  label,
  value,
  fallback,
  onChange,
}: {
  label: string;
  value?: string;
  fallback: string;
  onChange: (value: string) => void;
}) {
  const colorValue =
    value && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;

  return (
    <label className="block text-[11px] font-semibold text-slate-500">
      {label}
      <span className="mt-1.5 flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-2">
        <input
          type="color"
          value={colorValue}
          onChange={(event) => onChange(event.target.value)}
          className="size-5 cursor-pointer border-0 bg-transparent p-0"
        />
        <input
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder={fallback}
          className="min-w-0 flex-1 text-xs font-normal text-slate-700 uppercase outline-none placeholder:text-slate-300"
        />
      </span>
    </label>
  );
}

function countNodes(nodes: ScreenNode[]): number {
  return nodes.reduce(
    (count, node) => count + 1 + countNodes(node.children ?? []),
    0,
  );
}

function getDisplayKey(node: ScreenNode): "title" | "label" | null {
  if (typeof node.props.title === "string") return "title";
  if (typeof node.props.label === "string") return "label";
  return null;
}
