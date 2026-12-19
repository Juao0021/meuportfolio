import type { Metadata } from "next";
import { SolutionsView } from "@/views/SolutionsView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("pt", "solutions");

export default function Page() {
  return <SolutionsView locale="pt" />;
}
