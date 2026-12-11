/**
 * Geometria do monograma NEXORA: um N em "fita" — o contorno da letra com cantos
 * arredondados, como uma lâmina contínua. Fonte única para o SVG (logo, favicon,
 * desenho de construção) e para o símbolo 3D.
 *
 * Espaço da letra: x para a direita, y para cima, origem no canto inferior esquerdo.
 */
export type P = [number, number];

export const N_W = 60;
export const N_H = 66;
const S = 14; // largura das hastes
const D = 22; // largura da diagonal no topo/base
const YB = 20; // onde a diagonal encontra a haste interna

/** Polígono do N (sentido anti-horário) com o raio de cada canto. */
const CORNERS: { p: P; r: number }[] = [
  { p: [0, 0], r: 6 },
  { p: [S, 0], r: 6 },
  { p: [S, N_H - YB], r: 2.6 },
  { p: [N_W - D, 0], r: 7 },
  { p: [N_W, 0], r: 6 },
  { p: [N_W, N_H], r: 6 },
  { p: [N_W - S, N_H], r: 6 },
  { p: [N_W - S, YB], r: 2.6 },
  { p: [D, N_H], r: 7 },
  { p: [0, N_H], r: 6 },
];

export type Seg =
  | { kind: "line"; a: P; b: P }
  | { kind: "arc"; a: P; b: P; c: P; r: number; a0: number; a1: number };

const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const len = (v: P) => Math.hypot(v[0], v[1]);
const norm = (v: P): P => {
  const l = len(v) || 1;
  return [v[0] / l, v[1] / l];
};

/** Contorno arredondado: sequência fechada de linhas e arcos. */
export function outline(): Seg[] {
  const n = CORNERS.length;
  const arcs = CORNERS.map(({ p, r }, i) => {
    const prev = CORNERS[(i - 1 + n) % n].p;
    const next = CORNERS[(i + 1) % n].p;
    const u = norm(sub(prev, p));
    const v = norm(sub(next, p));
    const theta = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])));
    let d = r / Math.tan(theta / 2);
    d = Math.min(d, 0.45 * len(sub(prev, p)), 0.45 * len(sub(next, p)));
    const rr = d * Math.tan(theta / 2);
    const bis = norm([u[0] + v[0], u[1] + v[1]]);
    const h = rr / Math.sin(theta / 2);
    const c: P = [p[0] + bis[0] * h, p[1] + bis[1] * h];
    const a: P = [p[0] + u[0] * d, p[1] + u[1] * d];
    const b: P = [p[0] + v[0] * d, p[1] + v[1] * d];
    let a0 = Math.atan2(a[1] - c[1], a[0] - c[0]);
    let a1 = Math.atan2(b[1] - c[1], b[0] - c[0]);
    // caminho curto entre os dois ângulos
    while (a1 - a0 > Math.PI) a1 -= Math.PI * 2;
    while (a1 - a0 < -Math.PI) a1 += Math.PI * 2;
    return { a, b, c, r: rr, a0, a1 };
  });
  const segs: Seg[] = [];
  arcs.forEach((arc, i) => {
    segs.push({ kind: "arc", ...arc });
    segs.push({ kind: "line", a: arc.b, b: arcs[(i + 1) % n].a });
  });
  return segs;
}

/** Pontos densos do contorno com a normal externa de cada ponto. */
export function sample(arcSteps = 10): { p: P; n: P }[] {
  const pts: P[] = [];
  for (const s of outline()) {
    if (s.kind === "arc") {
      for (let k = 0; k < arcSteps; k++) {
        const t = s.a0 + ((s.a1 - s.a0) * k) / arcSteps;
        pts.push([s.c[0] + Math.cos(t) * s.r, s.c[1] + Math.sin(t) * s.r]);
      }
    } else {
      pts.push(s.a);
    }
  }
  const m = pts.length;
  return pts.map((p, i) => {
    const t = norm(sub(pts[(i + 1) % m], pts[(i - 1 + m) % m]));
    // polígono anti-horário: a normal externa fica à direita da tangente
    return { p, n: [t[1], -t[0]] as P };
  });
}

/** Caminho SVG (y para baixo) do contorno, encaixado numa caixa `size` com margem `pad`. */
export function svgPath(size = 64, pad = 7): string {
  const k = (size - pad * 2) / N_H;
  const ox = (size - N_W * k) / 2;
  const X = (x: number) => +(ox + x * k).toFixed(2);
  const Y = (y: number) => +(size - pad - y * k).toFixed(2);
  const segs = outline();
  let d = "";
  segs.forEach((s, i) => {
    if (i === 0) d += `M${X(s.a[0])} ${Y(s.a[1])}`;
    if (s.kind === "line") d += `L${X(s.b[0])} ${Y(s.b[1])}`;
    else {
      // y invertido troca o sentido do arco
      const sweep = s.a1 - s.a0 > 0 ? 0 : 1;
      const r = +(s.r * k).toFixed(2);
      d += `A${r} ${r} 0 0 ${sweep} ${X(s.b[0])} ${Y(s.b[1])}`;
    }
  });
  return d + "Z";
}

/** Caminho do monograma (viewBox 0 0 64 64). */
export const N_PATH = svgPath(64, 7);
