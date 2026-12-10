import "server-only";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Project, Shot } from "./projects";

const LABELS: Record<string, { pt: string; en: string }> = {
  overview: { pt: "Visão geral", en: "Overview" },
  projetos: { pt: "Projetos", en: "Projects" },
  vendas: { pt: "Vendas", en: "Sales" },
  financeiro: { pt: "Financeiro", en: "Finance" },
  ia: { pt: "Inteligência artificial", en: "Artificial intelligence" },
  automacoes: { pt: "Automações", en: "Automations" },
  planejamento: { pt: "Planejamento estratégico", en: "Strategic planning" },
  integracoes: { pt: "Integrações", en: "Integrations" },
};

/** Inclui automaticamente o vídeo e as capturas gravadas por tools/record-os (lidos no build). */
export function withOsMedia(p: Project): Project {
  if (p.slug !== "nexora-os") return p;
  const pub = join(process.cwd(), "public");
  const shotsDir = join(pub, "projetos", "nexora-os");
  const order = Object.keys(LABELS);
  const modules: Shot[] = existsSync(shotsDir)
    ? readdirSync(shotsDir)
        .filter((f) => /^module-[a-z]+\.jpg$/.test(f))
        .sort((a, b) => order.indexOf(a.slice(7, -4)) - order.indexOf(b.slice(7, -4)))
        .map((f) => {
          const key = f.slice(7, -4);
          const l = LABELS[key] ?? { pt: key, en: key };
          return { src: `/projetos/nexora-os/${f}`, w: 1440, h: 900, device: "desktop", alt: { pt: `NEXORA OS — ${l.pt}`, en: `NEXORA OS — ${l.en}` } };
        })
    : [];
  const hasVideo = existsSync(join(pub, "video", "nexora-os-demo.webm")) || existsSync(join(pub, "video", "nexora-os-demo.mp4"));
  const hasPoster = existsSync(join(pub, "video", "nexora-os-poster.jpg"));
  return {
    ...p,
    cover: modules[0] ?? p.cover,
    gallery: modules.length ? [...modules, ...p.gallery] : p.gallery,
    video: p.video ?? (hasVideo
      ? {
          sources: [
            ...(existsSync(join(pub, "video", "nexora-os-demo.mp4")) ? [{ src: "/video/nexora-os-demo.mp4", type: "video/mp4" }] : []),
            ...(existsSync(join(pub, "video", "nexora-os-demo.webm")) ? [{ src: "/video/nexora-os-demo.webm", type: "video/webm" }] : []),
          ],
          poster: hasPoster ? "/video/nexora-os-poster.jpg" : undefined,
        }
      : undefined),
  };
}
