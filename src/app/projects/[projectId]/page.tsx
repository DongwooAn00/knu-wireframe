import { EditorLayout } from "@/components/editor/EditorLayout";

export default async function ProjectEditorPage({
  params,
}: PageProps<"/projects/[projectId]">) {
  const { projectId } = await params;
  return <EditorLayout projectId={projectId} />;
}
