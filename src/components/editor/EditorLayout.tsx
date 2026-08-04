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
import { ScreenHistoryDialog } from "./ScreenHistoryDialog";
import { AiChangeReviewDialog } from "./AiChangeReviewDialog";
import { PromptInput } from "./PromptInput";
import { ScreenDescription } from "./ScreenDescription";
import { ScreenNavigator } from "./ScreenNavigator";
import { ScreenPreview } from "./ScreenPreview";
import { ExportDialog } from "@/components/export/ExportDialog";
import {
  createBlankScreenHtml,
  extractHtmlScreenSpecs,
  updateHtmlScreenElement,
  updateHtmlScreenSpec,
} from "@/lib/html-screen";
import {
  canRedoScreen,
  canUndoScreen,
  recordHtmlVersion,
  redoScreenHistory,
  restoreScreenVersion,
  undoScreenHistory,
} from "@/lib/screen-history";
import {
  detectScreenRequestMode,
  type ScreenRequestMode,
} from "@/lib/screen-request-mode";

interface EditorLayoutProps {
  projectId: string;
}

interface PendingAiChange {
  screen: ScreenDocument;
  request: string;
  html: string;
  operation: ScreenRequestMode;
  patch: {
    targetSpecId: string;
    targetName: string;
    summary?: string;
  } | null;
  summary: string;
  knowledgeSources: string[];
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

function isImmediateUndoRequest(request: string): boolean {
  return /^(방금|직전|마지막)\s*(수정|변경|작업)?을?\s*(취소|되돌려|되돌리기)(?:해줘|해주세요)?[.!?]?$/.test(
    request.trim(),
  );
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
  const [isLayoutSettingsOpen, setIsLayoutSettingsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isHtmlCodeOpen, setIsHtmlCodeOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const [selectedUdcIds, setSelectedUdcIds] = useState<string[]>([]);
  const [pendingAiChange, setPendingAiChange] =
    useState<PendingAiChange | null>(null);
  const requestMode = detectScreenRequestMode(prompt, screen);
  const lastConversationTurn = screen.conversation?.at(-1);

  async function handleSubmit() {
    const request = prompt.trim();
    if (!request || isGenerating) return;

    if (isImmediateUndoRequest(request)) {
      const previousScreen = undoScreenHistory(screen);
      if (!previousScreen) {
        setGenerationError("되돌릴 수 있는 직전 변경이 없습니다.");
        return;
      }
      persistScreen({
        ...previousScreen,
        conversation: screen.conversation?.slice(0, -1),
      });
      setSelectedComponentId(
        extractHtmlScreenSpecs(previousScreen.html ?? "")[0]?.id ?? "",
      );
      setPrompt("");
      setGenerationError("");
      return;
    }

    setIsGenerating(true);
    setGenerationError("");
    const aiRequest = selectedUdcIds.length
      ? `${request}\n\n필수 UDC: ${selectedUdcIds
          .map((id) => `@${id}`)
          .join(" ")}`
      : request;

    try {
      const response = await fetch("/api/ai/screens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: aiRequest, screen }),
      });
      const result = (await response.json()) as {
        html?: string;
        error?: string;
        operation?: ScreenRequestMode;
        patch?: PendingAiChange["patch"];
        summary?: string;
        knowledgeSources?: string[];
      };

      if (!response.ok || !result.html) {
        throw new Error(result.error || "화면을 생성하지 못했습니다.");
      }

      setPendingAiChange({
        screen,
        request,
        html: result.html,
        operation: result.operation ?? requestMode,
        patch: result.patch ?? null,
        summary:
          result.summary ??
          (result.operation === "create"
            ? "새 화면을 생성했습니다."
            : "화면을 수정했습니다."),
        knowledgeSources: result.knowledgeSources ?? [],
      });
    } catch (error) {
      setGenerationError(
        error instanceof Error
          ? error.message
          : "화면 생성 중 알 수 없는 오류가 발생했습니다.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function applyPendingAiChange() {
    if (!pendingAiChange) return;

    const updatedScreen = recordHtmlVersion(
      pendingAiChange.screen,
      pendingAiChange.html,
      pendingAiChange.operation === "update"
        ? "Gemini 화면 수정"
        : "Gemini 화면 생성",
      pendingAiChange.request,
    );
    const conversation = [
      ...(pendingAiChange.screen.conversation ?? []).slice(-29),
      {
        id: crypto.randomUUID(),
        request: pendingAiChange.request,
        operation: pendingAiChange.operation,
        targetSpecId: pendingAiChange.patch?.targetSpecId,
        targetName: pendingAiChange.patch?.targetName,
        summary: pendingAiChange.summary,
        createdAt: new Date().toISOString(),
      },
    ];
    persistScreen({ ...updatedScreen, conversation });
    setActiveScreenId(pendingAiChange.screen.id);
    setSelectedComponentId(
      pendingAiChange.patch?.targetSpecId ??
        extractHtmlScreenSpecs(pendingAiChange.html)[0]?.id ??
        "",
    );
    setPrompt("");
    setSelectedUdcIds([]);
    setPendingAiChange(null);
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
    if (project) updateProjectScreen(project.id, nextScreen);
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

  function moveHistory(direction: "undo" | "redo") {
    const nextScreen =
      direction === "undo"
        ? undoScreenHistory(screen)
        : redoScreenHistory(screen);
    if (!nextScreen) return;
    persistScreen(nextScreen);
    setSelectedComponentId(
      extractHtmlScreenSpecs(nextScreen.html ?? "")[0]?.id ?? "",
    );
  }

  return (
    <main className="bg-[#f4f5f7]">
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
            {screen.renderMode === "html" && (
              <>
                <button
                  type="button"
                  onClick={() => moveHistory("undo")}
                  disabled={!canUndoScreen(screen)}
                  aria-label="실행 취소"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  ↶
                </button>
                <button
                  type="button"
                  onClick={() => moveHistory("redo")}
                  disabled={!canRedoScreen(screen)}
                  aria-label="다시 실행"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  ↷
                </button>
                <button
                  type="button"
                  onClick={() => setIsHistoryOpen(true)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  변경 이력
                </button>
              </>
            )}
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

      <div className="grid w-full items-start gap-4 px-5 py-4 sm:px-8 lg:h-[calc(100dvh-65px)] lg:grid-cols-[220px_minmax(0,1fr)_420px] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:items-stretch lg:overflow-hidden xl:px-10">
        <div className="lg:col-span-3">
          <PromptInput
            prompt={prompt}
            onPromptChange={setPrompt}
            onSubmit={handleSubmit}
            isSubmitting={isGenerating}
            error={generationError}
            requestMode={requestMode}
            conversationHint={
              lastConversationTurn
                ? lastConversationTurn.targetName
                  ? `직전 대상: ${lastConversationTurn.targetName}`
                  : `직전 요청: ${lastConversationTurn.request}`
                : undefined
            }
            selectedUdcIds={selectedUdcIds}
            onSelectedUdcIdsChange={setSelectedUdcIds}
          />
        </div>
        <div>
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
            onUpdateElement={(id, field, value) =>
              persistScreen({
                ...screen,
                html: updateHtmlScreenElement(
                  screen.html ?? "",
                  id,
                  field,
                  value,
                ),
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
        <div className="lg:col-span-2 lg:col-start-1">
          <ScreenDescription
            description={screen.description}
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
            persistScreen(
              recordHtmlVersion(
                screen,
                html,
                prompt.trim() ? "AI 화면 적용" : "HTML 직접 편집",
                prompt.trim() || undefined,
              ),
            );
            setSelectedComponentId(extractHtmlScreenSpecs(html)[0]?.id ?? "");
          }}
          onClose={() => setIsHtmlCodeOpen(false)}
        />
      )}

      {isHistoryOpen && (
        <ScreenHistoryDialog
          screen={screen}
          onRestore={(index) => {
            const nextScreen = restoreScreenVersion(screen, index);
            if (!nextScreen) return;
            persistScreen(nextScreen);
            setSelectedComponentId(
              extractHtmlScreenSpecs(nextScreen.html ?? "")[0]?.id ?? "",
            );
            setIsHistoryOpen(false);
          }}
          onClose={() => setIsHistoryOpen(false)}
        />
      )}

      {pendingAiChange && (
        <AiChangeReviewDialog
          screenTitle={pendingAiChange.screen.title}
          beforeHtml={
            pendingAiChange.screen.html ??
            createBlankScreenHtml(
              pendingAiChange.screen.title,
              pendingAiChange.screen.layout.canvasMode,
            )
          }
          afterHtml={pendingAiChange.html}
          operation={pendingAiChange.operation}
          patch={pendingAiChange.patch}
          summary={pendingAiChange.summary}
          knowledgeSources={pendingAiChange.knowledgeSources}
          onApply={applyPendingAiChange}
          onClose={() => setPendingAiChange(null)}
        />
      )}

    </main>
  );
}
