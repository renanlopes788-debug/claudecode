const fs = require('fs');
const path = require('path');
const D = require('docx');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, HeadingLevel, PageBreak, Footer, Header, PageNumber, TableOfContents, LevelFormat,
  BorderStyle, PositionalTab, PositionalTabAlignment, PositionalTabRelativeTo, PositionalTabLeader } = D;

const C = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const PAGES = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const AUL = require('./aulas.js');
const OUT = process.argv[4];

const NAVY = '0B1F44', BLUE = '3A7FD5', ORANGE = 'E8792B', TINT = 'EEF3FA', OTINT = 'FDF0E6', GREY = '5B6575', LINE = 'C9D2DE';
const FONT = 'Arial';
const W = 9638; // A4 com margens de 2 cm

const FMT = {
  E: ['Estúdio', 'Formador à câmara, fundo neutro com a marca OrbeTech; imagens de apoio inseridas na edição.'],
  Q: ['Quadro / ecrã', 'Explicação com slides, desenho, calculadora ou tabela no ecrã; formador em janela ou em voz-off.'],
  B: ['Bancada', 'Demonstração na oficina com peças e ferramentas reais; duas câmaras (plano geral e plano de detalhe).'],
  O: ['Obra', 'Gravação numa instalação real ou num troço montado em suportes na oficina.'],
};

// ---------- helpers ----------
const t = (text, o = {}) => new TextRun({ text, font: FONT, ...o });
const p = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [t(runs)], spacing: { after: 120, line: 276 }, ...o });
const h1 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [t(s)] });
const h2 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [t(s)] });
const h3 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [t(s)] });
const bullet = (runs) => new Paragraph({ numbering: { reference: 'bul', level: 0 }, children: Array.isArray(runs) ? runs : [t(runs)], spacing: { after: 60, line: 264 } });
const num = (ref, runs) => new Paragraph({ numbering: { reference: ref, level: 0 }, children: Array.isArray(runs) ? runs : [t(runs)], spacing: { after: 60, line: 264 } });
const brk = () => new Paragraph({ children: [new PageBreak()] });
const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const borders = { top: border, bottom: border, left: border, right: border };

