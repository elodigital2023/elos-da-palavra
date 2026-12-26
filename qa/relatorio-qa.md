# Relatório de QA — Elos da Palavra (MVP)

Auditor: QA independente (não alterei o código do app). Data: 26/12/2026.
Base: `qa/PRD-criterios.md` (PRD 2.0, seção 9). Build avaliado: `dist/` gerado por `npm run build` nesta data.

## 1. Resumo e veredito

**Veredito: APROVADO, com ressalvas.**

Pela regra do PRD (zero críticos, zero altos, US01–US08 aprovadas, testes automatizados executados, integridade verificada), o MVP passa:

- 0 críticos, 0 altos, 8 médios, 8 baixos.
- As 8 histórias funcionam nas três telas (celular, tablet e desktop).
- Testes automatizados: 21/21 unitários, build ok, 36/36 E2E.
- Integridade: os 31.102 versículos são idênticos ao VPL bruto e as conexões amostradas batem 100% com a OpenBible.

Ressalvas importantes antes de abrir ao público:

- Os médios D01 a D04 pesam na experiência do celular, justamente no mapa e na volta ao mapa (US03 e US04). Recomendo corrigir antes do lançamento.
- As 12 descobertas estão com `validated: false` e a tela mostra "Conteúdo editorial em revisão". O PRD (F04) exige conteúdo validado. Isso é uma pendência editorial do dono, não um defeito de código. As referências conferem com a base (seção 5).

## 2. Histórias de usuário

| História | Status | Observação |
|---|---|---|
| US01 Começar sem cadastro | Aprovada | Home → "Começar a ler" → Gênesis 1 em 1 clique, sem login. |
| US02 Navegar | Aprovada | Livros → capítulo → versículos. Anterior/seguinte dentro do livro e entre livros: Ml 4 → Mt 1, Mt 1 → Ml 4 (também ao carregar direto), Gn 1 sem "anterior", Ap 22 sem "seguinte". |
| US03 Conexões | Aprovada com ressalva | Mapa com até 5 nós, "Mostrar mais" até 15, lista alternativa, seleção, "Explorar a partir daqui", "Voltar à origem". No celular com 10–15 nós há toques que caem no nó errado (D01), e o painel da conexão aparece fora da tela (D02). |
| US04 Abrir outra passagem e voltar | Aprovada com ressalva | Hb 7 → mapa → Gn 14:18-20 → "Ler passagem" (3 versículos destacados) → "Voltar ao mapa" funciona. O botão fica fora da vista depois da rolagem (D04), e o painel de ações cobre a passagem (D03). |
| US05 Favorito incluir/remover/persistir | Aprovada | Incluir pelo leitor, remover pelo progresso. Persiste após recarregar e após fechar e reabrir o navegador (perfil persistente, IndexedDB conferido). |
| US06 Continuar leitura | Aprovada | Após fechar e reabrir: "Continuar a ler" abre Rm 8:28 com o versículo selecionado. O menu "Ler" leva ao último capítulo. |
| US07 Evolução | Aprovada | Sequência, sessões (intervalo de 30 min), conexões únicas e 5 conquistas sem duplicar. "Sete dias" é liberada no 7º dia e mantém a data original no 8º. Uma falha zera a sequência sem penalidade e mostra a maior sequência. Virada da meia-noite conta 2 dias e 1 sessão. |
| US08 Descoberta | Aprovada (pendência editorial) | As 12 descobertas abrem, com 2–3 passagens relacionadas, texto vindo da base e botão de explorar. A conquista é liberada ao explorar. O conteúdo ainda aguarda validação. |

## 3. Testes automatizados

| Suíte | Comando | Resultado |
|---|---|---|
| Unitários (Vitest) | `npx vitest run` | 4 arquivos, **21/21 aprovados** (progress, storage, refs, data) |
| Build | `npm run build` | ok: `tsc` sem erros e `vite build` gerou JS de 185 kB (61 kB gzip) |
| E2E (Playwright) | `CHROMIUM_PATH=/tmp/chromium npx playwright test` | **36/36 aprovados**: 12 fluxos × celular, tablet e desktop, incluindo PWA offline e referência inexistente |

Os testes exploratórios ficaram fora do projeto, em `/tmp/qa/*.cjs`, rodando contra o preview na porta 4174. Bloqueei qualquer acesso externo, inclusive Google Fonts, por isso as capturas usam a fonte reserva.

## 4. Integridade dos dados

- **Texto bíblico.** Comparei todos os **31.102** versículos de `public/data/text` com `bliv-tr_vpl.txt`: **0 divergências**. Uma amostra aleatória de 60 também deu 60/60. Nenhum versículo vazio. Os totais seguem a versificação KJV:
  - 66 livros; Sl 150 capítulos; Sl 119 com 176 versículos; Sl 117 com 2.
  - Ml 4 capítulos; Jn 1:17 existe; Jl 3 capítulos.
  - Livros curtos: Ob, Fm, 2Jo, 3Jo (14 versículos) e Jd (25 versículos).
  - `meta.json` tem contagens iguais às do texto.
- **Conexões.** Amostrei 84 versículos: 80 aleatórios mais Hb 7:1, Gn 14:18, Jo 3:16 e Sl 110:4. Recalculei a partir do arquivo bruto da OpenBible: só votos > 0, sem autorreferência, destino precisa existir, ordem por votos estável, as 15 primeiras. **84/84 idênticos.**
- **Verificação global das 278.616 conexões:**
  - nenhuma com voto ≤ 0;
  - todas ordenadas e com no máximo 15 por versículo;
  - todos os destinos existem;
  - nenhuma autorreferência e nenhuma duplicada.
  - Há 512 intervalos que cruzam capítulo ou livro (ex.: Rm 1:7 → Ef 6:23–Fp 1:2). São legítimos na fonte e o app os formata corretamente.
