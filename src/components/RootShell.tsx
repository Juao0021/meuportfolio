import type { ReactNode } from "react";
import "@/styles/globals.css";
import { fontVars } from "@/lib/fonts";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { Experience } from "./Experience";
import { Cosmos } from "./Cosmos";
import { Cursor } from "./Cursor";
import { A_PATH } from "./Logo";
import { SITE_URL, type Locale } from "@/lib/i18n";
import { CONTACT } from "@/lib/contact";
import { getDictionary } from "@/content/dictionary";

const ANALYTICS_SRC = "https://alora-saas.vercel.app/nx.js";
const ANALYTICS_SITE = "2e27827c3f824e169770e11d1e11b260";

const BOOT = `(function(){var d=document.documentElement;d.classList.remove('no-js');try{if(sessionStorage.getItem('alora-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('no-intro')}else{sessionStorage.setItem('alora-intro','1')}}catch(e){d.classList.add('no-intro')}})();`;

export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = getDictionary(locale);
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ALORA",
    alternateName: "ALORA — Technology & Digital Studio",
    url: SITE_URL + (locale === "en" ? "/en" : "/"),
    logo: SITE_URL + "/brand/alora-mark.png",
    slogan: t.brand.tagline,
    description: t.meta.home.description,
    email: CONTACT.email,
    telephone: "+55-47-99167-2785",
    founder: { "@type": "Person", name: "João Pedro Albano" },
    contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: "+55-47-99167-2785", availableLanguage: ["Portuguese", "English"] },
  };

  return (
    <html lang={locale === "pt" ? "pt-BR" : "en"} className={`no-js ${fontVars}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, "\\u003c") }} />
        {/* ALORA Analytics (ALORA OS): visitas, origem e cliques, sem cookies */}
        <script defer src={ANALYTICS_SRC} data-site={ANALYTICS_SITE} />
      </head>
      <body>
        <a className="skip" href="#conteudo">{t.a11y.skip}</a>
        <div className="intro" aria-hidden="true">
          <svg viewBox="0 0 64 64">
            <path d={A_PATH} pathLength={1} fill="none" stroke="#e9e6e1" strokeWidth="2.2" strokeLinejoin="round" />
            <path d={A_PATH} pathLength={1} fill="none" stroke="#ff5a14" strokeWidth="1" strokeLinejoin="round" />
          </svg>
          <span className="intro__line" />
        </div>
        <Cosmos />
        <Nav locale={locale} t={{ nav: t.nav, a11y: t.a11y }} />
        <Experience />
        <main id="conteudo" tabIndex={-1}>{children}</main>
        <Footer locale={locale} t={t} />
        <Cursor />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
