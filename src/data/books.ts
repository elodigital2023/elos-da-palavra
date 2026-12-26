// Tabela de livros: código usado nos arquivos (USFM/VPL), id OSIS (OpenBible), nome e sigla em português.
export interface BookMeta {
  id: string; // código USFM de 3 letras, ex.: HEB
  osis: string; // ex.: Heb
  name: string; // Hebreus
  abbr: string; // Hb
  testament: 'AT' | 'NT';
}

const raw: [string, string, string, string][] = [
  ['GEN', 'Gen', 'Gênesis', 'Gn'], ['EXO', 'Exod', 'Êxodo', 'Êx'], ['LEV', 'Lev', 'Levítico', 'Lv'],
  ['NUM', 'Num', 'Números', 'Nm'], ['DEU', 'Deut', 'Deuteronômio', 'Dt'], ['JOS', 'Josh', 'Josué', 'Js'],
  ['JDG', 'Judg', 'Juízes', 'Jz'], ['RUT', 'Ruth', 'Rute', 'Rt'], ['1SA', '1Sam', '1 Samuel', '1Sm'],
  ['2SA', '2Sam', '2 Samuel', '2Sm'], ['1KI', '1Kgs', '1 Reis', '1Rs'], ['2KI', '2Kgs', '2 Reis', '2Rs'],
  ['1CH', '1Chr', '1 Crônicas', '1Cr'], ['2CH', '2Chr', '2 Crônicas', '2Cr'], ['EZR', 'Ezra', 'Esdras', 'Ed'],
  ['NEH', 'Neh', 'Neemias', 'Ne'], ['EST', 'Esth', 'Ester', 'Et'], ['JOB', 'Job', 'Jó', 'Jó'],
  ['PSA', 'Ps', 'Salmos', 'Sl'], ['PRO', 'Prov', 'Provérbios', 'Pv'], ['ECC', 'Eccl', 'Eclesiastes', 'Ec'],
  ['SOL', 'Song', 'Cânticos', 'Ct'], ['ISA', 'Isa', 'Isaías', 'Is'], ['JER', 'Jer', 'Jeremias', 'Jr'],
  ['LAM', 'Lam', 'Lamentações', 'Lm'], ['EZE', 'Ezek', 'Ezequiel', 'Ez'], ['DAN', 'Dan', 'Daniel', 'Dn'],
  ['HOS', 'Hos', 'Oseias', 'Os'], ['JOE', 'Joel', 'Joel', 'Jl'], ['AMO', 'Amos', 'Amós', 'Am'],
  ['OBA', 'Obad', 'Obadias', 'Ob'], ['JON', 'Jonah', 'Jonas', 'Jn'], ['MIC', 'Mic', 'Miqueias', 'Mq'],
  ['NAH', 'Nah', 'Naum', 'Na'], ['HAB', 'Hab', 'Habacuque', 'Hc'], ['ZEP', 'Zeph', 'Sofonias', 'Sf'],
  ['HAG', 'Hag', 'Ageu', 'Ag'], ['ZEC', 'Zech', 'Zacarias', 'Zc'], ['MAL', 'Mal', 'Malaquias', 'Ml'],
  ['MAT', 'Matt', 'Mateus', 'Mt'], ['MAR', 'Mark', 'Marcos', 'Mc'], ['LUK', 'Luke', 'Lucas', 'Lc'],
  ['JOH', 'John', 'João', 'Jo'], ['ACT', 'Acts', 'Atos', 'At'], ['ROM', 'Rom', 'Romanos', 'Rm'],
  ['1CO', '1Cor', '1 Coríntios', '1Co'], ['2CO', '2Cor', '2 Coríntios', '2Co'], ['GAL', 'Gal', 'Gálatas', 'Gl'],
  ['EPH', 'Eph', 'Efésios', 'Ef'], ['PHI', 'Phil', 'Filipenses', 'Fp'], ['COL', 'Col', 'Colossenses', 'Cl'],
  ['1TH', '1Thess', '1 Tessalonicenses', '1Ts'], ['2TH', '2Thess', '2 Tessalonicenses', '2Ts'],
  ['1TI', '1Tim', '1 Timóteo', '1Tm'], ['2TI', '2Tim', '2 Timóteo', '2Tm'], ['TIT', 'Titus', 'Tito', 'Tt'],
  ['PHM', 'Phlm', 'Filemom', 'Fm'], ['HEB', 'Heb', 'Hebreus', 'Hb'], ['JAM', 'Jas', 'Tiago', 'Tg'],
  ['1PE', '1Pet', '1 Pedro', '1Pe'], ['2PE', '2Pet', '2 Pedro', '2Pe'], ['1JO', '1John', '1 João', '1Jo'],
  ['2JO', '2John', '2 João', '2Jo'], ['3JO', '3John', '3 João', '3Jo'], ['JUD', 'Jude', 'Judas', 'Jd'],
  ['REV', 'Rev', 'Apocalipse', 'Ap'],
];

export const BOOKS: BookMeta[] = raw.map(([id, osis, name, abbr], i) => ({
  id, osis, name, abbr, testament: i < 39 ? 'AT' : 'NT',
}));

/** Mesmo slug das páginas /biblia/<livro>/ geradas por scripts/build-seo.mjs. */
export const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-');

export const BOOK_BY_ID: Record<string, BookMeta> = Object.fromEntries(BOOKS.map((b) => [b.id, b]));
export const BOOK_BY_OSIS: Record<string, BookMeta> = Object.fromEntries(BOOKS.map((b) => [b.osis, b]));
