import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectView } from "@/views/ProjectView";
import { getProject, visibleProjects } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";
import { withOsMedia } from "@/content/os-media";

export const dynamicParams = false;

export function generateStaticParams() {
  return visibleProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return pageMetadata("pt", "projects", { title: p.name, description: p.summary.pt, slug: p.slug, image: p.cover.src });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  return <ProjectView locale="pt" project={withOsMedia(p)} />;
}
