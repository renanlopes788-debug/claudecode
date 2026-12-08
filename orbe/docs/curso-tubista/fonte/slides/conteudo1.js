// Conteúdo dos slides — Nível 1 (M0–M3)
// Tipos: cards · fig · steps · formula · table · compare · stats · alert
module.exports = {
M0: [
 { obj: 'Saber como funciona o curso e como estudar com vídeo, manual, quiz e oficina.', img: 'm0.jpg',
   slides: [
   { t: 'stats', title: 'O curso num relance', items: [['3', 'níveis'], ['13', 'módulos'], ['86', 'vídeo-aulas'], ['42 h', 'de oficina']] },
   { t: 'steps', title: 'Como se estuda cada módulo', steps: ['Ver a vídeo-aula (código TUB-Mx-Ay)', 'Ler as páginas do manual indicadas no rodapé', 'Fazer os exercícios do fim do módulo', 'Responder ao quiz na plataforma (≥ 70 %)', 'Aplicar na oficina, com o formador'] },
   { t: 'cards', title: 'Os três níveis', items: [['Nível 1 · Fundamentos', 'Segurança, matemática, materiais e ferramentas. Para quem começa.'], ['Nível 2 · Tubista de oficina', 'Ler o isométrico, calcular, cortar, montar, pontear e marcar.'], ['Nível 3 · Obra e profissional', 'Da oficina para a obra, normas, ensaios e projeto final.']] },
   ], resumo: ['Cada aula tem um código TUB-Mx-Ay igual no vídeo, no manual e na plataforma', 'Vídeo → manual → quiz → oficina', 'O Nível 2 é o núcleo do ofício'] },
 { obj: 'Perceber o que faz um tubista, onde trabalha e com quem.', img: 'onde1.jpg',
   slides: [
   { t: 'steps', title: 'O percurso do tubista', steps: ['Ler o desenho', 'Calcular os cortes', 'Cortar e biselar', 'Alinhar e dar folga', 'Pontear e verificar', 'Inspecionar antes de soldar', 'Montar em obra'] },
   { t: 'photos', title: 'Onde trabalha', items: [['onde1.jpg', 'Indústria e refinarias'], ['onde2.jpg', 'Energia e centrais'], ['onde3.jpg', 'Edifícios e AVAC'], ['onde4.jpg', 'Oficinas de pré-fabricação']] },
   { t: 'cards', title: 'Com quem trabalha', items: [['Soldador', 'Fecha as juntas. A geometria da peça é do tubista.'], ['Encarregado', 'Distribui o trabalho e confere com o desenho.'], ['Inspetor / CQ', 'Verifica cotas, registos, ensaios e documentação.'], ['Ajudante', 'Prepara material, corta e aprende o ofício.']] },
   ], resumo: ['O tubista transforma o desenho num spool pronto a soldar', 'Trabalha em oficina e em obra', 'O soldador solda; a medida é responsabilidade do tubista'] },
 { obj: 'Perceber o que é uma tubagem, um spool, a oficina e a obra.', img: 'refinaria.jpg',
   slides: [
   { t: 'fig', title: 'Os elementos de uma tubagem', img: 'fig03.png', pts: ['Tubo, acessórios, flanges, válvulas e suportes', 'Cada linha tem um número, um fluido e um desenho'] },
   { t: 'compare', title: 'Oficina e obra', a: ['Oficina', ['Fabricam-se os spools', 'Condições controladas: bancada, cavaletes, máquinas', 'A maior parte das soldaduras']], b: ['Obra', ['Montam-se os spools no sítio', 'Soldaduras de campo e acertos', 'Suportes, alinhamento a equipamentos, ensaio']] },
   { t: 'alert', kind: 'dica', title: 'O que é um spool', txt: 'Um troço de tubagem pré-fabricado na oficina, com tamanho para ser transportado e montado em obra. Um dos topos leva comprimento a mais — o acerto — para cortar à medida real.', img: 'm10.jpg' },
   ], resumo: ['Tubagem = tubos + acessórios + flanges + válvulas + suportes', 'Spool = troço pré-fabricado na oficina', 'O acerto absorve as diferenças da obra'] },
 { obj: 'Reconhecer os termos de Portugal, do Brasil e do inglês.', img: 'desenhos.jpg',
   slides: [
   { t: 'table', title: 'Três maneiras de dizer o mesmo', head: ['Portugal', 'Brasil', 'Inglês'], rows: [['tubagem', 'tubulação', 'piping'], ['tubista', 'encanador industrial', 'pipefitter'], ['acessório', 'conexão', 'fitting'], ['avanço', 'desconto', 'take-off'], ['folga da raiz', 'abertura de raiz', 'root gap'], ['ponto de soldadura', 'ponteamento', 'tack weld'], ['vazamento (n.º de)', 'corrida', 'heat number']] },
   { t: 'alert', kind: 'atencao', title: 'Na obra ouvem-se muitos termos ingleses', txt: '«Fit-up», «spool», «take-off», «hi-lo». Convém conhecer as duas línguas. No curso usamos sempre os termos de Portugal, com o inglês entre parênteses.', img: 'm4.jpg' },
   ], resumo: ['Use os termos de Portugal', 'Conheça o equivalente inglês', 'O glossário completo está no Anexo B'] },
],
M1: [
 { obj: 'Identificar os riscos da oficina antes de começar a trabalhar.', img: 'm1.jpg',
   slides: [
   { t: 'cards', title: 'Os riscos de todos os dias', items: [['Cortes e esmagamentos', 'Arestas de tubo, discos, peças pesadas.'], ['Queimaduras', 'Corte térmico, soldadura, peças quentes.'], ['Projeções', 'Faíscas e partículas da rebarbadora.'], ['Ruído', 'Rebarbar e martelar passam os 85 dB(A).'], ['Fumos e gases', 'Soldadura, corte e tintas.'], ['Quedas', 'Tubos no chão, cabos, mangueiras.']] },
   { t: 'alert', kind: 'atencao', title: 'Primeiro a segurança, depois o tubo', txt: 'Antes de pegar numa ferramenta: olhe à volta, arrume o posto, confirme o EPI. Um acidente para a obra e a sua vida.', img: 'faiscas.jpg' },
   ], resumo: ['Conheça os seis riscos principais', 'Posto arrumado evita metade dos acidentes', 'Na dúvida, pare e pergunte'] },
 { obj: 'Escolher e usar corretamente o equipamento de proteção individual.', img: 'epi-luvas.jpg',
   slides: [
   { t: 'photos', title: 'O EPI do tubista', items: [['epi-luvas.jpg', 'Luvas de proteção mecânica'], ['epi-oculos.jpg', 'Óculos ou viseira'], ['epi-mascara.jpg', 'Proteção respiratória']] },
   { t: 'table', title: 'Que EPI para que tarefa', head: ['Tarefa', 'EPI obrigatório'], rows: [['Sempre na oficina', 'Botas de biqueira de aço, roupa de trabalho, óculos'], ['Rebarbar', 'Viseira + óculos, luvas, proteção auditiva'], ['Corte térmico', 'Óculos de corte, luvas de couro, roupa ignífuga'], ['Pontear / soldar', 'Máscara de soldadura, luvas, avental'], ['Movimentar tubo', 'Luvas, botas, capacete se houver cargas suspensas']] },
   ], resumo: ['Botas, roupa e óculos sempre', 'O EPI muda com a tarefa', 'EPI danificado troca-se, não se remenda'] },
 { obj: 'Usar a rebarbadora em segurança.', img: 'rebarbar.jpg',
   slides: [
   { t: 'steps', title: 'Antes de ligar', steps: ['Disco certo para o material e para a máquina (rotação máxima)', 'Disco sem fissuras, bem apertado', 'Guarda montada e virada para si', 'Punho lateral montado', 'Peça presa — nunca segura com a mão'] },
   { t: 'compare', title: 'Erros que causam acidentes', a: ['Nunca', ['Tirar a guarda', 'Usar disco de corte para desbastar', 'Pousar a máquina ainda a rodar', 'Trabalhar com a máquina acima dos ombros']], b: ['Sempre', ['As duas mãos na máquina', 'Faíscas para longe de pessoas e materiais', 'Desligar da corrente para mudar o disco', 'Esperar que o disco pare']] },
   ], resumo: ['Disco certo, guarda montada, punho lateral', 'Duas mãos na máquina', 'Desligar da corrente para mudar o disco'] },
 { obj: 'Movimentar tubo sem se magoar.', img: 'tubos-stack.jpg',
   slides: [
   { t: 'cards', title: 'Levantar com segurança', items: [['Pernas, não costas', 'Dobre os joelhos, costas direitas, carga junto ao corpo.'], ['Limite de 25 kg', 'Acima disso, ajuda de um colega ou meios mecânicos.'], ['Cavaletes estáveis', 'Ao mesmo nível, travados, com batente.'], ['Cintas e diferencial', 'Verificar a carga máxima; ninguém por baixo.']] },
   { t: 'table', title: 'Quanto pesa um tubo (SCH 40)', head: ['Diâmetro', 'kg por metro', 'Vara de 6 m'], rows: [['2"', '5,4', '33 kg'], ['4"', '16,1', '96 kg'], ['6"', '28,3', '170 kg'], ['8"', '42,5', '255 kg']], note: 'Uma vara de 6 m de 4" já não se levanta sozinho.' },
   ], resumo: ['Levante com as pernas', 'Mais de 25 kg: ajuda ou meios mecânicos', 'Saiba quanto pesa o tubo antes de lhe pegar'] },
 { obj: 'Cumprir as regras de trabalho a quente e manusear garrafas de gás.', img: 'extintor.jpg',
   slides: [
   { t: 'steps', title: 'Trabalho a quente', steps: ['Autorização de trabalho a quente, quando exigida', 'Afastar ou proteger materiais inflamáveis num raio de 10 m', 'Extintor ao alcance', 'Vigilância durante e 30 min depois de terminar'] },
   { t: 'cards', title: 'Garrafas de gás', items: [['Oxigénio', 'Ogiva branca. Nunca com óleo ou gordura.'], ['Acetileno', 'Ogiva castanho-avermelhada. Sempre na vertical.'], ['Transporte', 'No carro próprio, presas, com capacete de proteção.'], ['Válvulas', 'Fechar no fim do trabalho; verificar fugas com água e sabão.']] },
   ], resumo: ['Sem autorização não há trabalho a quente', 'Extintor perto e vigilância 30 min', 'Oxigénio nunca com óleo ou gordura'] },
 { obj: 'Saber agir num acidente.', img: 'm1.jpg',
   slides: [
   { t: 'stats', title: 'Proteger · Alertar · Socorrer', items: [['1', 'Proteger: eliminar o perigo'], ['112', 'Alertar: ligar e dizer onde'], ['3', 'Socorrer: só o que sabe fazer']] },
   { t: 'cards', title: 'Situações típicas', items: [['Queimadura', 'Água corrente fria 10–20 min. Não rebentar bolhas.'], ['Partícula no olho', 'Não esfregar. Lavar com soro ou água; ir ao médico.'], ['Choque elétrico', 'Cortar a corrente ANTES de tocar na vítima.'], ['Corte', 'Pressão direta com compressa limpa.']] },
   ], resumo: ['Proteger, alertar, socorrer — por esta ordem', '112 em Portugal e em toda a UE', 'Choque elétrico: primeiro cortar a corrente'] },
],
M2: [
 { obj: 'Somar e subtrair cotas sem erros.', img: 'm2.jpg',
   slides: [
   { t: 'formula', title: 'Cadeia de cotas', f: 'Cota total = soma das cotas parciais', sub: 'Todas as cotas em milímetros', ex: ['Parciais: 600 + 450 + 1250', 'Total: 2300 mm', 'Prova: 2300 − 1250 − 450 = 600 ✓'] },
   { t: 'alert', kind: 'dica', title: 'Faça sempre a prova', txt: 'Depois de calcular, faça a conta ao contrário. Se não chegar ao valor de partida, há um erro. Escreva as contas — nunca de cabeça.', img: 'fita.jpg' },
   ], resumo: ['Trabalhe sempre em mm', 'Escreva as contas', 'Prova ao contrário'] },
 { obj: 'Ler frações de polegada e convertê-las em milímetros.', img: 'fita.jpg',
   slides: [
   { t: 'formula', title: 'De fração a milímetros', f: 'mm = polegadas × 25,4', sub: 'Fração para decimal: divida o número de cima pelo de baixo', ex: ['3 ⅝" → 3 + 5 ÷ 8 = 3,625"', '3,625 × 25,4 = 92,1 mm'] },
   { t: 'table', title: 'Frações mais usadas', head: ['Pol.', 'mm', 'Pol.', 'mm'], rows: [['1/16"', '1,6', '1/2"', '12,7'], ['1/8"', '3,2', '5/8"', '15,9'], ['1/4"', '6,4', '3/4"', '19,1'], ['3/8"', '9,5', '1"', '25,4']] },
   ], resumo: ['1 polegada = 25,4 mm', 'Fração → decimal → mm', 'Tabela completa no Anexo C'] },
 { obj: 'Converter unidades e arredondar com critério.', img: 'manometro2.jpg',
   slides: [
   { t: 'table', title: 'Unidades do tubista', head: ['Grandeza', 'Unidade', 'Equivalência'], rows: [['Comprimento', 'mm', '1" = 25,4 mm'], ['Pressão', 'bar', '1 bar = 100 kPa ≈ 14,5 psi'], ['Pressão', 'MPa', '1 MPa = 10 bar'], ['Temperatura', '°C', '—'], ['Massa', 'kg', '—']] },
   { t: 'cards', title: 'Arredondar', items: [['Cotas de corte', 'Ao milímetro: 277,5 → 278.'], ['Contas intermédias', 'Nunca arredonde a meio — só no resultado final.'], ['Ângulos', 'À décima de grau.']] },
   ], resumo: ['Pressão em bar; 1 bar ≈ 14,5 psi', 'Arredonde só no fim', 'Corte ao milímetro'] },
 { obj: 'Usar a regra de três e as percentagens na oficina.', img: 'calc.jpg',
   slides: [
   { t: 'formula', title: 'Regra de três simples', f: 'Se A dá B, então C dá (C × B) ÷ A', sub: 'Proporções diretas', ex: ['1 m de tubo 6" pesa 28,3 kg', '6 m pesam 6 × 28,3 = 169,8 kg'] },
   { t: 'formula', title: 'Percentagens', f: 'Valor × percentagem ÷ 100', sub: 'Ex.: desperdício e tolerâncias', ex: ['Encomenda de 50 m com 10 % de desperdício', '50 × 10 ÷ 100 = 5 m → encomendar 55 m'] },
   ], resumo: ['Regra de três para pesos e escalas', 'Percentagem = valor × % ÷ 100', 'Use a calculadora e escreva a conta'] },
 { obj: 'Calcular o perímetro de um tubo e dividi-lo em partes iguais.', img: 'fita2.jpg',
   slides: [
   { t: 'formula', title: 'Perímetro do tubo', f: 'Perímetro = π × diâmetro exterior', sub: 'π ≈ 3,1416 · use sempre o diâmetro exterior', ex: ['Tubo 6": 3,1416 × 168,3 = 528,7 mm', 'Um quarto: 528,7 ÷ 4 = 132,2 mm'] },
   { t: 'fig', title: 'Os quatro quadrantes', img: 'fig33.png', pts: ['Linhas de centro a 0°, 90°, 180° e 270°', 'Dividir em 8 ou 16 para traçados (boca de lobo, gomos)'] },
   ], resumo: ['Perímetro = π × DE', 'Quadrante = perímetro ÷ 4', 'Tabela de perímetros no Anexo C'] },
 { obj: 'Usar a calculadora científica nas contas de oficina.', img: 'calc.jpg',
   slides: [
   { t: 'cards', title: 'As teclas que interessam', items: [['DEG', 'Confirme que está em graus — não RAD.'], ['sin · cos · tan', 'Trigonometria dos desvios.'], ['√ e x²', 'Pitágoras.'], ['Parênteses', 'Para a calculadora fazer as contas pela ordem certa.']] },
   { t: 'alert', kind: 'atencao', title: 'O erro mais comum', txt: 'Calculadora em RAD em vez de DEG: tan(45) dá 1,62 em vez de 1. Se o resultado parecer estranho, confirme o modo.', img: 'calc.jpg' },
   ], resumo: ['Modo DEG sempre', 'Use parênteses', 'Confira um resultado conhecido: tan 45 = 1'] },
 { obj: 'Fazer as contas de oficina tecla a tecla.', img: 'calc.jpg',
   slides: [
   { t: 'table', title: 'Contas de oficina na calculadora', head: ['Conta', 'Teclas', 'Resultado'], rows: [['Perímetro 6"', '3,1416 × 168,3 =', '528,7'], ['Percurso a 45°', '400 × 1,414 =', '565,6'], ['Diagonal', '√ ( 600 x² + 800 x² ) =', '1000'], ['Curva cortada 60°', '229 × tan ( 60 ÷ 2 ) =', '132,2']] },
   { t: 'alert', kind: 'dica', title: 'Treino rápido', txt: 'Repita as quatro contas até chegar ao resultado sem olhar para as teclas. São as que vai usar todos os dias.', img: 'calc.jpg' },
   ], resumo: ['Quatro contas que se usam todos os dias', 'Parênteses na tangente de metade do ângulo', 'Escreva o resultado com uma casa decimal'] },
 { obj: 'Aplicar o teorema de Pitágoras.', img: 'm2.jpg',
   slides: [
   { t: 'formula', title: 'Teorema de Pitágoras', f: 'c² = a² + b²', sub: 'c = hipotenusa (lado maior, oposto ao ângulo reto)', ex: ['a = 600, b = 800', 'c = √(360 000 + 640 000) = 1000 mm'] },
   { t: 'fig', title: 'O triângulo retângulo', img: 'fig34.png', pts: ['Esquadria 3-4-5: 300, 400 e 500 mm', 'Diagonal de um desvio composto'] },
   ], resumo: ['c² = a² + b²', 'Regra 3-4-5 para conferir esquadria', 'Base do desvio composto (M6)'] },
 { obj: 'Usar seno, cosseno e tangente nos desvios.', img: 'm6.jpg',
   slides: [
   { t: 'formula', title: 'As três razões', f: 'sen = oposto ÷ hipotenusa · cos = adjacente ÷ hipotenusa · tan = oposto ÷ adjacente', sub: 'Com um ângulo e um lado, encontra os outros', ex: ['Desvio 400 a 45°: percurso = 400 ÷ sen 45° = 565,7', 'Projeção = 400 ÷ tan 45° = 400'] },
   { t: 'table', title: 'Constantes dos desvios', head: ['Ângulo', 'Percurso = desvio ×', 'Projeção = desvio ×'], rows: [['22,5°', '2,613', '2,414'], ['30°', '2,000', '1,732'], ['45°', '1,414', '1,000'], ['60°', '1,155', '0,577']] },
   ], resumo: ['Seno, cosseno e tangente ligam ângulos e lados', 'As constantes vêm da trigonometria', 'Tabela no Anexo C'] },
 { obj: 'Conhecer a lei dos senos e dos cossenos (aprofundamento).', img: 'm2.jpg',
   slides: [
   { t: 'fig', title: 'Triângulos não retângulos', img: 'fig35.png', pts: ['Lei dos senos: a ÷ sen A = b ÷ sen B = c ÷ sen C', 'Lei dos cossenos: c² = a² + b² − 2ab × cos C'] },
   { t: 'alert', kind: 'dica', title: 'Para ir mais longe', txt: 'O tubista raramente precisa destas leis: aparecem em ramais inclinados e traçados especiais. Saber que existem já ajuda a resolver o problema com o encarregado.', img: 'desenhos.jpg' },
   ], resumo: ['Para triângulos sem ângulo reto', 'Aprofundamento, não obrigatório', 'Ramais inclinados e traçados especiais'] },
],
M3: [
 { obj: 'Saber como se fabricam os tubos e o que significam as suas marcas.', img: 'tubos-stack.jpg',
   slides: [
   { t: 'cards', title: 'Três formas de fazer um tubo', items: [['Sem costura (SMLS)', 'Bloco maciço perfurado e laminado. Para pressão e temperatura elevadas.'], ['Costura longitudinal (ERW/SAW)', 'Chapa enrolada e soldada a todo o comprimento.'], ['Costura helicoidal', 'Bobina em espiral. Grandes diâmetros e condutas.']] },
   { t: 'fig', title: 'A marcação do tubo', img: 'fig08.png', pts: ['Fabricante, norma, material, diâmetro, espessura', 'N.º de vazamento: liga o tubo ao certificado'] },
   ], resumo: ['Sem costura para serviços exigentes', 'A marcação identifica o tubo', 'Copie o vazamento antes de cortar'] },
 { obj: 'Designar um tubo por DN, NPS e schedule.', img: 'tubos-stack.jpg',
   slides: [
   { t: 'fig', title: 'O que define um tubo', img: 'fig04.png', pts: ['DN/NPS: diâmetro nominal — não é uma medida real', 'O diâmetro exterior é fixo para cada DN', 'Schedule: a espessura da parede'] },
   { t: 'table', title: 'Tubos mais usados (ASME B36.10)', head: ['DN', 'NPS', 'Ø ext. (mm)', 'SCH 40', 'SCH 80'], rows: [['50', '2"', '60,3', '3,91', '5,54'], ['80', '3"', '88,9', '5,49', '7,62'], ['100', '4"', '114,3', '6,02', '8,56'], ['150', '6"', '168,3', '7,11', '10,97'], ['200', '8"', '219,1', '8,18', '12,70']] },
   ], resumo: ['DN e NPS são nomes, não medidas', 'Schedule maior = parede mais grossa', 'O Ø exterior não muda com o schedule'] },
 { obj: 'Reconhecer curvas, tês, reduções e tampões.', img: 'acessorios.jpg',
   slides: [
   { t: 'cards', title: 'Acessórios para soldar', items: [['Curva 90° LR', 'Raio = 1,5 × DN. A mais usada.'], ['Curva 90° SR', 'Raio = 1 × DN. Para espaços apertados.'], ['Curva 45°', 'Desvios.'], ['Tê igual / de redução', 'Ramais.'], ['Redução concêntrica', 'Eixos alinhados — linhas verticais.'], ['Redução excêntrica', 'Uma face plana — linhas horizontais e bombas.']] },
   { t: 'alert', kind: 'dica', title: 'O tampão', txt: 'Fecha a ponta de uma linha. É soldado topo a topo como uma curva. Para fechar de forma desmontável, usa-se uma flange cega.', img: 'acessorios.jpg' },
   ], resumo: ['LR = 1,5 × DN; SR = 1 × DN', 'Excêntrica na horizontal, concêntrica na vertical', 'Medidas dos acessórios no Anexo C'] },
 { obj: 'Reconhecer os tipos de flanges e de faces.', img: 'junta-flange.jpg',
   slides: [
   { t: 'fig', title: 'Anatomia de uma flange', img: 'fig05.png', pts: ['Pescoço (WN): soldado topo a topo — a mais usada', 'Deslizante (SO), cega, roscada, de encaixe (SW)'] },
   { t: 'compare', title: 'Faces e classes', a: ['Faces', ['RF: ressalto — a mais comum', 'FF: face plana — ferro fundido e plásticos', 'RTJ: anel metálico — alta pressão']], b: ['Classe e PN', ['ASME B16.5: classe 150, 300, 600…', 'EN 1092-1: PN10, PN16, PN40…', 'Furações diferentes — não se misturam']] },
   ], resumo: ['WN é a flange mais usada', 'RF é a face mais comum', 'Classe 150 e PN16 não são compatíveis'] },
 { obj: 'Montar juntas e apertar pernos em estrela.', img: 'porcas.jpg',
   slides: [
   { t: 'fig', title: 'Aperto em estrela', img: 'fig06.png', pts: ['Apertar à mão, depois em cruz em 3 passagens: 30 %, 60 %, 100 %', 'Uma última volta em círculo para confirmar'] },
   { t: 'cards', title: 'Juntas de vedação', items: [['Não metálica', 'Fibra ou PTFE. Serviços ligeiros.'], ['Espirometálica', 'Aço e grafite em espiral. A mais comum na indústria.'], ['Anel RTJ', 'Metálico. Alta pressão.']] },
   ], resumo: ['Junta nova em cada montagem', 'Aperto em estrela, em três passagens', 'Faces limpas e sem riscos'] },
 { obj: 'Conhecer as válvulas e para que servem.', img: 'valvulas.jpg',
   slides: [
   { t: 'photos', title: 'Válvulas na oficina', items: [['valvula-cunha.jpg', 'Válvula de cunha'], ['valvula-volante.jpg', 'Válvula de volante'], ['valvulas.jpg', 'Válvulas de linha']] },
   { t: 'table', title: 'Cinco funções, cinco famílias', head: ['Função', 'Válvula típica'], rows: [['Abrir / fechar', 'Cunha (gaveta), esfera, macho'], ['Regular', 'Globo, agulha'], ['Impedir retorno', 'Retenção'], ['Abrir / fechar ¼ de volta', 'Esfera, borboleta'], ['Proteger', 'Segurança / alívio']] },
   ], resumo: ['Cunha para seccionar, globo para regular', 'Retenção tem sentido — veja a seta', 'Esfera e borboleta: ¼ de volta'] },
 { obj: 'Reconhecer os outros componentes de uma linha.', img: 'inox.jpg',
   slides: [
   { t: 'cards', title: 'Outros componentes', items: [['Filtro Y', 'Retém sujidade antes de bombas e válvulas.'], ['Purgador', 'Retira condensados das linhas de vapor.'], ['Visor', 'Permite ver o fluido.'], ['Junta de expansão', 'Absorve dilatações.'], ['Raquete / óculos', 'Isola a linha para manutenção.'], ['Instrumentos', 'Manómetros, termómetros, caudalímetros.']] },
   ], resumo: ['Cada componente tem posição e sentido no desenho', 'Filtros antes de bombas', 'Purgadores nos pontos baixos de vapor'] },
 { obj: 'Conhecer os materiais da tubagem e as suas propriedades.', img: 'inox.jpg',
   slides: [
   { t: 'fig', title: 'O que o aço aguenta', img: 'fig07.png', pts: ['Tensão de cedência e de rotura', 'Ductilidade: deforma antes de partir'] },
   { t: 'table', title: 'Materiais correntes', head: ['Material', 'Norma (tubo)', 'Uso'], rows: [['Aço-carbono', 'ASTM A106 Gr. B / EN P235', 'Água, vapor, óleo, gás'], ['Inox 304L / 316L', 'ASTM A312', 'Química, alimentar, água pura'], ['Aço-liga (Cr-Mo)', 'ASTM A335 P11/P22', 'Alta temperatura'], ['Aço baixa temp.', 'ASTM A333 Gr. 6', 'Temperaturas negativas']] },
   { t: 'alert', kind: 'atencao', title: 'Nunca misture ferramentas no inox', txt: 'Partículas de aço-carbono incrustadas fazem o inox enferrujar. Discos, escovas e grampos só para inox.', img: 'inox.jpg' },
   ], resumo: ['A106 Gr. B é o aço-carbono de referência', 'Inox: ferramentas exclusivas', 'O material vem no desenho e no certificado'] },
 { obj: 'Conhecer a caixa de ferramentas do tubista.', img: 'fita2.jpg',
   slides: [
   { t: 'cards', title: 'Medir e traçar', items: [['Fita métrica', 'Em mm. Verificar o gancho.'], ['Esquadros', 'Esquadria de faces e curvas.'], ['Nível', 'Bolha a 0°, 45° e 90°.'], ['Cinta de traçar', 'Linha de corte perpendicular.'], ['Centrador', 'Linhas de centro.'], ['Paquímetro', 'Espessuras e diâmetros.']] },
   { t: 'cards', title: 'Cortar e montar', items: [['Rebarbadora', 'Cortar, biselar, limpar.'], ['Plasma / oxicorte', 'Corte térmico.'], ['Grampos de alinhar', 'Seguram e alinham as pontas.'], ['Calços', 'Dão a folga da raiz.']] },
   ], resumo: ['Instrumentos de medição tratam-se com cuidado', 'Cada ferramenta no seu sítio', 'Ferramentas de inox separadas'] },
 { obj: 'Encontrar dados nas tabelas do manual.', img: 'desenhos.jpg',
   slides: [
   { t: 'steps', title: 'Ler uma tabela em três passos', steps: ['Encontre a linha do diâmetro (DN ou NPS)', 'Encontre a coluna do dado (Ø ext., espessura, avanço…)', 'Leia no cruzamento e confirme a unidade (mm)'] },
   { t: 'table', title: 'Exemplo: tubo de 6"', head: ['Dado', 'Valor', 'Tabela'], rows: [['Ø exterior', '168,3 mm', 'B36.10'], ['Espessura SCH 40', '7,11 mm', 'B36.10'], ['Avanço curva 90° LR', '229 mm', 'B16.9'], ['Altura flange WN cl. 150', '89 mm', 'B16.5']] },
   ], resumo: ['Linha = diâmetro; coluna = dado', 'Confirme a unidade', 'Tabelas completas no Anexo C'] },
],
};
