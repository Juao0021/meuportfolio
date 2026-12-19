import type { Metadata } from "next";
import { ProjectsView } from "@/views/ProjectsView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("en", "projects");

export default function Page() {
  return <ProjectsView locale="en" />;
}