- **Descartes do gerador (5 inválidos).** São intervalos para 3Jo 1:15, que não existe na versificação usada. O descarte está correto.
- **Referências das descobertas e dos versículos em destaque.** Todas as 46 existem, e os textos conferem com o tema de cada descoberta.
- **Referências inexistentes:**
  - `#ler-JUD-5` mostra "Este capítulo não existe em Judas." (ok).
  - `#ler-XYZ-1` vai para Livros (ok).
  - `#mapa-GEN-99-1` e `#mapa-GEN-1-99` não quebram, mas a mensagem é enganosa (D07).
  - `#ler-HEB-7-99` não avisa (D09).

## 5. Defeitos

| ID | Severidade | Resumo |
|---|---|---|
| D01 | Médio | Mapa no celular com 10–15 nós: áreas de toque e rótulos sobrepostos, toque cai no nó errado |
| D02 | Médio | Ao selecionar um nó, o painel da conexão aparece abaixo da dobra (celular e desktop), sem rolagem |
| D03 | Médio | O painel fixo de ações cobre o versículo tocado e a passagem destacada |
| D04 | Médio | "← Voltar ao mapa" fica fora da vista depois que o leitor rola até a passagem |
| D05 | Médio | Teclado: as ações do versículo ficam no fim da página (dezenas de Tabs), o foco não vai ao painel, Esc não fecha |
| D06 | Médio | Leitor de tela: o nome do versículo é só "Versículo N"; o aria-label esconde o texto bíblico |
| D07 | Médio | Mapa de passagem inexistente diz "ainda não tem conexões" em vez de "não existe" |
| D08 | Médio | Dado local com livro inválido derruba o app inteiro (tela em branco); não há error boundary |
| D09 | Baixo | `#ler-HEB-7-99` não avisa e grava "Você parou em Hebreus 7:99" |
| D10 | Baixo | Voltar e depois avançar no navegador apaga o caminho do mapa ("Voltar à origem" some) |
| D11 | Baixo | Foco do teclado quase invisível nos nós do Antigo Testamento (laranja sobre laranja) |
| D12 | Baixo | Títulos de salmos colados ao texto no versículo em destaque; pontuação sem espaço vinda da fonte |
| D13 | Baixo | Legenda do mapa quebra mal no celular |
| D14 | Baixo | Google Fonts carregadas de servidor externo (privacidade e offline) |
| D15 | Baixo | Descoberta com id inexistente cai na do dia sem aviso; rótulo "Descoberta do dia" aparece em todas |
| D16 | Baixo | "Voltar ao mapa" continua no leitor em capítulos sem relação com o mapa |

### D01 — Médio — Mapa no celular com 10–15 nós: toques e rótulos sobrepostos
- Passos: celular 390×844 com toque, abrir `#mapa-JOH-3-16`, tocar "Mostrar mais" 2 vezes (15 nós).
- Resultado:
  - Com 10 nós, 5 pares de áreas de toque (`rect.hit` de 104×64) se sobrepõem.
  - Com 15 nós, são 13 pares, e os rótulos se sobrepõem: "1Jo 4:9-10" × "Rm 8:32" e "1Tm 1:15-16" × "Rm 5:10".
  - Tocar no círculo de **Rm 5:8** seleciona outro nó, e tocar no rótulo de **Jo 11:25-26** também.
  - Tablet e desktop: 0 sobreposições.
- Esperado: cada nó seleciona a si mesmo e os rótulos ficam legíveis.
- Evidência: `/tmp/qa/celular-mapa15.png`, script `/tmp/qa/map.cjs` e `/tmp/qa/map10.cjs`.

### D02 — Médio — Painel da conexão selecionada fora da tela
- Passos: `#mapa-HEB-7-1`, tocar em "Gn 14:18-20".
- Resultado: o painel (referência, texto, "Ler passagem", "Explorar a partir daqui") começa em y=935 com tela de 844 no celular, e em y=829 com tela de 800 no desktop. Nada rola. A única reação visível é o contorno do nó, e quem não rola não descobre as ações. No tablet o painel fica visível.
- Esperado: o PRD F03 pede "ao selecionar: destacar nó, mostrar referência…". O painel deveria rolar até a vista ou abrir como folha inferior.
- Evidência: `/tmp/qa/celular-flow-panel.png`, `/tmp/qa/desktop-flow-panel.png`, script `/tmp/qa/vis.cjs`.

### D03 — Médio — Painel de ações cobre o versículo selecionado
- Passos:
  - (a) Celular, `#ler-PSA-119`, tocar um versículo no quarto inferior da tela: o versículo 8 começa em y=643 e o painel em y=602, então fica coberto. No desktop acontece o mesmo (versículo 15 em y=625, painel em y=618).
  - (b) No mapa de Hb 7:1, "Ler passagem" de Gn 14:18-20: o versículo 18 vem centralizado e já selecionado, e o painel cobre o versículo 20 da passagem destacada.
- Esperado: o versículo tocado e a passagem aberta ficam visíveis acima do painel. Por exemplo, rolar para compensar ou não abrir o painel automaticamente ao chegar por "Ler passagem".
- Evidência: `/tmp/qa/celular-flow-gen14.png`, `/tmp/qa/vis.cjs`.

