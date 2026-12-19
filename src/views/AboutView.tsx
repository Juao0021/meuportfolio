import { GlowCard } from "@/components/GlowCard";
import { ScrollWords } from "@/components/ScrollWords";
import { getDictionary } from "@/content/dictionary";
import type { Locale } from "@/lib/i18n";
import { FounderCard, Manifesto, PageClose, PageHead, Words } from "./sections";

export function AboutView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const a = t.about;
  return (
    <>
      <PageHead label={a.label} title={a.title} lead={t.brand.tagline} light />

      <section className="section home-intro" aria-labelledby="sobre-quem">
        <div className="wrap intro-sec">
          <h2 id="sobre-quem" className="label" data-reveal>{a.who.title}</h2>
          <div><ScrollWords text={a.who.text} /></div>
        </div>
      </section>

      <section className="section section--tight" aria-label={`${a.purpose.title} · ${a.vision.title}`}>
        <div className="wrap about-duo">
          {[a.purpose, a.vision].map((r, i) => (
            <GlowCard key={r.title} as="article" className="about-card" data-reveal style={{ ["--d" as string]: `${i * 0.1}s` }}>
              <span className="about-card__n" aria-hidden="true">0{i + 1}</span>
              <h2 className="label">{r.title}</h2>
              <p className="about-card__text">{r.text}</p>
            </GlowCard>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="sobre-filosofia">
        <div className="wrap">
          <div className="section-head">
            <span className="label" data-reveal>{a.label}</span>
            <h2 id="sobre-filosofia" className="h2" data-in style={{ maxWidth: "16ch" }}><Words text={a.philosophy.title} /></h2>
          </div>
          <ol className="philo philo--big">
            {a.philosophy.items.map((x, i) => (
              <li key={x} data-reveal style={{ ["--d" as string]: `${i * 0.06}s` }}>{x}</li>
            ))}
          </ol>
        </div>
      </section>

      <Manifesto t={t} />
      <FounderCard t={t} />
      <PageClose t={t} locale={locale} id="sobre-fim" />
    </>
  );
}
