# Revisão de produto, conteúdo e licenças — Elos da Palavra (MVP)

Data: 26/12/2026 · Revisor: Claude (somente leitura, nenhum código alterado)
Base conferida: `public/data/text/*.json` (Bíblia Livre, edição TR) e `public/data/xref/*.json` (OpenBible).
Severidade: **Alta** = afirmação falsa ou requisito do PRD não cumprido · **Média** = impreciso ou relevante de uso · **Baixa** = ajuste fino.

Resumo
- 2 descobertas com erro factual (Alta), 6 com imprecisão (Média), 4 só com ajuste fino.
- Todas as 34 referências das descobertas existem na base e todas as ligações main→related existem no OpenBible (ida ou volta).
- Licenças: atribuição básica ok; falta indicar as modificações nos dados do OpenBible (CC BY 4.0 exige) e crédito junto ao texto em algumas telas.
- Escopo F01–F06 coberto; gamificação respeita as regras. A pendência de escopo é: indicadores do PRD não são mensuráveis (contagem só local).

---

## 1. Conteúdo editorial (src/data/discoveries.ts)

### 1.1 grande-mandamento — **Alta**
- Texto atual: "Jesus responde citando Deuteronômio 6: amar a Deus de todo o coração, de toda a alma e de todo o entendimento. Marcos e Lucas registram a mesma resposta."
- Problema 1: Dt 6:5 na base diz "coração… alma… e com todo tua poder". "Entendimento" não está em Deuteronômio; aparece em Mt 22:37.
- Problema 2: em Lc 10:25-28 quem diz o mandamento é o "estudioso da Lei", e Jesus responde "Respondeste bem". Além disso, é outro episódio (pergunta sobre herdar a vida eterna). Não é "a mesma resposta" de Jesus.
- Sugestão: "Jesus responde citando Deuteronômio 6:5: amar a Deus de todo o coração e de toda a alma. Mateus acrescenta 'de todo o entendimento' e chama este de 'o primeiro e grande mandamento'. Marcos registra a mesma resposta, começando por 'Ouve, Israel'. Em Lucas, é um estudioso da Lei que cita esse mandamento, e Jesus aprova."

### 1.2 novo-pacto — **Alta**
- Texto atual: "Na última ceia, Jesus fala do 'novo pacto' no seu sangue".
- Problema: as aspas citam palavras que não estão na tradução usada. Lc 22:20 e 1Co 11:25 na Bíblia Livre dizem "o Novo Testamento em meu sangue". O leitor abre a passagem e não encontra a frase.
- Sugestão: "Na última ceia, Jesus fala do 'Novo Testamento em meu sangue' (testamento aqui tem o sentido de pacto, aliança). Paulo repete essas palavras em 1 Coríntios, e Hebreus cita Jeremias por extenso (Hb 8:8-12)."
- Pergunta "O que é o novo pacto?": neutra, mas tradições católicas usam "nova aliança". **Baixa**: "O que é o novo pacto (a nova aliança)?"

### 1.3 sumo-sacerdote — **Média**
- "Paulo diz o mesmo em Romanos" é exagero: Rm 8:34 diz que Cristo "está à direita de Deus, e intercede por nós", mas não fala de sacerdote.
- "Assentado à direita do trono de Deus": Hb 8:1 diz "sentado à direita do trono da Majestade nos céus".
- "Em Israel, o sumo sacerdote representava o povo diante de Deus" não está em nenhuma passagem listada. Hb 5:1 sustenta isso ("constituído em prol das pessoas nas coisas relativas a Deus").
- Sugestão: "Hebreus explica que todo sumo sacerdote é constituído 'em prol das pessoas nas coisas relativas a Deus' (5:1) e apresenta Jesus nessa função: ele está 'sentado à direita do trono da Majestade nos céus' e vive 'para interceder' pelos que se aproximam de Deus. Em Romanos, Paulo também diz que Cristo está à direita de Deus e intercede por nós."
- Se a citação de 5:1 entrar, trocar ROM.8.34 por HEB.5.1 (ou manter as 3 e citar 5:1 só no texto).

