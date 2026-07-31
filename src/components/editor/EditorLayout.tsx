"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { loginScreen } from "@/data/login-screen";
import {
  addProjectScreen,
  deleteProjectScreen,
  EMPTY_PROJECTS,
  getProjectsSnapshot,
  subscribeToProjects,
  updateProjectScreen,
} from "@/lib/storage/project-storage";
import type {
  ScreenComponentDescription,
  ScreenComponentStyle,
  ScreenCanvasMode,
  ScreenDocument,
  ScreenLayout,
  ScreenNode,
  ScreenNodeProps,
} from "@/types/screen";
import {
  ensureScreenRoot,
  flattenScreenNodes,
} from "@/lib/screen-tree";
import { ComponentPanel } from "./ComponentPanel";
import { LayoutSettingsDialog } from "./LayoutSettingsDialog";
import { HtmlCodeDialog } from "./HtmlCodeDialog";
import { HtmlSpecPanel } from "./HtmlSpecPanel";
import { AiPromptDialog } from "./AiPromptDialog";
import { buildScreenGenerationPrompt } from "@/lib/screen-ai-prompt";
import { PromptInput } from "./PromptInput";
import { ScreenDescription } from "./ScreenDescription";
import { ScreenNavigator } from "./ScreenNavigator";
import { ScreenPreview } from "./ScreenPreview";
import { ExportDialog } from "@/components/export/ExportDialog";
import {
  createBlankScreenHtml,
  extractHtmlScreenSpecs,
  updateHtmlScreenSpec,
} from "@/lib/html-screen";

interface EditorLayoutProps {
  projectId: string;
}

function updateScreenNode(
  node: ScreenNode | undefined,
  nodeId: string,
  update: (current: ScreenNode) => ScreenNode,
): ScreenNode | undefined {
  if (!node) return undefined;
  if (node.id === nodeId) return update(node);

  return {
    ...node,
    children: node.children?.map(
      (child) => updateScreenNode(child, nodeId, update) ?? child,
    ),
  };
}

