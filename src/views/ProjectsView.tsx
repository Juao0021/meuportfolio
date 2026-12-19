import { getDictionary } from "@/content/dictionary";
import { visibleProjects } from "@/content/projects";
import { withOsMedia } from "@/content/os-media";
import type { Locale } from "@/lib/i18n";
import { CaseItem, CtaBand, KindBadge, PageHead } from "./sections";

export function ProjectsView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const kinds = Array.from(new Set(visibleProjects.map((p) => p.kind)));
  return (
    <>
      <PageHead label={t.projects.label} title={t.projects.title} lead={t.projects.lead} light>
        <div className="legend" data-reveal style={{ ["--d" as string]: "0.35s", marginTop: 24 }}>
          {kinds.map((k) => <KindBadge key={k} kind={k} t={t} />)}
          <span className="muted small">{t.projects.legend}</span>
        </div>
      </PageHead>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap work work--cards">
          {visibleProjects.map(withOsMedia).map((p, i) => (
            <CaseItem key={p.slug} p={p} t={t} locale={locale} priority={i === 0} wide={p.kind === "product"} />
          ))}
        </div>
      </section>
      <CtaBand t={t} locale={locale} />
    </>
  );
}
