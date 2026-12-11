"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// Ruído determinístico (sem dependências) para terreno e estrelas.
function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function ridged(x: number, y: number) {
  let sum = 0, amp = 0.55, f = 1;
  for (let i = 0; i < 5; i++) {
    const n = 1 - Math.abs(noise(x * f, y * f) * 2 - 1);
    sum += n * n * amp;
    f *= 2.07;
    amp *= 0.5;
  }
  return sum;
}

const PLANET_VERT = /* glsl */ `
  varying vec3 vN; varying vec3 vP;
  void main() {
    vN = normalize(normalMatrix * normal);
    vP = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const PLANET_FRAG = /* glsl */ `
  uniform vec3 uLight;
  varying vec3 vN; varying vec3 vP;
  float h(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float n3(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n3(p); p *= 2.1; a *= 0.5; } return s; }
  void main() {
    vec3 p = normalize(vP) * 3.2;
    float t = fbm(p);
    float craters = smoothstep(0.62, 0.7, fbm(p * 2.3 + 4.0));
    float albedo = 0.3 + t * 0.34 - craters * 0.05;
    float d = max(dot(normalize(vN), normalize(uLight)), 0.0);
    float rim = pow(1.0 - max(dot(normalize(vN), vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
    vec3 col = vec3(albedo) * (0.02 + pow(d, 1.5) * 1.45);
    col += vec3(1.0, 0.92, 0.85) * rim * d * 0.25;
    col = min(col, vec3(0.82));
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Partículas em órbita ao redor do N: posição calculada na GPU a partir do tempo.
const HALO_VERT = /* glsl */ `
  attribute float aRad; attribute float aAng; attribute float aSpd; attribute float aY; attribute float aSize; attribute float aSeed; attribute float aWarm;
  uniform float uTime; uniform float uIntro; uniform float uSpread; uniform float uPx; uniform vec3 uM; uniform float uPush; uniform float uBurst;
  varying float vA; varying float vWarm;
  void main() {
    float t = uTime;
    float ang = aAng + t * aSpd;
    float rad = aRad * uSpread * (1.0 + (1.0 - uIntro) * 0.9);
    // sobe devagar e recomeça embaixo, com fade nas pontas
    float rise = fract(aSeed + t * 0.04 * (0.5 + abs(aSpd) * 3.0));
    float y = (rise - 0.5) * 150.0 + aY * 0.35 + sin(t * 0.5 + aSeed * 40.0) * 2.5;
    vec3 pos = vec3(cos(ang) * rad, y, sin(ang) * rad * 0.85);
    // o ponteiro empurra as partículas; o clique faz uma onda que as espalha e volta
    vec3 dm = pos - uM;
    float dd = length(dm);
    pos += normalize(dm + 0.001) * smoothstep(58.0, 0.0, dd) * 30.0 * uPush;
    pos += normalize(pos + 0.001) * uBurst * (16.0 + aSeed * 46.0);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float edge = smoothstep(0.0, 0.14, rise) * (1.0 - smoothstep(0.82, 1.0, rise));
    float tw = 0.65 + 0.35 * sin(t * (1.2 + aSeed * 3.0) + aSeed * 90.0);
    vA = edge * tw * uIntro;
    vWarm = aWarm;
    gl_PointSize = aSize * uPx * (270.0 / -mv.z);
  }
`;
const HALO_FRAG = /* glsl */ `
  varying float vA; varying float vWarm;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.2, 0.0, d);
    float a = (pow(smoothstep(0.5, 0.0, d), 1.4) * 0.8 + core * 0.9) * vA;
    if (a < 0.01) discard;
    vec3 col = mix(vec3(1.0, 0.93, 0.86), vec3(1.0, 0.42, 0.12), vWarm) * (1.5 + vWarm * 1.2);
    gl_FragColor = vec4(col * a, a);
  }
`;

export default function HeroSymbol() {
  const wrap = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    const el = wrap.current;
    if (!el) return;

    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!gl) return;

    (async () => {
      const THREE = await import("three");
      const small = window.matchMedia("(max-width: 700px)").matches;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
        import("three/addons/postprocessing/EffectComposer.js"),
        import("three/addons/postprocessing/RenderPass.js"),
        import("three/addons/postprocessing/UnrealBloomPass.js"),
        import("three/addons/postprocessing/OutputPass.js"),
      ]);
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.4));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
      el.appendChild(renderer.domElement);

      const disposables: { dispose: () => void }[] = [];
      const keep = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

      const BG = 0x050506;
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(BG);
      scene.fog = new THREE.Fog(BG, 420, 1250);

      // Ambiente próprio: estúdio escuro com faixas de luz brancas e laranja (reflexos do metal).
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x1c1c22);
      const panel = (color: number, w: number, h: number, pos: [number, number, number], rot: [number, number, number]) => {
        const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), keep(new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })));
        m.position.set(...pos);
        m.rotation.set(...rot);
        envScene.add(m);
      };
      panel(0xffffff, 26, 5, [0, 10, 0], [Math.PI / 2, 0, 0]);
      panel(0xe8e8f0, 1.6, 16, [-11, 2, 2], [0, Math.PI / 2, 0]);
      panel(0x5c5c66, 18, 14, [-11.5, 0, -4], [0, Math.PI / 2, 0]);
      panel(0x9a9aa4, 1.2, 16, [11, 1, 4], [0, -Math.PI / 2, 0]);
      panel(0xff6a24, 2.4, 14, [11, -1, -3], [0, -Math.PI / 2, 0]);
      panel(0xff4d12, 18, 2, [0, -8, 0], [-Math.PI / 2, 0, 0]);
      panel(0x5a5a64, 34, 16, [0, 2, 12], [0, Math.PI, 0]);
      panel(0xcfcfd8, 30, 0.7, [0, 3.2, 11.6], [0, Math.PI, 0]);
      panel(0x8c8c96, 30, 0.5, [0, 0.4, 11.6], [0, Math.PI, 0]);
      panel(0xffffff, 0.6, 20, [5, 0, 11.4], [0, Math.PI, 0]);
      panel(0xffffff, 30, 2.2, [0, -1.5, 11.5], [-0.15, Math.PI, 0]);
      panel(0xd8d8e0, 26, 1.4, [0, 5, 11.6], [0.2, Math.PI, 0]);
      panel(0xffffff, 1, 20, [-7, 0, 11.4], [0, Math.PI, 0]);
      panel(0xff7a3a, 10, 0.8, [2, -4.5, 11], [0, Math.PI, 0]);
      panel(0x8a8a94, 10, 4, [0, 3, -11], [0, 0, 0]);
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(envScene, 0.02).texture;
      scene.environment = envTex;

      const camera = new THREE.PerspectiveCamera(30, 1, 1, 3000);
      const target = new THREE.Vector3(0, 48, 0);

      // ---------- Símbolo: fita plana dobrada em N ----------
      // Uma tira (laranja de um lado, cromo do outro) sobe na haste esquerda, dobra sobre si
      // e desce na diagonal mostrando o verso cromado, dobra de novo e sobe na haste direita.
      const LX = 24, LH = 26, WS = 19, FR = 4.6;
      const uB = new THREE.Vector2(2 * LX, -2 * LH).normalize();
      const c1 = new THREE.Vector2(0, 1).add(uB).normalize();
      const m1 = new THREE.Vector2(-c1.y, c1.x);
      type Fold = { o: InstanceType<typeof THREE.Vector2>; c: InstanceType<typeof THREE.Vector2>; m: InstanceType<typeof THREE.Vector2>; r: number; sg: number };
      const wrap = (f: Fold, x: number, y: number, z: number, beyond: boolean): [number, number, number] => {
        const dx = x - f.o.x, dy = y - f.o.y;
        const a = dx * f.c.x + dy * f.c.y;
        const b = dx * f.m.x + dy * f.m.y;
        if (!beyond && b <= 0) return [x, y, z];
        if (!beyond && b < Math.PI * f.r) {
          const px = f.o.x + a * f.c.x + f.r * Math.sin(b / f.r) * f.m.x;
          const py = f.o.y + a * f.c.y + f.r * Math.sin(b / f.r) * f.m.y;
          return [px, py, f.sg * (f.r - f.r * Math.cos(b / f.r))];
        }
        // rotação de 180° em torno do eixo da dobra
        const bb = Math.PI * f.r - b;
        return [f.o.x + a * f.c.x + bb * f.m.x, f.o.y + a * f.c.y + bb * f.m.y, f.sg * 2 * f.r - z];
      };
      const F1: Fold = { o: new THREE.Vector2(-LX, LH - 2), c: c1, m: m1, r: FR, sg: 1 };
      // ponto da segunda dobra, no papel: onde a diagonal dobrada chega em x = +LX
      const worldX = (py: number) => wrap(F1, -LX, py, 0, true)[0];
      const y0 = 60, y1 = 120;
      const pyStar = y0 + ((LX - worldX(y0)) * (y1 - y0)) / (worldX(y1) - worldX(y0));
      const F2: Fold = { o: new THREE.Vector2(-LX, pyStar), c: c1, m: m1, r: FR, sg: 1 };
      const bOf = (fd: Fold, x: number, y: number) => (x - fd.o.x) * fd.m.x + (y - fd.o.y) * fd.m.y;
      // terceira dobra: no topo da haste direita a fita volta por trás, em diagonal
      const uD = new THREE.Vector2(-2 * LX, -2 * LH).normalize();
      const c3 = new THREE.Vector2(0, 1).add(uD).normalize();
      const m3 = new THREE.Vector2(-c3.y, c3.x);
      if (m3.y < 0) m3.negate();
      const y3 = pyStar + (Math.PI * FR) / m1.y + 2 * LH - 3;
      const F3: Fold = { o: new THREE.Vector2(-LX, y3), c: c3, m: m3, r: FR, sg: -1 };
      const fold = (x: number, y: number): [number, number, number] => {
        if (bOf(F1, x, y) < Math.PI * F1.r) return wrap(F1, x, y, 0, false);
        if (bOf(F2, x, y) < Math.PI * F2.r) {
          const p2 = wrap(F2, x, y, 0, false);
          return wrap(F1, p2[0], p2[1], p2[2], true);
        }
        const p3 = wrap(F3, x, y, 0, false);
        const p2 = wrap(F2, p3[0], p3[1], p3[2], true);
        return wrap(F1, p2[0], p2[1], p2[2], true);
      };
      const yEnd = y3 + (Math.PI * FR) / m3.y + 34;
      const ribbonGeo = (() => {
        const ACROSS = 8, ALONG = small ? 520 : 900;
        const y = (k: number) => -LH + ((yEnd + LH) * k) / ALONG;
        const pos: number[] = [], uv: number[] = [], idx: number[] = [];
        for (let k = 0; k <= ALONG; k++) {
          for (let q = 0; q <= ACROSS; q++) {
            const x = -LX - WS / 2 + (WS * q) / ACROSS;
            pos.push(...fold(x, y(k)));
            uv.push(q / ACROSS, k / ALONG);
          }
        }
        for (let k = 0; k < ALONG; k++) {
          for (let q = 0; q < ACROSS; q++) {
            const a = k * (ACROSS + 1) + q, b = a + 1, c = a + ACROSS + 1, d = c + 1;
            idx.push(a, b, c, b, d, c);
          }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        g.computeBoundingBox();
        const ctr = new THREE.Vector3();
        g.boundingBox!.getCenter(ctr);
        g.translate(-ctr.x, -ctr.y, -ctr.z);
        return keep(g);
      })();
      const chromeMat = keep(new THREE.MeshPhysicalMaterial({ color: 0xb4b4be, metalness: 1, roughness: 0.09, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.4, side: THREE.BackSide }));
      const total = yEnd + LH;
      const vf1 = (LH - 2 + LH + (Math.PI * FR) / (2 * m1.y)) / total;
      const vf2 = (pyStar + LH + (Math.PI * FR) / (2 * m1.y)) / total;
      const ec = document.createElement("canvas");
      ec.width = 8;
      ec.height = 512;
      const e2d = ec.getContext("2d")!;
      for (let py = 0; py < 512; py++) {
        const v = 1 - py / 511;
        const g = (c: number, wd: number) => Math.exp(-(((v - c) / wd) ** 2));
        const k = Math.min(1, 0.16 + 0.95 * g(vf1, 0.13) + 0.95 * g(vf2, 0.13) + 0.25 * g(vf1, 0.35) + 0.25 * g(vf2, 0.35));
        for (let px = 0; px < 8; px++) {
          const across = 1 - Math.abs(px / 7 - 0.5) * 0.7;
          const l = Math.round(255 * k * across);
          e2d.fillStyle = `rgb(${l},${l},${l})`;
          e2d.fillRect(px, py, 1, 1);
        }
      }
      const emberTex = keep(new THREE.CanvasTexture(ec));
      emberTex.colorSpace = THREE.SRGBColorSpace;
      const emberMat = keep(new THREE.MeshPhysicalMaterial({ color: 0x8a2a08, metalness: 0.7, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, emissive: new THREE.Color(0xff4208), emissiveIntensity: 1.7, emissiveMap: emberTex, envMapIntensity: 2, side: THREE.FrontSide }));

      // Anel orbital e esferas
      const ringGeo = keep(new THREE.TorusGeometry(52, 0.36, 12, 220));
      const ringMat = keep(new THREE.MeshStandardMaterial({ color: 0xc8c8d0, metalness: 1, roughness: 0.18, envMapIntensity: 2.5, emissive: new THREE.Color(0xff6a24), emissiveIntensity: 0.12 }));
      const orbGeo = keep(new THREE.SphereGeometry(3.6, 40, 24));
      const orbMat = keep(new THREE.MeshPhysicalMaterial({ color: 0xff6a24, metalness: 0.3, roughness: 0.12, clearcoat: 1, emissive: new THREE.Color(0xff5a14), emissiveIntensity: 0.55 }));
      const moonGeo = keep(new THREE.SphereGeometry(1.8, 24, 16));
      const moonMat = keep(new THREE.MeshStandardMaterial({ color: 0x1a1a1d, metalness: 0.5, roughness: 0.55, envMapIntensity: 0.4 }));

      // Plataforma
      const platGeo = keep(new THREE.CylinderGeometry(50, 52, 4, 96));
      const plat2Geo = keep(new THREE.CylinderGeometry(42, 43, 2.4, 96));
      const platMat = keep(new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, metalness: 1, roughness: 0.34, envMapIntensity: 0.45 }));
      const glowRingGeo = keep(new THREE.TorusGeometry(50.6, 0.45, 8, 160));
      const glowRing2Geo = keep(new THREE.TorusGeometry(42.4, 0.3, 8, 160));
      const glowMat = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6a24).multiplyScalar(2.2) }));

      // Partículas ao redor do símbolo
      const HN = small ? 600 : 1500;
      const hAttr = (n: number) => new Float32Array(n);
      const aRad = hAttr(HN), aAng = hAttr(HN), aSpd = hAttr(HN), aY = hAttr(HN), aSize = hAttr(HN), aSeed = hAttr(HN), aWarm = hAttr(HN);
      for (let i = 0; i < HN; i++) {
        const r1 = hash(i, 11), r2 = hash(i, 12), r3 = hash(i, 13), r4 = hash(i, 14), r5 = hash(i, 15);
        aRad[i] = 34 + Math.pow(r1, 1.4) * 58;               // mais perto do N que longe
        aAng[i] = r2 * Math.PI * 2;
        aSpd[i] = (0.16 + r3 * 0.44) * (r4 < 0.5 ? 1 : -1) * (60 / aRad[i]);
        aY[i] = (r5 - 0.5) * 120;
        aSize[i] = 2.2 + Math.pow(hash(i, 16), 2.4) * 6.5;
        aSeed[i] = hash(i, 17);
        aWarm[i] = hash(i, 18) < 0.55 ? 1 : 0;
      }
      const haloGeo = keep(new THREE.BufferGeometry());
      haloGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(HN * 3), 3));
      (["aRad", "aAng", "aSpd", "aY", "aSize", "aSeed", "aWarm"] as const).forEach((k, idx) =>
        haloGeo.setAttribute(k, new THREE.BufferAttribute([aRad, aAng, aSpd, aY, aSize, aSeed, aWarm][idx], 1)));
      const haloMat = keep(new THREE.ShaderMaterial({
        vertexShader: HALO_VERT, fragmentShader: HALO_FRAG,
        uniforms: { uTime: { value: 0 }, uIntro: { value: 0 }, uSpread: { value: 1 }, uPx: { value: renderer.getPixelRatio() }, uM: { value: new THREE.Vector3(999, 999, 999) }, uPush: { value: 0 }, uBurst: { value: 0 } },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));

      type Rig = { halo: InstanceType<typeof THREE.Points>; root: InstanceType<typeof THREE.Group>; symbol: InstanceType<typeof THREE.Group>; orbit: InstanceType<typeof THREE.Group>; orb: InstanceType<typeof THREE.Mesh>; moon: InstanceType<typeof THREE.Mesh> };
      const buildRig = (): Rig => {
        const root = new THREE.Group();
        const symbol = new THREE.Group();
        symbol.add(new THREE.Mesh(ribbonGeo, emberMat), new THREE.Mesh(ribbonGeo, chromeMat));
        symbol.position.copy(target);
        const orbit = new THREE.Group();
        orbit.position.copy(target);
        orbit.rotation.set(1.18, 0.2, -0.32);
        orbit.add(new THREE.Mesh(ringGeo, ringMat));
        const orb = new THREE.Mesh(orbGeo, orbMat);
        const moon = new THREE.Mesh(moonGeo, moonMat);
        orbit.add(orb, moon);
        const p1 = new THREE.Mesh(platGeo, platMat);
        p1.position.y = 2;
        const p2 = new THREE.Mesh(plat2Geo, platMat);
        p2.position.y = 5.2;
        const g1 = new THREE.Mesh(glowRingGeo, glowMat);
        g1.rotation.x = Math.PI / 2;
        g1.position.y = 4;
        const g2 = new THREE.Mesh(glowRing2Geo, glowMat);
        g2.rotation.x = Math.PI / 2;
        g2.position.y = 6.4;
        const halo = new THREE.Points(haloGeo, haloMat);
        halo.position.copy(target);
        halo.frustumCulled = false;
        root.add(symbol, orbit, halo, p1, p2, g1, g2);
        return { halo, root, symbol, orbit, orb, moon };
      };
      const rig = buildRig();
      const mirror = buildRig();
      mirror.root.scale.y = -1;
      scene.add(rig.root, mirror.root);

      // ---------- Água escura (reflexo) ----------
      const water = new THREE.Mesh(
        keep(new THREE.PlaneGeometry(2600, 1600)),
        keep(new THREE.MeshStandardMaterial({ color: 0x030304, metalness: 0.6, roughness: 0.4, envMapIntensity: 0.15, transparent: true, opacity: 0.86 })),
      );
      water.rotation.x = -Math.PI / 2;
      water.position.set(0, 0.05, -400);
      scene.add(water);

      // Brilho laranja sobre a água, sob a plataforma
      const gc = document.createElement("canvas");
      gc.width = gc.height = 128;
      const g2d = gc.getContext("2d")!;
      const grad = g2d.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "rgba(255,110,40,0.45)");
      grad.addColorStop(0.35, "rgba(255,90,20,0.12)");
      grad.addColorStop(1, "rgba(255,90,20,0)");
      g2d.fillStyle = grad;
      g2d.fillRect(0, 0, 128, 128);
      const glowTex = keep(new THREE.CanvasTexture(gc));
      const pool = new THREE.Mesh(
        keep(new THREE.PlaneGeometry(1, 1)),
        keep(new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })),
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.y = 0.3;
      pool.scale.set(260, 90, 1);
      scene.add(pool);

      // ---------- Montanhas rochosas ----------
      const seg = small ? [110, 60] : [220, 120];
      const terrainGeo = keep(new THREE.PlaneGeometry(1800, 900, seg[0], seg[1]));
      terrainGeo.rotateX(-Math.PI / 2);
      const tp = terrainGeo.attributes.position;
      for (let i = 0; i < tp.count; i++) {
        const x = tp.getX(i), z = tp.getZ(i);
        const side = smooth(120, 330, Math.abs(x));
        const back = smooth(-260, -620, z);
        const near = smooth(80, 0, z) * 0.6;
        const mask = Math.max(side * (0.55 + near), back * 0.9);
        const r = ridged(x * 0.006 + 11, z * 0.006 - 3);
        // Centro afundado (fica sob a água e não cobre o reflexo); bordas sobem em rocha.
        const m2 = smooth(0.02, 0.3, mask);
        const y = -170 * (1 - m2) + m2 * (mask * r * 220 - 22);
        tp.setY(i, y);
      }
      terrainGeo.computeVertexNormals();
      const terrain = new THREE.Mesh(terrainGeo, keep(new THREE.MeshStandardMaterial({ color: 0x2c2c31, roughness: 0.78, metalness: 0.2, flatShading: true, envMapIntensity: 0.35 })));
      terrain.position.z = -250;
      scene.add(terrain);

      // ---------- Planeta ----------
      const planet = new THREE.Mesh(
        keep(new THREE.SphereGeometry(330, small ? 64 : 112, small ? 48 : 80)),
        keep(new THREE.ShaderMaterial({ vertexShader: PLANET_VERT, fragmentShader: PLANET_FRAG, uniforms: { uLight: { value: new THREE.Vector3(1, 0.1, 0.42) } } })),
      );
      planet.position.set(330, 380, -1150);
      scene.add(planet);

      // ---------- Estrelas ----------
      const starCount = small ? 260 : 520;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const a = hash(i, 1) * Math.PI * 2;
        const e = 0.08 + hash(i, 2) * 0.8;
        starPos.set([Math.cos(a) * Math.cos(e) * 1700, Math.sin(e) * 1700, -Math.abs(Math.sin(a)) * 1700 - 200], i * 3);
      }
      const starGeo = keep(new THREE.BufferGeometry());
      starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
      const stars = new THREE.Points(starGeo, keep(new THREE.PointsMaterial({ color: 0x9a9aa2, size: 1.3, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 })));
      scene.add(stars);

      // ---------- Luzes ----------
      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(-120, 200, 180);
      const rim = new THREE.DirectionalLight(0xe4e6f0, 2.6);
      rim.position.set(320, 160, -120);
      const fire = new THREE.PointLight(0xff6a24, 500, 420, 1.7);
      fire.position.set(0, 26, 60);
      const sky = new THREE.HemisphereLight(0x30303a, 0x000000, 0.6);
      scene.add(key, rim, fire, sky);

      // ---------- Pós-processamento ----------
      const composer = keep(new EffectComposer(renderer));
      composer.addPass(new RenderPass(scene, camera));
      const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), small ? 0.45 : 0.6, 0.5, 0.9);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());

      let baseZ = 260, baseY = 30;
      const resize = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        const aspect = w / h;
        renderer.setSize(w, h, false);
        composer.setSize(w, h);
        camera.aspect = aspect;
        // Retrato: afasta a câmera para caber o símbolo; paisagem: desloca a cena para a direita.
        baseZ = 270 * Math.pow(Math.max(1, 1.05 / aspect), 0.8);
        baseY = 30;
        const wide = aspect > 1.15;
        const dx = wide ? -w * 0.17 : 0;
        const dy = wide ? 0 : h * 0.15;
        camera.setViewOffset(w, h, dx, dy, w, h);
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(() => {
        resize();
        if (reduce) draw(0);
      });
      ro.observe(el);
      resize();

      const mouse = { x: 0, y: 0, tx: 0, ty: 0, cx: -1, cy: -1, seen: false };
      let burst = 0;
      const onMove = (e: PointerEvent) => {
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
        mouse.cx = e.clientX;
        mouse.cy = e.clientY;
        mouse.seen = true;
      };
      const onDown = (e: PointerEvent) => {
        if (window.scrollY > window.innerHeight * 0.85) return;
        if ((e.target as Element | null)?.closest?.("a, button, input, textarea, select, summary")) return;
        burst = 1;
      };
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointermove", onMove, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
      io.observe(el);

      const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);
      const apply = (r: Rig, t: number, intro: number, scroll: number) => {
        r.symbol.rotation.y = 0.5 + (1 - intro) * -1.1 + Math.sin(t * 0.28) * 0.14 + mouse.x * 0.24 + scroll * 0.8;
        r.symbol.rotation.x = -0.22 + Math.sin(t * 0.21) * 0.05 + mouse.y * 0.1;
        r.symbol.rotation.z = -0.14;
        r.symbol.position.y = target.y + Math.sin(t * 0.7) * 1.4;
        r.symbol.scale.setScalar((0.86 + intro * 0.14) * 1.12);
        r.orbit.rotation.z = -0.32 + t * 0.05;
        r.halo.rotation.set(-0.2 + mouse.y * 0.08, mouse.x * 0.18, -0.14);
        r.halo.position.y = target.y + Math.sin(t * 0.7) * 1.4;
        const a = t * 0.42;
        r.orb.position.set(Math.cos(a) * 52, Math.sin(a) * 52, 0);
        r.moon.position.set(Math.cos(a + 2.6) * 52, Math.sin(a + 2.6) * 52, 0);
      };

      const ray = new THREE.Raycaster();
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -target.z);
      const hit = new THREE.Vector3();
      const ndc = new THREE.Vector2();

      const start = performance.now();
      let raf = 0;
      function draw(now: number) {
        const t = reduce ? 4 : (now - start) / 1000;
        const intro = reduce ? 1 : ease((t - 0.2) / 2.4);
        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;
        const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
        // ponto do mouse no plano do N (em coordenadas locais das partículas)
        const rc = (el as HTMLDivElement).getBoundingClientRect();
        const inside = mouse.seen && mouse.cy >= rc.top && mouse.cy <= rc.bottom;
        haloMat.uniforms.uPush.value += ((inside ? 1 : 0) - haloMat.uniforms.uPush.value) * 0.08;
        if (inside) {
          ndc.set(((mouse.cx - rc.left) / rc.width) * 2 - 1, -((mouse.cy - rc.top) / rc.height) * 2 + 1);
          ray.setFromCamera(ndc, camera);
          if (ray.ray.intersectPlane(plane, hit)) {
            rig.halo.updateWorldMatrix(true, false);
            rig.halo.worldToLocal(hit);
            haloMat.uniforms.uM.value.lerp(hit, 0.25);
          }
        }
        if (burst > 0) burst = Math.max(0, burst - 0.016 / 1.5);
        haloMat.uniforms.uBurst.value = burst > 0 ? Math.sin(Math.PI * (1 - burst)) * 0.9 : 0;
        haloMat.uniforms.uTime.value = t;
        haloMat.uniforms.uIntro.value = intro;
        haloMat.uniforms.uSpread.value = 1 + scroll * 0.5;
        apply(rig, t, intro, scroll);
        apply(mirror, t, intro, scroll);
        camera.position.set(mouse.x * 14, baseY - mouse.y * 6 + scroll * 26, baseZ + (1 - intro) * 40);
        camera.lookAt(target.x, target.y - 2 + scroll * 10, 0);
        planet.rotation.y = t * 0.01;
        stars.rotation.y = mouse.x * 0.02;
        fire.intensity = 500 * (0.92 + Math.sin(t * 1.3) * 0.08);
        composer.render();
      }
      let ema = 16, lastT = 0, frames = 0, lowered = false;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) { lastT = 0; return; }
        if (lastT) { ema += (Math.min(100, now - lastT) - ema) * 0.05; frames++; }
        lastT = now;
        // Máquina lenta: baixa a resolução para manter a rolagem fluida.
        if (!lowered && frames > 150 && ema > 26) {
          lowered = true;
          renderer.setPixelRatio(1);
          composer.setPixelRatio(1);
          haloMat.uniforms.uPx.value = 1;
          resize();
        }
        draw(now);
      };

      if (reduce) draw(0);
      else raf = requestAnimationFrame(frame);
      requestAnimationFrame(() => !disposed && setReady(true));

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onDown);
        disposables.forEach((d) => d.dispose());
        bloom.dispose();
        envTex.dispose();
        pmrem.dispose();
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
    <div ref={wrap} className={`hero__canvas${ready ? " is-ready" : ""}`} aria-hidden="true">
      <div className="hero__poster">
        <Mark id="hero" />
      </div>
    </div>
  );
}
