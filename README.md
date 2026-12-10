# NEXORA — portfólio

Site bilíngue (PT-BR padrão, EN em `/en`) da NEXORA, feito com Next.js 16 (App Router), React 19, three.js, motion e Lenis.

## Rodar localmente

    npm install
    npm run dev          # http://localhost:3000
    npm run build        # build de produção
    npm start            # serve o build (use -- -p 3200 para outra porta)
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

Também: `sitemap.xml`, `robots.txt`, página 404 global, ícones e `og.png`.

## Onde editar

- Textos (PT e EN): `src/content/dictionary.ts`
- Projetos: `src/content/projects.ts` (imagens em `public/projetos/<slug>/`)
- Contatos e mensagem do WhatsApp: `src/lib/contact.ts`
- Rotas e idiomas: `src/lib/i18n.ts`; SEO: `src/lib/seo.ts`
- Estilos: `src/styles/globals.css`; símbolo 3D: `src/components/HeroSymbol.tsx`; logo 2D: `src/components/Logo.tsx`
- Arquivos da marca (SVG/PNG): `brand/`

## Formulário

Não envia nada para servidor: valida, monta a mensagem e abre `wa.me/5547991672785` com o texto. Nenhum dado é guardado.

## Projeto imobiliário (oculto)

Já existe em `src/content/projects.ts` com `hidden: true`. Quando houver nome, link e imagens reais, preencha os dados, coloque as imagens em `public/projetos/<slug>/` e remova `hidden`.

## Vídeo do NEXORA OS

O player está pronto e mostra "Demonstração em vídeo em preparação." enquanto não houver arquivo. Para gravar uma navegação real:

    cd tools/record-os
    npm run setup                 # uma vez
    npm run record                # padrão: http://localhost:3001

Abre o Edge na tela de login: **você** entra com sua conta (o script nunca lê a senha; use uma conta com dados de demonstração). Depois ele grava os módulos e salva:

- `public/video/nexora-os-demo.webm` e `public/video/nexora-os-poster.jpg`
- `public/projetos/nexora-os/module-*.jpg` (capturas)

No próximo `npm run build` tudo entra na página do NEXORA OS sozinho (`src/content/os-media.ts`). Revise o vídeo antes de publicar: nada de dados reais de clientes.

## Variáveis opcionais

- `NEXT_PUBLIC_SITE_URL` — domínio final (padrão `https://meuportfolioop.vercel.app`)
- `NEXT_PUBLIC_GSC_VERIFICATION` — código de verificação do Google Search Console

## Publicação

O `vercel.json` define `"framework": "nextjs"`. Esta branch ainda não foi publicada; a publicação depende da sua aprovação.
