"use client";
import { useEffect, useRef } from "react";

const HOT = "a[href], button, summary, [role='tab'], input, textarea, select, label";
const MAG = ".btn, .hero__discover, .nav__cta, .link-arrow";
const GLARE = ".tile, .pillar, .os-band, .channel, .case__media, .founder";

/**
 * Camada de interação (só mouse): cursor com atraso, luz que segue o ponteiro,
 * botões magnéticos, brilho nos cartões e leve profundidade no texto do hero.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const spot = spotRef.current;
    if (!el || !spot) return;
    const ok = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ok) return;

    let tx = -100, ty = -100, x = -100, y = -100;
    let sx = -100, sy = -100;
    let px = 0, py = 0, tpx = 0, tpy = 0;
    let hero: HTMLElement | null = null;
    let raf = 0;
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      sx += (tx - sx) * 0.07;
      sy += (ty - sy) * 0.07;
      spot.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      // profundidade do hero: texto vai um pouco no sentido contrário ao mouse
      px += (tpx - px) * 0.06;
      py += (tpy - py) * 0.06;
      if (!hero || !hero.isConnected) hero = document.querySelector<HTMLElement>(".hero");
      if (hero && window.scrollY < window.innerHeight) {
        hero.style.setProperty("--px", px.toFixed(3));
        hero.style.setProperty("--py", py.toFixed(3));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    let mag: HTMLElement | null = null;
    const release = (m: HTMLElement) => {
      const from = m.style.translate || "0px 0px";
      m.style.translate = "";
      m.animate([{ translate: from }, { translate: "0px 0px" }], { duration: 650, easing: "cubic-bezier(.2,.9,.2,1)" });
    };
    let glare: HTMLElement | null = null;
    const unglare = (g: HTMLElement) => {
      g.style.removeProperty("--tx");
      g.style.removeProperty("--ty");
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      tpx = (e.clientX / window.innerWidth) * 2 - 1;
      tpy = (e.clientY / window.innerHeight) * 2 - 1;
      el.classList.add("is-on");
      spot.classList.add("is-on");
      const t = e.target as Element | null;
      el.classList.toggle("is-hot", !!t?.closest(HOT));
      const label = t?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      el.classList.toggle("is-label", !!label);
      if (label) el.style.setProperty("--label", JSON.stringify(label));

      const m = (t?.closest(MAG) as HTMLElement | null) ?? null;
      if (m !== mag) {
        if (mag) release(mag);
        mag = m;
      }
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        m.style.translate = `${(dx * 0.2).toFixed(1)}px ${(dy * 0.28).toFixed(1)}px`;
      }

      const g = (t?.closest(GLARE) as HTMLElement | null) ?? null;
      if (g !== glare) {
        if (glare) unglare(glare);
        glare = g;
      }
      if (g) {
        const r = g.getBoundingClientRect();
        const u = (e.clientX - r.left) / r.width;
        const v = (e.clientY - r.top) / r.height;
        g.style.setProperty("--gx", `${(u * 100).toFixed(1)}%`);
        g.style.setProperty("--gy", `${(v * 100).toFixed(1)}%`);
        g.style.setProperty("--tx", `${((0.5 - u) * 22).toFixed(1)}px`);
        g.style.setProperty("--ty", `${((0.5 - v) * 16).toFixed(1)}px`);
      }
    };
    const onLeave = () => {
      el.classList.remove("is-on");
      spot.classList.remove("is-on");
      tpx = tpy = 0;
      if (mag) { release(mag); mag = null; }
      if (glare) { unglare(glare); glare = null; }
    };
    const onDown = () => el.classList.add("is-down");
    const onUp = () => el.classList.remove("is-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <>
      <div ref={spotRef} className="spot" aria-hidden="true" />
      <div ref={ref} className="cursor" aria-hidden="true"><i /><span /></div>
    </>
  );
}
