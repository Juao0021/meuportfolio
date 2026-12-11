import Link from "next/link";
import HeroSymbol from "@/components/HeroSymbol";
import { ScrollWords } from "@/components/ScrollWords";
import { ArrowDown, ArrowRight } from "@/components/icons";
import { BrandTiles } from "@/components/BrandTiles";
import { Marquee } from "@/components/Marquee";
import { href, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/content/dictionary";
import { visibleProjects } from "@/content/projects";
import { withOsMedia } from "@/content/os-media";
import { CaseItem, ContactSection, FaqSection, Founder, Manifesto, OsBand, Pillars, Process, Words } from "./sections";

export function HomeView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const h = t.home;
  const clients = visibleProjects.filter((p) => p.kind === "real");
  const os = withOsMedia(visibleProjects.find((p) => p.slug === "nexora-os")!);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <HeroSymbol />
        <div className="hero__shade" aria-hidden="true" />
        <div className="wrap hero__content" data-in>
          <h1 id="hero-title" className="hero__title">
            <span className="line-mask hero__word"><span style={{ ["--d" as string]: "0.05s" }}>NEXORA<i>.</i></span></span>
            <span className="hero__studio" data-reveal="fade" style={{ ["--d" as string]: "0.25s" }}>{h.hero.eyebrow}</span>
            <span className="line-mask hero__tag">
              <span style={{ ["--d" as string]: "0.35s" }}>
                {h.hero.titleA} <span className="em">{h.hero.titleEm}</span> {h.hero.titleB}
              </span>
            </span>
          </h1>
          <a className="hero__discover" href="#descubra" data-reveal style={{ ["--d" as string]: "0.5s" }}>
            <span className="hero__discover-ico"><ArrowDown /></span>
            {h.hero.discover}
          </a>
        </div>
      </section>

      <BrandTiles t={h.tiles} />

      <Marquee words={h.pillars.items.flatMap((i) => i.tags)} />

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
              <h2 id="work" className="h2" data-in><Words text={h.work.title} /></h2>
            </div>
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
