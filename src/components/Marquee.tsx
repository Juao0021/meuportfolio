"use client";
import { useEffect, useRef } from "react";

/**
 * Faixa de palavras que corre sozinha e acelera (e inclina) com a velocidade
 * da rolagem; ao rolar para cima, inverte o sentido.
 */
export function Marquee({ words }: { words: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tr = track.current;
    const gr = group.current;
    if (!tr || !gr || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0;
    let dir = 1;
    let boost = 0;
    let skew = 0;
    let last = window.scrollY;
    let prev = performance.now();
    let visible = true;
    let raf = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const d = y - last;
      last = y;
      if (Math.abs(d) > 0.5) dir = d > 0 ? 1 : -1;
      boost = Math.min(60, boost + Math.abs(d) * 0.35);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(tr);

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!visible) return;
      boost *= 0.93;
      const w = gr.offsetWidth || 1;
      x -= (46 + boost * 9) * dt * dir;
      if (x <= -w) x += w;
      if (x > 0) x -= w;
      skew += ((-dir * Math.min(boost, 40) * 0.22) - skew) * 0.1;
      tr.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const items = (
    <>
      {words.map((w, i) => (
        <span key={i} className={`marquee__item${i % 3 === 1 ? " is-solid" : ""}`}>
          {w}
          <i className="marquee__dot" />
        </span>
      ))}
    </>
  );

  return (
    <div className="marquee" aria-hidden="true">
      <div ref={track} className="marquee__track">
        <div ref={group} className="marquee__group">{items}</div>
        <div className="marquee__group">{items}</div>
        <div className="marquee__group">{items}</div>
      </div>
    </div>
  );
}
