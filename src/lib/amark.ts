/**
 * Geometria do símbolo ALORA: o A em três peças (duas hastes inclinadas e a barra
 * deslocada), redesenhado em vetor a partir do logo original.
 * Fonte única para o logo, favicon, intro e partículas do hero.
 */
export type P = [number, number];

/** Peças no espaço do desenho original (322 × 264). */
export const A_W = 322;
export const A_H = 264;
export const A_POLYS: P[][] = [
  [[0, 264], [166, 0], [200, 58], [69, 264]],
  [[182, 136], [216, 86], [322, 263], [258, 263]],
  [[129, 196], [193, 196], [213, 233], [149, 233]],
];

/** Caminho SVG das três peças, centrado numa caixa `size` com margem lateral `pad`. */
export function svgPath(size = 64, pad = 7): string {
  const k = (size - pad * 2) / A_W;
  const oy = (size - A_H * k) / 2;
  return A_POLYS.map((poly) => "M" + poly.map(([x, y]) => `${+(pad + x * k).toFixed(2)} ${+(oy + y * k).toFixed(2)}`).join("L") + "Z").join("");
}

/** Caminho do símbolo (viewBox 0 0 64 64). */
export const A_PATH = svgPath(64, 7);
