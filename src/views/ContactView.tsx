import { ContactForm } from "@/components/ContactForm";
import { LightField } from "@/components/LightField";
import { getDictionary } from "@/content/dictionary";
import type { Locale } from "@/lib/i18n";
import { Channels, FaqSection, Lines } from "./sections";

export function ContactView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const c = t.contact;
  return (
    <>
      <section className="page-head page-head--light contact-page" style={{ paddingBottom: "var(--section)" }}>
        <LightField mode="ring" className="page-head__field" />
        <div className="wrap contact">
          <div data-in style={{ display: "grid", gap: 26, alignContent: "start" }}>
            <span className="label" data-reveal>{c.label}</span>
            <h1 className="h1"><Lines lines={[c.title]} /></h1>
            <p className="lead" data-reveal style={{ ["--d" as string]: "0.2s" }}>{c.lead}</p>
            <div data-reveal style={{ ["--d" as string]: "0.3s" }}>
              <h2 className="label label--plain" style={{ marginTop: 24 }}>{c.channels}</h2>
              <Channels t={t} />
            </div>
            <div data-reveal>
              <h2 className="label" style={{ marginTop: 32 }}>{c.budgetTitle}</h2>
              <ul className="budget">{c.budget.map((b) => <li key={b}>{b}</li>)}</ul>
            </div>
          </div>
          <div className="contact-form" data-reveal style={{ ["--d" as string]: "0.2s" }}>
            <ContactForm t={c.form} />
          </div>
        </div>
      </section>
      <FaqSection t={t} />
    </>
  );
}