### 1.4 pastor — **Média**
- A pergunta é sobre "Deus como pastor", mas Ez 34:23 fala de um pastor que Deus vai levantar ("meu servo Davi"), não de Deus como pastor. Na mesma passagem, Ez 34:11-12 é que mostra Deus como pastor ("eu mesmo procurarei minhas ovelhas") e está na base do OpenBible para Sl 23:1.
- "Davi, que cuidou de ovelhas" vem de 1Sm 16:11, que não está listado (fato bíblico, só falta a fonte). **Baixa**.
- Sugestão: trocar EZE.34.23 por EZE.34.11-EZE.34.12 e escrever: "O salmo, atribuído a Davi (que apascentava ovelhas, 1Sm 16:11), descreve o cuidado de Deus com a imagem do pastor. Isaías e Ezequiel usam a mesma imagem para Deus, e em João Jesus diz: 'Eu sou o bom Pastor'."

### 1.5 melquisedeque — **Média**
- "Hebreus retoma as duas passagens": verdadeiro, mas a leitura de Gênesis por Hebreus está em Hb 7:1-3, que não está entre as relacionadas. HEB.7.17 repete a mesma citação do Salmo que já está em HEB.5.6 (principal), então é redundante.
- Em Gn 14:19 o nome ainda é "Abrão". **Baixa**.
- Sugestão: trocar HEB.7.17 por HEB.7.1-HEB.7.3 (HEB.7.3 está na base para HEB.5.6) e escrever "…e abençoa Abrão (mais tarde chamado Abraão)".

### 1.6 cordeiro — **Média**
- "A imagem lembra os cordeiros oferecidos nos sacrifícios do Antigo Testamento": nenhuma passagem listada fala de sacrifícios do AT. É interpretação, não algo que está no texto.
- "o servo de Isaías 53": a ligação de Is 53:7 com Jesus é leitura do NT (At 8:32-35), não está escrita em Isaías. Isso é aceito pelas tradições cristãs, mas o texto apresenta a interpretação como se fosse um dado.
- Sugestão: "João Batista apresenta Jesus como 'o Cordeiro de Deus, que tira o pecado do mundo'. Isaías fala de alguém levado 'como cordeiro ao matadouro', texto que Atos 8 aplica a Jesus. Pedro fala do sangue de Cristo 'como de um cordeiro sem falha e sem contaminação', e o Apocalipse mostra um Cordeiro 'como se tivesse sido morto'."
- Opcional: trocar REV.5.6 por ACT.8.32 (está na base para JOH.1.29), mas assim o Apocalipse sai.

### 1.7 promessa-abraao — **Média**
- A pergunta "Qual a relação entre Abraão e a promessa da salvação?" usa um termo ("salvação") que não aparece em nenhuma das passagens. Gl 3:8 fala de Deus justificar os gentios pela fé e de "prenunciou o Evangelho". Isso empurra para uma leitura teológica.
- Gn 22:18 não repete a promessa tal qual: diz "em tua descendência" (não "em ti"). Pedro (At 3:25) cita essa forma, "em tua semente". **Baixa**.
- Sugestão de pergunta: "Que promessa Deus fez a Abraão para todas as famílias da terra?"
- Sugestão de explicação: "Deus promete a Abraão que nele seriam benditas todas as famílias da terra. Em Gênesis 22, a promessa volta ligada à sua descendência; Pedro a lembra em Atos, e Paulo, em Gálatas, diz que a Escritura 'prenunciou o Evangelho a Abraão'."

