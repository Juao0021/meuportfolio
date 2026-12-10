"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";

type V2 = [number, number];

// Mesma geometria do monograma 2D (viewBox 64), convertida para o espaço 3D (y para cima, centralizado).
const toV = ([x, y]: V2): V2 => [x - 32, 32 - y];
const LEFT: V2[] = [[7, 59], [7, 12], [17, 5], [17, 59]];
const RIGHT: V2[] = [[43, 5], [53, 5], [53, 53], [43, 60]];

function lerp(a: V2, b: V2, t: number): V2 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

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
      const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
      const { toCreasedNormals } = await import("three/addons/utils/BufferGeometryUtils.js");
      if (disposed) return;

      const small = window.matchMedia("(max-width: 700px)").matches;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setClearColor(0x000000, 0);
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.6;

      const camera = new THREE.PerspectiveCamera(28, 1, 1, 1000);
      camera.position.set(0, 0, 205);

      const shapeOf = (pts: V2[]) => {
        const s = new THREE.Shape();
        pts.map(toV).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
        s.closePath();
        return s;
      };
      const extrude = { depth: 4.2, bevelEnabled: true, bevelThickness: 0.9, bevelSize: 0.65, bevelSegments: small ? 2 : 4, curveSegments: 1 };
      const geo = (pts: V2[]) => {
        const g = new THREE.ExtrudeGeometry(shapeOf(pts), extrude);
        g.translate(0, 0, -extrude.depth / 2);
        return g;
      };

      const stemMat = new THREE.MeshPhysicalMaterial({ color: 0x38383e, metalness: 1, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.22 });
      const diagMat = new THREE.MeshPhysicalMaterial({
        color: 0x4a2c1e, metalness: 1, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.18,
        emissive: new THREE.Color(0xff5a1f), emissiveIntensity: 0.045,
      });

      const diagGeo = geo(diagonalPoints());
      const pos = diagGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        // Passa à frente da haste esquerda (topo) e por trás da haste direita (base).
        pos.setZ(i, pos.getZ(i) + 5.6 * (2 * smooth(-5, 5, y) - 1));
      }

      const group = new THREE.Group();
      const meshes = [
        new THREE.Mesh(geo(LEFT), stemMat),
        new THREE.Mesh(toCreasedNormals(diagGeo, Math.PI / 6), diagMat),
        new THREE.Mesh(geo(RIGHT), stemMat),
      ];
      meshes.forEach((m) => group.add(m));
      group.position.set(0.5, 0.5, 0);
      scene.add(group);

      const key = new THREE.DirectionalLight(0xfff4ea, 2.4);
      key.position.set(-40, 60, 80);
      const rim = new THREE.DirectionalLight(0xff6b2c, 5.5);
      rim.position.set(60, -10, -60);
      const rim2 = new THREE.DirectionalLight(0xff8a4c, 1.4);
      rim2.position.set(-70, -40, -20);
      const fill = new THREE.DirectionalLight(0x9fb4ff, 0.25);
      fill.position.set(50, 30, 60);
      scene.add(key, rim, rim2, fill);

      const resize = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(() => {
        resize();
        if (reduce) renderer.render(scene, camera);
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

      const start = performance.now();
      let raf = 0;
      const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const t = (now - start) / 1000;
        const intro = ease((t - 0.15) / 2.2);
        mouse.x += (mouse.tx - mouse.x) * 0.045;
        mouse.y += (mouse.ty - mouse.y) * 0.045;
        const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));

        group.rotation.y = (1 - intro) * -1.35 + Math.sin(t * 0.32) * 0.32 + mouse.x * 0.42 + scroll * 1.1;
        group.rotation.x = Math.sin(t * 0.23) * 0.06 + mouse.y * 0.2 + scroll * 0.25;
        group.rotation.z = Math.sin(t * 0.18) * 0.02;
        const s = 0.82 + intro * 0.18 - scroll * 0.12;
        group.scale.setScalar(s);
        group.position.y = 0.5 + Math.sin(t * 0.6) * 1.2 + scroll * 10;
        rim.position.x = 60 + mouse.x * 30;
        renderer.render(scene, camera);
      };

      if (reduce) {
        group.rotation.set(0.05, -0.28, 0);
        renderer.render(scene, camera);
      } else {
        raf = requestAnimationFrame(frame);
      }
      setReady(true);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        meshes.forEach((m) => m.geometry.dispose());
        diagGeo.dispose();
        stemMat.dispose();
        diagMat.dispose();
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
      <Mark id="hero" className="hero__poster" />
    </div>
  );
}
