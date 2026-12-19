# Relatório — redesign NEXORA

Branch: `feat/nexora-portfolio-redesign` (a `main` e a produção na Vercel não foram alteradas; sem deploy, sem merge).

## Implementado
- Site novo em Next.js 16, PT-BR (padrão) e EN, com troca de idioma que mantém a página.
- Identidade: logo NEXORA, monograma N (SVG 2D, versão mono e transparente, PNG), símbolo 3D em three.js na Home, favicon, ícone Apple, imagem de compartilhamento. Arquivos em `brand/`.
- Intro curta do símbolo (uma vez por sessão), rolagem suave, revelações no scroll, parallax/tilt, transição entre páginas, menu flutuante com versão mobile. Tudo respeita "reduzir movimento".
- Páginas: Início (todas as seções pedidas), Projetos, 3 páginas de projeto, Soluções (3 abas), Sobre, Contato, 404.
- Projetos com capturas reais dos sites da Podóloga Valdirene e da Bia Souza Beauty; NEXORA OS como produto próprio. Projeto imobiliário preparado e oculto.
- Formulário só via WhatsApp (validação, mensagem organizada, preenchimento automático vindo das soluções). Sem e-mail, banco ou envio automático.
- FAQ, rodapé com ano automático, Instagram da empresa.
- SEO: metadados por página e idioma, hreflang, Open Graph, sitemap, robots, dados estruturados. Sem Analytics.

## Testado
- `npm run build`, `npm run typecheck` e `npm test` (3/3) passam.
- Desktop e mobile (390 px): Home, Projetos, páginas de projeto, Soluções, Contato.
- Formulário: erros, foco, preenchimento por link e URL do WhatsApp corretos.
- Troca PT/EN, menu mobile, carregamento das imagens, player de vídeo (com um arquivo de teste, já removido).

## Limitação: vídeo do NEXORA OS
O NEXORA OS (localhost:3001) pede login, e eu não uso sua senha. Por isso não gravei o vídeo nem capturei os módulos internos. A página mostra capturas reais da tela de login e o player com "Demonstração em vídeo em preparação.".
Para gravar: `tools/record-os` (passos no README). Você faz o login; o script grava e o site integra no próximo build.

## Pendências suas
- Gravar o vídeo do NEXORA OS (de preferência com dados de demonstração).
- Confirmar com as clientes o uso no portfólio. O site da Bia ainda mostra textos "a confirmar" (no site dela, não aqui).
- Dados do projeto imobiliário, quando existir.
- Aprovar a publicação. Ao publicar, a Vercel vai usar o preset Next.js (definido no `vercel.json`).

## Como rodar
    npm install
    npm run dev
