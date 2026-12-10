export const CONTACT = {
  whatsappNumber: "5547991672785",
  whatsappDisplay: "+55 47 99167-2785",
  email: "ejoaopedro851@gmail.com",
  instagram: "https://www.instagram.com/_nexostudios/",
  instagramHandle: "@_nexostudios",
} as const;

export const NEEDS = ["site", "sistema", "plataforma", "ajuda"] as const;
export type Need = (typeof NEEDS)[number];

export function isNeed(v: unknown): v is Need {
  return typeof v === "string" && (NEEDS as readonly string[]).includes(v);
}

export type LeadInput = { name: string; company?: string; needLabel: string; idea: string };
export type LeadLabels = { greeting: string; name: string; company: string; need: string; idea: string; footer: string };

/** Monta a mensagem organizada e devolve o link wa.me com o texto codificado. */
export function buildWhatsAppUrl(input: LeadInput, labels: LeadLabels, number: string = CONTACT.whatsappNumber) {
  const lines = [
    labels.greeting,
    "",
    `*${labels.name}:* ${input.name.trim()}`,
    input.company?.trim() ? `*${labels.company}:* ${input.company.trim()}` : null,
    `*${labels.need}:* ${input.needLabel}`,
    "",
    `*${labels.idea}:*`,
    input.idea.trim(),
    "",
    labels.footer,
  ].filter((l): l is string => l !== null);
  const text = lines.join("\n");
  return { text, url: `https://wa.me/${number}?text=${encodeURIComponent(text)}` };
}

export type LeadErrors = Partial<Record<"name" | "need" | "idea", "required" | "short">>;

export function validateLead(v: { name: string; need: string; idea: string }): LeadErrors {
  const e: LeadErrors = {};
  if (!v.name.trim()) e.name = "required";
  else if (v.name.trim().length < 2) e.name = "short";
  if (!isNeed(v.need)) e.need = "required";
  if (!v.idea.trim()) e.idea = "required";
  else if (v.idea.trim().length < 10) e.idea = "short";
  return e;
}
