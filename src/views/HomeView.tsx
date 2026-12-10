import Link from "next/link";
import HeroSymbol from "@/components/HeroSymbol";
import { ScrollWords } from "@/components/ScrollWords";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { href, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/content/dictionary";
import { visibleProjects } from "@/content/projects";
import { CaseItem, ContactSection, FaqSection, Founder, Lines, Manifesto, OsBand, Pillars, Process } from "./sections";

export function HomeView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const h = t.home;
  const clients = visibleProjects.filter((p) => p.kind === "real");
  const os = visibleProjects.find((p) => p.slug === "nexora-os")!;

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__bg" aria-hidden="true" />
        <div className="hero__grid" aria-hidden="true" />
        <div className="hero__stage" aria-hidden="true">
          <div className="hero__orbit"><i /></div>
        </div>
        <HeroSymbol />
        <div className="wrap hero__content" data-in>
          <div className="hero__top">
            <span className="label" data-reveal="fade">{h.hero.eyebrow}</span>
          </div>
          <h1 id="hero-title" className="h-hero hero__title">
            <span className="line-mask"><span style={{ ["--d" as string]: "0.05s" }}>{h.hero.titleA} <span className="em">{h.hero.titleEm}</span></span></span>{" "}
            <span className="line-mask"><span style={{ ["--d" as string]: "0.15s" }}>{h.hero.titleB}</span></span>
          </h1>
          <div className="hero__bottom">
            <div style={{ display: "grid", gap: 26 }}>
              <p className="lead" data-reveal style={{ ["--d" as string]: "0.3s" }}>{h.hero.lead}</p>
              <div className="hero__actions" data-reveal style={{ ["--d" as string]: "0.4s" }}>
                <Link className="btn btn--primary" href={href(locale, "contact")}>{t.common.startProject} <ArrowUpRight /></Link>
                <Link className="btn btn--ghost" href={href(locale, "projects")}>{t.common.seeProjects}</Link>
              </div>
            </div>
            <div style={{ display: "grid", gap: 22, justifyItems: "start" }} data-reveal="fade">
              <ul className="hero__pillars" aria-label="NEXORA">
                {h.hero.pillars.map((p, i) => <li key={p}><span>0{i + 1}</span>{p}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-label={h.intro.label}>
        <div className="wrap intro-sec">
          <span className="label" data-reveal>{h.intro.label}</span>
          <div>
            <ScrollWords text={h.intro.text} />
            <p className="intro-sec__aside" data-reveal>{h.intro.aside}</p>
          </div>
        </div>
      </section>

      <Pillars t={t} locale={locale} />
      <Process t={t} />

      <section className="section" aria-labelledby="work">
        <div className="wrap">
          <div className="section-head section-head--split">
            <div style={{ display: "grid", gap: 22 }}>
              <span className="label" data-reveal>{h.work.label}</span>
              <h2 id="work" className="h2" data-in><Lines lines={[h.work.title]} /></h2>
            </div>
            <p className="unique" data-reveal style={{ margin: 0 }}>{t.brand.unique}</p>
          </div>
          <div className="work">
            {clients.map((p) => <CaseItem key={p.slug} p={p} t={t} locale={locale} />)}
          </div>
          <div style={{ marginTop: 64 }} data-reveal>
            <Link className="link-arrow" href={href(locale, "projects")}>{t.common.seeAll} <ArrowRight /></Link>
          </div>
        </div>
      </section>

      <OsBand t={t} locale={locale} project={os} />
      <Manifesto t={t} />
      <Founder t={t} />
      <FaqSection t={t} />
      <ContactSection t={t} />
    </>
  );
}
