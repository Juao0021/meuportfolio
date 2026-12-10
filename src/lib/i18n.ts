export type Locale = "pt" | "en";
export type RouteKey = "home" | "projects" | "solutions" | "about" | "contact";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://meuportfolioop.vercel.app").replace(/\/$/, "");

const routes: Record<Locale, Record<RouteKey, string>> = {
  pt: { home: "/", projects: "/projetos", solutions: "/solucoes", about: "/sobre", contact: "/contato" },
  en: { home: "/en", projects: "/en/projects", solutions: "/en/solutions", about: "/en/about", contact: "/en/contact" },
};

export function href(locale: Locale, key: RouteKey, hash?: string) {
  return routes[locale][key] + (hash ? `#${hash}` : "");
}

export function projectHref(locale: Locale, slug: string) {
  return `${routes[locale].projects}/${slug}`;
}

/** Traduz o caminho atual para o outro idioma, preservando a página. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const clean = pathname.replace(/\/$/, "") || "/";
  const from: Locale = clean === "/en" || clean.startsWith("/en/") ? "en" : "pt";
  for (const key of Object.keys(routes[from]) as RouteKey[]) {
    const base = routes[from][key];
    if (clean === base) return routes[to][key];
    if (key === "projects" && clean.startsWith(base + "/")) return routes[to].projects + clean.slice(base.length);
  }
  return routes[to].home;
}

export function alternates(locale: Locale, key: RouteKey, slug?: string) {
  const path = (l: Locale) => (slug ? projectHref(l, slug) : routes[l][key]);
  return {
    canonical: SITE_URL + path(locale),
    languages: { "pt-BR": SITE_URL + path("pt"), en: SITE_URL + path("en"), "x-default": SITE_URL + path("pt") },
  };
}
