// Descobertas do dia: conteúdo editorial estático (sem IA generativa).
// STATUS: rascunho escrito pelo Claude e revisado contra o texto da Bíblia Livre; aguarda a validação
// editorial do Erick (PRD F04). Ao validar, marque validated: true.
// As explicações só dizem onde os textos aparecem e como se ligam; o texto bíblico vem sempre da base.
export interface Discovery {
  id: string;
  question: string;
  explanation: string;
  main: string; // refKey
  related: string[]; // até 3 refKeys
  validated: boolean;
}

export const DISCOVERIES: Discovery[] = [
  { id: 'melquisedeque', question: 'Quem foi Melquisedeque?', main: 'HEB.5.6',
    related: ['GEN.14.18-GEN.14.19', 'PSA.110.4', 'HEB.7.1-HEB.7.3'],
    explanation: 'Em Gênesis, Melquisedeque aparece como rei de Salém e sacerdote do Deus Altíssimo, e abençoa Abrão (mais tarde chamado Abraão). O Salmo 110 fala de um sacerdote "segundo a ordem de Melquisedeque". A carta aos Hebreus retoma as duas passagens para falar do sacerdócio de Jesus.',
    validated: false },
  { id: 'cordeiro', question: 'Por que Jesus é chamado de Cordeiro?', main: 'JOH.1.29',
    related: ['ISA.53.7', '1PE.1.19', 'REV.5.6'],
    explanation: 'João Batista apresenta Jesus como "o Cordeiro de Deus, que tira o pecado do mundo". Isaías diz de alguém que "tal como cordeiro ele foi levado ao matadouro", texto que o livro de Atos (capítulo 8) aplica a Jesus. Pedro fala do sangue de Cristo "como de um cordeiro sem falha", e o Apocalipse mostra um Cordeiro "como se tivesse sido morto".',
    validated: false },
  { id: 'promessa-abraao', question: 'Que promessa Deus fez a Abraão para todas as famílias da terra?', main: 'GEN.12.3',
    related: ['GAL.3.8', 'GEN.22.18', 'ACT.3.25'],
    explanation: 'Deus promete a Abraão que nele seriam benditas todas as famílias da terra. Em Gênesis 22, a promessa volta ligada à sua descendência, e Pedro a lembra em Atos. Paulo, em Gálatas, diz que a Escritura "prenunciou o Evangelho a Abraão".',
    validated: false },
  { id: 'sumo-sacerdote', question: 'Por que Hebreus apresenta Jesus como sumo sacerdote?', main: 'HEB.4.14',
    related: ['HEB.8.1', 'HEB.7.25-HEB.7.26', 'ROM.8.34'],
    explanation: 'Hebreus apresenta Jesus no papel do sumo sacerdote de Israel. A carta diz que ele está "sentado à direita do trono da Majestade nos céus" e que vive "para interceder" pelos que se aproximam de Deus. Em Romanos, Paulo também diz que Cristo está à direita de Deus e intercede por nós.',
    validated: false },
  { id: 'pastor', question: 'De onde vem a imagem de Deus como pastor?', main: 'PSA.23.1',
    related: ['ISA.40.11', 'EZE.34.11-EZE.34.12', 'JOH.10.11'],
    explanation: 'O Salmo 23, atribuído a Davi, descreve o cuidado de Deus com a imagem do pastor. Isaías e Ezequiel usam a mesma imagem para Deus ("eu, eu mesmo, procurarei minhas ovelhas"), e em João Jesus diz: "Eu sou o bom Pastor".',
    validated: false },
  { id: 'no-principio', question: 'Por que o Evangelho de João começa como Gênesis?', main: 'JOH.1.1',
    related: ['GEN.1.1', '1JO.1.1', 'COL.1.16-COL.1.17'],
    explanation: 'João abre o seu evangelho com as mesmas palavras de Gênesis: "No princípio". Logo depois diz que por essa Palavra "foram feitas todas as coisas" (1:3) e que ela "se fez carne" (1:14). A primeira carta de João e Colossenses voltam ao mesmo tema.',
    validated: false },
  { id: 'jonas', question: 'Por que Jesus falou do sinal de Jonas?', main: 'MAT.12.40',
    related: ['JON.1.17', 'MAT.16.21', 'JOH.2.19'],
    explanation: 'Jesus compara os três dias e três noites de Jonas no ventre do grande peixe (em Mateus, nesta tradução, "baleia") com o tempo que ele passaria no coração da terra. Em outros trechos ele anuncia que ressuscitaria ao terceiro dia.',
    validated: false },
  { id: 'justo-pela-fe', question: 'De onde vem a frase "o justo viverá pela fé"?', main: 'ROM.1.17',
    related: ['HAB.2.4', 'GAL.3.11', 'HEB.10.38'],
    explanation: 'Paulo cita o profeta Habacuque, que escreveu "o justo viverá por sua fé". A mesma frase volta em Gálatas e em Hebreus.',
    validated: false },
  { id: 'belem', question: 'Por que o Messias era esperado em Belém?', main: 'MIC.5.2',
    related: ['MAT.2.6', 'JOH.7.42', 'LUK.2.4'],
    explanation: 'Miqueias fala de um governador de Israel que sairia de Belém. Em Mateus, os sacerdotes e escribas citam essa profecia a Herodes. João mostra que o povo esperava o Cristo "da semente de Davi, e da aldeia de Belém", e Lucas explica que José foi a Belém, "a cidade de Davi", por ser da família de Davi.',
    validated: false },
  { id: 'grande-mandamento', question: 'Qual é o maior mandamento?', main: 'MAT.22.37',
    related: ['DEU.6.5', 'MAR.12.29-MAR.12.30', 'LUK.10.27'],
    explanation: 'Jesus responde citando Deuteronômio 6:5, amar a Deus de todo o coração e de toda a alma. Mateus registra também "de todo o teu entendimento", e Marcos traz a mesma resposta, começando por "Ouve, Israel". Em Lucas, é um estudioso da Lei que cita esse mandamento, e Jesus aprova a resposta.',
    validated: false },
  { id: 'salmo-22', question: 'Que salmo Jesus citou na cruz?', main: 'MAT.27.46',
    related: ['PSA.22.1', 'MAR.15.34'],
    explanation: 'Na cruz, Jesus clama com as palavras do início do Salmo 22. Marcos registra o mesmo momento.',
    validated: false },
  { id: 'novo-pacto', question: 'O que é o novo pacto (a nova aliança)?', main: 'JER.31.31',
    related: ['LUK.22.20', '1CO.11.25', 'HEB.8.6-HEB.8.13'],
    explanation: 'Jeremias anuncia um novo pacto que Deus faria com o seu povo. Na última ceia, Jesus fala do "Novo Testamento em meu sangue" (testamento aqui tem o sentido de pacto, aliança). Paulo repete essas palavras em 1 Coríntios, e Hebreus cita Jeremias por extenso.',
    validated: false },
];

export function discoveryOfDay(now: number): Discovery {
  const d = new Date(now);
  const n = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
  return DISCOVERIES[((n % DISCOVERIES.length) + DISCOVERIES.length) % DISCOVERIES.length];
}
