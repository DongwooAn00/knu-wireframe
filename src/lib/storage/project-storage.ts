import { kpadSendScreen } from "@/data/kpad-send-screen";
import { loginScreen } from "@/data/login-screen";
import type {
  ProjectDocument,
  ScreenCanvasMode,
  ScreenDocument,
} from "@/types/screen";
import {
  cloneScreenRoot,
  createFlatScreenRoot,
  ensureScreenRoot,
} from "@/lib/screen-tree";
import { createBlankScreenHtml } from "@/lib/html-screen";
import { initializeScreenHistory } from "@/lib/screen-history";

const STORAGE_KEY = "frameflow:projects";
const STORAGE_EVENT = "frameflow:projects-changed";
export const EMPTY_PROJECTS: ProjectDocument[] = [];

let cachedProjects: ProjectDocument[] | null = null;

function isProjectDocument(value: unknown): value is ProjectDocument {
  if (!value || typeof value !== "object") return false;

  const project = value as Partial<ProjectDocument>;
  return (
    typeof project.id === "string" &&
    typeof project.name === "string" &&
    typeof project.description === "string" &&
    typeof project.createdAt === "string" &&
    typeof project.updatedAt === "string" &&
    Array.isArray(project.screens)
  );
}

function normalizeProject(project: ProjectDocument): ProjectDocument {
  return {
    ...project,
    screens: project.screens.map((screen) => {
      const components = (screen.components ?? []).map((component) => {
        const template = loginScreen.components?.find(
          ({ id }) => id === component.id,
        );

        return {
          ...component,
          style: component.style ?? { ...(template?.style ?? {}) },
        };
      });

      const normalizedScreen: ScreenDocument = {
        ...screen,
        renderMode: screen.renderMode ?? (screen.html ? "html" : "tree"),
        layout: { ...loginScreen.layout, ...(screen.layout ?? {}) },
        root:
          screen.root ??
          (screen.template === "kpad-send"
            ? cloneScreenRoot(ensureScreenRoot(kpadSendScreen))
            : createFlatScreenRoot(screen.id, components)),
        components: undefined,
      };
      return normalizedScreen.renderMode === "html"
        ? initializeScreenHistory(normalizedScreen)
        : normalizedScreen;
    }),
  };
}

function writeProjects(projects: ProjectDocument[]) {
  cachedProjects = projects;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

export function getProjectsSnapshot(): ProjectDocument[] {
  if (cachedProjects) return cachedProjects;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      cachedProjects = EMPTY_PROJECTS;
      return cachedProjects;
    }

    const parsed: unknown = JSON.parse(saved);
    cachedProjects =
      Array.isArray(parsed) && parsed.every(isProjectDocument)
        ? parsed.map(normalizeProject)
        : EMPTY_PROJECTS;
  } catch {
    cachedProjects = EMPTY_PROJECTS;
  }

  return cachedProjects;
}

export function subscribeToProjects(onChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cachedProjects = null;
    onChange();
  };

  window.addEventListener(STORAGE_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(STORAGE_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function createProject(name: string, description: string) {
  const now = new Date().toISOString();
  const projectId = crypto.randomUUID();
  const firstScreen = createBlankScreen("첫 화면", "fullscreen");
  const project: ProjectDocument = {
    id: projectId,
    name,
    description,
    createdAt: now,
    updatedAt: now,
    screens: [firstScreen],
  };

  writeProjects([project, ...getProjectsSnapshot()]);
  return project;
}

export function deleteProject(projectId: string) {
  const projects = getProjectsSnapshot();
  if (!projects.some((project) => project.id === projectId)) return false;

  try {
    writeProjects(projects.filter((project) => project.id !== projectId));
    return true;
  } catch {
    return false;
  }
}

export function updateProjectScreen(
  projectId: string,
  screen: ScreenDocument,
) {
  const normalizedScreen: ScreenDocument = {
    ...screen,
    root:
      screen.renderMode === "html" || screen.html
        ? screen.root
        : ensureScreenRoot(screen),
    components: undefined,
  };
  const projects = getProjectsSnapshot();
  const nextProjects = projects.map((project) =>
    project.id === projectId
      ? {
          ...project,
          updatedAt: new Date().toISOString(),
          screens: project.screens.map((item) =>
            item.id === screen.id ? normalizedScreen : item,
          ),
        }
      : project,
  );

  try {
    writeProjects(nextProjects);
    return true;
  } catch {
    return false;
  }
}

export function addProjectScreen(
  projectId: string,
  title: string,
  canvasMode: ScreenCanvasMode,
) {
  const projects = getProjectsSnapshot();
  const newScreen = createBlankScreen(title, canvasMode);

  const nextProjects = projects.map((project) =>
    project.id === projectId
      ? {
          ...project,
          updatedAt: new Date().toISOString(),
          screens: [...project.screens, newScreen],
        }
      : project,
  );

  writeProjects(nextProjects);
  return newScreen;
}

function createBlankScreen(
  title: string,
  canvasMode: ScreenCanvasMode,
): ScreenDocument {
  const screenId = crypto.randomUUID();

  return initializeScreenHistory({
    id: screenId,
    title,
    description: `${title} 화면의 목적과 주요 흐름을 작성해 주세요.`,
    renderMode: "html",
    html: createBlankScreenHtml(title, canvasMode),
    layout: {
      ...loginScreen.layout,
      canvasMode,
      type: "stack",
      maxWidth: canvasMode === "fullscreen" ? "100%" : "560px",
      contentBackgroundColor: "#ffffff",
      padding: canvasMode === "fullscreen" ? "32px" : "28px",
      gap: "16px",
    },
    root: undefined,
    components: undefined,
  });
}

export function deleteProjectScreen(projectId: string, screenId: string) {
  const projects = getProjectsSnapshot();
  const project = projects.find(({ id }) => id === projectId);

  if (!project || project.screens.length <= 1) return false;

  writeProjects(
    projects.map((item) =>
      item.id === projectId
        ? {
            ...item,
            updatedAt: new Date().toISOString(),
            screens: item.screens.filter(({ id }) => id !== screenId),
          }
        : item,
    ),
  );
  return true;
}
