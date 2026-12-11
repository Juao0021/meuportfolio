"use client";
import { useEffect, useRef } from "react";

const HOT = "a[href], button, summary, [role='tab'], input, textarea, select, label";
const MAG = ".btn, .hero__discover, .nav__cta, .link-arrow";

/** Cursor com atraso (só mouse) e botões magnéticos que seguem o ponteiro. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ok = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ok) return;

    let tx = -100, ty = -100, x = -100, y = -100;
    let raf = 0;
    const loop = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    let mag: HTMLElement | null = null;
    const release = (m: HTMLElement) => {
      const from = m.style.translate || "0px 0px";
      m.style.translate = "";
      m.animate([{ translate: from }, { translate: "0px 0px" }], { duration: 650, easing: "cubic-bezier(.2,.9,.2,1)" });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      el.classList.add("is-on");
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
    };
    const onLeave = () => {
      el.classList.remove("is-on");
      if (mag) { release(mag); mag = null; }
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

  return <div ref={ref} className="cursor" aria-hidden="true"><i /><span /></div>;
}
