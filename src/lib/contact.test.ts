import { test } from "node:test";
import assert from "node:assert/strict";
import { buildWhatsAppUrl, validateLead } from "./contact.ts";

const labels = { greeting: "Olá, NEXORA!", name: "Nome", company: "Empresa", need: "Necessidade", idea: "Ideia", footer: "Enviado pelo site" };

test("gera link wa.me com texto codificado", () => {
  const { url, text } = buildWhatsAppUrl({ name: " Ana ", company: "", needLabel: "Site & loja", idea: "Quero um site novo #1" }, labels);
  assert.ok(url.startsWith("https://wa.me/5547991672785?text="));
  assert.equal(decodeURIComponent(url.split("text=")[1]), text);
  assert.ok(text.includes("*Nome:* Ana"));
  assert.ok(!text.includes("Empresa"), "empresa vazia é omitida");
  assert.ok(url.includes("%26") && url.includes("%23"), "caracteres especiais codificados");
});

test("inclui empresa quando preenchida", () => {
  const { text } = buildWhatsAppUrl({ name: "Ana", company: "Loja X", needLabel: "Site", idea: "Descrição longa" }, labels);
  assert.ok(text.includes("*Empresa:* Loja X"));
});

test("valida campos obrigatórios", () => {
  assert.deepEqual(validateLead({ name: "", need: "", idea: "" }), { name: "required", need: "required", idea: "required" });
  assert.deepEqual(validateLead({ name: "A", need: "x", idea: "curta" }), { name: "short", need: "required", idea: "short" });
  assert.deepEqual(validateLead({ name: "Ana", need: "site", idea: "Preciso de um site institucional" }), {});
});
