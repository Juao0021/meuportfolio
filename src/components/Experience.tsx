"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { N_PATH } from "@/lib/nmark";

const EASE = "cubic-bezier(.76,0,.24,1)";

/** Rolagem suave, revelações por rolagem e cortina de transição entre páginas. */
export function Experience() {
  const pathname = usePathname();
  const router = useRouter();
  const lenisRef = useRef<Lenis | null>(null);
  const first = useRef(true);
  const curtainRef = useRef<HTMLDivElement>(null);
  const covered = useRef(false);
  const uncoverRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    // Inércia longa e macia: a página "desliza" e desacelera devagar.
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.15, smoothWheel: true, anchors: { offset: -90, duration: 1.6 } });
    lenisRef.current = lenis;
    // Progresso do hero (0..1): o texto sobe e some, o símbolo se aproxima.
    const onScroll = ({ scroll }: { scroll: number }) => {
      const hero = document.querySelector<HTMLElement>(".hero");
      if (!hero) return;
      const p = Math.min(1, Math.max(0, scroll / (window.innerHeight * 0.9)));
      hero.style.setProperty("--hp", p.toFixed(4));
    };
    lenis.on("scroll", onScroll);
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  /** Cortina: cobre a tela, troca a rota e descobre a página nova. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      const curtain = curtainRef.current;
      if (!a || !curtain || covered.current) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let url: URL;
      try { url = new URL(a.href, window.location.href); } catch { return; }
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return;
      e.preventDefault();
      e.stopPropagation();
      covered.current = true;
      document.documentElement.classList.add("is-leaving");
      const cover = curtain.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], { duration: 620, easing: EASE, fill: "forwards" });
      cover.finished.then(() => {
        router.push(url.pathname + url.search + url.hash);
        // Rede de segurança: se a rota não mudar, descobre a tela mesmo assim.
        window.setTimeout(() => { if (covered.current) uncover(); }, 5000);
      }).catch(() => undefined);
    };
    const uncover = () => {
      const curtain = curtainRef.current;
      if (!curtain || !covered.current) return;
      covered.current = false;
      const out = curtain.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], { duration: 760, easing: EASE, fill: "forwards" });
      out.finished.then(() => {
        curtain.getAnimations().forEach((an) => an.cancel());
        document.documentElement.classList.remove("is-leaving");
      }).catch(() => undefined);
    };
    uncoverRef.current = uncover;
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router, pathname]);

  useEffect(() => {
    if (!first.current) {
      if (!window.location.hash) {
        lenisRef.current?.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
      }
      // A página nova já está montada: levanta a cortina.
      window.setTimeout(() => uncoverRef.current(), 120);
    }
    first.current = false;

    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in), [data-in]:not(.is-in)"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <div ref={curtainRef} className="curtain" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <path d={N_PATH} pathLength={1} fill="none" stroke="#e9e6e1" strokeWidth="3" strokeLinejoin="round" />
        <path d={N_PATH} pathLength={1} fill="none" stroke="#ff5a14" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
