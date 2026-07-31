"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createProject } from "@/lib/storage/project-storage";

export function NewProjectForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;

    const project = createProject(name.trim(), description.trim());
    router.push(`/projects/${project.id}`);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f4f5f7] px-5 py-10">
      <div className="w-full max-w-lg">
        <Link
          href="/"
          className="mb-5 inline-flex text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          ← 프로젝트 목록
        </Link>
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9"
        >
          <span className="grid size-11 place-items-center rounded-xl bg-blue-600 font-bold text-white">
            F
          </span>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
            새 프로젝트 만들기
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            프로젝트 안에서 서비스에 필요한 여러 화면을 관리할 수 있습니다.
          </p>

          <div className="mt-8 space-y-5">
            <label className="block text-sm font-semibold text-slate-700">
              프로젝트 이름 <span className="text-blue-600">*</span>
              <input
                autoFocus
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="예: 온라인 쇼핑몰 앱"
                className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              프로젝트 설명
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="이 프로젝트에서 설계할 서비스에 대해 간단히 적어주세요."
                className="mt-2 min-h-28 w-full resize-none rounded-xl border border-slate-200 p-4 font-normal leading-6 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
              />
            </label>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <Link
              href="/"
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              취소
            </Link>
            <button
              type="submit"
              disabled={!name.trim()}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              프로젝트 시작
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
