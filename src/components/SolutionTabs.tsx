"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check } from "./icons";
import type { Dictionary } from "@/content/dictionary";

type S = Dictionary["solutions"];
const ACCENTS: Record<string, string> = { experience: "#ff6b2c", technology: "#ff9a5c", products: "#f2efea" };

export function SolutionTabs({ s, contactHref, needParam }: { s: S; contactHref: string; needParam: string }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const sync = () => {
      const i = s.tabs.findIndex((t) => t.key === window.location.hash.slice(1));
      if (i >= 0) setActive(i);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [s.tabs]);

  const select = (i: number, focus = false) => {
    setActive(i);
    history.replaceState(null, "", `#${s.tabs[i].key}`);
    if (focus) tabs.current[i]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = s.tabs.length;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); select((i + 1) % n, true); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); select((i - 1 + n) % n, true); }
    if (e.key === "Home") { e.preventDefault(); select(0, true); }
    if (e.key === "End") { e.preventDefault(); select(n - 1, true); }
  };

  const tab = s.tabs[active];
  const [first, ...rest] = tab.name.split(" ");

  return (
    <div className="tabs">
      <div className="tabs__list" role="tablist" aria-label={s.label}>
        {s.tabs.map((t, i) => (
          <button
            key={t.key}
            ref={(el) => { tabs.current[i] = el; }}
            id={`tab-${t.key}`}
            className="tabs__tab"
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`panel-${t.key}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <i>0{i + 1}</i>
            <b>{t.name}</b>
            <small>{t.tagline}</small>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab.key}
          id={`panel-${tab.key}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.key}`}
          tabIndex={0}
          className="panel"
          style={{ ["--panel-accent" as string]: ACCENTS[tab.key] }}
          initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12, filter: "blur(4px)" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="panel__hero">
            <h2 className="panel__name">{first} <span>{rest.join(" ")}</span></h2>
            <p className="lead">{tab.tagline}</p>
          </div>

          <div className="panel__pair">
            <div className="card">
              <span className="label">{s.parts.problem}</span>
              <h3 className="h3">{tab.problem.title}</h3>
              <p>{tab.problem.text}</p>
            </div>
            <div className="card card--accent">
              <span className="label">{s.parts.solution}</span>
              <h3 className="h3">{tab.solution.title}</h3>
              <p>{tab.solution.text}</p>
            </div>
          </div>

          <div style={{ display: "grid", gap: 28 }}>
            <span className="label">{s.parts.builds}</span>
            <ul className="builds">
              {tab.builds.map((b) => <li key={b}><Check />{b}</li>)}
            </ul>
          </div>

          <div style={{ display: "grid", gap: 28 }}>
            <span className="label">{s.parts.how}</span>
            <ol className="how">
              {tab.how.map((h) => (
                <li key={h.n}><b>{h.n}</b><strong>{h.title}</strong><span>{h.text}</span></li>
              ))}
            </ol>
          </div>

          <div className="panel__cta">
            <p>{tab.solution.title}</p>
            <Link className="btn btn--primary" href={`${contactHref}?${needParam}=${tab.need}`}>{tab.cta} <ArrowUpRight /></Link>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