### 1.8 belem — **Média**
- "Mateus cita essa profecia ao narrar o nascimento": em Mt 2:4-6, quem cita Miqueias são os chefes dos sacerdotes e escribas, respondendo a Herodes, depois do nascimento.
- A pergunta é "Por que…", mas a explicação só diz onde aparece. O "porquê" que o texto sustenta é Belém ser a cidade de Davi (Jo 7:42, Lc 2:4). Lc 2:4 está listado, mas não é comentado.
- Sugestão: "Miqueias fala de um governador de Israel que sairia de Belém. Em Mateus, os sacerdotes e escribas citam essa profecia a Herodes. João mostra que o povo esperava o Cristo 'da semente de Davi, e da aldeia de Belém', e Lucas explica que José foi a Belém, 'a cidade de Davi', por ser da família de Davi."

### 1.9 no-principio — **Média**
- "Assim liga a vinda de Jesus ao relato da criação": Jo 1:1 fala da Palavra, não da vinda de Jesus; a vinda é Jo 1:14 ("a Palavra se fez carne").
- Cl 1:17 ("existe antes de todas as coisas") conversa pouco com a criação; Cl 1:16 ("nele foram criadas todas as coisas") é mais direto. **Baixa**.
- Sugestão: "João abre o seu evangelho com as mesmas palavras de Gênesis: 'No princípio'. Ele diz que todas as coisas foram feitas pela Palavra (1:3) e que essa Palavra 'se fez carne' (1:14). A primeira carta de João e Colossenses voltam ao mesmo tema." Trocar COL.1.17 por COL.1.16-COL.1.17.

### 1.10 jonas — **Baixa**
- Correto. Detalhe: Mt 12:40 na Bíblia Livre diz "ventre da baleia", e Jn 1:17 diz "grande peixe". O leitor pode estranhar.
- Sugestão: "…de Jonas no ventre do peixe (Mateus, nesta tradução, diz 'baleia')…".

### 1.11 justo-pela-fe — **Baixa**
- Correto e sustentado. Habacuque diz "por sua fé", e Paulo cita "pela fé".
- Sugestão opcional: "Paulo cita o profeta Habacuque ('o justo viverá por sua fé'). A mesma frase volta em Gálatas e em Hebreus."

### 1.12 salmo-22 — **Baixa**
- Correto (Mt 27:46 "Eli, Eli", Mc 15:34 "Eloí, Eloí"; Sl 22:1 traz as mesmas palavras).
- Neutralidade: Bíblias católicas numeram este salmo como 21 (o Sl 23 como 22, o Sl 110 como 109). Sugestão: no Sobre, avisar "Os Salmos seguem a numeração hebraica (Bíblias católicas podem numerar um a menos)".

### 1.13 Perguntas em geral
- Claras e curtas. As que pedem ajuste estão acima (salvação; nova aliança). As outras são neutras entre católicos, evangélicos e ortodoxos.
- "Conteúdo editorial em revisão." aparece para o usuário. Pelo PRD (F04), o conteúdo precisa estar validado para aprovação. **Alta para o lançamento**: Erick precisa validar as 12 descobertas (com as correções acima) e marcar `validated: true`.

### 1.14 Versículos em destaque (src/data/featured.ts)
- GAL.5.22 termina em vírgula ("…bondade, fidelidade,"); a lista continua em 5:23. Na home, aparece cortado no meio. **Média**: trocar por outro versículo ou permitir um intervalo (GAL.5.22-GAL.5.23).
- PSA.23.1 e PSA.46.1 trazem o título do salmo colado ao texto, sem espaço: "Salmo de Davi:O SENHOR é meu pastor…" e "Cântico sobre “Alamote”; para o regente, dos filhos de Coré:Deus [é]…". **Média**: na exibição, separar o título (sem mudar as palavras) ou escolher versículos sem título. O mesmo padrão (dois-pontos sem espaço) aparece em cerca de 123 versículos da base, quase todos títulos de salmos.