function cell(content, width, o = {}) {
  const kids = (Array.isArray(content) ? content : [content]).map((c) =>
    c instanceof Paragraph ? c : new Paragraph({ children: [t(String(c), { size: o.size || 18, bold: o.bold, color: o.color })], alignment: o.align, spacing: { after: 0, line: 252 } }));
  return new TableCell({ children: kids, width: { size: width, type: WidthType.DXA }, borders,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: { top: 70, bottom: 70, left: 100, right: 100 }, columnSpan: o.span });
}
function table(widths, head, rows, o = {}) {
  const hr = new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], { fill: NAVY, color: 'FFFFFF', bold: true, size: 17, align: o.align && o.align[i] })) });
  const body = rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, i) => {
    const rowFill = r.bg || (o.zebra && ri % 2 ? 'F6F8FB' : undefined);
    return cell(c, widths[i], { fill: rowFill, bold: r.bold, align: o.align && o.align[i] });
  }) }));
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: [hr, ...body] });
}
function box(title, lines, fill = TINT, accent = BLUE) {
  const kids = [new Paragraph({ children: [t(title, { bold: true, color: accent, size: 19 })], spacing: { after: 60 } }),
    ...lines.map((l) => new Paragraph({ children: Array.isArray(l) ? l : [t(l, { size: 19 })], spacing: { after: 40, line: 260 } }))];
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], rows: [new TableRow({ cantSplit: true, children: [new TableCell({
    children: kids, width: { size: W, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR, color: 'auto' },
    borders: { top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, left: { style: BorderStyle.SINGLE, size: 24, color: accent } },
    margins: { top: 120, bottom: 120, left: 200, right: 200 } })] })] });
}
const gap = () => new Paragraph({ children: [], spacing: { after: 80 } });
const code = (m, a) => `TUB-${m}-A${String(a).padStart(2, '0')}`;
const fileName = (m, a) => `TUB-M${m.slice(1).padStart(2, '0')}-A${String(a).padStart(2, '0')}`;
const hm = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`; };

// ---------- dados agregados ----------
const MODS = C.modulos;
const byId = Object.fromEntries(MODS.map((m) => [m.id, m]));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const modMin = (m) => sum(m.aulas.map((a) => a[1]));
const TOT_AULAS = sum(MODS.map((m) => m.aulas.length));
const TOT_MIN = sum(MODS.map(modMin));
const TOT_OF = sum(MODS.map((m) => m.oficina_h));
MODS.forEach((m) => { if (!AUL[m.id] || AUL[m.id].length !== m.aulas.length) throw new Error('aulas.js incompleto: ' + m.id); });
const fmtStats = {};
MODS.forEach((m) => m.aulas.forEach((a, i) => { const f = AUL[m.id][i][0]; fmtStats[f] = fmtStats[f] || { n: 0, min: 0, mods: new Set() }; fmtStats[f].n++; fmtStats[f].min += a[1]; fmtStats[f].mods.add(m.id); }));
const pg = (m, a) => { const l = PAGES[`${m}-${a}`] || []; return l.length ? (l.length > 1 ? `${l[0]}–${l[l.length - 1]}` : String(l[0])) : '—'; };
const nivelStats = C.niveis.map((n) => { const ms = n.modulos.map((id) => byId[id]); return { ...n, aulas: sum(ms.map((m) => m.aulas.length)), min: sum(ms.map(modMin)), of: sum(ms.map((m) => m.oficina_h)) }; });

// ---------- conteúdo ----------
const kids = [];

// Capa
kids.push(
  new Paragraph({ children: [t('OrbeTech', { bold: true, size: 40, color: NAVY }), t('  ·  Escola de Tubagens', { size: 22, color: GREY })], spacing: { before: 600, after: 2200 } }),
  new Paragraph({ children: [t('CURSO DE TUBISTA', { bold: true, size: 22, color: BLUE, characterSpacing: 40 })], spacing: { after: 160 } }),
  new Paragraph({ children: [t('Organização do curso em vídeo', { bold: true, size: 56, color: NAVY })], spacing: { after: 200 } }),
  new Paragraph({ children: [t('Divisão em níveis, módulos e vídeo-aulas, formatos de gravação, plano de produção, plataforma, oficina presencial e avaliação.', { size: 24, color: GREY })], spacing: { after: 900 } }),
  table([3000, 6638], ['Documento', ''], [
    ['Curso', 'Curso de Tubista OrbeTech (código TUB)'],
    ['Edição', C.edicao],
    ['Versão', '1.0 · 7 de dezembro de 2026'],
    ['Âmbito', `${C.niveis.length} níveis · ${MODS.length} módulos · ${TOT_AULAS} vídeo-aulas · ${hm(TOT_MIN)} de vídeo · ${TOT_OF} h de oficina`],
    ['Documentos ligados', 'Manual do Tubista (PDF, Edição 2) · curso.json (fonte única) · apresentações de apoio (a produzir)'],
    ['Local da formação prática', 'Oficina OrbeTech, Portugal'],
  ]),
  brk(),
);

// Índice
kids.push(new Paragraph({ children: [t('Índice', { bold: true, size: 32, color: NAVY })], spacing: { after: 200 } }),
  ...['1. Visão geral','2. Princípio de organização: tudo em sintonia','3. Sistema de códigos e nomes de ficheiros','4. Estrutura em níveis','5. Mapa geral dos módulos','6. Detalhe por módulo e por vídeo-aula','7. Formato padrão da vídeo-aula','8. Plano de produção','9. Organização na plataforma OrbeTech','10. Ligação à oficina presencial','11. Avaliação, certificação e participações','12. Lançamento por fases'].map((s, i) => new Paragraph({ children: [t(s, { size: 22, bold: true, color: NAVY })], spacing: { after: 60 }, border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: LINE, space: 4 } } })),
  brk());

// 1 Visão geral
kids.push(h1('1. Visão geral'),
  p('O Curso de Tubista OrbeTech forma profissionais de tubagens industriais — do desenho isométrico ao spool montado e à linha instalada em obra. O curso é misto (b-learning): a teoria e as demonstrações são dadas em vídeo na plataforma OrbeTech; o Manual do Tubista acompanha cada aula; a prática faz-se presencialmente na oficina OrbeTech, em Portugal.'),
  p('O público vai do ajudante que começa do zero até ao profissional que quer consolidar o cálculo e a montagem. Por isso o curso está dividido em três níveis progressivos: cada nível só se desbloqueia depois de concluído o anterior.'),
  gap(),
  table([3200, 2146, 2146, 2146], ['Indicador', 'Nível 1', 'Nível 2', 'Nível 3'], [
    ['Nome', ...nivelStats.map((n) => n.nome)],
    ['Módulos', ...nivelStats.map((n) => `${n.modulos[0]}–${n.modulos[n.modulos.length - 1]} (${n.modulos.length})`)],
    ['Vídeo-aulas', ...nivelStats.map((n) => String(n.aulas))],
    ['Duração de vídeo', ...nivelStats.map((n) => hm(n.min))],
    ['Horas de oficina', ...nivelStats.map((n) => `${n.of} h`)],
  ], { zebra: true }),
  gap(),
  box('Totais do curso', [
    [t(`${MODS.length} módulos · ${TOT_AULAS} vídeo-aulas · ${hm(TOT_MIN)} de vídeo (${TOT_MIN} min) · ${TOT_OF} h de oficina · 5 práticas avaliadas · 1 projeto final`, { bold: true, size: 20 })],
    `Duração média de uma vídeo-aula: ${(TOT_MIN / TOT_AULAS).toFixed(1).replace('.', ',')} min (intervalo de 6 a 12 min).`,
    `Tempo de estudo estimado do formando: cerca de ${Math.round(TOT_MIN * 2.5 / 60)} h fora da oficina (vídeo × 2,5, incluindo manual, exercícios e quizzes), mais as ${TOT_OF} h presenciais.`,
  ]),
  gap(),
  h2('1.1 O percurso do formando'),
  table([1300, 8338], ['Etapa', 'O que o formando faz'], [
    ['1. Vídeo', 'Vê a vídeo-aula na plataforma (código TUB-Mx-Ay).'],
    ['2. Manual', 'Lê as páginas indicadas e faz os exercícios do fim do módulo.'],
    ['3. Quiz', 'Responde ao quiz do módulo na plataforma; desbloqueia o módulo seguinte.'],
    ['4. Oficina', 'Faz a prática presencial do módulo, avaliada com critérios medíveis.'],
    ['5. Registo', 'O formador regista a prática na ficha do formando (Anexo D do manual) e na plataforma.'],
  ]),
  brk(),
);

// 2 Princípio de sintonia
kids.push(h1('2. Princípio de organização: tudo em sintonia'),
  p('Todo o material da OrbeTech parte de uma fonte única — o ficheiro curso.json — onde estão os níveis, os módulos, as aulas, as durações e as horas de oficina. Manual, vídeos, apresentações e plataforma usam os mesmos códigos e os mesmos títulos. Uma alteração faz-se primeiro no curso.json e só depois nos materiais.'),
  table([2300, 7338], ['Onde', 'Como aparece o código da aula'], [
    ['Vídeo-aula', 'Cartão de abertura com «TUB-M4-A02 · Os três eixos e o norte»; nome do ficheiro com o mesmo código.'],
    ['Manual do Tubista', 'Rodapé de cada página: «▶ Vídeo: TUB-M4-A02»; lista de aulas na página de abertura do módulo.'],
    ['Apresentação (slides)', 'Um ficheiro por módulo; cada bloco de slides começa com o código da aula.'],
    ['Plataforma OrbeTech', 'Título e identificador da aula; quiz do módulo com o código TUB-M4-Q.'],
    ['Oficina presencial', 'Cada prática indica as aulas que o formando tem de ter visto antes (pré-requisitos).'],
  ]),
  gap(),
  h2('2.1 Regras de conteúdo'),
  bullet('Língua: português de Portugal em todos os vídeos, legendas e materiais; os termos brasileiros e ingleses aparecem só como equivalência.'),
  bullet('Legislação e normas: portuguesas e europeias (Diretiva 2014/68/UE, DL 111-D/2017, Lei 102/2009, normas EN), com as ASME quando são as usadas na indústria.'),
  bullet('Foco: profissão de tubista. A soldadura aparece apenas no que o tubista precisa de saber.'),
  bullet('Os números ditos no vídeo (cotas, avanços, tolerâncias) são exatamente os do manual. Se o vídeo corrigir algo, o manual é corrigido na mesma versão.'),
  bullet('Marca: OrbeTech. O manual e os materiais escritos não mencionam outras marcas de formação (ver secção 11 sobre participações nos vídeos).'),
  brk(),
);

// 3 Códigos
kids.push(h1('3. Sistema de códigos e nomes de ficheiros'),
  table([2600, 2400, 4638], ['Elemento', 'Formato', 'Exemplo'], [
    ['Curso', 'TUB', 'TUB — Curso de Tubista'],
    ['Nível', 'N1, N2, N3', 'N2 — Tubista de oficina'],
    ['Módulo', 'M0 a M12', 'M4 — Ler o isométrico'],
    ['Vídeo-aula', 'TUB-Mx-Ayy', 'TUB-M4-A02 — Os três eixos e o norte'],
    ['Quiz do módulo', 'TUB-Mx-Q', 'TUB-M4-Q'],
    ['Prática de oficina', 'P1 a P5', 'P3 — Flange de pescoço (M8)'],
    ['Exercício do manual', 'Mx · n', 'M5 · 3'],
    ['Ficheiro de vídeo final', 'TUB-M0x-Ayy_titulo_vN.mp4', 'TUB-M04-A02_tres-eixos-norte_v1.mp4'],
    ['Legendas', 'mesmo nome + _pt-PT.srt', 'TUB-M04-A02_tres-eixos-norte_v1_pt-PT.srt'],
    ['Brutos de gravação', 'TUB-M0x-Ayy_RAW_câmara_take', 'TUB-M04-A02_RAW_A_t03.mov'],
    ['Miniatura', 'mesmo nome + _thumb.jpg', 'TUB-M04-A02_thumb.jpg'],
  ]),
  gap(),
  box('Porque é que os ficheiros usam M04 e o ecrã mostra M4', ['Nos nomes de ficheiros o número do módulo leva dois dígitos (M04, M10) para as pastas ficarem ordenadas. No ecrã, no manual e na plataforma o código mostra-se sem o zero: TUB-M4-A02. É o mesmo código.']),
  gap(),
  h2('3.1 Estrutura de pastas da produção'),
  bullet('TUB/ 00_guioes · 01_brutos · 02_edicao · 03_finais · 04_legendas · 05_miniaturas · 06_slides'),
  bullet('Dentro de cada pasta: uma subpasta por módulo (M00 … M12).'),
  bullet('Os ficheiros finais só entram em 03_finais depois da revisão técnica e da revisão de língua (secção 7.4).'),
  brk(),
);

// 4 Níveis
kids.push(h1('4. Estrutura em níveis'));
nivelStats.forEach((n) => {
  kids.push(h2(`Nível ${n.n} — ${n.nome}`), p([t('Público e objetivo: ', { bold: true }), t(n.publico)]),
    table([1000, 4238, 1300, 1500, 1600], ['Módulo', 'Título', 'Aulas', 'Vídeo', 'Oficina'], n.modulos.map((id) => { const m = byId[id]; return [id, m.titulo, String(m.aulas.length), hm(modMin(m)), m.oficina_h ? `${m.oficina_h} h` : '—']; }).concat([Object.assign(['Total', '', String(n.aulas), hm(n.min), `${n.of} h`], { bold: true, bg: TINT })]), { align: [null, null, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }), gap());
});
kids.push(box('Regra de desbloqueio', [
  'Dentro de um módulo as aulas podem ser vistas por qualquer ordem, mas recomenda-se a ordem numérica.',
  'O módulo seguinte desbloqueia quando o quiz do módulo atual tem ≥ 70 %.',
  'O nível seguinte desbloqueia quando todos os quizzes do nível estão aprovados. As práticas de oficina não bloqueiam o vídeo, mas são obrigatórias para o certificado.',
]), brk());

// 5 Mapa geral
kids.push(h1('5. Mapa geral dos módulos'),
  table([700, 3138, 1300, 800, 1100, 1100, 1500], ['Mód.', 'Título', 'Etapa', 'Aulas', 'Vídeo', 'Oficina', 'Manual (pág.)'],
    MODS.map((m) => { const ps = m.aulas.map((_, i) => PAGES[`${m.id}-${i + 1}`] || []).flat(); return [m.id, m.titulo, m.etapa, String(m.aulas.length), `${modMin(m)} min`, m.oficina_h ? `${m.oficina_h} h` : '—', `${Math.min(...ps)}–${Math.max(...ps)}`]; })
      .concat([Object.assign(['', 'Total', '', String(TOT_AULAS), `${TOT_MIN} min`, `${TOT_OF} h`, ''], { bold: true, bg: TINT })]),
    { zebra: true, align: [null, null, null, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }),
  p('Etapa = passo do percurso do tubista (Ler, Calcular, Cortar, Alinhar, Pontear, Inspecionar, Montar) a que o módulo corresponde. As páginas referem-se ao Manual do Tubista, Edição 2.', { spacing: { before: 100 }, children: [t('Etapa = passo do percurso do tubista (Ler, Calcular, Cortar, Alinhar, Pontear, Inspecionar, Montar) a que o módulo corresponde. As páginas referem-se ao Manual do Tubista, Edição 2.', { size: 17, color: GREY })] }),
  brk());

// 6 Detalhe por módulo
kids.push(h1('6. Detalhe por módulo e por vídeo-aula'),
  p('Para cada módulo: objetivos, lista completa de vídeo-aulas com código, duração prevista, formato de gravação, conteúdo a mostrar e páginas do manual, e a ligação à oficina. Formatos: E = Estúdio · Q = Quadro/ecrã · B = Bancada · O = Obra (ver secção 7.2).'));
let lastNiv = 0;
MODS.forEach((m) => {
  if (m.nivel !== lastNiv) { lastNiv = m.nivel; kids.push(brk(), new Paragraph({ children: [t(`NÍVEL ${m.nivel} — ${C.niveis[m.nivel - 1].nome.toUpperCase()}`, { bold: true, color: ORANGE, size: 20, characterSpacing: 30 })], spacing: { after: 60 } })); }
  kids.push(h2(`${m.id} — ${m.titulo}`),
    p([t('Nível ', { color: GREY }), t(String(m.nivel), { bold: true }), t('  ·  Etapa ', { color: GREY }), t(m.etapa, { bold: true }), t('  ·  ', { color: GREY }), t(`${m.aulas.length} aulas · ${modMin(m)} min de vídeo`, { bold: true }), t('  ·  Oficina ', { color: GREY }), t(m.oficina_h ? `${m.oficina_h} h` : 'não tem', { bold: true })]),
    h3('Objetivos'), ...m.objetivos.map((o) => bullet(o)),
    h3('Vídeo-aulas'),
    table([1450, 2150, 600, 600, 4038, 800], ['Código', 'Título', 'Min', 'Fmt', 'O que se mostra', 'Manual'],
      m.aulas.map((a, i) => [code(m.id, i + 1), a[0], String(a[1]), AUL[m.id][i][0], AUL[m.id][i][1], pg(m.id, i + 1)]),
      { zebra: true, align: [null, null, AlignmentType.CENTER, AlignmentType.CENTER, null, AlignmentType.CENTER] }),
  );
  const oficina = m.oficina_h ? [`${m.oficina_h} h presenciais: ${m.oficina.join('; ')}.`, `Pré-requisito: vídeo-aulas ${code(m.id, 1)} a ${code(m.id, m.aulas.length)} vistas e quiz ${`TUB-${m.id}-Q`} aprovado.`] : ['Módulo sem oficina: a aplicação prática faz-se nos exercícios do manual e no quiz.'];
  kids.push(gap(), box(`Oficina e avaliação — ${m.id}`, [...oficina, `Quiz TUB-${m.id}-Q: ${m.aulas.length >= 8 ? 12 : 10} perguntas, aprovação ≥ 70 %, tentativas ilimitadas (perguntas sorteadas).`, `Exercícios do manual: página de fecho do módulo; soluções no Anexo A.`], m.oficina_h ? OTINT : TINT, m.oficina_h ? ORANGE : BLUE), gap());
});
kids.push(brk());

// 7 Formato padrão
kids.push(h1('7. Formato padrão da vídeo-aula'),
  h2('7.1 Estrutura de cada vídeo'),
  table([1700, 1500, 6438], ['Bloco', 'Duração', 'Conteúdo'], [
    ['Abertura', '10–15 s', 'Cartão OrbeTech com código e título (TUB-M4-A02 · Os três eixos e o norte).'],
    ['Objetivo', '20–30 s', '«No fim desta aula vai conseguir…» — uma frase, ligada aos objetivos do módulo.'],
    ['Explicação', '3–6 min', 'A matéria, com os mesmos desenhos, tabelas e números do manual.'],
    ['Demonstração / exemplo', '2–4 min', 'Na bancada, no quadro ou na calculadora; mostrar sempre o erro mais comum.'],
    ['Resumo', '30–45 s', 'Três ideias a reter, no ecrã.'],
    ['Ligação', '10–15 s', '«Leia as páginas X a Y do manual e faça o exercício Mx · n.» Cartão final OrbeTech.'],
  ]),
  gap(),
  h2('7.2 Formatos de gravação'),
  table([1500, 4238, 1300, 1300, 1300], ['Formato', 'Descrição', 'Aulas', 'Minutos', '% do vídeo'],
    ['E', 'Q', 'B', 'O'].map((f) => [`${f} · ${FMT[f][0]}`, FMT[f][1], String(fmtStats[f].n), String(fmtStats[f].min), `${Math.round(100 * fmtStats[f].min / TOT_MIN)} %`])
      .concat([Object.assign(['Total', '', String(TOT_AULAS), String(TOT_MIN), '100 %'], { bold: true, bg: TINT })]),
    { align: [null, null, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }),
  gap(),
  h2('7.3 Regras de gravação e linguagem'),
  bullet('Falar para um ajudante que começa: frases curtas, uma ideia de cada vez, termos técnicos explicados na primeira vez.'),
  bullet('Usar o vocabulário do manual (avanço, folga da raiz, spool, acerto). O termo inglês pode ser dito entre parênteses.'),
  bullet('Na bancada, o formador usa sempre o EPI adequado — o vídeo também ensina segurança.'),
  bullet('Mostrar a medição no instrumento em plano de detalhe, com tempo suficiente para se ler o valor.'),
  bullet('Todas as contas aparecem escritas no ecrã, tecla a tecla, iguais às do manual.'),
  bullet('Sem música de fundo durante explicações; música só na abertura e no fecho.'),
  gap(),
  h2('7.4 Controlo de qualidade de cada vídeo'),
  ...['Revisão técnica: números, tolerâncias e procedimentos conferidos com o manual (formador responsável).', 'Revisão de língua: português de Portugal, legendas sem erros.', 'Segurança: ninguém aparece a trabalhar sem EPI ou em situação insegura.', 'Áudio limpo, sem ruído de máquinas por cima da fala (gravar a explicação com as máquinas paradas).', 'Código e título corretos no cartão de abertura, no nome do ficheiro e na plataforma.', 'Legendas pt-PT (.srt) carregadas; miniatura no padrão OrbeTech.'].map((s) => num('qc', s)),
  brk(),
);

// 8 Produção
const recDays = (f) => Math.ceil(fmtStats[f].min / ({ E: 60, Q: 60, B: 40, O: 30 })[f]);
kids.push(h1('8. Plano de produção'),
  p('Grava-se por cenário, não por ordem do curso: todas as aulas de bancada juntas, todas as de quadro juntas, e assim por diante. Isto reduz montagens de cenário e mantém a imagem uniforme.'),
  h2('8.1 Blocos de gravação'),
  table([2100, 3638, 1300, 1300, 1300], ['Bloco', 'Módulos envolvidos', 'Aulas', 'Minutos finais', 'Dias (estim.)'],
    [['A', 'E'], ['B', 'Q'], ['C', 'B'], ['D', 'O']].map(([b, f]) => [`${b} · ${FMT[f][0]}`, [...fmtStats[f].mods].join(', '), String(fmtStats[f].n), String(fmtStats[f].min), String(recDays(f))])
      .concat([Object.assign(['Total', '', String(TOT_AULAS), String(TOT_MIN), String(['E', 'Q', 'B', 'O'].reduce((s, f) => s + recDays(f), 0))], { bold: true, bg: TINT })]),
    { align: [null, null, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }),
  p([t('Estimativa de dias de gravação: 60 min de vídeo final por dia em estúdio e quadro, 40 min em bancada e 30 min em obra. A edição leva normalmente o dobro do tempo de gravação.', { size: 17, color: GREY })], { spacing: { before: 100, after: 160 } }),
  h2('8.2 Ordem recomendada'),
  ...['Guiões de todo o Nível 1, revistos contra o manual.', 'Bloco A (estúdio): gravar de uma vez todas as aulas E, incluindo as do Nível 3 — é o cenário mais simples.', 'Bloco C (bancada) do Nível 1 (M1, M3), seguido do Bloco B (quadro) do M2 → lançamento do Nível 1.', 'Blocos B e C do Nível 2 (M4–M9). As peças fabricadas nas aulas de M7 e M8 ficam guardadas para M9 e M12.', 'Bloco D (obra) e restantes aulas do Nível 3.', 'Trailer do curso (1–2 min) e cortes curtos 9:16 para redes sociais, a partir dos brutos.'].map((s) => num('ord', s)),
  gap(),
  h2('8.3 Especificações técnicas'),
  table([3000, 6638], ['Item', 'Especificação'], [
    ['Resolução e cadência', '1920 × 1080 (ou 4K reduzido para 1080p), 25 fps, 16:9'],
    ['Áudio', 'Microfone de lapela sem fios + gravador de reserva; −12 a −6 dB de pico; normalização a −16 LUFS'],
    ['Câmaras na bancada', 'Câmara A plano médio do formador; câmara B plano de detalhe das mãos e instrumentos; opcional câmara de topo'],
    ['Iluminação', 'Duas fontes difusas 5600 K; evitar reflexos no aço inox'],
    ['Ecrã', 'Captura 1080p; letra mínima 28 px; calculadora com emulador no ecrã ou câmara de topo'],
    ['Exportação', 'MP4 H.264, 8–12 Mbit/s, áudio AAC 192 kbit/s'],
    ['Legendas', 'pt-PT obrigatório (.srt); inglês opcional numa fase posterior'],
    ['Identidade visual', 'Azul-marinho #0B1F44, azul #3A7FD5, laranja #E8792B; tipo de letra Inter; logótipo OrbeTech no canto'],
  ]),
  gap(),
  h2('8.4 Material para as gravações de bancada'),
  bullet('Tubo 2", 4" e 6" SCH 40 (aço-carbono) e um troço de inox para comparação.'),
  bullet('Curvas LR e SR de 90° e 45°, tês, reduções concêntrica e excêntrica, tampões, flanges WN, SO e cega.'),
  bullet('Válvulas de cunha, globo, esfera, borboleta e retenção (podem ser cortadas para mostrar o interior).'),
  bullet('Uma junta soldada cortada ao meio para cada defeito do M9 (falta de penetração, porosidade, etc.).'),
  bullet('Ferramentas do M3: fita, esquadros, nível, cinta, centrador, grampos, calços, paquímetro, rebarbadora, plasma.'),
  bullet('Dois spools SP-01: um em peças soltas (para o M12) e um acabado (para M9 e M10).'),
  brk(),
);

// 9 Plataforma
kids.push(h1('9. Organização na plataforma OrbeTech'),
  h2('9.1 Hierarquia'),
  table([2200, 7438], ['Nível da plataforma', 'Conteúdo'], [
    ['Curso', 'Curso de Tubista (TUB): apresentação, trailer, manual em PDF, calendário da oficina.'],
    ['Nível', 'N1, N2, N3: descrição, público, lista de módulos, progresso.'],
    ['Módulo', 'Página de abertura (igual à do manual): objetivos, lista de aulas, oficina, quiz.'],
    ['Aula', 'Vídeo, resumo de três ideias, páginas do manual, exercício indicado, espaço de dúvidas.'],
  ]),
  gap(),
  h2('9.2 O que acompanha cada aula'),
  bullet('O vídeo com legendas pt-PT e velocidade ajustável.'),
  bullet('Referência às páginas do manual e ao exercício (ex.: «Manual p. 54–55 · Exercício M5 · 3»).'),
  bullet('Ficheiros de apoio quando existam: isométricos para imprimir, grelha isométrica, folha de cálculo de cortes.'),
  bullet('Campo «Dúvida para o formador», que alimenta a sessão de oficina seguinte.'),
  gap(),
  h2('9.3 Quizzes'),
  table([3000, 6638], ['Regra', 'Valor'], [
    ['Um quiz por módulo', `${MODS.length} quizzes (TUB-M0-Q a TUB-M12-Q)`],
    ['Número de perguntas', '10 (módulos até 7 aulas) ou 12 (módulos com 8 ou mais aulas), sorteadas de um banco de 2 a 3 vezes maior'],
    ['Tipos', 'Escolha múltipla, verdadeiro/falso, cálculo com resposta numérica (tolerância ± 1 mm), identificação em fotografia'],
    ['Aprovação', '≥ 70 %; tentativas ilimitadas; mostra a aula a rever em cada erro'],
    ['Dificuldade', 'Mesma escala do manual: ★ básico · ★★ aplicação · ★★★ desafio'],
  ]),
  brk(),
);

// 10 Oficina
kids.push(h1('10. Ligação à oficina presencial'),
  p(`A oficina tem ${TOT_OF} h distribuídas pelos módulos com prática. Cada sessão só se faz depois de o formando ter visto as aulas do módulo e aprovado o quiz — assim o tempo presencial é usado para fazer, não para explicar.`),
  table([800, 3438, 900, 2600, 1900], ['Mód.', 'Atividade / prática', 'Horas', 'Aulas pré-requisito', 'Critérios principais'],
    MODS.filter((m) => m.oficina_h).map((m) => [m.id, m.oficina.join(' · '), `${m.oficina_h} h`, `${code(m.id, 1)} a ${code(m.id, m.aulas.length)}`, ({
      M1: 'EPI correto; riscos identificados', M3: 'identificação correta das peças', M4: 'isométrico correto e cotado',
      M7: 'comprimento ± 1 mm; esquadria ≤ 1 mm; bisel e talão uniformes', M8: 'cotas ± 2 mm; esquadria; folga 2,4–3,2 mm; desalinhamento ≤ 1,6 mm',
      M9: 'marcação e mapa completos', M10: 'suportes conforme desenho; flanges alinhadas', M12: 'grelha de avaliação final (secção 11)' })[m.id] || '']).concat([Object.assign(['', 'Total', `${TOT_OF} h`, '', ''], { bold: true, bg: TINT })]),
    { align: [null, null, AlignmentType.CENTER, null, null] }),
  gap(),
  box('Proposta de calendário presencial (a confirmar com a disponibilidade da oficina)', [
    'Sessões de 4 h, uma ou duas por semana, em horário pós-laboral ou ao sábado.',
    'Nível 1: 1 sessão (M1 + M3). Nível 2: 6 sessões (M4 + início de M7, M7, M8 ×3, M9). Nível 3: 4 sessões (M10, M12 ×3).',
    'Turmas até 8 formandos por formador, para garantir acompanhamento na bancada.',
  ], OTINT, ORANGE),
  brk(),
);

// 11 Avaliação
kids.push(h1('11. Avaliação, certificação e participações'),
  h2('11.1 Grelha do projeto final (M12 · Prática 5)'),
  table([2600, 5238, 1800], ['Critério', 'O que se avalia', 'Peso'], [
    ['Segurança', 'EPI, uso das ferramentas, arrumação — eliminatório', '—'],
    ['Cálculo', 'Cortes certos, por escrito, antes de cortar', '20 %'],
    ['Corte e bisel', 'Comprimentos, esquadria, bisel, talão, limpeza', '20 %'],
    ['Montagem', 'Cotas ± 3 mm, esquadria, folgas, desalinhamento, furos, pontos', '40 %'],
    ['Marcação e registos', 'Vazamento, identificação, mapa de soldadura', '10 %'],
    ['Tempo', 'Dentro das 12 h previstas', '10 %'],
  ], { align: [null, null, AlignmentType.CENTER] }),
  gap(),
  h2('11.2 Condições para o certificado OrbeTech'),
  ...[`Todos os ${MODS.length} quizzes aprovados (≥ 70 %).`, 'Práticas P1 a P4 realizadas e registadas na ficha do formando.', 'Projeto final (P5) aprovado com ≥ 60 % e sem falha de segurança.', 'Assiduidade mínima de 90 % das horas de oficina.'].map((s) => num('cert', s)),
  gap(),
  h2('11.3 Participações e referências nos vídeos'),
  p('Os vídeos podem incluir a participação ou a menção de profissionais reconhecidos do setor (por exemplo, o CALDER_TUB), pela autoridade que têm nas redes sociais. Regras:'),
  bullet('A participação faz-se apenas nos vídeos (aulas, trailer, redes sociais) e com acordo escrito sobre uso de imagem e nome.'),
  bullet('O Manual do Tubista, os slides impressos e os certificados não levam nome, logótipo nem marca de terceiros — só OrbeTech.'),
  bullet('O conteúdo técnico dito pelo convidado segue o manual; se houver divergência, prevalece o manual (ou o manual é atualizado).'),
  brk(),
);

// 12 Calendário de lançamento
kids.push(h1('12. Lançamento por fases'),
  table([1500, 3638, 1500, 3000], ['Fase', 'Conteúdo publicado', 'Aulas', 'Condição'], [
    ['Fase 1', 'Nível 1 (M0–M3) + manual completo + trailer', String(nivelStats[0].aulas), 'Primeira turma presencial pode começar'],
    ['Fase 2', 'Nível 2, parte 1 (M4–M6: ler e calcular)', String(['M4', 'M5', 'M6'].reduce((s, id) => s + byId[id].aulas.length, 0)), 'Antes de a turma acabar o Nível 1'],
    ['Fase 3', 'Nível 2, parte 2 (M7–M9: oficina)', String(['M7', 'M8', 'M9'].reduce((s, id) => s + byId[id].aulas.length, 0)), 'Antes das práticas P1–P4'],
    ['Fase 4', 'Nível 3 (M10–M12)', String(nivelStats[2].aulas), 'Antes do projeto final'],
  ], { align: [null, null, AlignmentType.CENTER, null] }),
  gap(),
  h2('12.1 Decisões em aberto'),
  bullet('Datas da primeira turma e da gravação (definem o calendário das fases).'),
  bullet('Formador(es) que aparecem nos vídeos e quem faz a revisão técnica.'),
  bullet('Acordo com convidados para participação nos vídeos.'),
  bullet('Certificação externa do curso (por exemplo, entidade formadora certificada pela DGERT) — a avaliar.'),
  bullet('Preço e modelo de acesso (curso completo ou por nível).'),
  gap(),
  h2('12.2 Próximos passos'),
  ...['Aprovar esta organização (versão 1.0).', 'Escrever os guiões do Nível 1 a partir do manual.', 'Produzir as apresentações de apoio (um ficheiro por módulo, com os mesmos códigos).', 'Preparar o material da bancada (secção 8.4) e gravar o Bloco A.'].map((s) => num('next', s)),
);

// ---------- documento ----------
const numbering = { config: [
  { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } }, run: { color: ORANGE } } }] },
  ...['qc', 'ord', 'cert', 'next'].map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } }, run: { bold: true, color: ORANGE } } }] })),
] };

const doc = new Document({
  creator: 'OrbeTech', title: 'Curso de Tubista — Organização do curso em vídeo', description: 'Divisão do curso em vídeo',
  numbering,
  styles: {
    default: { document: { run: { font: FONT, size: 20, color: '1E2430' } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 32, bold: true, color: NAVY }, paragraph: { spacing: { before: 120, after: 200 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 25, bold: true, color: NAVY }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 20, bold: true, color: BLUE }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } }, titlePage: true },
    headers: { default: new Header({ children: [new Paragraph({ children: [t('OrbeTech · Curso de Tubista · Organização do curso em vídeo', { size: 16, color: GREY })], border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 4 } } })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ children: [t(`${C.edicao} · v1.0`, { size: 16, color: GREY }), new TextRun({ children: [new PositionalTab({ alignment: PositionalTabAlignment.RIGHT, relativeTo: PositionalTabRelativeTo.MARGIN, leader: PositionalTabLeader.NONE }), PageNumber.CURRENT], font: FONT, size: 16, bold: true, color: NAVY })] })] }), first: new Footer({ children: [new Paragraph({ children: [] })] }) },
    children: kids,
  }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT, b); console.log('ok', OUT, TOT_AULAS, TOT_MIN, TOT_OF, JSON.stringify(Object.fromEntries(Object.entries(fmtStats).map(([k, v]) => [k, [v.n, v.min]])))); });
