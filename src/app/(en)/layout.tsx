import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { RootShell } from "@/components/RootShell";
import { baseMetadata } from "@/lib/seo";

export const metadata: Metadata = baseMetadata("en");
export const viewport: Viewport = { themeColor: "#0a0a0b", colorScheme: "dark" };

export default function Layout({ children }: { children: ReactNode }) {
  return <RootShell locale="en">{children}</RootShell>;
}