### 1.15 Marcas do próprio texto bíblico (exibição)
- 4.838 versículos têm palavras entre colchetes (ex.: "[nossa]", "[texto] :"). Elas aparecem cruas, sem explicação. **Média**: no Sobre e/ou numa dica, explicar "palavras entre colchetes foram acrescentadas pelos tradutores para dar sentido" e mostrá-las em tom mais claro, sem alterar o texto.
- Erros de digitação da fonte (não corrigir, só saber): Gl 3:8 "Todas nas nações"; Dt 6:5 "com todo tua poder"; Mt 27:46 "porque me desamparaste"; Jr 31:31 "dias,diz"; Gn 12:3 termina com aspas soltas. **Baixa**: se quiser corrigir, informar o projeto Bíblia Livre e registrar a mudança no Sobre (seria uma adaptação).

---

## 2. Licenças, créditos e privacidade

### Bíblia Livre — CC BY 3.0 BR
- About.tsx: autores, mês/ano, nome, link da licença e link do projeto estão presentes. **Ok**.
- Texto conferido com o crédito sugerido: igual na essência ("Mario Sérgio e Marco Teles" sem vírgula é aceitável). "Edição Textus Receptus" bate com o arquivo de origem (`bliv-tr`). **Ok**.
- Crédito junto ao texto: Reader e MapView têm linha de crédito. Home (versículo em destaque), Descoberta do dia e lista de Favoritos mostram texto bíblico sem crédito na tela (só o link "Sobre, créditos e privacidade" no rodapé). **Baixa**: acrescentar "Bíblia Livre" ao lado da referência nessas três telas.
- Compartilhar (Reader.tsx): o texto sai com "(Bíblia Livre)" e o link do app, sem a licença. **Baixa**: "(Bíblia Livre, CC BY 3.0 BR)".
- Modificações: o texto é só reorganizado (livro/capítulo/versículo), sem mudar palavras. CC BY 3.0 só exige identificar adaptações, mas deixar claro evita dúvida. **Baixa**: no Sobre, "Texto reproduzido sem alterações, apenas organizado por livro, capítulo e versículo."
- Linha do Reader sem link para a licença. **Baixa** (o Sobre tem; aceitável).

### OpenBible.info — CC BY 4.0
- Atribuição, link da fonte, link da licença e data da versão estão presentes. **Ok**.
- Falta **indicar as modificações**, que a CC BY 4.0 exige (seção 3.a.1.B). Pelo `meta.json`, o build descartou 3.517 referências com votos ≤ 0, 45 autorreferências e 5 inválidas, e cortou 62.616 pelo limite de 15 por versículo, além de converter o formato. O Sobre só diz "Mostramos até 15 conexões… as mais votadas". **Média**.
  - Sugestão: "Dados adaptados: convertidos para outro formato, sem as referências com votos zero ou negativos e inválidas, e limitados às 15 mais votadas por versículo."
- "Em grande parte do Treasury of Scripture Knowledge": conferir a frase com a página da OpenBible antes de publicar. **Baixa**.
- Data da versão aparece como "2026-09-21". **Baixa**: mostrar "21/09/2026".

### Privacidade (About.tsx)
- Texto honesto e claro sobre os dados locais. **Ok**.
- index.html carrega fontes do Google Fonts (fonts.googleapis.com / gstatic). Isso envia o IP do visitante ao Google, e a nota não menciona. **Média**: hospedar as fontes junto com o app (Literata e Figtree são OFL) ou acrescentar "As fontes do texto são carregadas do Google Fonts".
- "Para medir o uso do MVP": "MVP" é jargão para o usuário. **Baixa**: "Para entendermos como o app é usado".
- Avisar que o servidor que hospeda o site pode registrar acessos técnicos (IP, data). **Baixa**.

---

## 3. Escopo do PRD

