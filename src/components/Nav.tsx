"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mark, Wordmark } from "./Logo";
import { ArrowUpRight } from "./icons";
import { href, switchLocalePath, type Locale, type RouteKey } from "@/lib/i18n";
import type { Dictionary } from "@/content/dictionary";

const KEYS: RouteKey[] = ["home", "projects", "solutions", "about"];

export function Nav({ locale, t }: { locale: Locale; t: Pick<Dictionary, "nav" | "a11y"> }) {
  const pathname = usePathname() || "/";
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isCurrent = (key: RouteKey) => {
    const target = href(locale, key);
    if (key === "home") return pathname === target;
    return pathname === target || pathname.startsWith(target + "/");
  };

  const label = (key: RouteKey) => t.nav[key];

  return (
    <header className={`nav${compact ? " is-compact" : ""}`}>
      <div className="nav__bar">
        <Link className="brand" href={href(locale, "home")} aria-label={t.a11y.home}>
          <Mark id="nav" />
          <Wordmark />
        </Link>

        <nav className="nav__links" aria-label="Principal">
          {KEYS.map((key) => (
            <Link key={key} href={href(locale, key)} aria-current={isCurrent(key) ? "page" : undefined}>
              {label(key)}
            </Link>
          ))}
          <Link href={href(locale, "contact")} aria-current={isCurrent("contact") ? "page" : undefined}>
            {t.nav.contact}
          </Link>
        </nav>

        <div className="nav__end">
          <LangSwitch locale={locale} pathname={pathname} label={t.a11y.language} />
          <Link className="btn btn--primary btn--sm nav__cta" href={href(locale, "contact")}>
            {t.nav.cta}
            <ArrowUpRight />
          </Link>
          <button
            className="burger"
            type="button"
            aria-expanded={open}
            aria-controls="nav-panel"
            aria-label={open ? t.a11y.menuClose : t.a11y.menuOpen}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="nav-panel"
            className="nav__panel"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Menu">
              <ul>
                {[...KEYS, "contact" as RouteKey].map((key, i) => (
                  <motion.li key={key} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                    <Link href={href(locale, key)} aria-current={isCurrent(key) ? "page" : undefined}>
                      {label(key)} <span>0{i + 1}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <Link className="btn btn--primary" href={href(locale, "contact")}>
                {t.nav.cta}
                <ArrowUpRight />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function LangSwitch({ locale, pathname, label }: { locale: Locale; pathname: string; label: string }) {
  return (
    <div className="lang" role="group" aria-label={label}>
      {(["pt", "en"] as Locale[]).map((l) => (
        <a
          key={l}
          href={l === locale ? undefined : switchLocalePath(pathname, l)}
          hrefLang={l === "pt" ? "pt-BR" : "en"}
          lang={l === "pt" ? "pt-BR" : "en"}
          aria-current={l === locale ? "true" : undefined}
          aria-label={l === "pt" ? "Português" : "English"}
          role="link"
          tabIndex={l === locale ? -1 : 0}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
}

export function LangSwitchAuto({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() || "/";
  return <LangSwitch locale={locale} pathname={pathname} label={label} />;
}
