import { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { ProcessLine } from "@/components/ProcessLine";
import { GlowLink } from "@/components/GlowLink";
import { LightField } from "@/components/LightField";
import { Faq } from "@/components/Faq";
import { ContactForm } from "@/components/ContactForm";
import { ManifestoScrub } from "@/components/ManifestoScrub";
import { GlowCard } from "@/components/GlowCard";
import { Mark } from "@/components/Logo";
import { CONTACT } from "@/lib/contact";
import { href, projectHref, type Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/dictionary";
import type { Project } from "@/content/projects";

type T = { t: Dictionary; locale: Locale };

export function Lines({ lines, base = 0, step = 0.08 }: { lines: string[]; base?: number; step?: number }) {
  return (
    <>
      {lines.map((l, i) => (
        <span key={i} className="line-mask">{i > 0 ? " " : null}
          <span style={{ ["--d" as string]: `${base + i * step}s` }}>{l}</span>
        </span>
      ))}
    </>
  );
}

/** Título palavra por palavra: cada palavra sobe de uma máscara, em sequência. */
export function Words({ text, base = 0, step = 0.05 }: { text: string; base?: number; step?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          {/* o espaço fica fora do bloco: dentro dele o navegador descarta e as palavras grudam */}
          <span className="wd"><span style={{ ["--d" as string]: `${base + i * step}s` }}>{w}</span></span>{" "}
        </Fragment>
      ))}
    </>
  );
}

export function PageHead({ label, title, lead, children, light = false }: { label: string; title: string; lead?: string; children?: React.ReactNode; light?: boolean }) {
  return (
    <header className={`page-head${light ? " page-head--light" : ""}`}>
      {light && <LightField mode="ring" className="page-head__field" />}
      <div className="wrap page-head__inner" data-in>
        <span className="label" data-reveal>{label}</span>
        <h1 className="h1"><Lines lines={[title]} base={0.05} /></h1>
        {lead && <p className="lead" data-reveal style={{ ["--d" as string]: "0.25s" }}>{lead}</p>}
        {children}
      </div>
    </header>
  );
}

export function Pillars({ t, locale }: T) {
  const p = t.home.pillars;
  return (
    <section className="section" aria-labelledby="pilares">
      <div className="wrap">
        <div className="section-head section-head--split">
          <div className="grid" style={{ display: "grid", gap: 22 }}>
            <span className="label" data-reveal>{p.label}</span>
            <h2 id="pilares" className="h2" data-in><Words text={p.title} /></h2>
          </div>
        </div>
        <div className="pillars">
          {p.items.map((it, i) => (
            <article key={it.key} className="pillar" data-reveal style={{ ["--d" as string]: `${i * 0.08}s` }}>
              <span className="pillar__n">0{i + 1}</span>
              <h3 className="pillar__name">{it.name}</h3>
              <div style={{ display: "grid", gap: 16 }}>
                <p className="pillar__text">{it.text}</p>
                <ul className="pillar__tags">{it.tags.map((tag) => <li key={tag} className="tag">{tag}</li>)}</ul>
              </div>
              <span className="pillar__arrow" aria-hidden="true"><ArrowRight /></span>
              <Link className="pillar__go" href={href(locale, "solutions", it.key)} aria-label={`${it.name} — ${t.common.learnMore}`} />
            </article>
          ))}
        </div>
        <p className="unique" data-reveal>{t.brand.unique}</p>
      </div>
    </section>
  );
}

