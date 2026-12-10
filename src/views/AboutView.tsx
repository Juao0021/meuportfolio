import { getDictionary } from "@/content/dictionary";
import type { Locale } from "@/lib/i18n";
import { CtaBand, Founder, Manifesto, PageHead } from "./sections";

export function AboutView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const a = t.about;
  const rows = [a.who, a.purpose, a.vision];
  return (
    <>
      <PageHead label={a.label} title={a.title} lead={t.brand.tagline} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap about-grid">
          {rows.map((r) => (
            <div key={r.title} className="about-row" data-reveal>
              <h2 className="label">{r.title}</h2>
              <p>{r.text}</p>
            </div>
          ))}
          <div className="about-row" data-reveal>
            <h2 className="label">{a.philosophy.title}</h2>
            <ol className="philo">{a.philosophy.items.map((x) => <li key={x}>{x}</li>)}</ol>
          </div>
        </div>
      </section>
      <Manifesto t={t} />
      <Founder t={t} />
      <CtaBand t={t} locale={locale} />
    </>
  );
}
