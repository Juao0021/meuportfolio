import type { Metadata } from "next";
import { SITE_URL, alternates, type Locale, type RouteKey } from "./i18n";
import { getDictionary } from "@/content/dictionary";

export function baseMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.home.title, template: "%s · NEXORA" },
    description: t.meta.home.description,
    applicationName: "NEXORA",
    authors: [{ name: "NEXORA" }],
    creator: "NEXORA",
    formatDetection: { telephone: false, email: false, address: false },
    openGraph: {
      type: "website",
      siteName: "NEXORA",
      locale: locale === "pt" ? "pt_BR" : "en_US",
      alternateLocale: locale === "pt" ? "en_US" : "pt_BR",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: "NEXORA — Technology & Digital Studio" }],
    },
    twitter: { card: "summary_large_image", images: ["/og.png"] },
    robots: { index: true, follow: true },
    // Google Search Console: defina NEXT_PUBLIC_GSC_VERIFICATION com o código de verificação.
    verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
  };
}

export function pageMetadata(locale: Locale, key: RouteKey, opts?: { title?: string; description?: string; slug?: string; image?: string }): Metadata {
  const t = getDictionary(locale);
  const m = key === "home" ? t.meta.home : t.meta[key];
  const title = opts?.title ?? m.title;
  const description = opts?.description ?? m.description;
  const alt = alternates(locale, key, opts?.slug);
  return {
    title: key === "home" && !opts?.title ? { absolute: title } : title,
    description,
    alternates: alt,
    openGraph: {
      type: "website",
      siteName: "NEXORA",
      locale: locale === "pt" ? "pt_BR" : "en_US",
      title: key === "home" ? title : `${title} · NEXORA`,
      description,
      url: alt.canonical,
      images: [opts?.image ? { url: opts.image } : { url: "/og.png", width: 1200, height: 630, alt: "NEXORA" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [opts?.image ?? "/og.png"] },
  };
}
