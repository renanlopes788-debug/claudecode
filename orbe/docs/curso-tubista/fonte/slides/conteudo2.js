// Conteúdo dos slides — Nível 2 (M4–M9)
module.exports = {
M4: [
 { obj: 'Distinguir os desenhos de uma tubagem.', img: 'desenhos.jpg',
   slides: [
   { t: 'cards', title: 'Os desenhos da tubagem', items: [['Fluxograma (P&ID)', 'O processo: linhas, equipamentos, válvulas. Sem escala.'], ['Planta', 'Vista de cima, à escala, com coordenadas.'], ['Corte / alçado', 'Vista de lado: alturas.'], ['Isométrico', 'Uma linha em 3D, cotada, sem escala. O desenho do tubista.'], ['Desenho de spool', 'Um troço para fabricar, com lista de cortes.']] },
   { t: 'fig', title: 'Uma linha simples em isométrico', img: 'fig10.png', pts: ['Mostra a linha em três dimensões numa só vista', 'As cotas mandam — o desenho não está à escala'] },
   ], resumo: ['O isométrico é o desenho do tubista', 'Não está à escala', 'Cada linha tem o seu isométrico'] },
 { obj: 'Orientar-se num isométrico: eixos, norte e elevações.', img: 'm4.jpg',
   slides: [
   { t: 'fig', title: 'Os três eixos', img: 'fig09.png', pts: ['Vertical: para cima e para baixo', 'Duas horizontais a 30°: norte–sul e este–oeste', 'A seta do norte orienta o desenho'] },
   { t: 'cards', title: 'Elevações', items: [['EL', 'Altura do eixo do tubo (ou da geratriz, se indicado) em relação à cota de referência.'], ['TOP / BOP', 'Elevação da geratriz superior ou inferior.'], ['Exemplo', 'EL +2084: eixo a 2084 mm acima da referência.']] },
   ], resumo: ['Três eixos: vertical e duas horizontais a 30°', 'O norte manda na orientação', 'EL = elevação do eixo'] },
 { obj: 'Transformar uma planta num isométrico.', img: 'desenhos.jpg',
   slides: [
   { t: 'fig', title: 'Da planta ao isométrico', img: 'fig11.png', pts: ['Cada troço da planta vai para o eixo isométrico correspondente', 'Os troços verticais aparecem no corte e sobem no isométrico'] },
   { t: 'steps', title: 'Passo a passo', steps: ['Marque o norte nos dois desenhos', 'Comece num extremo da linha', 'Desenhe cada troço no eixo certo', 'Copie as cotas da planta e do corte', 'Acrescente acessórios, flanges e soldaduras'] },
   ], resumo: ['Comece pelo norte', 'Um troço de cada vez', 'Copie todas as cotas'] },
 { obj: 'Reconhecer desvios e sombreados no isométrico.', img: 'm4.jpg',
   slides: [
   { t: 'fig', title: 'Desvios fora dos eixos', img: 'fig12.png', pts: ['Um troço que não segue nenhum eixo é um desvio', 'O sombreado (triângulo tracejado) mostra em que plano está', 'Cotas: o desvio e a projeção, não o comprimento inclinado'] },
   ], resumo: ['Desvio = troço fora dos eixos', 'O sombreado indica o plano', 'O comprimento inclinado calcula-se (M6)'] },
 { obj: 'Ler símbolos e abreviaturas.', img: 'desenhos.jpg',
   slides: [
   { t: 'fig', title: 'Simbologia do isométrico', img: 'simbolos.png', pts: [] },
   { t: 'table', title: 'Abreviaturas frequentes', head: ['Sigla', 'Significado', 'Sigla', 'Significado'], rows: [['BW', 'soldadura topo a topo', 'FW', 'soldadura de campo'], ['SW', 'encaixe para soldar', 'WN', 'flange de pescoço'], ['LR / SR', 'raio longo / curto', 'EL', 'elevação'], ['BOM', 'lista de material', 'FOT / FOB', 'face plana em cima / em baixo']] },
   ], resumo: ['Cada símbolo representa uma peça', 'FW = soldadura de campo', 'Lista completa no manual'] },
 { obj: 'Ler um isométrico em seis passos.', img: 'm4.jpg',
   slides: [
   { t: 'fig', title: 'O isométrico do SP-01', img: 'fig13.png', pts: [] },
   { t: 'steps', title: 'Os seis passos', steps: ['Legenda: linha, revisão, diâmetro, classe, material', 'Norte e orientação', 'Percorrer a linha do princípio ao fim', 'Cotas: confirmar que somam', 'Soldaduras: oficina (BW) e campo (FW)', 'Lista de material: conferir cada item'] },
   ], resumo: ['Sempre pela mesma ordem', 'Confirme a revisão do desenho', 'As cotas têm de somar'] },
 { obj: 'Verificar o isométrico antes de cortar.', img: 'desenhos.jpg',
   slides: [
   { t: 'compare', title: 'A lista de verificação', a: ['Desenho', ['Revisão em vigor', 'Norte e orientação claros', 'Cotas completas e coerentes', 'Elevações nos extremos']], b: ['Material e soldadura', ['Diâmetro, schedule e material', 'Classe das flanges', 'Soldaduras de campo marcadas', 'Lista de material completa']] },
   { t: 'alert', kind: 'atencao', title: 'Na dúvida, não corte', txt: 'Uma dúvida no desenho resolve-se com uma pergunta ao encarregado. Um tubo mal cortado vai para a sucata.', img: 'm4.jpg' },
   ], resumo: ['Verifique antes de cortar', 'Revisão em vigor', 'Pergunte se houver dúvida'] },
 { obj: 'Desenhar um isométrico à mão.', img: 'desenhos.jpg',
   slides: [
   { t: 'steps', title: 'Desenhar na grelha isométrica', steps: ['Marque o norte', 'Desenhe o primeiro troço no eixo certo', 'Curvas: mude de eixo', 'Acrescente flanges, acessórios e soldaduras W1, W2…', 'Cote cada troço de eixo a eixo ou à face'] },
   { t: 'alert', kind: 'dica', title: 'Exercícios M4·5 e M4·6', txt: 'Use a grelha do manual. Fotocopie-a antes, para poder repetir o exercício.', img: 'desenhos.jpg' },
   ], resumo: ['Desenhar ajuda a ler', 'Mude de eixo em cada curva', 'Numere as soldaduras pela ordem'] },
],
M5: [
 { obj: 'Explicar o que é o avanço de um acessório.', img: 'm5.jpg',
   slides: [
   { t: 'fig', title: 'O avanço', img: 'fig15.png', pts: ['As cotas vão de eixo a eixo (ou à face da flange)', 'O acessório ocupa parte da cota: o avanço', 'Avanço = distância do centro à face do acessório'] },
   { t: 'alert', kind: 'dica', title: 'Medir o avanço de uma curva real', txt: 'Pouse a curva na bancada, um esquadro em cada face. A distância de uma face ao eixo da outra boca é o avanço.', img: 'acessorios.jpg' },
   ], resumo: ['Avanço = centro → face', 'As cotas não descontam os acessórios — o tubista desconta', 'Os avanços estão tabelados'] },
 { obj: 'Ler a tabela de avanços.', img: 'm5.jpg',
   slides: [
   { t: 'table', title: 'Avanços ASME B16.9 (mm)', head: ['NPS', 'Curva 90° LR', 'Curva 90° SR', 'Curva 45°', 'Tê'], rows: [['2"', '76', '51', '35', '64'], ['3"', '114', '76', '51', '86'], ['4"', '152', '102', '64', '105'], ['6"', '229', '152', '95', '143'], ['8"', '305', '203', '127', '178']] },
   { t: 'cards', title: 'Regras rápidas', items: [['Curva 90° LR', '1,5 × NPS em polegadas × 25,4. Ex.: 4" → 152.'], ['Curva 90° SR', '1 × NPS × 25,4. Ex.: 4" → 102.'], ['Flange WN', 'Use a altura Y da tabela B16.5. Ex.: 6" cl. 150 → 89.']] },
   ], resumo: ['LR = 1,5 × NPS', 'SR = 1 × NPS', 'Tabelas completas no Anexo C'] },
 { obj: 'Calcular o corte entre duas curvas.', img: 'm5.jpg',
   slides: [
   { t: 'formula', title: 'O método, sempre igual', f: 'Corte = cota − avanços − folgas', sub: 'Folga da raiz: 3 mm por soldadura', ex: ['Curvas 4" LR, cota de eixo a eixo 600', '600 − 152 − 152 − 3 − 3 = 290 mm', 'Prova: 290 + 152 + 152 + 6 = 600 ✓'] },
   { t: 'fig', title: 'Exemplos resolvidos', img: 'fig16.png', pts: ['Identifique o que está em cada ponta', 'Tire os dois avanços e as duas folgas'] },
   ], resumo: ['Cota − avanços − folgas', 'Duas soldaduras = 6 mm', 'Faça sempre a prova'] },
 { obj: 'Incluir flanges, tês e reduções no cálculo.', img: 'm5.jpg',
   slides: [
   { t: 'cards', title: 'O que se desconta em cada peça', items: [['Flange WN', 'Altura Y (face da flange à ponta de soldar).'], ['Tê', 'Centro à face, no ramo e no ramal.'], ['Redução', 'O comprimento total, se a cota for às extremidades.'], ['Curva', 'O avanço tabelado.']] },
   { t: 'fig', title: 'Flange e curva', img: 'fig17.png', pts: ['Cota da face da flange ao eixo da curva', 'Corte = cota − Y − avanço − 2 folgas'] },
   ], resumo: ['Flange: altura Y', 'Tê: centro → face', 'Sempre duas folgas por tubo'] },
 { obj: 'Fazer e provar a lista de cortes do SP-01.', img: 'm5.jpg',
   slides: [
   { t: 'fig', title: 'O SP-01', img: 'fig36.png', pts: ['6" SCH 40 · A106 Gr. B · flanges classe 150 RF', 'Folga da raiz 3 mm'] },
   { t: 'table', title: 'Lista de cortes', head: ['Tubo', 'Entre', 'Cota', 'Avanços', 'Folgas', 'Corte'], rows: [['T1', 'flange e curva', '1000', '89 + 229', '6', '676'], ['T2', 'curva e curva', '600', '229 + 229', '6', '136'], ['T3', 'curva e flange', '800', '229 + 89', '6', '476']], note: 'Vara de 6 m: 676 + 476 + 136 = 1288 mm, mais ~3 mm por corte.' },
   ], resumo: ['Um tubo de cada vez', 'Prova em todas as linhas', 'Plano de corte para aproveitar a vara'] },
 { obj: 'Resolver os exercícios do módulo.', img: 'calc.jpg',
   slides: [
   { t: 'steps', title: 'Método para qualquer exercício', steps: ['Desenhe um esboço com as cotas', 'Identifique as peças em cada ponta', 'Procure os avanços na tabela', 'Corte = cota − avanços − folgas', 'Faça a prova'] },
   { t: 'alert', kind: 'atencao', title: 'Os erros mais frequentes', txt: 'Esquecer as folgas, trocar LR por SR, usar o avanço de 90° numa curva de 45°. Confira cada número na tabela.', img: 'calc.jpg' },
   ], resumo: ['Esboço primeiro', 'Avanço certo para cada peça', 'Prova sempre'] },
],
M6: [
 { obj: 'Calcular um desvio a 45°.', img: 'm6.jpg',
   slides: [
   { t: 'fig', title: 'Desvio a 45°', img: 'fig18.png', pts: ['Desvio: distância entre os dois eixos paralelos', 'Percurso: comprimento em diagonal, de eixo a eixo', 'Projeção: o avanço ao longo da linha'] },
   { t: 'formula', title: 'Percurso a 45°', f: 'Percurso = desvio × 1,414', sub: 'Projeção = desvio × 1,000', ex: ['Desvio de 400 mm', 'Percurso = 400 × 1,414 = 565,6 mm', 'Projeção = 400 mm'] },
   ], resumo: ['Percurso = desvio × 1,414', 'Projeção = desvio a 45°', 'Constantes no Anexo C'] },
 { obj: 'Calcular o corte do tubo em diagonal.', img: 'm6.jpg',
   slides: [
   { t: 'formula', title: 'Corte do tubo do desvio', f: 'Corte = percurso − 2 avanços de 45° − 2 folgas', sub: 'Avanço de curva de 45° (B16.9)', ex: ['2", desvio 250: percurso 353,5', 'Avanço 45° de 2" = 35', 'Corte = 353,5 − 35 − 35 − 6 = 277,5 ≈ 278 mm'] },
   { t: 'alert', kind: 'atencao', title: 'Use o avanço da curva de 45°', txt: 'O erro clássico é descontar o avanço da curva de 90°. Uma curva de 45° tem avanço muito menor: 2" → 35 mm, não 76.', img: 'm6.jpg' },
   ], resumo: ['Corte = percurso − avanços − folgas', 'Avanço da curva de 45°', 'Arredonde ao milímetro no fim'] },
 { obj: 'Calcular desvios a outros ângulos.', img: 'm6.jpg',
   slides: [
   { t: 'table', title: 'Constantes dos desvios', head: ['Ângulo das curvas', 'Percurso = desvio ×', 'Projeção = desvio ×'], rows: [['22,5°', '2,613', '2,414'], ['30°', '2,000', '1,732'], ['45°', '1,414', '1,000'], ['60°', '1,155', '0,577']] },
   { t: 'formula', title: 'Exemplo com curvas de 60°', f: 'Percurso = desvio × 1,155', sub: 'Projeção = desvio × 0,577', ex: ['Desvio de 300 mm', 'Percurso = 346,5 mm', 'Projeção = 173 mm'] },
   ], resumo: ['O ângulo escolhe a constante', 'Ângulo maior → percurso menor', 'Curvas de 30° e 60° cortam-se de curvas de 90°'] },
 { obj: 'Resolver desvios compostos.', img: 'm6.jpg',
   slides: [
   { t: 'fig', title: 'Desvio composto (rolling offset)', img: 'fig19.png', pts: ['O desvio acontece em dois planos ao mesmo tempo', 'Primeiro encontra-se o desvio real, depois o percurso'] },
   { t: 'formula', title: 'Desvio real por Pitágoras', f: 'Desvio real = √(a² + b²)', sub: 'a = desvio vertical · b = desvio horizontal', ex: ['a = 600, b = 800', 'Desvio real = 1000', 'Percurso a 45° = 1000 × 1,414 = 1414 mm'] },
   ], resumo: ['Dois planos → Pitágoras', 'Depois aplica a constante', 'Curvas rodadas no mesmo plano do desvio real'] },
 { obj: 'Calcular uma curva cortada.', img: 'm6.jpg',
   slides: [
   { t: 'fig', title: 'Curva cortada', img: 'fig20.png', pts: ['Cortar uma curva de 90° para outro ângulo', 'O avanço muda com o ângulo'] },
   { t: 'formula', title: 'Avanço da curva cortada', f: 'Avanço = R × tan(θ ÷ 2)', sub: 'R = raio da curva (= avanço da curva de 90° LR)', ex: ['6" LR (R = 229), curva de 60°', '229 × tan 30° = 229 × 0,577 = 132,2 mm'] },
   ], resumo: ['Avanço = R × tan(θ ÷ 2)', 'R = avanço da curva de 90°', 'Marque o corte na geratriz interior e exterior'] },
 { obj: 'Calcular curvas de gomos.', img: 'm6.jpg',
   slides: [
   { t: 'fig', title: 'Curva de gomos (mitre)', img: 'fig21.png', pts: ['Feita de troços de tubo cortados em ângulo', 'Usa-se em grandes diâmetros e baixa pressão'] },
   { t: 'formula', title: 'Ângulo de corte', f: 'Ângulo de corte = ângulo total ÷ (2 × n.º de soldaduras)', sub: 'Cada soldadura junta dois cortes', ex: ['Curva de 90° com 2 soldaduras (3 gomos)', '90 ÷ (2 × 2) = 22,5° em cada corte'] },
   ], resumo: ['Mais gomos → curva mais suave', 'Corte = ângulo ÷ (2 × soldaduras)', 'Molde de chapa para traçar'] },
 { obj: 'Calcular a diferença de eixos de uma redução excêntrica.', img: 'm6.jpg',
   slides: [
   { t: 'formula', title: 'Diferença de eixos', f: 'Diferença = (DE maior − DE menor) ÷ 2', sub: 'É o desvio que a excêntrica introduz na linha', ex: ['Redução 6" × 4"', '(168,3 − 114,3) ÷ 2 = 27 mm'] },
   { t: 'fig', title: 'FOT e FOB', img: 'fig31.png', pts: ['FOB: face plana em baixo — linhas em suportes', 'FOT: face plana em cima — aspiração de bombas'] },
   ], resumo: ['Diferença = (DE maior − DE menor) ÷ 2', 'FOB para suportes, FOT para bombas', 'Confirme no desenho'] },
 { obj: 'Resolver os exercícios do módulo.', img: 'calc.jpg',
   slides: [
   { t: 'steps', title: 'Método para os desvios', steps: ['Identifique o ângulo das curvas', 'Se houver dois planos, calcule o desvio real', 'Percurso = desvio real × constante', 'Corte = percurso − avanços − folgas', 'Prova e arredondamento'] },
   ], resumo: ['Ângulo → constante', 'Dois planos → Pitágoras', 'Avanço da curva do ângulo certo'] },
],
M7: [
 { obj: 'Identificar bisel, talão e folga da raiz.', img: 'm7.jpg',
   slides: [
   { t: 'fig', title: 'Junta topo a topo', img: 'fig22.png', pts: ['Bisel de 37,5° em cada ponta (V de 75°)', 'Talão 1,6 mm ± 0,8 · folga 2,4 a 3,2 mm', 'Quem manda é a EPS da obra'] },
   { t: 'fig', title: 'Porque é que a folga conta', img: 'fig23.png', pts: ['Folga a menos: a raiz não funde', 'Folga a mais: o metal escorre e a contração aumenta'] },
   ], resumo: ['Bisel 37,5° · talão 1,6 · folga 2,4–3,2', 'Junta em metal branco, 25 mm para cada lado', 'A EPS manda'] },
 { obj: 'Traçar a linha de corte com a cinta.', img: 'm7.jpg',
   slides: [
   { t: 'fig', title: 'Traçar com a cinta', img: 'fig24.png', pts: ['Cinta bem assente, pontas sobrepostas', 'A linha fica perpendicular ao eixo a toda a volta'] },
   { t: 'steps', title: 'Sequência', steps: ['Confirme a ponta de partida em esquadria', 'Meça e marque o comprimento em dois pontos opostos', 'Passe a cinta pelas duas marcas e risque', 'Copie o n.º de vazamento para os dois lados do risco'] },
   ], resumo: ['Ponta de partida em esquadria', 'Duas marcas opostas', 'Vazamento copiado antes de cortar'] },
 { obj: 'Escolher o método de corte certo.', img: 'plasma.jpg',
   slides: [
   { t: 'table', title: 'Métodos de corte', head: ['Método', 'Onde se usa', 'A ter em conta'], rows: [['Rebarbadora', 'Todos os materiais, pequenos diâmetros', 'Disco próprio para inox'], ['Oxicorte', 'Aço-carbono', 'Não corta inox; deixa calamina'], ['Plasma', 'Aço-carbono e inox', 'Limpar a zona afetada'], ['Serra de fita', 'Corte a frio, em série', 'Só corta direito'], ['Máquina de biselar', 'Corta e bisela', 'O melhor acabamento']] },
   { t: 'photos', title: 'Na oficina', items: [['rebarbar.jpg', 'Rebarbadora'], ['plasma.jpg', 'Plasma'], ['corte.jpg', 'Corte']] },
   ], resumo: ['Inox: nunca oxicorte', 'Corte por fora do risco', 'Esquadria ≤ 1 mm até DN100'] },
 { obj: 'Biselar e fazer o talão.', img: 'rebarbar.jpg',
   slides: [
   { t: 'steps', title: 'Biselar com a rebarbadora', steps: ['Prenda o tubo', 'Bisele a 37,5° a toda a volta, por igual', 'Faça o talão com o disco a direito ou à lima', 'Tire a rebarba interior', 'Limpe 25 mm para cada lado, por dentro e por fora', 'Verifique ângulo e talão com o calibre'] },
   { t: 'alert', kind: 'atencao', title: 'Metal branco', txt: 'Sem ferrugem, tinta, óleo, calamina ou humidade. A sujidade na junta dá porosidade na soldadura.', img: 'faiscas.jpg' },
   ], resumo: ['37,5° uniforme', 'Talão 1,6 mm', 'Limpeza 25 mm para cada lado'] },
 { obj: 'Marcar as linhas de centro.', img: 'm7.jpg',
   slides: [
   { t: 'steps', title: 'Quatro geratrizes', steps: ['Use o centrador ou divida o perímetro em quatro (M2)', 'Marque 0°, 90°, 180° e 270° junto às pontas', 'Prolongue com régua ou cantoneira encostada', 'Um toque de punção em cada linha'] },
   { t: 'alert', kind: 'dica', title: 'Punção, não giz', txt: 'O toque de punção sobrevive à rebarbagem e ao calor. O giz desaparece.', img: 'fita2.jpg' },
   ], resumo: ['Quatro linhas de centro', 'Perímetro ÷ 4', 'Punção junto às pontas'] },
 { obj: 'Traçar uma boca de lobo.', img: 'm7.jpg',
   slides: [
   { t: 'formula', title: 'Ordenadas da boca de lobo', f: 'h = R − √(R² − (r × sen φ)²)', sub: 'R = raio do principal · r = raio do ramal · φ = ângulo da geratriz', ex: ['16 geratrizes no ramal (perímetro ÷ 16)', 'h medido da linha de referência para a ponta'] },
   { t: 'table', title: 'Ordenadas prontas (mm)', head: ['Geratriz', 'φ', '4" em 4"', '2" em 4"'], rows: [['0 · 8', '0°', '0', '0'], ['1 · 7 · 9 · 15', '22,5°', '4,4', '1,2'], ['2 · 6 · 10 · 14', '45°', '16,7', '4,1'], ['3 · 5 · 11 · 13', '67,5°', '35,3', '7,2'], ['4 · 12', '90°', '57,1', '8,6']], note: 'Espaço entre geratrizes: 22,4 mm (4") · 11,8 mm (2").' },
   { t: 'steps', title: 'Abrir o furo no principal', steps: ['Traçar o contorno com o ramal ou o molde', 'Cortar por dentro do risco', 'Ajustar até a folga ficar uniforme', 'Montar em esquadria nos dois planos'] },
   ], resumo: ['16 geratrizes e ordenadas da tabela', 'Faça um molde e guarde-o', 'Nunca abra o furo a olho'] },
],
M8: [
 { obj: 'Nivelar o tubo e preparar a montagem.', img: 'm8.jpg',
   slides: [
   { t: 'steps', title: 'Preparar o posto', steps: ['Cavaletes estáveis, ao mesmo nível', 'Tubo nivelado nas duas pontas', 'Calços de folga, grampos e esquadros à mão', 'Juntas limpas e biseladas', 'Desenho e lista de cortes na bancada'] },
   { t: 'alert', kind: 'dica', title: 'Uma referência só', txt: 'O tubo nivelado é a referência de tudo o que se monta depois. Se ele se mexer, recomece a verificação.', img: 'm8.jpg' },
   ], resumo: ['Nivelar primeiro', 'Uma referência só', 'Material e ferramentas preparados'] },
 { obj: 'Montar uma curva num tubo.', img: 'm8.jpg',
   slides: [
   { t: 'fig', title: 'A montagem clássica', img: 'fig25.png', pts: ['Nível na face livre da curva', 'Mostra se está em esquadria e virada a direito'] },
   { t: 'steps', title: 'A sequência', steps: ['Nivele o tubo', 'Encoste a curva com o calço na junta', 'Alinhe as paredes', 'Esquadria com nível ou dois esquadros', 'Primeiro ponto em cima (12 h) e verifique', 'Pontos às 6 h, 3 h e 9 h'] },
   ], resumo: ['Folga com o calço', 'Esquadria em dois planos', 'Primeiro ponto em cima'] },
 { obj: 'Pontear pela ordem certa.', img: 'pontear.jpg',
   slides: [
   { t: 'fig', title: 'A ordem dos pontos', img: 'fig26.png', pts: ['12 h, 6 h, 3 h, 9 h', 'Pontos opostos equilibram a contração'] },
   { t: 'table', title: 'Como deve ser um ponto', head: ['Diâmetro', 'N.º de pontos', 'Comprimento'], rows: [['até DN50', '3 ou 4', '8–10 mm'], ['DN80 a DN150', '4', '12–20 mm'], ['DN200 a DN300', '4 a 6', '20–25 mm'], ['acima de DN300', '1 a cada 300–400 mm', '25–30 mm']], note: 'Valores indicativos; a EPS pode impor outros.' },
   ], resumo: ['Pontos em cruz', 'Verifique entre cada ponto', 'Ponto fissurado retira-se'] },
 { obj: 'Medir e corrigir o desalinhamento.', img: 'pontear.jpg',
   slides: [
   { t: 'fig', title: 'Desalinhamento interior (hi-lo)', img: 'fig27.png', pts: ['O degrau entre as duas paredes', 'Máximo típico: 1,6 mm'] },
   { t: 'cards', title: 'Como corrigir', items: [['Rodar', 'A ovalização muda de sítio e muitas vezes compensa.'], ['Repartir', 'Distribuir o erro a toda a volta.'], ['Grampos e cunhas', 'Contra uma ponte soldada por fora.'], ['Adoçar', 'Se for diferença de espessura, adoçar o interior 1:3.']] },
   ], resumo: ['Hi-lo ≤ 1,6 mm', 'Rode antes de forçar', 'Reparta o erro'] },
 { obj: 'Montar uma flange com os furos certos.', img: 'junta-flange.jpg',
   slides: [
   { t: 'fig', title: 'Furos fora dos eixos', img: 'fig28.png', pts: ['Furos simétricos em relação aos eixos vertical e horizontal', 'Em inglês: two-holing'] },
   { t: 'steps', title: 'Passo a passo', steps: ['Nivele o tubo', 'Enfie a flange e dê a folga', 'Dois pinos nos furos de cima e nível por cima', 'Rode até a bolha centrar', 'Verifique a esquadria da face', 'Ponto em cima e nova verificação'] },
   { t: 'fig', title: 'Esquadria da face', img: 'fig29.png', pts: ['A = A: face em esquadria', 'Limite: 0,5 mm por 100 mm de diâmetro'] },
   ], resumo: ['Furos fora dos eixos', 'Face em esquadria', 'Proteja a face de vedação'] },
 { obj: 'Montar tês e reduções.', img: 'acessorios.jpg',
   slides: [
   { t: 'fig', title: 'Montar um tê', img: 'fig30.png', pts: ['Monte o tê como uma curva', 'Controle a esquadria e a rotação do ramal', 'Segundo tubo só depois de pontear e verificar'] },
   { t: 'fig', title: 'Redução excêntrica', img: 'fig31.png', pts: ['FOT na aspiração de bombas', 'FOB em linhas sobre suportes', 'Face plana confirmada com régua'] },
   ], resumo: ['Tê: dois ângulos a controlar', 'Excêntrica: FOT ou FOB conforme o desenho', 'Verifique antes do segundo tubo'] },
 { obj: 'Montar um desvio a 45° no mesmo plano.', img: 'm8.jpg',
   slides: [
   { t: 'steps', title: 'Montar um desvio', steps: ['Calcular por escrito (M6)', 'Primeira curva de 45° no tubo nivelado', 'Tubo em diagonal', 'Segunda curva no mesmo plano da primeira', 'Verificar: pontas paralelas, desvio ± 2 mm'] },
   { t: 'alert', kind: 'atencao', title: 'A segunda curva rodada', txt: 'Uns graus de rotação tiram o desvio do plano: as pontas deixam de ser paralelas e a linha não entra na obra. Nível nas duas faces antes do segundo ponto.', img: 'm8.jpg' },
   ], resumo: ['Calcular antes de cortar', 'As duas curvas no mesmo plano', 'Desvio ± 2 mm'] },
 { obj: 'Verificar o trabalho antes de o entregar ao soldador.', img: 'soldador.jpg',
   slides: [
   { t: 'compare', title: 'A lista de autoverificação', a: ['Geometria', ['Cotas conforme o desenho', 'Curvas viradas para o lado certo', 'Esquadria, nível e prumo', 'Furos fora dos eixos']], b: ['Junta e registos', ['Folga uniforme', 'Desalinhamento ≤ 1,6 mm', 'Juntas limpas e secas', 'Pontos sãos; vazamento e n.º marcados']] },
   { t: 'alert', kind: 'dica', title: 'Quatro olhos', txt: 'Peça a um colega para verificar o seu trabalho. Um ponto corta-se em segundos; uma soldadura acabada leva horas a refazer.', img: 'soldador.jpg' },
   ], resumo: ['Verificar antes de soldar', 'Geometria e junta', 'Quatro olhos veem mais'] },
],
M9: [
 { obj: 'Marcar peças e garantir a rastreabilidade.', img: 'm9.jpg',
   slides: [
   { t: 'cards', title: 'O que se marca', items: [['Cada peça cortada', 'Spool, peça, comprimento, material, vazamento.'], ['Cada spool', 'Linha, spool, desenho e revisão.'], ['Cada soldadura', 'N.º da soldadura e sinete do soldador.']] },
   { t: 'compare', title: 'Regras de marcação', a: ['Faça', ['Copie o vazamento antes de cortar', 'Marque a mais de 50 mm do bisel', 'Letra legível, sempre no mesmo sítio']], b: ['Evite', ['Marcadores com cloretos no inox', 'Punção de aço onde não é permitido', 'Peças sem identificação']] },
   ], resumo: ['Vazamento liga a peça ao certificado', 'Marque antes de cortar', 'Inox: marcadores próprios'] },
 { obj: 'Numerar spools e soldaduras.', img: 'm9.jpg',
   slides: [
   { t: 'fig', title: 'O SP-01 marcado', img: 'fig32.png', pts: ['Soldaduras W1 a W6 na ordem do fluxo', 'Identificação completa pintada no spool'] },
   ], resumo: ['Numerar na ordem do fluxo', 'N.º junto a cada junta', 'Identificação completa no spool'] },
 { obj: 'Preencher o mapa de soldadura.', img: 'm9.jpg',
   slides: [
   { t: 'table', title: 'O mapa de soldadura', head: ['Sold.', 'Tipo', 'DN', 'EPS', 'Soldador', 'VT', 'END', 'Estado'], rows: [['W1', 'BW', '150', 'EPS-01', 'S-07', '✓', 'RT ✓', 'aprovada'], ['W2', 'BW', '150', 'EPS-01', 'S-07', '✓', '—', 'aprovada'], ['W6', 'BW', '150', 'EPS-01', 'S-07', '—', '—', 'por soldar']], note: 'Exemplo fictício.' },
   { t: 'stats', title: 'Polegadas de soldadura', items: [['6 × 6"', 'soldaduras do SP-01'], ['36', 'polegadas de soldadura'], ['1', 'dossiê por spool']] },
   ], resumo: ['Uma linha por soldadura', 'Polegadas de soldadura medem a produção', 'Tudo vai para o dossiê'] },
 { obj: 'Aplicar as tolerâncias e evitar os erros clássicos.', img: 'm9.jpg',
   slides: [
   { t: 'table', title: 'Tolerâncias habituais de fabrico', head: ['O que se mede', 'Limite'], rows: [['Cotas lineares (até DN250)', '± 3 mm'], ['Folga da raiz', '2,4 a 3,2 mm'], ['Talão', '1,6 mm ± 0,8'], ['Ângulo do bisel', '37,5° ± 2,5°'], ['Desalinhamento interior', '≤ 1,6 mm'], ['Rotação dos furos', '≤ 1,5 mm'], ['Esquadria da face', '≤ 0,5 mm / 100 mm']] },
   { t: 'cards', title: 'Os sete erros clássicos', items: [['1 · Folga esquecida', ''], ['2 · Avanço trocado', ''], ['3 · Medir à ponta', ''], ['4 · Não reverificar', ''], ['5 · Tubo por nivelar', ''], ['6 · Furo no eixo', ''], ['7 · Curva ao contrário', ''], ['Regra de ouro', 'Na dúvida, pare e pergunte.']] },
   ], resumo: ['Cotas ± 3 mm', 'Conheça os sete erros', 'Na dúvida, pergunte'] },
 { obj: 'Reconhecer defeitos de soldadura com causa na montagem.', img: 'soldador.jpg',
   slides: [
   { t: 'table', title: 'Defeito e causa na montagem', head: ['Defeito', 'Causa na montagem'], rows: [['Falta de penetração', 'Folga pequena ou talão grosso'], ['Excesso de penetração', 'Folga grande, talão fino'], ['Falta de fusão', 'Bisel sujo, mal preparado ou desalinhado'], ['Porosidade', 'Ferrugem, tinta, óleo ou humidade'], ['Fissura no ponto', 'Ponto pequeno, peça forçada'], ['Desalinhamento', 'Ovalização não repartida']] },
   { t: 'alert', kind: 'dica', title: 'A primeira inspeção é a sua', txt: 'O que o tubista deteta custa minutos. O que a radiografia deteta custa dias.', img: 'soldador.jpg' },
   ], resumo: ['Defeitos de raiz começam na montagem', 'Folga, talão, limpeza, alinhamento', 'Inspecione antes de entregar'] },
],
};
