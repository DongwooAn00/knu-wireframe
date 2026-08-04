"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  deleteProject,
  EMPTY_PROJECTS,
  getProjectsSnapshot,
  subscribeToProjects,
} from "@/lib/storage/project-storage";
import type { ProjectDocument } from "@/types/screen";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export function ProjectDashboard() {
  const [projectToDelete, setProjectToDelete] =
    useState<ProjectDocument | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const projects = useSyncExternalStore(
    subscribeToProjects,
    getProjectsSnapshot,
    () => EMPTY_PROJECTS,
  );

  return (
    <main className="min-h-screen bg-[#f4f5f7]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-blue-600 font-bold text-white">
              F
            </span>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                FrameFlow
              </h1>
              <p className="text-[11px] text-slate-400">AI 화면설계서</p>
            </div>
          </div>
          <Link
            href="/projects/new"
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            새 프로젝트
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-600">PROJECTS</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            내 화면설계서
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            프로젝트별로 여러 화면을 만들고 관리하세요.
          </p>
        </div>

        {projects.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <Link
                  href={`/projects/${project.id}`}
                  className="block"
                >
                  <div className="grid h-36 place-items-center bg-gradient-to-br from-blue-50 to-slate-100">
                    <div className="w-36 rounded-lg border border-slate-200 bg-white p-3 shadow-md">
                      <div className="mb-2 h-2 w-14 rounded bg-slate-800" />
                      <div className="mb-1.5 h-1.5 rounded bg-slate-200" />
                      <div className="mb-3 h-1.5 w-3/4 rounded bg-slate-200" />
                      <div className="h-5 rounded bg-blue-500" />
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-bold text-slate-900 group-hover:text-blue-700">
                        {project.name}
                      </h3>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                        화면 {project.screens.length}개
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                      {project.description || "프로젝트 설명이 없습니다."}
                    </p>
                    <p className="mt-4 text-xs text-slate-400">
                      최근 수정 {formatDate(project.updatedAt)}
                    </p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError("");
                    setProjectToDelete(project);
                  }}
                  aria-label={`${project.name} 프로젝트 삭제`}
                  className="absolute right-3 top-3 grid size-9 place-items-center rounded-xl border border-white/80 bg-white/90 text-lg text-slate-400 shadow-sm backdrop-blur transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                >
                  ×
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid min-h-80 place-items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 text-center">
            <div>
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
                +
              </span>
              <h3 className="mt-5 text-lg font-bold text-slate-800">
                아직 프로젝트가 없습니다
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                첫 프로젝트를 만들고 화면설계를 시작해 보세요.
              </p>
              <Link
                href="/projects/new"
                className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                프로젝트 만들기
              </Link>
            </div>
          </div>
        )}
      </div>

      {projectToDelete && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-5 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setProjectToDelete(null);
              setDeleteError("");
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="px-6 py-6">
              <span className="grid size-11 place-items-center rounded-xl bg-red-50 text-xl font-bold text-red-600">
                !
              </span>
              <h2
                id="delete-project-title"
                className="mt-4 text-lg font-bold text-slate-900"
              >
                프로젝트를 삭제할까요?
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                <strong className="font-semibold text-slate-700">
                  {projectToDelete.name}
                </strong>
                에 포함된 화면 {projectToDelete.screens.length}개와 변경 이력이
                모두 삭제됩니다. 삭제한 프로젝트는 복구할 수 없습니다.
              </p>
              {deleteError && (
                <p role="alert" className="mt-3 text-sm font-semibold text-red-600">
                  {deleteError}
                </p>
              )}
            </div>
            <footer className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
              <button
                type="button"
                onClick={() => {
                  setProjectToDelete(null);
                  setDeleteError("");
                }}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  if (deleteProject(projectToDelete.id)) {
                    setProjectToDelete(null);
                    setDeleteError("");
                    return;
                  }
                  setDeleteError("프로젝트를 삭제하지 못했습니다.");
                }}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                프로젝트 삭제
              </button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
