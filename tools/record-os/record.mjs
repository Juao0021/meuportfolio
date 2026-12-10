// Grava uma navegação REAL pelo NEXORA OS rodando localmente.
// 1) Abre o Edge na tela de login: VOCÊ entra com sua conta (o script nunca vê nem digita a senha).
// 2) Depois do login, grava em vídeo a navegação pelos módulos e salva capturas de cada tela.
// Uso:  npm run setup   (uma vez)   →   npm run record   [URL opcional, padrão http://localhost:3001]
// Privacidade: prefira uma conta/dados de demonstração. Tudo o que aparecer na tela entra no vídeo.
import { chromium } from "playwright-core";
import { mkdirSync, readdirSync, renameSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const BASE = (process.argv[2] || "http://localhost:3001").replace(/\/$/, "");
const videoDir = join(root, "public", "video");
const shotDir = join(root, "public", "projetos", "nexora-os");
const tmp = join(here, ".auth", "video-tmp");
const statePath = join(here, ".auth", "state.json");
mkdirSync(videoDir, { recursive: true });
mkdirSync(shotDir, { recursive: true });
mkdirSync(tmp, { recursive: true });

const MODULES = [
  ["overview", "/overview"],
  ["projetos", "/platforms"],
  ["vendas", "/business"],
  ["financeiro", "/finance"],
  ["ia", "/intelligence"],
  ["automacoes", "/automations"],
  ["planejamento", "/strategy"],
  ["integracoes", "/integrations"],
];

// Etapa 1 — login manual
if (!existsSync(statePath)) {
  console.log("\n→ Faça login no NEXORA OS na janela que abriu. O script continua sozinho depois.\n");
  const b = await chromium.launch({ channel: "msedge", headless: false });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + "/login");
  await p.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 10 * 60_000 });
  await p.waitForTimeout(1500);
  await ctx.storageState({ path: statePath });
  await b.close();
}

// Etapa 2 — gravação
const b = await chromium.launch({ channel: "msedge", headless: false });
const ctx = await b.newContext({
  viewport: { width: 1440, height: 900 },
  storageState: statePath,
  recordVideo: { dir: tmp, size: { width: 1440, height: 900 } },
});
const p = await ctx.newPage();
const smoothScroll = async (total, step = 120) => {
  for (let y = 0; y < total; y += step) { await p.mouse.wheel(0, step); await p.waitForTimeout(40); }
};

for (const [name, path] of MODULES) {
  await p.goto(BASE + path, { waitUntil: "networkidle" }).catch(() => {});
  if (p.url().includes("/login")) { console.error("Sessão expirada. Apague tools/record-os/.auth e rode de novo."); break; }
  await p.mouse.move(720, 450);
  await p.waitForTimeout(1800);
  await p.screenshot({ path: join(shotDir, `module-${name}.jpg`), type: "jpeg", quality: 86 });
  if (name === "overview") await p.screenshot({ path: join(videoDir, "nexora-os-poster.jpg"), type: "jpeg", quality: 86 });
  const h = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  if (h > 80) { await smoothScroll(Math.min(h, 1400)); await p.waitForTimeout(900); await p.evaluate(() => scrollTo({ top: 0, behavior: "smooth" })); }
  await p.waitForTimeout(1200);
}

const video = p.video();
await ctx.close();
await b.close();
if (video) {
  const src = await video.path();
  const dest = join(videoDir, "nexora-os-demo.webm");
  if (existsSync(dest)) rmSync(dest);
  renameSync(src, dest);
  console.log("Vídeo salvo em", dest);
}
console.log("Capturas:", readdirSync(shotDir).filter((f) => f.startsWith("module-")).join(", "));
console.log("Agora rode `npm run build` no portfólio: o vídeo e as capturas entram automaticamente na página do NEXORA OS.");
