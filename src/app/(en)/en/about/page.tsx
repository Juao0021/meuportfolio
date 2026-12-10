import type { Metadata } from "next";
import { AboutView } from "@/views/AboutView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("en", "about");

export default function Page() {
  return <AboutView locale="en" />;
}