export function EditorLayout({ projectId }: EditorLayoutProps) {
  const [prompt, setPrompt] = useState("");
  const projects = useSyncExternalStore(
    subscribeToProjects,
    getProjectsSnapshot,
    () => EMPTY_PROJECTS,
  );
  const project = projects.find(({ id }) => id === projectId);
  const [activeScreenId, setActiveScreenId] = useState<string | null>(null);
  const screen =
    project?.screens.find(({ id }) => id === activeScreenId) ??
    project?.screens[0] ??
    loginScreen;
  const [selectedComponentId, setSelectedComponentId] =
    useState("login-button");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [isLayoutSettingsOpen, setIsLayoutSettingsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isHtmlCodeOpen, setIsHtmlCodeOpen] = useState(false);
  const [aiRequestPrompt, setAiRequestPrompt] = useState("");

  function handleSubmit() {
    if (!prompt.trim()) return;
    setAiRequestPrompt(buildScreenGenerationPrompt(prompt, screen));
  }

  function updateComponent(
    componentId: string,
    changes: Partial<{ name: string; label: string }>,
  ) {
    persistScreen({
      ...screen,
      root: updateScreenNode(ensureScreenRoot(screen), componentId, (node) => ({
        ...node,
        name: changes.name ?? node.name,
        props: {
          ...node.props,
          label: changes.label ?? node.props.label,
        },
      })),
      components: undefined,
    });
  }

  function updateComponentDescription(
    componentId: string,
    field: keyof ScreenComponentDescription,
    value: string,
  ) {
    persistScreen({
      ...screen,
      root: updateScreenNode(ensureScreenRoot(screen), componentId, (node) => ({
        ...node,
        spec: {
          ...node.spec,
          [field]: value,
        },
      })),
      components: undefined,
    });
  }

  function updateNodeProps(
    nodeId: string,
    changes: Partial<ScreenNodeProps>,
  ) {
    persistScreen({
      ...screen,
      root: updateScreenNode(ensureScreenRoot(screen), nodeId, (node) => ({
        ...node,
        props: {
          ...node.props,
          ...changes,
        },
      })),
      components: undefined,
    });
  }

  function updateComponentStyle(
    componentId: string,
    changes: Partial<ScreenComponentStyle>,
  ) {
    persistScreen({
      ...screen,
      root: updateScreenNode(ensureScreenRoot(screen), componentId, (node) => ({
        ...node,
        style: {
          ...node.style,
          ...changes,
        },
      })),
      components: undefined,
    });
  }

  function updateComponentDocumentation(
    componentId: string,
    include: boolean,
  ) {
    persistScreen({
      ...screen,
      root: updateScreenNode(ensureScreenRoot(screen), componentId, (node) => ({
        ...node,
        spec: {
          ...node.spec,
          include,
        },
      })),
      components: undefined,
    });
  }

  function updateScreenLayout(changes: Partial<ScreenLayout>) {
    persistScreen({
      ...screen,
      layout: {
        ...screen.layout,
        ...changes,
      },
    });
  }

  function persistScreen(nextScreen: ScreenDocument) {
    if (project && updateProjectScreen(project.id, nextScreen)) {
      setLastSavedAt(new Date());
    }
  }

  function selectScreen(screenId: string) {
    const nextScreen = project?.screens.find(({ id }) => id === screenId);
    if (nextScreen?.renderMode === "html") {
      setActiveScreenId(screenId);
      setSelectedComponentId(
        extractHtmlScreenSpecs(nextScreen.html ?? "")[0]?.id ?? "",
      );
      return;
    }
    const nodes = flattenScreenNodes(nextScreen?.root);
    setActiveScreenId(screenId);
    setSelectedComponentId(
      nodes.find(({ id }) => id === "login-button")?.id ??
        nodes.find(({ type }) => type === "button")?.id ??
        nodes[0]?.id ??
        "",
    );
  }

  function addScreen(
    title: string,
    canvasMode: ScreenCanvasMode,
  ) {
    if (!project) return;
    const newScreen = addProjectScreen(
      project.id,
      title,
      canvasMode,
    );
    setActiveScreenId(newScreen.id);
    if (newScreen.renderMode === "html") {
      setSelectedComponentId("");
      return;
    }
    const nodes = flattenScreenNodes(newScreen.root);
    setSelectedComponentId(
      nodes.find(({ type }) => type === "button")?.id ??
        nodes[0]?.id ??
        "",
    );
  }

  function deleteScreen(screenId: string) {
    if (!project) return;
    const screenIndex = project.screens.findIndex(({ id }) => id === screenId);
    const fallbackScreen =
      project.screens[screenIndex - 1] ?? project.screens[screenIndex + 1];

    if (deleteProjectScreen(project.id, screenId) && fallbackScreen) {
      selectScreen(fallbackScreen.id);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f5f7]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="프로젝트 목록으로 이동"
              className="mr-1 text-lg text-slate-400 transition hover:text-slate-800"
            >
              ←
            </Link>
            <span className="grid size-9 place-items-center rounded-xl bg-blue-600 font-bold text-white">
              F
            </span>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                {project?.name ?? "프로젝트 불러오는 중"}
              </h1>
              <p className="text-[11px] text-slate-400">
                FrameFlow · AI 화면설계서
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsHtmlCodeOpen(true)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              HTML 편집
            </button>
            <button
              type="button"
              onClick={() => setIsLayoutSettingsOpen(true)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              화면 디자인
            </button>
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              저장
            </button>
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              내보내기
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1600px] items-start gap-5 px-5 py-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="lg:col-span-2">
          <PromptInput
            prompt={prompt}
            onPromptChange={setPrompt}
            onSubmit={handleSubmit}
          />
        </div>
        <div className="lg:col-span-2">
          <ScreenNavigator
            screens={project?.screens ?? [loginScreen]}
            activeScreenId={screen.id}
            onSelect={selectScreen}
            onAdd={addScreen}
            onDelete={deleteScreen}
          />
        </div>
        <ScreenPreview
          screen={screen}
          selectedComponentId={selectedComponentId}
          onSelectComponent={setSelectedComponentId}
        />
        {screen.renderMode === "html" && screen.html ? (
          <HtmlSpecPanel
            html={screen.html}
            selectedSpecId={selectedComponentId}
            onSelectSpec={setSelectedComponentId}
            onUpdateSpec={(id, field, value) =>
              persistScreen({
                ...screen,
                html: updateHtmlScreenSpec(screen.html ?? "", id, field, value),
              })
            }
          />
        ) : (
          <ComponentPanel
            root={ensureScreenRoot(screen)}
            selectedComponentId={selectedComponentId}
            onSelectComponent={setSelectedComponentId}
            onUpdateComponent={updateComponent}
            onUpdateNodeProps={updateNodeProps}
            onUpdateDescription={updateComponentDescription}
            onUpdateStyle={updateComponentStyle}
            onUpdateDocumentation={updateComponentDocumentation}
          />
        )}
        <div className="lg:col-span-2">
          <ScreenDescription
            description={screen.description}
            lastSavedAt={lastSavedAt}
            onChange={(description) =>
              persistScreen({ ...screen, description })
            }
          />
        </div>
      </div>

      {isLayoutSettingsOpen && (
        <LayoutSettingsDialog
          layout={screen.layout}
          onChange={updateScreenLayout}
          onClose={() => setIsLayoutSettingsOpen(false)}
        />
      )}

      {isExportOpen && project && (
        <ExportDialog
          project={project}
          onClose={() => setIsExportOpen(false)}
        />
      )}

      {isHtmlCodeOpen && (
        <HtmlCodeDialog
          html={
            screen.html ??
            createBlankScreenHtml(screen.title, screen.layout.canvasMode)
          }
          onApply={(html) => {
            persistScreen({ ...screen, renderMode: "html", html });
            setSelectedComponentId(extractHtmlScreenSpecs(html)[0]?.id ?? "");
          }}
          onClose={() => setIsHtmlCodeOpen(false)}
        />
      )}

      {aiRequestPrompt && (
        <AiPromptDialog
          prompt={aiRequestPrompt}
          onOpenHtml={() => setIsHtmlCodeOpen(true)}
          onClose={() => setAiRequestPrompt("")}
        />
      )}
    </main>
  );
}
