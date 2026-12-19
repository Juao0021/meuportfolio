import type { Metadata } from "next";
import { SolutionsView } from "@/views/SolutionsView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("en", "solutions");

export default function Page() {
  return <SolutionsView locale="en" />;
}