### D04 — Médio — "← Voltar ao mapa" sai da vista
- Passos: mapa → "Ler passagem" (Gn 14:18-20, também Hb 7:25-26 etc.).
- Resultado: o leitor rola até o versículo, e o botão "Voltar ao mapa", que fica no topo do capítulo e não é fixo, sai da tela nas três telas. Para voltar, a pessoa precisa subir o capítulo inteiro ou usar o voltar do navegador.
- Esperado: a volta ao mapa (US04) visível sem rolagem, por exemplo dentro do painel ou fixa no topo.
- Evidência: `/tmp/qa/celular-flow-gen14.png`, `/tmp/qa/vis.cjs`.

### D05 — Médio — Acessibilidade por teclado no leitor
- Passos: desktop, `#ler-HEB-7`, Tab até o versículo 3, Enter.
- Resultado:
  - O painel abre, mas o foco fica no versículo.
  - O painel é o último elemento do DOM: foram **29 Tabs** até "Explorar conexões" em Hb 7. Em Sl 119 seriam mais de 170.
  - Esc não fecha o painel.
- Esperado: o foco vai para o painel (ou o painel vem logo após o versículo no DOM), e Esc fecha e devolve o foco.
- Evidência: `/tmp/qa/a11y.cjs`.

### D06 — Médio — Nome acessível do versículo sem o texto
- `span role="button" aria-label="Versículo N"`. O aria-label substitui o conteúdo, então quem navega por Tab com leitor de tela ouve "Versículo 1, botão" e não o texto. Isso vai contra "a Palavra é a protagonista" e contra a acessibilidade pedida no PRD.
- Esperado: um nome que inclua o texto, ou um rótulo só no número, deixando o texto acessível.
- Evidência: o snapshot ARIA em `/tmp/qa/a11y.cjs` mostra `button "Versículo 1"`.

### D07 — Médio — Mapa de passagem inexistente com mensagem errada
- Passos: `#mapa-GEN-99-1` e `#mapa-GEN-1-99`.
- Resultado:
  - Título "Conexões de Gênesis 99:1", texto central vazio, link "Ler Gênesis 99".
  - Mensagem: "A base de referências ainda não tem conexões para este versículo", que sugere que o versículo existe.
  - O evento `mapa_aberto` é contado e a trilha guarda a referência inválida. Por isso, depois, o leitor mostra "Voltar ao mapa" para ela.
- Esperado: "Esta passagem não existe…" e um caminho de volta (PRD, plano de teste 8: passagens inexistentes).
- Evidência: `/tmp/qa/celular-mapa-GEN-99-1.png`, `/tmp/qa/celular-mapa-GEN-1-99.png`.

### D08 — Médio — Dado local corrompido derruba o app
- Passos: no console, `localStorage.setItem('elos-da-palavra:progress-backup', JSON.stringify({lastReading:{book:'XXX',chapter:1,at:1},savedAt:Date.now()+1e9}))` e abrir `#inicio`.
- Resultado: tela em branco, com `TypeError: Cannot read properties of undefined (reading 'name')`, na Home e no Progresso.
  - `normalize()` só confere se `book` é string, e o próprio comentário diz que "dados corrompidos não quebram o app".
  - Não existe error boundary, então qualquer erro de renderização derruba o app inteiro.
- Esperado: descartar uma última leitura com livro desconhecido e ter uma tela de erro com recuperação (requisito técnico "tratamento de erros").
- Evidência: `/tmp/qa/persist.cjs`.

### D09 — Baixo — Versículo inexistente no leitor
- `#ler-HEB-7-99`: abre Hebreus 7 sem aviso, e a Home passa a mostrar "Você parou em Hebreus 7:99". `#ler-GEN-99` não grava (correto).
- Esperado: avisar e não gravar um versículo inválido.
- Evidência: `/tmp/qa/persist.cjs`.

### D10 — Baixo — Voltar/avançar do navegador perde o caminho do mapa
- Passos: Hb 7:1 → "Explorar a partir daqui" (Gn 14:18) → de novo (Sl 110:4) → Voltar do navegador (a trilha "Hb 7:1 › Gn 14:18" ok) → Avançar.
- Resultado: a trilha vira só "Sl 110:4" e "Voltar à origem" desaparece.
- Evidência: `/tmp/qa/flow.cjs`.

