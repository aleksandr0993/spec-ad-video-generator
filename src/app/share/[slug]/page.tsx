import { notFound } from "next/navigation";
import { getSharePage } from "@/app/actions/projects";
import { SharePageView } from "@/components/SharePage";

interface SharePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: SharePageProps) {
  const { slug } = await params;
  const data = await getSharePage(slug);
  if (!data) return { title: "Not Found" };
  return {
    title: data.sharePage.title,
    description: data.sharePage.description || "AI-generated spec ad concept",
  };
}

export default async function SharePageRoute({ params }: SharePageProps) {
  const { slug } = await params;
  const data = await getSharePage(slug);

  if (!data?.sharePage || !data.project) {
    notFound();
  }

  return (
    <SharePageView
      sharePage={data.sharePage}
      project={data.project}
      generation={data.generation}
      videoUrl={data.finalVideo?.url ?? null}
    />
  );
}
