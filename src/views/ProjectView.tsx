import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@/components/icons";
import { VideoPlayer } from "@/components/VideoPlayer";
import { getDictionary } from "@/content/dictionary";
import { visibleProjects, type Project } from "@/content/projects";
import { href, projectHref, type Locale } from "@/lib/i18n";
import { KindBadge, Lines } from "./sections";

export function ProjectView({ locale, project: p }: { locale: Locale; project: Project }) {
  const t = getDictionary(locale);
  const s = t.projects.sections;
  const isProduct = p.kind === "product";
  const idx = visibleProjects.findIndex((x) => x.slug === p.slug);
  const next = visibleProjects[(idx + 1) % visibleProjects.length];
  const contactNeed = `${href(locale, "contact")}?${locale === "pt" ? "necessidade" : "need"}=${isProduct ? "plataforma" : "site"}`;

  return (
    <article>
      <header className="pd-hero">
        <div className="wrap">
          <div className="pd-hero__head" data-in>
            <Link className="link-arrow small muted" href={href(locale, "projects")} data-reveal>
              <ArrowLeft /> {t.nav.projects}
            </Link>
            <div className="pd-hero__meta" data-reveal>
              <span style={{ display: "inline-flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
                <span className="mono small muted">{p.index}</span>
                <KindBadge kind={p.kind} t={t} />
                <span className="mono small muted">{p.category[locale]}</span>
              </span>
              {p.url && (
                <a className="btn btn--ghost btn--sm" href={p.url} target="_blank" rel="noopener noreferrer">
                  {t.common.visitSite} <ArrowUpRight /><span className="sr-only"> {t.a11y.newTab}</span>
                </a>
              )}
            </div>
            <h1 className="pd-hero__title"><Lines lines={[p.name]} base={0.1} /></h1>
            <p className="lead" data-reveal style={{ ["--d" as string]: "0.3s" }}>{isProduct ? t.os.lead : p.summary[locale]}</p>
          </div>
          <div className="pd-cover" data-reveal="clip">
            <Image src={p.cover.src} alt={p.cover.alt[locale]} width={p.cover.w} height={p.cover.h} sizes="(min-width: 1400px) 1360px, 100vw" priority />
          </div>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="pd-block" data-reveal>
            <h2 className="label">{s.overview}</h2>
            <p>{p.overview[locale]}</p>
          </div>
          <div className="pd-block" data-reveal>
            <h2 className="label">{isProduct ? t.os.purposeTitle : s.objective}</h2>
            <p>{p.objective[locale]}</p>
          </div>

          {isProduct && (
            <div className="pd-block" data-reveal>
              <h2 className="label">{t.os.videoTitle}</h2>
              <VideoPlayer
                title={`NEXORA OS — ${t.os.videoTitle}`}
                sources={p.video?.sources}
                external={p.video?.external}
                poster={p.video?.poster}
                pendingText={t.os.videoPending}
                labels={t.os.player}
              />
            </div>
          )}

          <div className="pd-block" data-reveal>
            <h2 className="label">{s.solutions}</h2>
            <ol className="pd-list">
              {p.solutions[locale].map((x, i) => <li key={x}><span>0{i + 1}</span>{x}</li>)}
            </ol>
          </div>
          <div className="pd-block" data-reveal>
            <h2 className="label">{isProduct ? t.os.featuresTitle : s.features}</h2>
            <ul className="pd-feats">
              {p.features[locale].map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
          {p.gallery.length > 0 && (
            <div className="pd-block" style={{ display: "block" }}>
              <h2 className="label" data-reveal style={{ marginBottom: 32 }}>{isProduct ? t.os.galleryTitle : s.gallery}</h2>
              <div className="gallery">
                {p.gallery.filter((g) => g.device === "desktop").map((g, i, arr) => (
                  <figure key={g.src} className={`is-desktop${i === 0 || (i === arr.length - 1 && arr.length % 2 === 0) ? " is-full" : ""}`} data-reveal style={{ ["--d" as string]: `${(i % 2) * 0.08}s` }}>
                    <Image src={g.src} alt={g.alt[locale]} width={g.w} height={g.h} sizes={i === 0 ? "(min-width: 1400px) 1360px, 100vw" : "(min-width: 900px) 50vw, 100vw"} />
                    <figcaption>{g.alt[locale]}</figcaption>
                  </figure>
                ))}
              </div>
              {p.gallery.some((g) => g.device === "mobile") && (
                <div className="phones">
                  {p.gallery.filter((g) => g.device === "mobile").map((g, i) => (
                    <figure key={g.src} className="phone" data-reveal style={{ ["--d" as string]: `${i * 0.1}s` }}>
                      <Image src={g.src} alt={g.alt[locale]} width={g.w} height={g.h} sizes="(min-width: 900px) 26vw, 70vw" />
                      <figcaption>{g.alt[locale]}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="wrap">
        <div className="panel__cta" data-reveal style={{ marginBottom: "var(--section)" }}>
          <p>{isProduct ? t.os.ctaTitle : t.brand.unique}</p>
          {isProduct && <p className="small" style={{ fontSize: "1rem", letterSpacing: 0, fontWeight: 400, maxWidth: "52ch" }}>{t.os.ctaText}</p>}
          <Link className="btn btn--primary" href={contactNeed}>{isProduct ? t.os.cta : t.common.startProject} <ArrowUpRight /></Link>
        </div>
      </section>

      {next && next.slug !== p.slug && (
        <Link className="next-proj" href={projectHref(locale, next.slug)}>
          <div className="wrap" style={{ display: "grid", gap: 18 }}>
            <span className="label">{t.common.next}</span>
            <span className="next-proj__name">{next.name} <ArrowRight className="" /></span>
          </div>
        </Link>
      )}
    </article>
  );
}
