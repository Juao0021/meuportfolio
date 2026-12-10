"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";

type V2 = [number, number];

// Mesma geometria do monograma 2D (viewBox 64), convertida para o espaço 3D (y para cima, centralizado).
const toV = ([x, y]: V2): V2 => [x - 32, 32 - y];
const LEFT: V2[] = [[7, 59], [7, 12], [17, 5], [17, 59]];
const RIGHT: V2[] = [[43, 5], [53, 5], [53, 53], [43, 60]];

const lerp = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Diagonal subdividida ao longo do comprimento para poder "entrelaçar" em profundidade. */
function diagonalPoints(n = 28): V2[] {
  const a: V2 = [7, 14], b: V2 = [19, 14], c: V2 = [57, 59], d: V2 = [45, 59];
  const right: V2[] = [], left: V2[] = [];
  for (let i = 0; i <= n; i++) right.push(lerp(b, c, i / n));
  for (let i = 0; i <= n; i++) left.push(lerp(d, a, i / n));
  return [a, ...right, ...left.slice(0, -1)];
}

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
    float albedo = 0.16 + t * 0.32 - craters * 0.08;
    float d = max(dot(normalize(vN), normalize(uLight)), 0.0);
    float rim = pow(1.0 - max(dot(normalize(vN), vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
    vec3 col = vec3(albedo) * (0.07 + d * 1.25);
    col += vec3(1.0, 0.5, 0.25) * rim * d * 0.35;
    gl_FragColor = vec4(col, 1.0);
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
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
      envScene.background = new THREE.Color(0x15151a);
      const panel = (color: number, w: number, h: number, pos: [number, number, number], rot: [number, number, number]) => {
        const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), keep(new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })));
        m.position.set(...pos);
        m.rotation.set(...rot);
        envScene.add(m);
      };
      panel(0xffffff, 12, 2.2, [0, 9, 2], [Math.PI / 2, 0, 0]);
      panel(0xb8b8c0, 2, 10, [-10, 1, 3], [0, Math.PI / 2, 0]);
      panel(0x4a4a54, 16, 12, [-11, 0, 6], [0, Math.PI / 2, 0]);
      panel(0xff6a24, 10, 0.5, [-10.5, -3, 4], [0, Math.PI / 2, 0]);
      panel(0xff6a24, 2.4, 12, [10, -1, -2], [0, -Math.PI / 2, 0]);
      panel(0xff4d12, 14, 1.4, [0, -8, -4], [-Math.PI / 2, 0, 0]);
      panel(0x8a8a92, 8, 3, [0, 2, -10], [0, 0, 0]);
      panel(0x2c2c33, 34, 18, [0, 3, 12], [0, Math.PI, 0]);
      panel(0x8c8c96, 22, 1.2, [0, 2, 11.5], [0.3, Math.PI, 0]);
      panel(0xf0f0f6, 0.8, 20, [-6, 0, 11.4], [0, Math.PI, 0]);
      panel(0xff7a3a, 6, 0.6, [1, -4, 9], [0, Math.PI, 0]);
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(envScene, 0.02).texture;
      scene.environment = envTex;

      const camera = new THREE.PerspectiveCamera(30, 1, 1, 3000);
      const target = new THREE.Vector3(0, 48, 0);

      // ---------- Símbolo: faces em cromo escuro, laterais em brasa ----------
      const shapeOf = (pts: V2[]) => {
        const s = new THREE.Shape();
        pts.map(toV).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
        s.closePath();
        return s;
      };
      const extrude = { depth: 8, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.4, bevelSegments: 2, curveSegments: 1 };
      const geo = (pts: V2[]) => {
        const g = new THREE.ExtrudeGeometry(shapeOf(pts), extrude);
        g.translate(0, 0, -extrude.depth / 2);
        return keep(g);
      };
      const faceMat = keep(new THREE.MeshPhysicalMaterial({ color: 0x5c5c66, metalness: 1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 5 }));
      const sideMat = keep(new THREE.MeshStandardMaterial({ color: 0x1a0a03, metalness: 0.4, roughness: 0.35, emissive: new THREE.Color(0xff5a14), emissiveIntensity: 2.1 }));

      const diagGeo = geo(diagonalPoints());
      const pos = diagGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        pos.setZ(i, pos.getZ(i) + 7 * (2 * smooth(-6, 6, y) - 1));
      }
      diagGeo.computeVertexNormals();
      const leftGeo = geo(LEFT);
      const rightGeo = geo(RIGHT);

      // Anel orbital e esferas
      const ringGeo = keep(new THREE.TorusGeometry(52, 0.32, 12, 220));
      const ringMat = keep(new THREE.MeshStandardMaterial({ color: 0x3a3a40, metalness: 1, roughness: 0.25, emissive: new THREE.Color(0xff6a24), emissiveIntensity: 0.25 }));
      const orbGeo = keep(new THREE.SphereGeometry(3.6, 40, 24));
      const orbMat = keep(new THREE.MeshPhysicalMaterial({ color: 0xff6a24, metalness: 0.3, roughness: 0.12, clearcoat: 1, emissive: new THREE.Color(0xff5a14), emissiveIntensity: 0.55 }));
      const moonGeo = keep(new THREE.SphereGeometry(1.8, 24, 16));
      const moonMat = keep(new THREE.MeshStandardMaterial({ color: 0x222226, metalness: 0.8, roughness: 0.3 }));

      // Plataforma
      const platGeo = keep(new THREE.CylinderGeometry(50, 52, 4, 96));
      const plat2Geo = keep(new THREE.CylinderGeometry(42, 43, 2.4, 96));
      const platMat = keep(new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, metalness: 1, roughness: 0.34, envMapIntensity: 0.45 }));
      const glowRingGeo = keep(new THREE.TorusGeometry(50.6, 0.45, 8, 160));
      const glowRing2Geo = keep(new THREE.TorusGeometry(42.4, 0.3, 8, 160));
      const glowMat = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6a24).multiplyScalar(2.2) }));

      type Rig = { root: InstanceType<typeof THREE.Group>; symbol: InstanceType<typeof THREE.Group>; orbit: InstanceType<typeof THREE.Group>; orb: InstanceType<typeof THREE.Mesh>; moon: InstanceType<typeof THREE.Mesh> };
      const buildRig = (): Rig => {
        const root = new THREE.Group();
        const symbol = new THREE.Group();
        symbol.add(new THREE.Mesh(leftGeo, [faceMat, sideMat]), new THREE.Mesh(diagGeo, [faceMat, sideMat]), new THREE.Mesh(rightGeo, [faceMat, sideMat]));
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
        root.add(symbol, orbit, p1, p2, g1, g2);
        return { root, symbol, orbit, orb, moon };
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
        keep(new THREE.ShaderMaterial({ vertexShader: PLANET_VERT, fragmentShader: PLANET_FRAG, uniforms: { uLight: { value: new THREE.Vector3(1, 0.35, 0.25) } } })),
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
      const rim = new THREE.DirectionalLight(0xff7a3a, 4.5);
      rim.position.set(220, 60, -160);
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

      const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      const onMove = (e: PointerEvent) => {
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
      io.observe(el);

      const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);
      const apply = (r: Rig, t: number, intro: number, scroll: number) => {
        r.symbol.rotation.y = -0.62 + (1 - intro) * -1.1 + Math.sin(t * 0.28) * 0.28 + mouse.x * 0.35 + scroll * 0.8;
        r.symbol.rotation.x = Math.sin(t * 0.21) * 0.05 + mouse.y * 0.12;
        r.symbol.position.y = target.y + Math.sin(t * 0.7) * 1.4;
        r.symbol.scale.setScalar(0.86 + intro * 0.14);
        r.orbit.rotation.z = -0.32 + t * 0.05;
        const a = t * 0.42;
        r.orb.position.set(Math.cos(a) * 52, Math.sin(a) * 52, 0);
        r.moon.position.set(Math.cos(a + 2.6) * 52, Math.sin(a + 2.6) * 52, 0);
      };

      const start = performance.now();
      let raf = 0;
      function draw(now: number) {
        const t = reduce ? 4 : (now - start) / 1000;
        const intro = reduce ? 1 : ease((t - 0.2) / 2.4);
        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;
        const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
        apply(rig, t, intro, scroll);
        apply(mirror, t, intro, scroll);
        camera.position.set(mouse.x * 14, baseY - mouse.y * 6 + scroll * 26, baseZ + (1 - intro) * 40);
        camera.lookAt(target.x, target.y - 2 + scroll * 10, 0);
        planet.rotation.y = t * 0.01;
        stars.rotation.y = mouse.x * 0.02;
        fire.intensity = 500 * (0.92 + Math.sin(t * 1.3) * 0.08);
        composer.render();
      }
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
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
