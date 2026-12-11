"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Lenis from "lenis";

/** Rolagem suave, revelações por rolagem e barra de transição entre páginas. */
export function Experience() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const first = useRef(true);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    // Inércia longa e macia: a página "desliza" e desacelera devagar.
    const lenis = new Lenis({ lerp: 0.072, wheelMultiplier: 0.9, touchMultiplier: 1.15, smoothWheel: true, anchors: { offset: -90, duration: 1.6 } });
    lenisRef.current = lenis;
    // Parallax suave do texto do hero enquanto a página sobe.
    const onScroll = ({ scroll }: { scroll: number }) => {
      const hero = document.querySelector<HTMLElement>(".hero__content");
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

  useEffect(() => {
    if (!first.current) {
      if (!window.location.hash) {
        lenisRef.current?.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
      }
      const bar = barRef.current;
      if (bar) {
        bar.classList.remove("is-run");
        void bar.offsetWidth;
        bar.classList.add("is-run");
      }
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

  return <div ref={barRef} className="route-bar" aria-hidden="true" />;
}
