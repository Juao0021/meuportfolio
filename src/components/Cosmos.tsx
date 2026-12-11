"use client";
import { useEffect, useRef } from "react";

/**
 * Campo de estrelas fixo atrás do conteúdo. Parado, as estrelas derivam devagar
 * em direção a você; ao rolar, viram rastros que esticam com a velocidade.
 */
export function Cosmos() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const COUNT = fine ? 240 : 90;
    type Star = { x: number; y: number; z: number; pz: number; warm: boolean };
    const stars: Star[] = [];
    let w = 0;
    let h = 0;

    const reset = (s: Star, far: boolean) => {
      s.x = (Math.random() - 0.5) * 2;
      s.y = (Math.random() - 0.5) * 2;
      s.z = far ? 1 : Math.random();
      s.pz = s.z;
      s.warm = Math.random() < 0.18;
    };
    for (let i = 0; i < COUNT; i++) {
      const s = { x: 0, y: 0, z: 0, pz: 0, warm: false };
      reset(s, false);
      stars.push(s);
    }

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let last = window.scrollY;
    let speed = 0; // velocidade de rolagem suavizada
    const onScroll = () => {
      const y = window.scrollY;
      speed += Math.abs(y - last);
      last = y;
    };

    let visible = !document.hidden;
    const onVis = () => { visible = !document.hidden; };

    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      speed *= 0.9;
      // deriva ambiente + empuxo proporcional à velocidade da rolagem
      const step = 0.0007 + Math.min(0.05, speed * 0.00032);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      for (const s of stars) {
        s.pz = s.z;
        s.z -= step;
        if (s.z <= 0.02) { reset(s, true); continue; }
        const k = 0.5 / s.z;
        const x = w / 2 + s.x * w * k;
        const y = h / 2 + s.y * h * k;
        if (x < -40 || x > w + 40 || y < -40 || y > h + 40) { reset(s, true); continue; }
        const kp = 0.5 / s.pz;
        const px = w / 2 + s.x * w * kp;
        const py = h / 2 + s.y * h * kp;
        const a = Math.min(0.8, (1 - s.z) * 0.95);
        ctx.strokeStyle = s.warm ? `rgba(255,150,92,${a.toFixed(3)})` : `rgba(255,246,236,${a.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, (1 - s.z) * 1.7);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x + 0.01, y + 0.01);
        ctx.stroke();
      }
    };
    raf = requestAnimationFrame(frame);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} className="cosmos" aria-hidden="true" />;
}
