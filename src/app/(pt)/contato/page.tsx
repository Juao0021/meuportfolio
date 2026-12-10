import type { Metadata } from "next";
import { ContactView } from "@/views/ContactView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("pt", "contact");

export default function Page() {
  return <ContactView locale="pt" />;
}
