import type { MetadataRoute } from "next";
import { SITE_URL, href, projectHref, type RouteKey } from "@/lib/i18n";
import { visibleProjects } from "@/content/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const keys: RouteKey[] = ["home", "projects", "solutions", "about", "contact"];
  const now = new Date();
  const entry = (pt: string, en: string, priority: number) => [
    { url: SITE_URL + pt, lastModified: now, priority, alternates: { languages: { "pt-BR": SITE_URL + pt, en: SITE_URL + en } } },
    { url: SITE_URL + en, lastModified: now, priority: priority * 0.9, alternates: { languages: { "pt-BR": SITE_URL + pt, en: SITE_URL + en } } },
  ];
  return [
    ...keys.flatMap((k) => entry(href("pt", k), href("en", k), k === "home" ? 1 : 0.8)),
    ...visibleProjects.flatMap((p) => entry(projectHref("pt", p.slug), projectHref("en", p.slug), 0.7)),
  ];
}