### D11 — Baixo — Foco do teclado pouco visível nos nós do AT
- O foco é um contorno `--arc` (#d9962b) sobre o círculo AT (#c9821f), com contraste quase nulo. O nó do NT (verde) fica ok.
- Evidência: `/tmp/qa/desktop-kbd-map-focus.png`, nó "Gn 14:18-20" focado.

### D12 — Baixo — Títulos de salmos e espaçamento na exibição
- O texto é fiel à fonte, mas na Home o "Versículo em destaque" pode mostrar "Salmo de Davi:O SENHOR é meu pastor…" (Sl 23:1) ou "Cântico sobre “Alamote”; para o regente, dos filhos de Coré:Deus [é] nosso refúgio…" (Sl 46:1).
- 256 versículos da fonte têm pontuação sem espaço (ex.: At 8:37 "lícito;E").
- Sugestão: trocar os destaques com título ou tratar só a exibição, sem alterar o texto.

### D13 — Baixo — Legenda do mapa quebra no celular
- O marcador "●" do Novo Testamento fica numa linha e o texto "Novo Testamento" na seguinte.
- Evidência: `/tmp/qa/celular-flow-panel.png`.

### D14 — Baixo — Fontes externas (Google Fonts)
- `index.html` carrega Literata e Figtree de fonts.googleapis.com.
- Efeitos: o IP do usuário vai para o Google, o que é um ponto de LGPD frente ao texto de privacidade do Sobre. O service worker não guarda essas fontes (só a mesma origem), então offline cai na fonte reserva.
- Sugestão: hospedar as fontes no próprio site.

### D15 — Baixo — Descobertas: id inexistente e rótulo
- `#descoberta-inexistente` mostra a descoberta do dia sem aviso.
- O título "Descoberta do dia" aparece também nas descobertas abertas por "Outras descobertas".

### D16 — Baixo — "Voltar ao mapa" em contexto errado
- A trilha só é limpa fora de mapa e leitor. Quem sai do mapa pelo menu "Ler", ou digita outro capítulo, vê "← Voltar ao mapa" num capítulo sem relação com aquele mapa.

## 6. Avaliação da interface frente ao PRD

- **Minimalismo e tom.** Fundo branco, uma cor de destaque (verde petróleo) e o dourado dos arcos. Sem moedas, ranking, confete ou ícones infantis. As conquistas são discretas (✓ e "Ainda não"). Atende "sem aparência infantil".
- **Palavra como protagonista.** No leitor, o texto serifado é grande e central, com número discreto e destaque suave. A Home abre com o versículo em destaque. O mapa mostra o texto do versículo central antes do grafo. Atende.
- **Tema escuro.** Persiste após recarregar, com bom contraste no leitor, no mapa e na Home (`/tmp/qa/celular-dark-*.png`).
- **Responsivo.** Sem rolagem horizontal em 15 rotas × 3 telas. Navegação inferior no celular. Os problemas de layout estão em D01 a D04 e D13.
- **Honestidade de dados.** "Tipo de relação: Não classificado pela fonte" e "A fonte não traz explicação". Não inventa tipo nem explicação. Mostra os votos da OpenBible. Créditos e licenças no leitor, no mapa e no Sobre. Atende "não inventar conexões e não inferir tipo".
- **Persistência e privacidade.** IndexedDB com cópia em localStorage e aviso discreto "só neste aparelho… não é sincronizado". Os indicadores são contadores locais. Atende, com a ressalva de D14.
- **Outros.** Nenhum erro de console nos fluxos (o único é a fonte externa que eu bloqueei). Nenhum botão sem nome acessível. Um h1 por página, `lang="pt-BR"`, títulos de página dinâmicos e meta description/OG presentes.

## 7. Observações

- O PWA foi coberto pelo E2E nº 7 (manifesto, ícones, leitura offline do capítulo já aberto) e passou nas 3 telas. Não testei a instalação real em aparelho.
- O botão "Compartilhar" no ambiente de teste caiu no caminho de copiar ("Referência copiada"). O `navigator.share` nativo não foi testado em aparelho real.
- O contador `conexao_explorada` dos indicadores locais soma cliques repetidos. A métrica de progresso (conexões únicas) não duplica, e não há pontos ligados a esse evento.
- Os textos das descobertas estão coerentes com as passagens. Mesmo assim, precisam da validação editorial do dono antes da publicação (F04).

## Regressão (após correções)

Data: 26/12/2026. Build novo gerado com `npm run build` (sem erros). Os scripts da regressão ficam em `/tmp/qa2/*.cjs` e rodam contra o preview na porta 4175, com acesso externo bloqueado. As capturas também estão em `/tmp/qa2`. Não alterei o código do app.

### Testes automatizados

| Suíte | Resultado |
|---|---|
| Unitários (`npx vitest run`) | 4 arquivos, **21/21 aprovados**. Nenhum teste unitário novo para as correções (normalize, displayText). |
| Build (`npm run build`) | ok. JS de 190,75 kB (62,9 kB gzip). As fontes agora vêm do próprio site (woff/woff2 em `dist/assets`). |
| E2E (`CHROMIUM_PATH=/tmp/chromium npx playwright test`) | **42/42 aprovados**: 14 fluxos × celular, tablet e desktop. Os 2 fluxos novos são o nº 9 (regressão do QA) e o nº 10 (dado estragado). |

### Situação dos defeitos

| ID | Sev. | Situação | Evidência |
|---|---|---|---|
| D01 | Médio | **Corrigido** | Celular, 6 mapas (Jo 3:16, Hb 7:1, Gn 1:1, Sl 23:1, Rm 8:28, Is 53:5) com 10 e 15 nós. Zero rótulos sobrepostos e zero rótulos sobre círculos. Tocar o círculo e o rótulo de cada nó seleciona o próprio nó em 100% dos casos (`map10c.cjs`, `map10d.cjs`). As áreas de toque ainda se sobrepõem nas bordas (6 pares com 15 nós), mas o toque no círculo ou no rótulo acerta sempre. Os erros que aparecem em `map10b.cjs` são artefato do teste: toques a 60 ms, durante a rolagem suave até o painel. Captura: `celular-mapa15.png`. |
| D02 | Médio | **Corrigido** | Ao selecionar, o painel rola até a vista. No celular fica em y=376–844, com "Ler passagem" e "Explorar a partir daqui" visíveis. No desktop fica em y=526–800 (`vis2.cjs`, `celular-D02-painel.png`). |
| D03 | Médio | **Corrigido** | "Ler passagem" não abre mais o painel: Gn 14:18-20 fica destacado e visível, sem nada por cima. Tocar um versículo baixo (Sl 119 e Gn 14:20) faz a página rolar, e o versículo fica acima do painel nas 3 telas (`celular-D03-v20.png`, `celular-D03-sl119.png`). |
| D04 | Médio | **Corrigido** | O cabeçalho do leitor é fixo (sticky). "← Voltar ao mapa" fica em y=69 e visível nas 3 telas depois da rolagem (`celular-D04-lerpassagem.png`). |
| D05 | Médio | **Corrigido** | Enter no versículo leva o foco a "Explorar conexões (7)". Depois vêm Favoritar, Compartilhar e Fechar. Esc fecha o painel e devolve o foco ao versículo (`kbd.cjs`). |
| D06 | Médio | **Corrigido** | Nome acessível: `button "1Porque este Melquisedeque…"`, com o texto bíblico incluído. Resíduo baixo: falta separar o número do texto (N03). |
| D07 | Médio | **Corrigido** | `#mapa-GEN-99-1` e `#mapa-GEN-1-99` mostram "Esta passagem não existe. Ver os capítulos de Gênesis", sem texto central e sem o link "Ler". O leitor não mostra mais "Voltar ao mapa" depois disso. Resíduo baixo em N01. |
| D08 | Médio | **Corrigido** | Com livro "XXX" e favorito "ZZZ.1.1" no localStorage, Home e Progresso abrem normalmente, sem erros. Existe um ErrorBoundary com "Algo deu errado nesta tela / Voltar ao início" (`persist.cjs`). |
| D09 | Baixo | **Corrigido** | `#ler-HEB-7-99` mostra "Hebreus 7 tem 28 versículos; o versículo 99 não existe." A Home grava "Você parou em Hebreus 7." (`celular-D09.png`). |
| D10 | Baixo | **Não corrigido** | Hb 7:1 → Gn 14:18 → Sl 110:4 → Voltar do navegador (trilha ok) → Avançar: a trilha vira só "Sl 110:4" e "Voltar ao início" some. Igual no celular e no desktop (`flow.cjs`). |
| D11 | Baixo | **Corrigido** | O foco de teclado no nó agora é um retângulo tracejado, escuro no tema claro e claro no escuro, bem visível no AT (`desktop-D11-foco-AT.png`, `desktop-D11-foco-AT-dark.png`). |
| D12 | Baixo | **Parcial** | Títulos de salmos ok: "Salmo de Davi: O SENHOR é meu pastor…" e "…dos filhos de Coré: Deus [é]…". O destaque GAL.5.22, que aparecia cortado, saiu da lista. Falta a pontuação sem espaço depois de ";": At 8:37 ainda mostra "é lícito;E respondendo…" (resto da sugestão original). |
| D13 | Baixo | **Corrigido** | A legenda fica numa linha por item, com o marcador junto do texto (`celular-D13-legenda.png`). |
| D14 | Baixo | **Corrigido** | Nenhuma referência a googleapis/gstatic em `index.html`, `dist` ou `src`. Literata e Figtree carregam do próprio site, e o SW as guarda (mesma origem). |
| D15 | Baixo | **Corrigido** | Um id inexistente mostra "Não encontramos essa descoberta. Esta é a de hoje." A do dia leva o rótulo "Descoberta do dia". As outras levam só "Descoberta" (`celular-D15.png`). |
| D16 | Baixo | **Corrigido** | "Voltar ao mapa" aparece só no capítulo aberto pelo mapa. Some em Gn 15 (seguinte), em Rm 8 digitado e pelo menu "Ler" (`misc.cjs`). |

**Resumo:** 14 corrigidos, 1 parcial (D12, baixo), 1 não corrigido (D10, baixo).

### Passada pelos fluxos no celular (390×844)

- **US01:** "Começar a ler" abre Gn 1 sem login.
- **US02:** livros, capítulo e versículos funcionam. Ml 4 ↔ Mt 1 ok. Ap 22 sem "seguinte". Mt 1 carregado direto mostra "← Ml 4".
- **US03:** mapa com 5, depois 10 e 15 nós. Lista, seleção e "Explorar a partir daqui" funcionam. "Voltar ao início (Hb 7:1)" (texto renomeado) funciona.
- **US04:** Hb 7 → Gn 14:18-20, com 3 versículos destacados, e "Voltar ao mapa" visível.
- **US05:** incluir, remover e persistência após fechar e reabrir o navegador ok (IndexedDB).
- **US06:** "Continuar a ler" abre Rm 8:28 destacado e na tela. Agora não abre o painel, por desenho (D03).
- **US07:** 7 dias liberam "Sete dias", e a data se mantém no 8º. Sessões a cada 30 min. Uma falha zera a sequência e mostra a maior. Na meia-noite contam 2 dias e 1 sessão (`clock.cjs`).
- **US08:** as 12 descobertas abrem com 2–3 passagens, sem "Carregando…" preso. "Explorar conexões" leva ao mapa. A conquista é liberada.
- **Tema escuro:** persiste ao recarregar. Início, leitor com painel, mapa com painel, descoberta, progresso e sobre ficam legíveis e sem rolagem horizontal (`celular-dark-*.png`).
- **Erros de console:** nenhum nos fluxos.
- **Licenças da revisão de produto:** aplicadas.
  - O Sobre lista as adaptações do OpenBible, a data em dd/mm/aaaa, os colchetes e a numeração dos Salmos.
  - Home, Descoberta e Favoritos têm "Bíblia Livre" junto do texto.
  - O compartilhamento sai com "(Bíblia Livre, CC BY 3.0 BR)".

### Conferência das 12 explicações (src/data/discoveries.ts × public/data/text)

As citações entre aspas foram conferidas palavra por palavra com a base. As correções Altas e Médias da revisão de produto foram aplicadas:
- grande-mandamento, novo-pacto, sumo-sacerdote, pastor (EZE 34:11-12);
- melquisedeque (HEB 7:1-3 e "Abrão");
- promessa-abraao (nova pergunta), belém, no-princípio (COL 1:16-17), jonas.

Erro factual claro: nenhum. Única imprecisão: N02 (baixo).

Pendência editorial (não é defeito de código): as 12 descobertas continuam com `validated: false`, e a tela mostra "Conteúdo editorial em revisão." O PRD F04 pede validação pelo dono antes da publicação.

### Defeitos novos

| ID | Sev. | Resumo |
|---|---|---|
| N01 | Baixo | O mapa de passagem inexistente (`#mapa-GEN-99-1`) ainda entra na trilha (sessionStorage `["GEN.99.1"]`, mostrada como "Gn 99:1") e conta `mapa_aberto` nos indicadores locais. É o resíduo do D07. |
| N02 | Baixo | Descoberta "cordeiro": a citação "como cordeiro ao matadouro" não é literal. Is 53:7 diz "tal como cordeiro ele foi levado ao matadouro". Sugestão: "levado 'ao matadouro' 'tal como cordeiro'" ou citar a frase inteira. |
| N03 | Baixo | O nome acessível do versículo junta número e texto sem separação ("1Porque este…"). Sugestão: espaço ou rótulo invisível ("Versículo 1: …"). |

Observações (não são defeitos):
- No celular, depois de selecionar um nó, a rolagem até o painel tira o nó da vista. É esperado.
- As áreas de toque ainda se sobrepõem nas bordas com 15 nós, mas sem efeito nos toques no círculo ou no rótulo.

### Veredito final

**APROVADO.**
- Zero críticos e zero altos (regra do PRD).
- Os 8 médios anteriores foram corrigidos.
- Ficam 5 baixos abertos: D10, D12 (parcial), N01, N02 e N03.
- Testes: 21/21 unitários, build ok, 42/42 E2E.
- Antes de abrir ao público, falta a validação editorial das 12 descobertas pelo dono (`validated: true`), como pede o PRD F04.

## Rodada 3: landing e SEO

Data: 26/12/2026. Build testado: `dist/` de 20:54 (igual a `public/` nos arquivos de SEO; nenhum arquivo de `src/`, `public/` ou `scripts/` mais novo que o build). Scripts do QA em `/tmp/qa3/`.

### Testes automatizados

- `npx vitest run`: **26/26** (inclui os 5 novos de `tests/worker.test.ts`).
- `npx tsc -p . --noEmit`: ok.
- `CHROMIUM_PATH=/tmp/chromium npx playwright test`: **45/45** (15 testes × celular, tablet, desktop, inclui o novo "11. Landing").

### 1. Landing (#inicio)

Conferido em 390×844 (touch), 320×640 (touch), 820×1180 (tablet, touch) e 1280×800, nos temas claro e escuro:
- Sem rolagem horizontal e sem erros de console em nenhum dos 8 casos.
- 420 arcos e 66 segmentos desenhados. Texto "Por que o Elos da Palavra existe" visível; no celular o título da seção fica na primeira tela.
- `arcs.json` conferido de forma independente com `data/xref`: 2.005 pares, soma 208.707 conexões entre livros diferentes, **zero diferenças**. Os 278.616 citados na intro batem com a base.
- Toque/clique no meio do gráfico escolhe o livro sob o dedo (Salmos em 390, 820 e 1280). Segundo toque no mesmo livro desmarca.
- Painel: "Salmos tem 33.821 conexões com outros livros", 5 mais ligados (Isaías 3.588, Jó 2.304, Jeremias 1.819, Provérbios 1.748, Deuteronômio 1.313) e "Ler Salmos" → `#livro-PSA`.
- Seletor: rótulo "Escolha um livro" associado (`label for`), 66 livros + opção vazia, foco visível (contorno de 3 px). No teclado, o Tab chega ao seletor logo depois do cabeçalho, as setas trocam o livro e o Tab seguinte entra nos links do painel.
- "Instalar no celular":
  - com o convite do navegador (evento simulado): chama `prompt()` e não mostra a ajuda;
  - sem convite: mostra as instruções de Android e iPhone (`aria-expanded` alterna);
  - com navegador de iPhone: só a instrução do Safari;
  - em modo instalado (standalone): o botão some.
- Screenshots: `/tmp/qa3/{celular,pequeno,tablet,desktop}-{light,dark}-{landing,sel,full}.png`, `desktop-focus-select.png`.

### 2. Versículos em linhas separadas

- Leitor: cada versículo é um bloco, com margem de 0,7em (≈13 px) entre eles. Hb 7 no celular: topos 176, 369, 527, 720… sem sobreposição (`celular-leitor-hb7.png`, `celular-leitor-sheet.png`).
- A seleção, o painel de ações e o favorito continuam funcionando. As páginas `/biblia` usam o mesmo espaçamento.

### 3. SEO (worker, sitemap, robots, llms, og, meta)

Worker importado de `dist/_worker.js` e chamado com `env.ASSETS` lendo `dist/` (`/tmp/qa3/worker.mjs`, `edge.mjs`, `desc.mjs`):
- **Todas as 1.256 URLs `/biblia` do sitemap respondem 200:** 1 índice, 66 livros e 1.189 capítulos.
- **Texto:** em todos os capítulos, o número de versículos e o texto de cada um (depois de desfazer o escape do HTML) são **idênticos** a `data/text` com a mesma regra de exibição do app (`: ` depois de dois-pontos). São 31.102 versículos, sem nenhuma diferença e sem tag crua dentro do texto.
- **Cabeçalho das páginas:** `<title>` único em todas (1.256 distintos) e description única. Canonical e `og:url` iguais ao `<loc>`.
- **JSON-LD:** um bloco por página, todos parseáveis com `JSON.parse`, e o `index.html` também.
- **HTML:** `<p>` balanceados.
- **Links internos:** 1.256 links `/biblia/...` distintos, **0 quebrados**.
- **Tamanho:** média de 9,6 KB por página, a maior com 37 KB (Sl 119).
- **404:** `/biblia/judas/2`, `/biblia/genesis/51`, `/biblia/genesis/0`, `/biblia/xyz`, número gigante. **301:** `/biblia`, `/biblia/genesis`, `/biblia/genesis/1/`. HEAD funciona.
- **Sitemap e robots:** `sitemap.xml` é XML válido, com 1.257 URLs únicas. `robots.txt` aponta o sitemap.
- **Slug:** o do app (`slugify` em `src/data/books.ts`) é o mesmo do sitemap nos 66 livros, incluindo Cânticos, Jó/João e 1-3 João.
- **Compartilhamento simulado no domínio publicado** (Playwright com `pages.dev` roteado para o worker local, `flows.cjs`):
  - o link sai `https://elosdapalavra.pages.dev/biblia/hebreus/7#v1`;
  - a página abre com o v1 na tela;
  - o CTA leva a `/#ler-HEB-7` e "conexões" leva a `/#mapa-HEB-7-3`.
  - Páginas de capítulo, livro e índice sem rolagem horizontal no celular (`celular-seo-*.png`).

### 4. Limites do Cloudflare Pages (arrastar e soltar)

- `dist/`: **157 arquivos** (limite 1.000).
- Maior arquivo: `og.png` com **620.510 bytes** (limite 25 MiB). Maior dado: `data/xref/PSA.json` com 620.495 bytes. Ok.

### Regressão US01–US08 (celular 390×844, contexto persistente)

- **US01:** "Começar a ler" → Gn 1, sem cadastro.
- **US02:** livros e capítulos ok (E2E nos 3 tamanhos).
- **US03:** Hb 7:1 → "Explorar conexões (14)" → mapa → nó Gn 14:18-20 → painel.
- **US04:** "Ler passagem" → Gn 14 com 3 versículos destacados → "← Voltar ao mapa" → `#mapa-HEB-7-1`.
- **US05:** favorito de Hb 7:1 persiste depois de fechar e reabrir o navegador.
- **US06:** ao reabrir, "Continuar a ler" e "Você parou em Gênesis 14:18".
- **US07:** progresso com 1 dia, 1 sessão, 1 conexão e 3 conquistas, sem duplicar.
- **US08:** descoberta do dia abre com explicação e passagens.
- Erros de console: nenhum.

### Pendências das rodadas anteriores

- **N01:** corrigido. A trilha fica `[]` depois de `#mapa-GEN-99-1`. Mas ver L09.
- **N02:** corrigido (citação literal de Is 53:7).
- **D10:** **continua.** Hb 7:1 → Gn 14:18 → Sl 110:4 → Voltar → Avançar: a trilha vira só "Sl 110:4".
- **D12:** parcial. At 8:37 "lícito;E" vem assim da própria fonte.
- **N03:** **continua.** O nome acessível do versículo sai "1Porque este…".

### Defeitos novos

| ID | Sev. | Resumo |
|---|---|---|
| L01 | Médio | No celular, os últimos livros saem do gráfico e não dá para tocá-los. |
| L02 | Baixo | Realce de toque cobre o gráfico inteiro. |
| L03 | Baixo | Primeira escolha de livro não é anunciada pelo leitor de tela. |
| L04 | Médio | O zip de publicação é o build anterior (sem landing e sem SEO). |
| L05 | Médio | Domínio `elosdapalavra.pages.dev` fixo no código. |
| L06 | Baixo | Endereços não canônicos respondem 200. |
| L07 | Baixo | Descrições longas demais para o Google. |
| L08 | Baixo | `og.png` pesada para a prévia do WhatsApp. |
| L09 | Baixo | Trilha perde a origem depois de um mapa inexistente. |

**L01 (Médio): no celular, os últimos livros saem do gráfico e não dá para tocá-los.**
- Causa: em `ArcsHero.tsx`, `Math.max(1, …)` aumenta os livros pequenos sem reescalar o resto, então a soma passa da largura.
- 390 px: o segmento do Apocalipse vai de 373,4 a 377,4 com o SVG terminando em 374 (85% cortado). Tocar na borda direita escolhe **Judas**.
- 360 px (largura comum no Android): o Apocalipse fica **inteiro fora**, e 2 segmentos ficam cortados.
- 320 px: 3 livros fora (Ap, Jd, 3Jo). A borda escolhe **1 João**.
- Os arcos do Apocalipse terminam fora da área. Tablet e desktop estão ok.
- Passos: abrir `/` em 360×640 → tocar no canto direito do gráfico → o painel não mostra Apocalipse.
- Correção sugerida: descontar os mínimos antes de calcular a escala.

**L02 (Baixo): realce de toque cobre o gráfico inteiro.**
- Ao tocar no gráfico, o Chrome pinta toda a área de azul ou cinza, porque não há `-webkit-tap-highlight-color` em `.arcs-box` (`celular-light-sel.png`, `tablet-light-sel.png`).
- Passos: celular → tocar no gráfico.

**L03 (Baixo): primeira escolha de livro não é anunciada pelo leitor de tela.**
- O painel do livro tem `aria-live` no próprio contêiner, que só nasce junto com o conteúdo. Leitores de tela costumam não anunciar essa primeira escolha.
- Sugestão: manter a região live sempre montada e trocar só o texto.

**L04 (Médio): o zip de publicação é o build anterior.**
- `/mnt/project-files/elos-da-palavra-site.zip` é de 20:35, tem 151 arquivos e é o build **anterior**.
- Faltam `_worker.js`, `robots.txt`, `sitemap.xml`, `llms.txt`, `og.png` e `data/arcs.json`, e o JS/CSS é antigo (sem landing).
- O README manda arrastar esse zip, então publicar com ele não leva nada desta rodada.
- Correção: gerar de novo a partir de `dist/` (157 arquivos) antes de publicar.

**L05 (Médio): domínio fixo no código.**
- `elosdapalavra.pages.dev` está fixo no canonical e `og` do `index.html`, no sitemap, robots e llms, nos **301 do worker** (`Response.redirect(SITE + …)`), no teste de hostname do compartilhamento (`Reader.tsx`) e no link do rodapé (`App.tsx`).
- Isso quebra se o nome `elosdapalavra` não estiver livre no Cloudflare (ele cria um subdomínio com sufixo), num preview, num domínio próprio ou na Vercel (que o README ainda cita como alternativa):
  - o canonical aponta para outro site;
  - os 301 de `/biblia` mandam o visitante para outro domínio;
  - o compartilhamento volta ao link do app.
- `build-seo.mjs` aceita o domínio por argumento, mas `index.html` e `src/` não.
- Sugestão: confirmar o subdomínio antes e usar `url.origin` nos redirecionamentos.

**L06 (Baixo): endereços não canônicos respondem 200.**
- `/biblia/genesis/007` responde 200 com o capítulo 7, em vez de 301 (o canonical está certo).
- `/biblia/Genesis/1`, `/biblia/genesis/1/2` e `/biblia/genesis/1.html` não casam com a rota e caem no `ASSETS`. No Pages, isso deve devolver a casca do app com 200 (soft 404).

**L07 (Baixo): descrições longas demais para o Google.**
- 850 das 1.189 descrições de capítulo passam de 160 caracteres (mediana 188, máximo 201).
- O Google corta, e some o "Leia e veja as conexões…".

**L08 (Baixo): `og.png` pesada para a prévia do WhatsApp.**
- `og.png` tem 620 KB (1200×630).
- O WhatsApp costuma não mostrar a imagem da prévia acima de ~300 KB, e o compartilhamento deve ir muito pelo WhatsApp.
- Sugestão: otimizar para menos de 300 KB.

**L09 (Baixo): trilha perde a origem depois de um mapa inexistente.**
- Depois de abrir o mapa de uma passagem inexistente, o próximo mapa válido perde a origem.
- Passos: `/#mapa-GEN-99-1` → mudar o hash para `#mapa-HEB-7-1` → trilha `[]` (o esperado é `["HEB.7.1"]`). Ao explorar a partir de Gn 14:18, a trilha mostra só "Gn 14:18", sem Hb 7:1 e sem "Voltar ao início".
- A partir de `#inicio` ou de um mapa válido funciona.
- Provável efeito da correção do N01: o `missing` do capítulo anterior ainda vale por um render e remove a nova origem.

### Riscos de publicação e observações (não são defeitos)

- **`_worker.js` no arrastar e soltar:** não consegui confirmar na documentação da Cloudflare (sem acesso externo nesta auditoria) que o upload por arrastar ativa o `_worker.js`. Teste rápido depois de publicar:
  - `/biblia/hebreus/7` tem que trazer o texto no código-fonte ("Porque este Melquisedeque");
  - `/biblia/judas/2` tem que dar 404;
  - `/biblia` tem que dar 301.
  - Se vier o app no lugar, publicar com Wrangler.
- **Cota do worker:** sem `_routes.json`, todo pedido (JS, CSS, fontes, JSON de dados) passa pelo worker e conta na cota grátis de pedidos de Functions. Sugestão: `_routes.json` com `include: ["/biblia", "/biblia/*"]`.
- **Gráfico no celular:** ao escolher um livro, o painel empurra "Começar a ler" para baixo da dobra.
- **Texto da intro:** "Cada arco acima é uma dessas ligações" não é exato, porque cada arco junta todas as ligações entre dois livros. Sugestão: "Cada arco junta as ligações entre dois livros".
- **Links "conexões" nas páginas `/biblia`:** com 13 px, o alvo de toque é pequeno no celular.
- **`index.html`:** tem `<meta name="claude:search">`. É inofensivo, mas vale avaliar a remoção na versão pública.
- **Página 404:** tem canonical para `/biblia/` e JSON-LD `{}`. É inofensivo.
- **Descrição do Sl 119:** "Álefe : Bem-aventurados", com espaço antes dos dois-pontos, vem assim da fonte (`[Álefe] :Bem…`).

### Veredito da rodada 3

**APROVADO** pela regra do PRD.
- Zero críticos, zero altos.
- US01–US08 aprovadas.
- Testes automatizados executados: 26/26 unitários e 45/45 E2E.
- Integridade do texto das 1.189 páginas de capítulo verificada contra a base.
- Antes de publicar:
  - L04: gerar o zip de novo a partir de `dist/`;
  - L05: confirmar que `elosdapalavra.pages.dev` está livre;
  - L01: corrigir o gráfico no celular, de preferência;
  - fazer o teste rápido do worker depois do deploy.
- Ficam baixos: L02, L03, L06–L09, D10, D12 (fonte) e N03.
- Continua a pendência editorial: as 12 descobertas com `validated: false` (PRD F04).
