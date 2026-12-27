import { getMeta } from '../lib/bible';
import { useAsync } from '../state';

export function About() {
  const meta = useAsync(getMeta, []);
  return (
    <div className="page about">
      <h1>Sobre o Elos da Palavra</h1>
      <p className="lead">Um jeito simples de ler a Bíblia e descobrir como as passagens se ligam umas às outras. Gratuito e sem cadastro.</p>

      <h2>Créditos e licenças</h2>
      <ul>
        <li><b>Texto bíblico:</b> Bíblia Livre (BLIVRE), edição Textus Receptus. Copyright © Diego Santos, Mario Sérgio e Marco Teles, fevereiro de 2018. Licença <a href="https://creativecommons.org/licenses/by/3.0/br/" rel="noopener">Creative Commons Atribuição 3.0 Brasil</a>. <a href="https://sites.google.com/site/biblialivre/" rel="noopener">Projeto Bíblia Livre</a>. O texto é reproduzido sem alterar palavras, apenas organizado por livro, capítulo e versículo; quando a fonte junta o título de um salmo ao texto sem espaço, o app só acrescenta o espaço.</li>
        <li><b>Referências cruzadas:</b> <a href="https://www.openbible.info/labs/cross-references/" rel="noopener">OpenBible.info</a>, em grande parte do <i>Treasury of Scripture Knowledge</i> (domínio público). Licença <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>{meta.data ? `, versão de ${meta.data.crossrefs.header.replace(/.*CC-BY\s*/, '').split('-').reverse().join('/')}` : ''}. Dados adaptados: convertidos para outro formato, sem as referências com votos zero ou negativos, sem as inválidas e sem as que apontam para o próprio versículo, e limitados às {meta.data?.crossrefs.maxPerVerse ?? 15} mais votadas de cada versículo.</li>
      </ul>
      <h2>Como ler</h2>
      <ul>
        <li>Palavras entre colchetes, em tom mais claro, foram acrescentadas pelos tradutores para dar sentido à frase.</li>
        <li>Os Salmos seguem a numeração hebraica; Bíblias católicas costumam numerar vários salmos com um número a menos (o Salmo 23 aparece como 22).</li>
        <li>As descobertas do dia são textos curtos que ligam passagens; não substituem um estudo.</li>
      </ul>
      <p className="muted">
        Mostramos até {meta.data?.crossrefs.maxPerVerse ?? 15} conexões por versículo, as mais votadas no OpenBible.info. A fonte não classifica as conexões (citação, profecia etc.) nem as explica, e o app não inventa nenhuma.
        {meta.data && ` A base tem ${meta.data.verses.toLocaleString('pt-BR')} versículos e ${meta.data.stats.kept.toLocaleString('pt-BR')} conexões usadas.`}
      </p>

      <h2 id="privacidade">Privacidade</h2>
      <ul>
        <li>Não há cadastro, login, anúncios nem cookies de rastreamento.</li>
        <li>Seu progresso, favoritos e última leitura ficam guardados só no seu aparelho (no armazenamento do navegador). Nada disso é enviado para nós.</li>
        <li>Para entender como o app é usado, ele conta alguns eventos (por exemplo, quantas vezes o mapa foi aberto). Esses números também ficam só no aparelho.</li>
        <li>Para saber quantas pessoas visitam o site, cada abertura do app soma 1 a um contador de visitas num serviço externo (Abacus). Só o número total é guardado: sem cookies e sem dados pessoais, além do que qualquer acesso técnico envia (como o endereço IP).</li>
        <li>As fontes de letra vêm junto com o app; fora esse contador, nenhum serviço de terceiros é chamado durante a leitura.</li>
        <li>O serviço que hospeda o site pode registrar dados técnicos de acesso (como endereço IP e horário), como qualquer site.</li>
        <li>Para apagar tudo, limpe os dados deste site nas configurações do navegador.</li>
      </ul>
    </div>
  );
}
