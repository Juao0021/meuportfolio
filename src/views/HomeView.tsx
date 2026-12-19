import Link from "next/link";
import HeroParticles from "@/components/HeroParticles";
import { LightField } from "@/components/LightField";
import { ScrollWords } from "@/components/ScrollWords";
import { ArrowDown, ArrowRight, ArrowUpRight } from "@/components/icons";
import { href, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/content/dictionary";
import { Lines, Manifesto } from "./sections";

export function HomeView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const h = t.home;

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <HeroParticles hint={h.hero.hint} hintTouch={h.hero.hintTouch} />
        <div className="hero__shade" aria-hidden="true" />
        <div className="wrap hero__content" data-in>
          <h1 id="hero-title" className="hero__title">
            <span className="line-mask hero__word"><span style={{ ["--d" as string]: "0.05s" }}>ALORA<i>.</i></span></span>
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

      <section className="section home-intro" id="descubra" aria-label={h.intro.label}>
        <div className="wrap intro-sec">
          <span className="label" data-reveal>{h.intro.label}</span>
          <div>
            <ScrollWords text={h.intro.text} />
            <p className="intro-sec__aside" data-reveal>{h.intro.aside}</p>
          </div>
        </div>
      </section>

      <Manifesto t={t} />

      <section className="home-close" aria-labelledby="home-close-t">
        <LightField mode="horizon" className="home-close__field" />
        <div className="wrap home-close__inner" data-in>
          <span className="label" data-reveal>{t.brand.unique}</span>
          <h2 id="home-close-t" className="home-close__title"><Lines lines={[h.contact.title]} /></h2>
          <div className="home-close__actions" data-reveal style={{ ["--d" as string]: "0.2s" }}>
            <Link className="btn btn--primary" href={href(locale, "contact")}>{t.common.startProject} <ArrowUpRight /></Link>
            <Link className="link-arrow" href={href(locale, "projects")}>{t.common.seeProjects} <ArrowRight /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
