"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";
import { A_PATH } from "@/lib/amark";

/**
 * Hero em partículas: milhares de pontos de luz montam o A da ALORA.
 * O cursor empurra as partículas (como gravidade), o clique/toque gera uma onda
 * que as espalha, e a rolagem dissolve o símbolo. Tudo volta ao lugar com mola.
 */

const VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  attribute float aEnergy;
  uniform float uPx;
  uniform float uFade;
  varying vec3 vColor;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    // partícula agitada fica mais quente e mais brilhante
    vColor = mix(aColor, vec3(1.0, 0.45, 0.12), clamp(aEnergy * 0.9, 0.0, 0.85));
    vA = aAlpha * uFade * (1.0 + aEnergy * 1.6);
    gl_PointSize = aSize * uPx * (1.0 + aEnergy * 0.8) * (250.0 / -mv.z);
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    float core = smoothstep(0.16, 0.0, d);
    float a = (glow * glow * 0.7 + core * 1.2) * vA;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

type Sample = { x: number; y: number; kind: 0 | 1 }; // 0 borda (brilho), 1 corpo laranja

/** Sorteia pontos sobre o A (corpo laranja + borda mais clara, que desenha as quinas). */
function sampleMark(count: number): Sample[] {
  const S = 8; // resolução do teste
  const c = document.createElement("canvas");
  c.width = c.height = 64 * S;
  const ctx = c.getContext("2d");
  if (!ctx) return [];
  ctx.scale(S, S);
  const path = new Path2D(A_PATH);
  ctx.lineWidth = 1.3;
  ctx.lineJoin = "miter";
  const out: Sample[] = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 40) {
    const x = Math.random() * 64, y = Math.random() * 64;
    const px = x * S, py = y * S;
    if (!ctx.isPointInPath(path, px, py)) continue;
    out.push({ x, y, kind: ctx.isPointInStroke(path, px, py) ? 0 : 1 });
  }
  return out;
}

