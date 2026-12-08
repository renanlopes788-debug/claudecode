// Conteúdo dos slides — Nível 3 (M10–M12)
module.exports = {
M10: [
 { obj: 'Dividir uma linha em spools.', img: 'm10.jpg',
   slides: [
   { t: 'fig', title: 'Uma linha dividida em spools', img: 'fig14.png', pts: ['Entre spools ficam as soldaduras de campo (FW)', 'Um dos topos leva o acerto'] },
   { t: 'cards', title: 'Onde dividir', items: [['Transporte', 'Até cerca de 12 × 2,5 × 3 m — confirme o camião e o acesso.'], ['Peso', 'O que a grua da obra levanta.'], ['Troços retos', 'Longe de curvas e acessórios.'], ['Acesso', 'Onde o soldador chega.']] },
   ], resumo: ['Spools transportáveis e montáveis', 'Dividir em troços retos', 'Soldaduras de campo acessíveis'] },
 { obj: 'Prever acertos e soldaduras de campo.', img: 'oficina.jpg',
   slides: [
   { t: 'alert', kind: 'dica', title: 'O acerto (field fit-up)', txt: 'Deixe o tubo 50 a 150 mm mais comprido junto a uma soldadura de campo. Na obra mede-se a posição real e corta-se à medida. Não bisele essa ponta na oficina.', img: 'm10.jpg' },
   { t: 'steps', title: 'Na obra', steps: ['Posicionar os dois spools nos suportes', 'Medir o comprimento real', 'Cortar o acerto e biselar', 'Pontear e soldar a soldadura de campo'] },
   ], resumo: ['Acerto de 50 a 150 mm', 'Marcado: «ACERTO — NÃO BISELAR»', 'Corte à medida real'] },
 { obj: 'Conhecer os tipos de suportes e as suas funções.', img: 'suportes.jpg',
   slides: [
   { t: 'table', title: 'Tipos de suportes', head: ['Suporte', 'Função'], rows: [['Apoio simples', 'Carrega o peso; deixa deslizar'], ['Sapata (shoe)', 'Protege o isolamento e desliza na viga'], ['Guia', 'Deixa dilatar ao longo do eixo; impede o movimento lateral'], ['Batente', 'Impede o movimento num sentido'], ['Ponto fixo', 'Trava o tubo em todas as direções'], ['Pendural', 'Suspende o tubo'], ['Mola', 'Carrega o peso e deixa subir e descer']] },
   { t: 'photos', title: 'Num pipe-rack', items: [['suportes.jpg', 'Apoios, guias e pontos fixos'], ['oficina.jpg', 'Troço montado na oficina']] },
   ], resumo: ['Apoiar, guiar, travar, fixar', 'Ponto fixo divide a dilatação', 'O tipo de suporte vem no desenho'] },
 { obj: 'Montar suportes conforme o desenho.', img: 'suportes.jpg',
   slides: [
   { t: 'table', title: 'Distância entre apoios (indicativa)', head: ['DN', 'Água (m)', 'Gás / vapor (m)'], rows: [['50 (2")', '3,0', '4,0'], ['100 (4")', '4,3', '5,2'], ['150 (6")', '5,2', '6,4'], ['200 (8")', '5,8', '7,3']], note: 'Aço-carbono, referência ASME B31.1. Os suportes reais vêm no desenho.' },
   { t: 'formula', title: 'Dilatação', f: '≈ 1,2 mm por metro por cada 100 °C', sub: 'Aço-carbono', ex: ['Linha de 40 m que aquece 150 °C', '40 × 1,2 × 1,5 = 72 mm'] },
   ], resumo: ['Monte exatamente como no desenho', 'Nunca solde uma guia como ponto fixo', 'Molas destravam-se depois do ensaio'] },
 { obj: 'Alinhar flanges a equipamentos sem forçar.', img: 'm10.jpg',
   slides: [
   { t: 'table', title: 'Limites habituais', head: ['O que se verifica', 'Limite'], rows: [['Paralelismo das faces', '≤ 0,25 mm / 100 mm'], ['Desvio entre eixos', 'Pernos entram à mão'], ['Afastamento das faces', 'Espessura da junta ± 1,5 mm'], ['Rotação dos furos', '≤ 1,5 mm']] },
   { t: 'alert', kind: 'atencao', title: 'Nunca puxe com os pernos', txt: 'Fechar uma flange desalinhada com o aperto passa a tensão para a bomba e desalinha o veio. Corrija a tubagem.', img: 'm10.jpg' },
   ], resumo: ['O equipamento não se mexe — mexe-se a tubagem', 'Pernos entram à mão', 'Fabricante pode impor limites mais apertados'] },
 { obj: 'Acompanhar o ensaio de pressão.', img: 'manometro.jpg',
   slides: [
   { t: 'compare', title: 'Dois tipos de ensaio', a: ['Hidrostático', ['Com água — o mais comum', '1,5 × pressão de projeto (1,43 × na EN 13480)', 'Uma rotura liberta pouca energia']], b: ['Pneumático', ['Com ar ou azoto — exceção', '≈ 1,1 × pressão de projeto', 'Só com autorização e zona isolada']] },
   { t: 'steps', title: 'O procedimento', steps: ['Linha completa e inspecionada', 'Isolar equipamentos; raquetes e flanges cegas', 'Dois manómetros calibrados', 'Encher pelo ponto baixo, purgar pelo alto', 'Subir por patamares', 'Manter o tempo exigido', 'Inspecionar à pressão de projeto', 'Despressurizar e registar'] },
   ], resumo: ['Hidrostático = 1,5 × projeto', 'Dois manómetros calibrados', 'Nunca apertar com a linha em pressão'] },
 { obj: 'Fechar e entregar a linha.', img: 'm10.jpg',
   slides: [
   { t: 'cards', title: 'Depois do ensaio', items: [['Fecho', 'Retirar raquetes, juntas definitivas, destravar molas, limpar e secar.'], ['Lista de pendentes', 'Pintura, isolamento, etiquetas, suportes por acabar.'], ['Entrega', 'Dossiê completo e isométrico «como construído».']] },
   ], resumo: ['Retirar tudo o que era provisório', 'Pendentes registados', 'Entrega com dossiê'] },
],
M11: [
 { obj: 'Saber que regras se aplicam a tubagens sob pressão em Portugal.', img: 'm11.jpg',
   slides: [
   { t: 'cards', title: 'A lei', items: [['Diretiva 2014/68/UE', 'Equipamentos sob pressão (DEP / PED), acima de 0,5 bar.'], ['DL 111-D/2017', 'Transposição para Portugal.'], ['Categorias I a III', 'Conforme fluido, DN e pressão; mais categoria = mais controlo.'], ['Lei 102/2009', 'Segurança e saúde no trabalho.']] },
   ], resumo: ['Diretiva 2014/68/UE', 'DL 111-D/2017 em Portugal', 'A categoria define o controlo'] },
 { obj: 'Encontrar a norma certa.', img: 'm11.jpg',
   slides: [
   { t: 'table', title: 'As normas que o tubista consulta', head: ['Assunto', 'Normas'], rows: [['Tubagens industriais', 'EN 13480 · ASME B31.3'], ['Tubos', 'EN 10216 / 10217 · ASME B36.10 / B36.19'], ['Acessórios', 'EN 10253 · ASME B16.9 / B16.11'], ['Flanges', 'EN 1092-1 (PN) · ASME B16.5 (classe)'], ['Soldadura', 'EN ISO 15614 · EN ISO 9606 · ASME IX'], ['Certificados', 'EN 10204'], ['END', 'EN ISO 17635 · EN ISO 9712']] },
   { t: 'alert', kind: 'atencao', title: 'PN e classe não se misturam', txt: 'PN16 (europeu) e classe 150 (americano) têm furações diferentes. Confirme sempre a norma no desenho.', img: 'm11.jpg' },
   ], resumo: ['Normas por assunto', 'EN e ASME convivem', 'PN ≠ classe'] },
 { obj: 'Ler um certificado de material.', img: 'm11.jpg',
   slides: [
   { t: 'table', title: 'Certificados EN 10204', head: ['Tipo', 'O que garante'], rows: [['2.1 / 2.2', 'Declaração do fabricante, sem ensaios do lote'], ['3.1', 'Ensaios do lote validados pelo fabricante — o mais usado'], ['3.2', 'Como o 3.1, confirmado por inspetor independente']] },
   { t: 'alert', kind: 'dica', title: 'O elo é o vazamento', txt: 'O certificado liga-se à peça pelo n.º de vazamento. É por isso que o tubista o copia antes de cortar.', img: 'tubos-stack.jpg' },
   ], resumo: ['3.1 é o certificado habitual', 'Vazamento liga peça e certificado', 'Sem certificado, sem uso em pressão'] },
 { obj: 'Conhecer os ensaios não destrutivos.', img: 'm11.jpg',
   slides: [
   { t: 'table', title: 'Ensaios não destrutivos', head: ['Ensaio', 'Sigla', 'Encontra', 'Notas'], rows: [['Visual', 'VT', 'Superfície, forma', 'Sempre; 100 %'], ['Líquidos penetrantes', 'PT', 'Fissuras à superfície', 'Qualquer metal'], ['Partículas magnéticas', 'MT', 'Superfície e subsuperfície', 'Não no inox austenítico'], ['Radiografia', 'RT', 'Defeitos internos', 'Radiação: zona isolada'], ['Ultrassons', 'UT', 'Defeitos internos, espessuras', 'Sem radiação']] },
   ], resumo: ['VT sempre', 'PT/MT à superfície; RT/UT no interior', 'Respeite a zona de radiografia'] },
 { obj: 'Perceber o plano de inspeção e o dossiê.', img: 'm11.jpg',
   slides: [
   { t: 'table', title: 'Plano de inspeção e ensaio (PIE)', head: ['Etapa', 'Ponto'], rows: [['Receção de materiais', 'R — revisão'], ['Montagem antes de soldar', 'W — testemunhado'], ['Soldadura e VT', 'W'], ['END', 'R'], ['Ensaio de pressão', 'H — paragem obrigatória']], note: 'H: para até o inspetor chegar · W: inspetor avisado · R: revisão de registos.' },
   { t: 'cards', title: 'O dossiê', items: [['Materiais', 'Certificados 3.1.'], ['Soldadura', 'Mapa, EPS, soldadores.'], ['Dimensional', 'Cotas medidas.'], ['Ensaios', 'VT, END, pressão.'], ['Como construído', 'Isométrico final.']] },
   ], resumo: ['Respeite os pontos H', 'O dossiê prova a qualidade', 'Sem registos, sem aceitação'] },
],
M12: [
 { obj: 'Planear o SP-01 a partir do isométrico.', img: 'm12.jpg',
   slides: [
   { t: 'fig', title: 'O isométrico do SP-01', img: 'fig13.png', pts: [] },
   { t: 'table', title: 'Folha de planeamento', head: ['Peça', 'Descrição', 'Corte'], rows: [['T1', 'Tubo 6" SCH 40', '676'], ['T2', 'Tubo 6" SCH 40', '136'], ['T3', 'Tubo 6" SCH 40', '476'], ['C1, C2', 'Curvas 90° LR 6"', '—'], ['F1, F2', 'Flanges WN 6" cl. 150', '—']] },
   ], resumo: ['Cálculo por escrito e verificado', 'Material conferido', 'Ordem de montagem decidida'] },
 { obj: 'Fabricar e verificar o SP-01.', img: 'm12.jpg',
   slides: [
   { t: 'steps', title: 'Ordem de montagem', steps: ['W1 — F1 em T1, furos fora dos eixos', 'W2 — C1 em T1, virada conforme o desenho', 'W3/W4 — T2 entre C1 e C2, no mesmo plano', 'W5 — T3 em C2', 'W6 — F2 em T3, furos alinhados com F1'] },
   { t: 'alert', kind: 'atencao', title: '1° = 14 mm', txt: 'Um grau de erro numa curva dá 14 mm a 800 mm de distância. Verifique cada curva antes de montar a peça seguinte.', img: 'm12.jpg' },
   ], resumo: ['Uma peça de cada vez', 'Verificar entre cada montagem', 'Cotas ± 3 mm'] },
 { obj: 'Conhecer a avaliação final e os próximos passos.', img: 'contracapa.jpg',
   slides: [
   { t: 'table', title: 'Grelha de avaliação', head: ['Critério', 'Peso'], rows: [['Segurança', 'Eliminatório'], ['Cálculo', '20 %'], ['Corte e bisel', '20 %'], ['Montagem', '40 %'], ['Marcação e registos', '10 %'], ['Tempo (12 h)', '10 %']], note: 'Aprovado a partir de 60 %.' },
   { t: 'cards', title: 'Próximos passos', items: [['Obra', 'Prática com um tubista experiente.'], ['Soldadura', 'Formação EN ISO 9606.'], ['Mais difícil', 'Inox, grandes diâmetros, isométricos complexos.'], ['Comunidade', 'Vagas e grupo na plataforma OrbeTech.']] },
   ], resumo: ['Segurança é eliminatória', 'Montagem vale 40 %', 'O curso é o começo da carreira'] },
],
};