- F01 Home: ok (nome, Começar/Continuar a ler, Explorar conexões, destaque, descoberta, faixa de progresso, leitura em 1 clique).
- F02 Leitor: ok (3 ações: Explorar conexões, Favoritar, Compartilhar; anterior/seguinte atravessa livros; posição salva).
- F03 Mapa: ok (5 iniciais + "Mostrar mais", painel do nó, Ler passagem, Explorar a partir daqui, Voltar à origem, modo Lista, tipo "Não classificado", sem conexões inventadas).
- F04 Descoberta: ok na estrutura; **pendente de validação editorial** (ver 1.13).
- F05/F06: ok (5 conquistas exatas, aviso de dados só no aparelho).
- **Indicadores do PRD — Média**: os contadores ficam só no aparelho (`events`), então acessos, retorno e conversão nunca chegam ao time. O PRD pede "medição simples respeitando privacidade". Decisão do dono: adotar contagem agregada sem cookies (ex.: Plausible/Umami próprio) e ajustar a nota de privacidade, ou registrar que o MVP não terá indicadores.
- Fora do escopo (leve, **Baixa**): lista "Outras descobertas" com as 12 (vira um arquivo de descobertas e enfraquece o "do dia"; o rótulo "Descoberta do dia" também aparece quando se abre outra). Sugestão: manter, mas com o título "Descoberta" nas páginas que não são a do dia. O tema escuro não está no PRD, mas é inofensivo e vem do protótipo do dono.
- Nada do "fora do escopo" (login, sync, anotações, comparação, IA, rede social) foi adicionado. **Ok**.

### Gamificação (src/lib/progress.ts)
- Sem ranking, moedas, loja ou penalidade. Conexão repetida não conta de novo; descoberta é única; sessão só conta após 30 min; conquistas não se repetem; "sete dias" usa a melhor sequência. **Ok**.
- A sequência conta só os dias em que um capítulo foi aberto. Quem só explora o mapa ou a descoberta não marca o dia. **Baixa**: decidir com o dono se "explorar" conta como dia.
- Conquistas bloqueadas mostram só "Ainda não", sem dizer como ganhar. **Baixa**: mostrar a dica ("Abra um capítulo", "Favorite um versículo"…).
- Na home, um usuário novo vê "0 dias seguidos". **Baixa**: esconder quando for 0 ou trocar por "Comece hoje".

---

## 4. Textos da interface (pt-BR)

- MapView, painel do nó: as linhas "Tipo de relação: Não classificado pela fonte" e "Explicação: A fonte não traz explicação para esta conexão." repetem uma negativa em todo nó. **Média**: mostrar uma vez só, discreto ("A fonte não classifica nem explica as conexões"), ou esconder as linhas vazias.
- "Relevância: N votos na OpenBible": o usuário não sabe o que são os votos. **Baixa**: "Indicada N vezes pelos leitores do OpenBible.info" ou uma dica explicando.
- "na OpenBible" (feminino) → "no OpenBible.info" (é um site). **Baixa**; o mesmo na legenda do mapa.
- Reader: "Sem conexões na base" (botão) usa termo técnico. **Baixa**: "Sem conexões para este versículo".
- MapView: "A base de referências ainda não tem conexões…" → "Não encontramos conexões para este versículo." **Baixa**.
- Toast de falha ao compartilhar: "Copie: Hebreus 7:1" é seco. **Baixa**: "Não foi possível compartilhar. Referência: Hebreus 7:1".
- "Voltar à origem" → o PRD fala "voltar ao versículo inicial"; "Voltar ao início (Hb 7:1)" é mais claro. **Baixa**.
- formatRef: "Salmos 23:1" para um salmo; o uso comum é "Salmo 23:1". "Cânticos" também pode ser "Cantares"/"Cântico dos Cânticos". **Baixa**.
- ProgressView: "(aqui o navegador não permitiu guardar: ele some ao fechar)" → "(este navegador não permitiu guardar, por exemplo em aba anônima: o progresso some ao fechar)". **Baixa**.
- Acessibilidade (fora do meu escopo, mas afeta o texto): cada versículo tem `role="button"` com `aria-label="Versículo N"`, o que faz o leitor de tela ler só "Versículo 1" e não o texto bíblico. **Média**: remover o aria-label (ou usar "Versículo N: " + texto).
- Tom em geral: simples, acolhedor, sem pressão ("Cada dia de leitura conta, sem pressa."). **Ok**.
