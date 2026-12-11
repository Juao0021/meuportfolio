"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Seção fixa na tela enquanto a rolagem avança: cada frase do manifesto acende
 * na sua vez, enquanto o símbolo ao fundo se aproxima e gira devagar.
 */
export function ManifestoScrub({ label, lines }: { label: string; lines: string[] }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let near = true;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const travel = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / travel));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => { if (near && !raf) raf = requestAnimationFrame(update); };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) onScroll(); }, { rootMargin: "20% 0px" });
    io.observe(el);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} className="mpin" aria-labelledby="manifesto" style={{ ["--n" as string]: lines.length }}>
      <div className="mpin__stage">
        <div className="mpin__bg" aria-hidden="true">
          <Image src="/brand/symbol-close.jpg" alt="" fill sizes="100vw" />
          <i className="mpin__ring" />
        </div>
        <div className="wrap mpin__body">
          <span className="label" id="manifesto">{label}</span>
          <p className="mpin__lines">
            {lines.map((l, i) => (
              <span key={i} className="mpin__line" style={{ ["--k" as string]: i }}>{l}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
