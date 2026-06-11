import { notFound } from "next/navigation";
import { getProject } from "@/app/actions/projects";
import { ProjectWorkspace } from "./ProjectWorkspace";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const data = await getProject(id);

  if (!data?.project) {
    notFound();
  }

  return <ProjectWorkspace data={data} />;
}