export function Process({ t }: { t: Dictionary }) {
  const p = t.home.process;
  return (
    <section className="section" aria-labelledby="processo">
      <div className="wrap">
        <div className="section-head">
          <span className="label" data-reveal>{p.label}</span>
          <h2 id="processo" className="h2" data-in style={{ maxWidth: "18ch" }}><Words text={p.title} /></h2>
        </div>
        <ol className="process">
          <ProcessLine />
          {p.steps.map((s, i) => (
            <li key={s.n} className="step" data-in style={{ ["--d" as string]: `${i * 0.1}s` }}>
              <span className="step__dot" aria-hidden="true" />
              <span className="step__n" aria-hidden="true">{s.n}</span>
              <h3 className="step__title">{s.title}</h3>
              <p className="step__text">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function KindBadge({ kind, t }: { kind: Project["kind"]; t: Dictionary }) {
  return <span className={`kind kind--${kind}`}>{t.common.kinds[kind]}</span>;
}

export function CaseItem({ p, t, locale, wide = false, priority = false }: T & { p: Project; wide?: boolean; priority?: boolean }) {
  const phone = p.gallery.find((g) => g.device === "mobile");
  const link = projectHref(locale, p.slug);
  const host = p.url ? new URL(p.url).hostname : p.name;
  return (
    <article className={`pcard${wide ? " pcard--wide" : ""}`}>
      <div className="pcard__media" data-reveal="clip">
        <GlowLink href={link} label={`${p.name} — ${t.common.seeCase}`} className="pcard__link">
          <span className="pcard__frame">
            <span className="pcard__bar" aria-hidden="true"><i /><i /><i /><span>{host}</span></span>
            <span className="pcard__shot">
              <Image src={p.cover.src} alt={p.cover.alt[locale]} width={p.cover.w} height={p.cover.h} sizes="(min-width: 900px) 66vw, 100vw" priority={priority} />
            </span>
          </span>
          {phone && !wide && (
            <span className="pcard__phone" aria-hidden="true">
              <Image src={phone.src} alt="" width={phone.w} height={phone.h} sizes="180px" />
            </span>
          )}
        </GlowLink>
      </div>
      <div className="pcard__meta" data-reveal>
        <span className="pcard__index" aria-hidden="true">{p.index}</span>
        <div className="pcard__info">
          <div className="pcard__top">
            <KindBadge kind={p.kind} t={t} />
            <span className="muted small mono">{p.category[locale]}</span>
          </div>
          <h3 className="pcard__name"><Link href={link}>{p.name}</Link></h3>
          <p className="pcard__sum">{p.summary[locale]}</p>
          <Link className="link-arrow" href={link}>{t.common.seeCase} <ArrowRight /></Link>
        </div>
      </div>
    </article>
  );
}

export function OsBand({ t, locale, project }: T & { project: Project }) {
  const o = t.home.os;
  return (
    <section className="section section--tight" aria-labelledby="nexora-os">
      <div className="wrap">
        <div className="os-band" data-reveal>
          <div className="os-band__inner">
            <div style={{ display: "grid", gap: 26 }}>
              <span className="label">{o.label} · {t.common.kinds.product}</span>
              <h2 id="nexora-os" className="os-band__title">ALORA <span>OS</span></h2>
              <p className="lead">{o.text}</p>
              <ul className="os-band__feats">
                {project.features[locale].slice(0, 6).map((f) => <li key={f} className="tag">{f}</li>)}
              </ul>
              <p className="muted small">{o.note}</p>
              <div><Link className="btn btn--primary" href={projectHref(locale, project.slug)}>{o.cta} <ArrowUpRight /></Link></div>
            </div>
            <div className="os-band__media">
              <Image src={project.cover.src} alt={project.cover.alt[locale]} width={project.cover.w} height={project.cover.h} sizes="(min-width: 1000px) 55vw, 100vw" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Manifesto({ t }: { t: Dictionary }) {
  const m = t.home.manifesto;
  return <ManifestoScrub label={m.label} lines={m.lines} />;
}

export function Founder({ t }: { t: Dictionary }) {
  const f = t.home.founder;
  return (
    <section className="section--tight" aria-label={f.label}>
      <div className="wrap">
        <div className="founder" data-reveal>
          <span className="label">{f.label}</span>
          <div>
            <p className="founder__name">{f.name}</p>
            <p className="muted small mono">{f.role}</p>
          </div>
          <p className="founder__text">{f.text}</p>
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ t }: { t: Dictionary }) {
  return (
    <section className="section" aria-labelledby="faq">
      <div className="wrap faq">
        <div className="section-head">
          <span className="label" data-reveal>FAQ</span>
          <h2 id="faq" className="h2" data-in><Words text={t.home.faqTitle} /></h2>
        </div>
        <div data-reveal><Faq items={t.faq} /></div>
      </div>
    </section>
  );
}

export function Channels({ t }: { t: Dictionary }) {
  const c = t.contact;
  return (
    <div className="channels">
      <a className="channel" href={`https://wa.me/${CONTACT.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
        <span>{c.whatsapp}</span><span>{CONTACT.whatsappDisplay}<span className="sr-only"> {t.a11y.newTab}</span></span>
        <ArrowUpRight />
      </a>
      <a className="channel" href={`mailto:${CONTACT.email}`}>
        <span>{c.email}</span><span>{CONTACT.email}</span>
        <ArrowUpRight />
      </a>
    </div>
  );
}

export function ContactSection({ t, id = "contato" }: { t: Dictionary; id?: string }) {
  const h = t.home.contact;
  return (
    <section className="section" id={id} aria-labelledby={`${id}-t`}>
      <div className="wrap contact">
        <div>
          <span className="label" data-reveal>{h.label}</span>
          <h2 id={`${id}-t`} className="h2" data-in style={{ marginTop: 22 }}><Words text={h.title} /></h2>
          <p className="lead" data-reveal style={{ marginTop: 22 }}>{h.text}</p>
          <div data-reveal><Channels t={t} /></div>
        </div>
        <div data-reveal><ContactForm t={t.contact.form} /></div>
      </div>
    </section>
  );
}

export function CtaBand({ t, locale, title }: T & { title?: string }) {
  return (
    <section className="wrap">
      <div className="cta-band" data-in>
        <span className="label" data-reveal>{t.brand.unique}</span>
        <h2 className="cta-band__title"><Lines lines={[title ?? t.home.contact.title]} /></h2>
        <div data-reveal><Link className="btn btn--primary" href={href(locale, "contact")}>{t.common.startProject} <ArrowUpRight /></Link></div>
      </div>
    </section>
  );
}

/** Fundador em destaque: o símbolo ao lado do nome, num cartão com luz. */
export function FounderCard({ t }: { t: Dictionary }) {
  const f = t.home.founder;
  return (
    <section className="section section--tight" aria-labelledby="fundador">
      <div className="wrap">
        <GlowCard className="founder2" data-reveal>
          <div className="founder2__mark" aria-hidden="true"><Mark id="founder" /></div>
          <div className="founder2__body">
            <span className="label">{f.label}</span>
            <h2 id="fundador" className="founder2__name">{f.name}</h2>
            <p className="muted small mono">{f.role}</p>
            <p className="founder2__text">{f.text}</p>
          </div>
        </GlowCard>
      </div>
    </section>
  );
}

/** Fechamento das páginas internas: o mesmo da Home (horizonte de luz + chamada). */
export function PageClose({ t, locale, id }: T & { id: string }) {
  return (
    <section className="home-close" aria-labelledby={id}>
      <LightField mode="horizon" className="home-close__field" />
      <div className="wrap home-close__inner" data-in>
        <span className="label" data-reveal>{t.brand.unique}</span>
        <h2 id={id} className="home-close__title"><Lines lines={[t.home.contact.title]} /></h2>
        <div className="home-close__actions" data-reveal style={{ ["--d" as string]: "0.2s" }}>
          <Link className="btn btn--primary" href={href(locale, "contact")}>{t.common.startProject} <ArrowUpRight /></Link>
          <Link className="link-arrow" href={href(locale, "projects")}>{t.common.seeProjects} <ArrowRight /></Link>
        </div>
      </div>
    </section>
  );
}
