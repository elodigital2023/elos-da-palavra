# Elos da Palavra — MVP (PRD 2.0)

**Site:** https://elodigital2023.github.io/elos-da-palavra/

Leia uma passagem. Descubra suas conexões. Explore a Bíblia como uma grande história.
App web/PWA gratuito, sem cadastro: leitor bíblico, mapa de referências cruzadas por versículo,
descoberta do dia, favoritos, progresso e gamificação leve, tudo guardado no aparelho.

## Dados e licenças
- Texto: Bíblia Livre (BLIVRE), edição Textus Receptus — CC BY 3.0 BR. 66 livros, 1.189 capítulos, 31.102 versículos.
- Referências: OpenBible.info Cross References (versão de 21/09/2026) — CC BY 4.0. Adaptado: sem votos ≤ 0, sem inválidas e
  autorreferências, até 15 por versículo (278.616 conexões usadas). Tipo e explicação: a fonte não traz; o app não inventa.
- Conferência: Hebreus 7:1 (texto e as 14 conexões) batem com ebible.org e openbible.info (26/12/2026); o QA comparou os 31.102
  versículos com o arquivo da fonte e 84 versículos de conexões com a OpenBible, sem divergência.
- Gerar dados: `node scripts/build-data.mjs <bliv-tr_vpl.txt> <cross_references.txt>` (saída em public/data).

## Stack
Vite + React + TypeScript, CSS próprio, mapa em SVG próprio, IndexedDB (com cópia de segurança em localStorage),
rotas por hash (#ler-HEB-7-1, #mapa-HEB-7-1), PWA (manifest + service worker), fontes locais (sem Google).
Troca em relação ao PRD (Next.js, Tailwind, Cytoscape/D3): site 100% estático roda igual na homologação e na Vercel/Cloudflare,
sem servidor; o mapa precisava de poucos nós, então SVG próprio ficou menor e mais acessível.
Persistência trocável: `src/lib/storage.ts` (interface KeyValueStore) — no Premium entra um banco remoto.

## Rodar
```
npm install
npm run dev          # desenvolvimento
npm test             # 26 testes de unidade, integridade dos dados e páginas de leitura
npm run build        # gera dist/
npx playwright test  # 15 fluxos de ponta a ponta em celular, tablet e desktop (CHROMIUM_PATH opcional)
```

## Publicar (aprovado pelo Erick em 26/12/2026)
Repositório: github.com/elodigital2023/elos-da-palavra (branch main).
Endereço: https://elodigital2023.github.io/elos-da-palavra/ (definido em `.env`, VITE_SITE_URL).
Como publica: cada push na main roda `.github/workflows/pages.yml` (testes + `npm run build`), que grava dist/ no branch gh-pages;
o GitHub Pages publica a partir do branch gh-pages (raiz). Publicado pela primeira vez em 26/12/2026.
`npm run build` gera em dist/: o app, as 1.256 páginas estáticas de leitura em /biblia/ (para buscadores),
sitemap.xml, robots.txt, llms.txt, og.jpg, 404.html e .nojekyll. Todos os links usam o subcaminho /elos-da-palavra/.
Republicar: altere o código, faça commit e push na main; o deploy roda sozinho (ou em Actions > "Publicar no GitHub Pages" > Run workflow).
IndexNow (Bing, Yandex e outros): o arquivo de chave fica em public/<chave>.txt; para avisar mudanças, envie as URLs com
`node scripts/indexnow.mjs` depois de publicar.
Observação: no github.io o robots.txt fica em /elos-da-palavra/robots.txt, que os buscadores não leem; envie o sitemap pelo Google Search Console.
Para outro endereço (ex.: domínio próprio ou Cloudflare Pages), troque VITE_SITE_URL e rode o build de novo; no Cloudflare o dist/_worker.js
também serve as páginas de leitura.

## Pendências e limitações (MVP)
- As 12 "Descobertas do dia" estão revisadas contra o texto, mas aguardam a validação editorial do Erick (`validated: false`).
- Indicadores do PRD são contados só no aparelho (privacidade). Para o time ver os números, decidir uma ferramenta sem cookies
  (ex.: Cloudflare Web Analytics) na publicação.
- Pontuação sem espaço em ~250 versículos da própria fonte (ex.: "lícito;E"): mantida para não alterar o texto.
- Voltar e avançar no navegador pode perder o caminho do mapa (baixo).
- Na homologação dentro do Claude não há instalação como app (service worker bloqueado ali); na Vercel funciona.

Relatórios: qa/relatorio-qa.md (QA independente + regressão) e qa/revisao-produto.md (conteúdo e licenças).
