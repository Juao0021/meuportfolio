# ALORA — portfólio

Site bilíngue (PT-BR padrão, EN em `/en`) da ALORA, feito com Next.js 16 (App Router), React 19, three.js, motion e Lenis.
No ar em https://meuportfolioop.vercel.app (Vercel publica cada push na `main`).

## Rodar localmente

    npm install
    npm run dev          # http://localhost:3000 (ou: npm run dev -- -p 3100)
    npm run build        # build de produção
    npm start            # serve o build
    npm test             # testes do link do WhatsApp
    npm run typecheck

## Rotas

| PT | EN |
| --- | --- |
| `/` | `/en` |
| `/projetos`, `/projetos/[slug]` | `/en/projects`, `/en/projects/[slug]` |
| `/solucoes` (abas `#experience`, `#technology`, `#products`) | `/en/solutions` |
| `/sobre` | `/en/about` |
| `/contato` (`?necessidade=site\|sistema\|plataforma\|ajuda`) | `/en/contact` (`?need=`) |

Projetos: `podologa-valdirene`, `bia-souza-beauty` e `alora-os`. Também: `sitemap.xml`, `robots.txt`, página 404 global, ícones e `og.png`.

## Onde editar

- Textos (PT e EN): `src/content/dictionary.ts`
- Projetos: `src/content/projects.ts` (imagens em `public/projetos/<slug>/`)
- Contatos e mensagem do WhatsApp: `src/lib/contact.ts`
- Rotas e idiomas: `src/lib/i18n.ts`; SEO: `src/lib/seo.ts`
- Estilos: `src/styles/globals.css`
- Marca: símbolo A em `src/lib/amark.ts` (logo, favicon, intro, cortina e partículas do hero usam esse desenho), logo em `src/components/Logo.tsx`; arquivos SVG em `brand/`, PNG em `public/brand/`
- Hero com partículas: `src/components/HeroParticles.tsx`

## ALORA OS (página do produto)

`src/content/os-media.ts` monta a página no build a partir de:

- `public/video/alora-os-demo.mp4` (ou `.webm`) e `public/video/alora-os-poster.jpg`
- `public/projetos/alora-os/module-<nome>.jpg` (1440×900), na ordem: overview, projetos, vendas, financeiro, ia, automacoes, planejamento, integracoes

Para atualizar, troque os arquivos e publique. Use sempre valores de demonstração e nada de dados pessoais ou de clientes.

## ALORA Analytics

O script do ALORA OS fica em `src/components/RootShell.tsx` (projeto "Portfólio ALORA" no ALORA OS). As visitas aparecem em Integrações, no ALORA OS. Não usa cookies.

## Formulário

Não envia nada para servidor: valida, monta a mensagem e abre o WhatsApp com o texto. Nenhum dado é guardado.

## Projeto imobiliário (oculto)

Já existe em `src/content/projects.ts` com `hidden: true`. Quando houver nome, link e imagens reais, preencha os dados, coloque as imagens em `public/projetos/<slug>/` e remova `hidden`.

## Variáveis opcionais

- `NEXT_PUBLIC_SITE_URL`: domínio final (padrão `https://meuportfolioop.vercel.app`)
- `NEXT_PUBLIC_GSC_VERIFICATION`: código de verificação do Google Search Console
