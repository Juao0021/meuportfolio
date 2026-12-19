import { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { GlowLink } from "@/components/GlowLink";
import { LightField } from "@/components/LightField";
import { Faq } from "@/components/Faq";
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

export function Manifesto({ t }: { t: Dictionary }) {
  const m = t.home.manifesto;
  return <ManifestoScrub label={m.label} lines={m.lines} />;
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