export default function HeroParticles({ hint, hintTouch }: { hint?: string; hintTouch?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    const el = wrap.current;
    if (!el) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const small = window.matchMedia("(max-width: 700px)").matches;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const N_COUNT = small ? 3200 : 7000;
      const DUST = small ? 500 : 1400;
      const TOTAL = N_COUNT + DUST;

      const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.75);
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0x000000, 0);
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 1, 600);
      camera.position.set(0, 0, 100);
      const group = new THREE.Group();
      scene.add(group);

      // ---- dados por partícula ----
      const home = new Float32Array(TOTAL * 3);
      const pos = new Float32Array(TOTAL * 3);
      const vel = new Float32Array(TOTAL * 3);
      const dir = new Float32Array(TOTAL * 3); // direção de dispersão na rolagem
      const seed = new Float32Array(TOTAL);
      const color = new Float32Array(TOTAL * 3);
      const size = new Float32Array(TOTAL);
      const alpha = new Float32Array(TOTAL);
      const energy = new Float32Array(TOTAL);

      const samples = sampleMark(N_COUNT);
      const scale = 0.62; // unidades do mundo por unidade do SVG
      for (let i = 0; i < TOTAL; i++) {
        const i3 = i * 3;
        seed[i] = Math.random();
        let hx: number, hy: number, hz: number;
        if (i < samples.length) {
          const s = samples[i];
          hx = (s.x - 32) * scale;
          hy = -(s.y - 32) * scale;
          hz = (Math.random() - 0.5) * 3.2;
          if (s.kind === 1) {
            color.set([1.0, 0.36 + Math.random() * 0.16, 0.08 + Math.random() * 0.06], i3);
            size[i] = 0.9 + Math.random() * 0.9;
            alpha[i] = 0.75 + Math.random() * 0.25;
          } else {
            // borda: laranja claro, quase branco, para as quinas do A lerem bem
            const w = Math.random() * 0.12;
            color.set([1.0, 0.72 + w, 0.52 + w], i3);
            size[i] = 0.8 + Math.random() * 0.8;
            alpha[i] = 0.7 + Math.random() * 0.3;
          }
        } else {
          // poeira ao redor: dá profundidade e reage ao cursor também
          const r = 30 + Math.pow(Math.random(), 0.6) * 70;
          const a = Math.random() * Math.PI * 2;
          hx = Math.cos(a) * r * 1.4;
          hy = Math.sin(a) * r * 0.75;
          hz = -40 + Math.random() * 70;
          const warm = Math.random() < 0.22;
          color.set(warm ? [1.0, 0.5, 0.2] : [0.85, 0.83, 0.8], i3);
          size[i] = 0.5 + Math.random() * 0.9;
          alpha[i] = 0.12 + Math.random() * 0.3;
        }
        home[i3] = hx; home[i3 + 1] = hy; home[i3 + 2] = hz;
        // início: espalhadas longe, para montarem o A na entrada
        const ia = Math.random() * Math.PI * 2, ib = Math.acos(Math.random() * 2 - 1), ir = 60 + Math.random() * 90;
        const start = reduce
          ? [hx, hy, hz]
          : [Math.sin(ib) * Math.cos(ia) * ir, Math.sin(ib) * Math.sin(ia) * ir * 0.7, Math.cos(ib) * ir - 40];
        pos.set(start, i3);
        const dl = Math.hypot(hx, hy, hz + 0.001) || 1;
        dir[i3] = hx / dl + (Math.random() - 0.5) * 0.8;
        dir[i3 + 1] = hy / dl + (Math.random() - 0.5) * 0.8;
        dir[i3 + 2] = 0.6 + Math.random();
      }

      const geo = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
      const energyAttr = new THREE.BufferAttribute(energy, 1).setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute("position", posAttr);
      geo.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
      geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
      geo.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1));
      geo.setAttribute("aEnergy", energyAttr);
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 400);

      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: { uPx: { value: dpr }, uFade: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      group.add(new THREE.Points(geo, mat));

      // ---- layout: A à direita no desktop, em cima no mobile ----
      let fit = 1;
      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
        const vw = vh * camera.aspect;
        const wide = w > 1000 && w / h > 1.15;
        if (wide) {
          fit = Math.min((vh * 0.74) / 40, (vw * 0.43) / 40);
          group.position.set(vw * 0.21, -vh * 0.02, 0);
        } else {
          fit = Math.min((vh * 0.4) / 40, (vw * 0.74) / 40);
          group.position.set(0, vh * 0.2, 0);
        }
        group.scale.setScalar(fit);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      // ---- ponteiro ----
      const mouse = { cx: 0, cy: 0, nx: 0, ny: 0, sx: 0, sy: 0, active: false };
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mouse.cx = e.clientX; mouse.cy = e.clientY;
        mouse.nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        mouse.ny = -((e.clientY - r.top) / r.height) * 2 + 1;
        mouse.active = e.clientY >= r.top && e.clientY <= r.bottom;
      };
      const onLeave = () => { mouse.active = false; };
      let burst = 0;
      const onDown = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom) return;
        const t = e.target as Element | null;
        if (t?.closest?.("a, button")) return;
        onMove(e);
        mouse.active = true;
        burst = 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.addEventListener("pointerleave", onLeave);

      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "80px" });
      io.observe(el);

      const ray = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const plane = new THREE.Plane();
      const normal = new THREE.Vector3();
      const hit = new THREE.Vector3();
      const local = new THREE.Vector3(9999, 9999, 0);
      let hasLocal = false;

      const t0 = performance.now();
      let last = t0;

      const step = (now: number) => {
        // passo fixo: em máquina lenta roda sub-passos para a física não "atrasar"
        const raw = Math.min(8, Math.max(0.25, (now - last) / 16.667));
        last = now;
        const subs = Math.ceil(raw / 1.5);
        const dt = raw / subs;
        const t = (now - t0) / 1000;
        const intro = reduce ? 1 : Math.min(1, t / 2.6);
        const scroll = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9)));

        // leve rotação 3D seguindo o cursor
        mouse.sx += (mouse.nx - mouse.sx) * 0.05 * dt;
        mouse.sy += (mouse.ny - mouse.sy) * 0.05 * dt;
        group.rotation.y = mouse.sx * 0.28 + Math.sin(t * 0.25) * 0.05;
        group.rotation.x = -mouse.sy * 0.14 + scroll * 0.35;
        group.updateMatrixWorld();

        // ponto do cursor no plano do A, em coordenadas locais
        hasLocal = false;
        if (mouse.active) {
          ndc.set(mouse.nx, mouse.ny);
          ray.setFromCamera(ndc, camera);
          normal.set(0, 0, 1).applyQuaternion(group.quaternion);
          plane.setFromNormalAndCoplanarPoint(normal, group.position);
          if (ray.ray.intersectPlane(plane, hit)) {
            local.copy(hit);
            group.worldToLocal(local);
            hasLocal = true;
          }
        }

        const k = (0.006 + intro * intro * 0.03) * dt;
        const damp = Math.pow(0.88, dt);
        const R = 9, R2 = R * R;
        const push = 1.15 * dt;
        const bR = 26, bR2 = bR * bR;
        const spread = scroll * 34;
        const mx = local.x, my = local.y;
        const settle = reduce ? 0 : Math.min(1, Math.max(0, (t - 3) / 1.5)); // brilho de agitação só depois de montar

        for (let sub = 0; sub < subs; sub++) {
        for (let i = 0; i < TOTAL; i++) {
          const i3 = i * 3;
          const s = seed[i];
          const isDust = i >= N_COUNT;
          const wob = isDust ? 2.4 : 0.22;
          const tx = home[i3] + dir[i3] * spread + Math.sin(t * 0.5 + s * 40) * wob;
          const ty = home[i3 + 1] + dir[i3 + 1] * spread + Math.cos(t * 0.43 + s * 30) * wob;
          const tz = home[i3 + 2] + dir[i3 + 2] * spread * 1.4;
          const px = pos[i3], py = pos[i3 + 1], pz = pos[i3 + 2];
          let vx = vel[i3] + (tx - px) * k;
          let vy = vel[i3 + 1] + (ty - py) * k;
          let vz = vel[i3 + 2] + (tz - pz) * k;

          if (hasLocal) {
            const dx = px - mx, dy = py - my;
            const d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              const d = Math.sqrt(d2) + 0.0001;
              const f = (1 - d / R) * (1 - d / R) * push;
              vx += (dx / d) * f;
              vy += (dy / d) * f;
              vz += (s - 0.35) * f * 1.4; // empurra também em profundidade
            }
            if (burst === 1 && sub === 0 && d2 < bR2) {
              const d = Math.sqrt(d2) + 0.0001;
              const f = (1 - d / bR) * (2.6 + s * 4);
              vx += (dx / d) * f;
              vy += (dy / d) * f;
              vz += (s - 0.3) * f * 1.6;
            }
          }

          vx *= damp; vy *= damp; vz *= damp;
          vel[i3] = vx; vel[i3 + 1] = vy; vel[i3 + 2] = vz;
          pos[i3] = px + vx * dt;
          pos[i3 + 1] = py + vy * dt;
          pos[i3 + 2] = pz + vz * dt;
          const sp = Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
          const target = settle * Math.min(1, Math.max(0, sp - 0.35) * 0.45);
          energy[i] += (target - energy[i]) * 0.2 * dt;
        }
        }
        if (burst === 1) burst = 0;

        posAttr.needsUpdate = true;
        energyAttr.needsUpdate = true;
        const appear = reduce ? 1 : 0.35 + 0.65 * Math.min(1, t / 0.8);
        mat.uniforms.uFade.value = appear * (1 - scroll * 0.85);
        renderer.render(scene, camera);
      };

      // máquina lenta: baixa a resolução
      let ema = 16, frames = 0, lowered = false, raf = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) { last = now; return; }
        ema += (Math.min(100, now - last) - ema) * 0.05;
        if (!lowered && ++frames > 120 && ema > 24) {
          lowered = true;
          renderer.setPixelRatio(1);
          mat.uniforms.uPx.value = 1;
          resize();
        }
        step(now);
      };

      if (reduce) {
        step(performance.now());
      } else {
        raf = requestAnimationFrame(frame);
      }
      requestAnimationFrame(() => !disposed && setReady(true));

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onDown);
        document.removeEventListener("pointerleave", onLeave);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div ref={wrap} className={`hero__canvas hero__canvas--particles${ready ? " is-ready" : ""}`} aria-hidden="true">
      <div className="hero__glow" />
      <div className="hero__poster">
        <Mark id="hero" />
      </div>
      {hint && (
        <span className="hero__hint">
          <i />
          <span className="hero__hint-mouse">{hint}</span>
          <span className="hero__hint-touch">{hintTouch ?? hint}</span>
        </span>
      )}
    </div>
  );
}
