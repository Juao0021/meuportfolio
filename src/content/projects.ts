import type { Locale } from "@/lib/i18n";

export type ProjectKind = "real" | "product" | "concept";
type L = Record<Locale, string>;
type LL = Record<Locale, string[]>;

export type Shot = { src: string; w: number; h: number; alt: L; device: "desktop" | "mobile" };

export type Project = {
  slug: string;
  index: string;
  name: string;
  kind: ProjectKind;
  /** Projetos ocultos ficam prontos na estrutura, mas não aparecem no site nem no sitemap. */
  hidden?: boolean;
  url?: string;
  category: L;
  summary: L;
  overview: L;
  objective: L;
  solutions: LL;
  features: LL;
  cover: Shot;
  gallery: Shot[];
  accent: string;
  video?: { sources: { src: string; type: string }[]; poster?: string; external?: string };
};

const desk = (folder: string, file: string, alt: L): Shot => ({ src: `/projetos/${folder}/${file}`, w: 1440, h: 900, alt, device: "desktop" });
const mob = (folder: string, file: string, alt: L): Shot => ({ src: `/projetos/${folder}/${file}`, w: 780, h: 1688, alt, device: "mobile" });

const V = "podologa-valdirene";
const B = "bia-souza-beauty";
const O = "nexora-os";

