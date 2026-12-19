import { SolutionTabs } from "@/components/SolutionTabs";
import { getDictionary } from "@/content/dictionary";
import { href, type Locale } from "@/lib/i18n";
import { PageClose, PageHead } from "./sections";

export function SolutionsView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <>
      <PageHead label={t.solutions.label} title={t.solutions.title} lead={t.solutions.lead} light>
        <p className="unique" data-reveal style={{ ["--d" as string]: "0.35s", marginTop: 8 }}>{t.brand.unique}</p>
      </PageHead>
      <section className="section sol" style={{ paddingTop: 0 }}>
        <div className="wrap" data-reveal>
          <SolutionTabs s={t.solutions} contactHref={href(locale, "contact")} needParam={locale === "pt" ? "necessidade" : "need"} />
        </div>
      </section>
      <PageClose t={t} locale={locale} id="solucoes-fim" />
    </>
  );
}
