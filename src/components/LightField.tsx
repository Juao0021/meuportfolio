"use client";

import { useEffect, useRef } from "react";

/**
 * Detalhes de luz em partículas (canvas 2D, leve):
 * - "ring": anel de eclipse que se desenha conforme a rolagem do manifesto (lê o progresso de `.mpin`).
 * - "horizon": horizonte de luz com poeira subindo, para o fechamento da Home.
 * O cursor afasta os pontos de leve. Pausa fora da tela e respeita "reduzir movimento".
 */

type Mode = "ring" | "horizon";

function sprite(r: number, g: number, b: number) {
  const s = 32;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const x = c.getContext("2d")!;
  const grd = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0, `rgba(${r},${g},${b},1)`);
  grd.addColorStop(0.18, `rgba(${r},${g},${b},0.85)`);
  grd.addColorStop(0.45, `rgba(${r},${g},${b},0.18)`);
  grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = grd;
  x.fillRect(0, 0, s, s);
  return c;
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

export function LightField({ mode, className = "" }: { mode: Mode; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 700px)").matches;
    const sprites = [sprite(242, 236, 228), sprite(255, 168, 110), sprite(255, 107, 44)];

    const COUNT = mode === "ring" ? (small ? 560 : 1100) : small ? 700 : 1400;
    const DUST = mode === "horizon" ? (small ? 80 : 180) : 0;
    const ang = new Float32Array(COUNT), off = new Float32Array(COUNT), sz = new Float32Array(COUNT), al = new Float32Array(COUNT);
    const ox = new Float32Array(COUNT), oy = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      ang[i] = Math.random();
      const far = Math.random() < 0.18;
      off[i] = (Math.random() + Math.random() - 1) * (far ? 0.14 : 0.03);
      sz[i] = (far ? 3.5 : 5) + Math.random() * 6;
      al[i] = far ? 0.25 + Math.random() * 0.3 : 0.55 + Math.random() * 0.45;
    }
    // poeira do horizonte: [ângulo, vida, velocidade, tamanho]
    const dust = new Float32Array(DUST * 4);
    for (let i = 0; i < DUST; i++) {
      dust[i * 4] = Math.random();
      dust[i * 4 + 1] = Math.random();
      dust[i * 4 + 2] = 0.0012 + Math.random() * 0.0025;
      dust[i * 4 + 3] = 4 + Math.random() * 6;
    }

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      if (reduce) draw(performance.now());
    };

    const ptr = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
    };

    const progress = () => {
      if (mode !== "ring") return 1;
      const root = cv.closest<HTMLElement>(".mpin");
      if (!root) return 1;
      const r = root.getBoundingClientRect();
      const travel = Math.max(1, root.offsetHeight - window.innerHeight);
      return reduce ? 1 : Math.min(1, Math.max(0, -r.top / travel));
    };

    const t0 = performance.now();
    function draw(now: number) {
      if (!ctx || !w || !h) return;
      const t = (now - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const p = progress();
      const wide = w > 900;

      let cx: number, cy: number, R: number, a0: number, span: number, shown: number, lightA: number;
      if (mode === "ring") {
        cx = wide ? w * 0.68 : w * 0.5;
        cy = wide ? h * 0.5 : h * 0.3;
        R = Math.min(w, h) * (wide ? 0.34 : 0.3) * (0.86 + ease(p) * 0.22);
        a0 = -Math.PI / 2 + t * 0.03;
        span = Math.PI * 2;
        shown = 0.1 + 0.9 * ease(p * 1.15);
        lightA = Math.PI * 0.2;
      } else {
        R = Math.max(w * 0.8, 620);
        cx = w * 0.5;
        cy = h * 0.8 + R; // topo do arco a 80% da altura
        span = Math.min(Math.PI * 0.9, (w * 1.25) / R);
        a0 = -Math.PI / 2 - span / 2;
        shown = 1;
        lightA = -Math.PI / 2;
      }

      const headA = a0 + span * shown;
      for (let i = 0; i < COUNT; i++) {
        const f = ang[i];
        if (f > shown) continue;
        const a = a0 + span * f;
        const rr = R * (1 + off[i] + Math.sin(t * 0.6 + f * 40) * 0.004);
        let x = cx + Math.cos(a) * rr;
        let y = cy + Math.sin(a) * rr;
        // cursor afasta de leve
        const dx = x - ptr.x, dy = y - ptr.y, d2 = dx * dx + dy * dy;
        let tx = 0, ty = 0;
        if (d2 < 90 * 90) {
          const d = Math.sqrt(d2) + 0.001, k = (1 - d / 90) * 22;
          tx = (dx / d) * k; ty = (dy / d) * k;
        }
        ox[i] += (tx - ox[i]) * 0.12; oy[i] += (ty - oy[i]) * 0.12;
        x += ox[i]; y += oy[i];
        if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue;

        const lit = Math.max(0, Math.cos(a - lightA));
        const head = mode === "ring" && shown < 1 ? Math.max(0, 1 - Math.abs(a - headA) / 0.35) : 0;
        const tw = 0.8 + 0.2 * Math.sin(t * 2 + f * 90);
        const alpha = al[i] * (0.3 + 0.7 * lit) * tw + head * 0.7;
        if (alpha < 0.02) continue;
        const spr = head > 0.3 || lit > 0.75 ? sprites[2] : lit > 0.4 ? sprites[1] : sprites[0];
        const s = sz[i] * (1 + head * 0.8);
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.drawImage(spr, x - s / 2, y - s / 2, s, s);
      }

      // poeira subindo do horizonte
      for (let i = 0; i < DUST; i++) {
        const j = i * 4;
        if (!reduce) {
          dust[j + 1] += dust[j + 2];
          if (dust[j + 1] > 1) { dust[j + 1] = 0; dust[j] = Math.random(); }
        }
        const a = a0 + span * (0.15 + dust[j] * 0.7);
        const life = dust[j + 1];
        const x = cx + Math.cos(a) * R + Math.sin(t * 0.7 + i) * 6;
        const y = cy + Math.sin(a) * R - life * h * 0.55;
        ctx.globalAlpha = Math.sin(life * Math.PI) * 0.75 * Math.max(0.15, Math.cos(a - lightA));
        const s = dust[j + 3];
        ctx.drawImage(sprites[1], x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    let visible = false, raf = 0;
    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduce && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    if (!reduce) window.addEventListener("pointermove", onMove, { passive: true });
    else draw(performance.now());

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [mode]);

  return <canvas ref={ref} className={`lightfield lightfield--${mode} ${className}`} aria-hidden="true" />;
}