export const projects: Project[] = [
  {
    slug: V,
    index: "01",
    name: "Podóloga Valdirene",
    kind: "real",
    url: "https://podologa-valdirene.vercel.app",
    accent: "#6fae7f",
    category: { pt: "Site institucional · Saúde", en: "Business website · Health" },
    summary: {
      pt: "Site institucional para uma podóloga em Penha/SC, com agendamento direto pelo WhatsApp.",
      en: "Business website for a podiatrist in Penha, Brazil, with direct booking through WhatsApp.",
    },
    overview: {
      pt: "Um site institucional para a podóloga Valdirene Espíndola, que apresenta sua trajetória, os tratamentos oferecidos e o caminho mais curto até o agendamento.",
      en: "A business website for podiatrist Valdirene Espíndola that presents her background, the treatments she offers and the shortest path to booking.",
    },
    objective: {
      pt: "Transmitir confiança e cuidado, explicar cada tratamento em linguagem simples e transformar visitas em agendamentos pelo WhatsApp.",
      en: "Convey trust and care, explain each treatment in plain language and turn visits into WhatsApp bookings.",
    },
    solutions: {
      pt: [
        "Identidade visual da profissional adaptada ao digital, com tons de verde e tipografia elegante.",
        "Conteúdo organizado em sobre, tratamentos, resultados, avaliações e contato.",
        "Chamadas para agendamento em todos os pontos-chave da página.",
        "Formulário que monta a mensagem e abre o WhatsApp, sem armazenar dados.",
      ],
      en: [
        "The professional's visual identity adapted to digital, with green tones and elegant typography.",
        "Content organized into about, treatments, results, reviews and contact.",
        "Booking calls to action at every key point of the page.",
        "A form that composes the message and opens WhatsApp, without storing data.",
      ],
    },
    features: {
      pt: [
        "Apresentação da profissional e da sua formação",
        "Sete tratamentos com agendamento direto",
        "Comparador de antes e depois arrastável",
        "Seção de avaliações do Google",
        "Formulário de agendamento via WhatsApp",
        "Endereço, horários e rota no Google Maps",
      ],
      en: [
        "Presentation of the professional and her training",
        "Seven treatments with direct booking",
        "Draggable before-and-after comparison",
        "Google reviews section",
        "WhatsApp booking form",
        "Address, opening hours and Google Maps route",
      ],
    },
    cover: desk(V, "desk-0.jpg", { pt: "Página inicial do site da Podóloga Valdirene", en: "Home page of the Podóloga Valdirene website" }),
    gallery: [
      desk(V, "desk-1.jpg", { pt: "Seção sobre a profissional", en: "About section" }),
      mob(V, "mob-0.jpg", { pt: "Página inicial no celular", en: "Home page on mobile" }),
      desk(V, "desk-2.jpg", { pt: "Seção de tratamentos", en: "Treatments section" }),
      desk(V, "desk-3.jpg", { pt: "Antes e depois e avaliações", en: "Before-and-after and reviews" }),
      mob(V, "mob-1.jpg", { pt: "Tratamentos no celular", en: "Treatments on mobile" }),
      desk(V, "desk-5.jpg", { pt: "Chamada final e rodapé", en: "Closing call to action and footer" }),
      mob(V, "mob-2.jpg", { pt: "Contato no celular", en: "Contact on mobile" }),
    ],
  },
  {
    slug: B,
    index: "02",
    name: "Bia Souza Beauty",
    kind: "real",
    url: "https://biasouzabeauty.vercel.app",
    accent: "#c98f8f",
    category: { pt: "Site profissional · Beleza", en: "Professional website · Beauty" },
    summary: {
      pt: "Site profissional para uma cabeleireira, com serviços, apresentação e agendamento por WhatsApp.",
      en: "Professional website for a hairdresser, with services, introduction and WhatsApp booking.",
    },
    overview: {
      pt: "Um site profissional para a cabeleireira Bia Souza, em Penha/SC, que reúne serviços, apresentação, trabalhos e um agendamento simples pelo WhatsApp.",
      en: "A professional website for hairdresser Bia Souza, in Penha, Brazil, bringing together services, introduction, work and simple WhatsApp booking.",
    },
    objective: {
      pt: "Criar uma vitrine elegante e acolhedora, alinhada à marca da Bia, que facilite o agendamento de horários.",
      en: "Create an elegant, welcoming showcase aligned with Bia's brand that makes booking appointments easy.",
    },
    solutions: {
      pt: [
        "Marca da cliente aplicada ao digital, com tons rosados e tipografia sofisticada.",
        "Estrutura de serviços com chamada de agendamento em cada item.",
        "Integração com o Instagram para mostrar o dia a dia dos trabalhos.",
        "Formulário com serviço e horário de preferência enviado ao WhatsApp.",
      ],
      en: [
        "The client's brand applied to digital, with rose tones and refined typography.",
        "Services structure with a booking call to action on each item.",
        "Instagram integration to show everyday work.",
        "Form with preferred service and time sent to WhatsApp.",
      ],
    },
    features: {
      pt: [
        "Apresentação da profissional",
        "Serviços com agendamento direto",
        "Galeria de trabalhos integrada ao Instagram",
        "Interação de revelação na seção de destaque",
        "Formulário de agendamento via WhatsApp",
        "Telefone para copiar e rota no Google Maps",
      ],
      en: [
        "Introduction of the professional",
        "Services with direct booking",
        "Work gallery connected to Instagram",
        "Reveal interaction in the highlight section",
        "WhatsApp booking form",
        "Copyable phone number and Google Maps route",
      ],
    },
    cover: desk(B, "desk-0.jpg", { pt: "Página inicial do site Bia Souza Beauty", en: "Home page of the Bia Souza Beauty website" }),
    gallery: [
      desk(B, "desk-1.jpg", { pt: "Apresentação da Bia", en: "About Bia" }),
      mob(B, "mob-0.jpg", { pt: "Página inicial no celular", en: "Home page on mobile" }),
      desk(B, "desk-3.jpg", { pt: "Chamada para agendamento", en: "Booking call to action" }),
      mob(B, "mob-1.jpg", { pt: "Chamada para agendamento no celular", en: "Booking call to action on mobile" }),
      desk(B, "desk-5.jpg", { pt: "Agendamento e contato", en: "Booking and contact" }),
      mob(B, "mob-2.jpg", { pt: "Agendamento no celular", en: "Booking on mobile" }),
    ],
  },
  {
    slug: O,
    index: "03",
    name: "ALORA OS",
    kind: "product",
    accent: "#ff6b2c",
    category: { pt: "Plataforma SaaS · Gestão", en: "SaaS platform · Management" },
    summary: {
      pt: "Plataforma de gestão desenvolvida pela ALORA: projetos, vendas, finanças, automações e IA em um só lugar.",
      en: "Management platform built by ALORA: projects, sales, finance, automations and AI in one place.",
    },
    overview: {
      pt: "O ALORA OS é a central de comando da operação digital da ALORA. Uma plataforma web com acesso restrito, painéis em tempo real e módulos que conectam toda a rotina de um negócio de tecnologia.",
      en: "ALORA OS is the command center of ALORA's digital operation. A web platform with restricted access, live dashboards and modules that connect the whole routine of a technology business.",
    },
    objective: {
      pt: "Centralizar a gestão de projetos, clientes, vendas e finanças, automatizar tarefas repetitivas e usar inteligência artificial com base nos dados reais da operação.",
      en: "Centralize the management of projects, clients, sales and finance, automate repetitive tasks and apply artificial intelligence on top of real operational data.",
    },
    solutions: {
      pt: [
        "Arquitetura de SaaS com autenticação, controle de acesso e dados isolados por usuário.",
        "Interface escura e responsiva, pensada para uso diário no computador e no celular.",
        "Módulos independentes ligados por um painel de visão geral.",
        "Assistente de IA que responde com base no contexto da própria operação.",
      ],
      en: [
        "SaaS architecture with authentication, access control and per-user data isolation.",
        "Dark, responsive interface designed for daily use on desktop and mobile.",
        "Independent modules tied together by an overview dashboard.",
        "AI assistant that answers based on the operation's own context.",
      ],
    },
    features: {
      pt: [
        "Visão geral com indicadores, agenda e atividades",
        "Gestão de projetos e plataformas",
        "Vendas: clientes, propostas e funil",
        "Financeiro com faturas e cobrança via Pix",
        "Assistente de inteligência artificial",
        "Construtor de automações",
        "Planejamento estratégico e metas",
        "Calendário com eventos e prazos",
        "Analytics de acessos e desempenho",
        "Integrações e fila de aprovações",
        "Mensagens prontas para WhatsApp",
        "Busca rápida por comandos",
      ],
      en: [
        "Overview with KPIs, agenda and activity",
        "Project and platform management",
        "Sales: clients, proposals and pipeline",
        "Finance with invoices and Pix payments",
        "Artificial intelligence assistant",
        "Automation builder",
        "Strategic planning and goals",
        "Calendar with events and deadlines",
        "Traffic and performance analytics",
        "Integrations and approval queue",
        "Ready-made WhatsApp messages",
        "Quick command search",
      ],
    },
    cover: desk(O, "os-login-desk.jpg", { pt: "Tela de acesso do ALORA OS", en: "ALORA OS sign-in screen" }),
    gallery: [
      desk(O, "os-login-desk.jpg", { pt: "Tela de acesso restrito do ALORA OS", en: "ALORA OS restricted sign-in screen" }),
      mob(O, "os-login-mob.jpg", { pt: "Tela de acesso no celular", en: "Sign-in screen on mobile" }),
    ],
    // Quando o vídeo real for gravado (tools/record-os), adicione aqui:
    // video: { sources: [{ src: "/video/nexora-os-demo.webm", type: "video/webm" }], poster: "/video/nexora-os-poster.jpg" },
  },
  {
    slug: "imobiliaria",
    index: "04",
    name: "Imobiliária (conceito)",
    kind: "concept",
    hidden: true,
    accent: "#b9a27a",
    category: { pt: "Projeto conceitual · Imobiliário", en: "Concept project · Real estate" },
    summary: { pt: "Aguardando nome, link e imagens.", en: "Awaiting name, link and images." },
    overview: { pt: "", en: "" },
    objective: { pt: "", en: "" },
    solutions: { pt: [], en: [] },
    features: { pt: [], en: [] },
    cover: desk(O, "os-login-desk.jpg", { pt: "", en: "" }),
    gallery: [],
  },
];

export const visibleProjects = projects.filter((p) => !p.hidden);
export const getProject = (slug: string) => visibleProjects.find((p) => p.slug === slug);
