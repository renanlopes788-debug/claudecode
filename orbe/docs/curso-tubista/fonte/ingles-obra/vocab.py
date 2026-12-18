"""Vocabulário do manual «Inglês de obra para tubistas».
Cada lista: (inglês, português PT-PT, frase de exemplo em inglês). O glossário final é gerado a partir daqui."""
import html

V = {}

V['people'] = [
    ('site manager', 'diretor de obra', 'The site manager wants a progress update every Friday.'),
    ('foreman', 'encarregado', 'Ask the foreman where he wants the spool.'),
    ('supervisor', 'supervisor / chefe de equipa', 'My supervisor signs the timesheets.'),
    ('client rep(resentative)', 'representante do cliente', 'The client rep needs to approve the route first.'),
    ('project engineer', 'engenheiro de projeto', 'The project engineer will revise the drawing.'),
    ('QC inspector', 'inspetor de qualidade', 'The QC inspector wants to see the weld before we paint it.'),
    ('welding inspector', 'inspetor de soldadura', 'The welding inspector checks the WPS and the welder ID.'),
    ('HSE advisor', 'técnico de segurança', 'Call the HSE advisor if anyone gets hurt.'),
    ('permit issuer', 'emissor da autorização de trabalho', 'The permit issuer has to sign before we start.'),
    ('area authority', 'responsável da área', 'The area authority must know we are working here.'),
    ('operator', 'operador (da fábrica)', 'The operator will close the valve for us.'),
    ('fire watch', 'vigilante de fogo', 'We need a fire watch for this hot work.'),
    ('pipefitter', 'tubista', "I'm the pipefitter, he's the welder."),
    ('welder', 'soldador', 'The welder is qualified for 6G stainless.'),
    ('rigger', 'aparelhador / sinaleiro de cargas', 'The rigger will sling the spool.'),
    ('scaffolder', 'montador de andaimes', 'The scaffolders are coming at ten.'),
    ('insulator', 'isolador (térmico)', 'Leave the line bare for the insulators.'),
    ('subcontractor', 'subempreiteiro', 'We are a subcontractor for the main contractor.'),
    ('crew', 'equipa', 'My crew is two people: me and the welder.'),
    ('workmate / colleague', 'colega', 'My workmate only speaks Portuguese.'),
]

V['places'] = [
    ('site', 'obra / estaleiro', 'We start on site at seven.'),
    ('plant', 'fábrica / instalação', 'This plant produces dairy products.'),
    ('unit / area', 'unidade / zona', 'The job is in area 300, unit 2.'),
    ('pipe rack', 'esteira de tubagem (pipe rack)', 'The line runs along the pipe rack at level three.'),
    ('workshop / fab shop', 'oficina de pré-fabricação', 'The spools are made in the fab shop.'),
    ('laydown area', 'parque de materiais', 'The pipes are in the laydown area, rack B.'),
    ('site cabin / site office', 'contentor / escritório de obra', 'The drawings are in the site cabin.'),
    ('canteen', 'cantina / refeitório', 'Lunch break in the canteen at twelve.'),
    ('gate / security', 'portaria', 'Show your badge at the gate.'),
    ('muster point / assembly point', 'ponto de encontro (evacuação)', 'If the alarm goes, go to the muster point.'),
    ('elevation / level', 'cota / piso', 'The valve is at elevation plus 6.5 metres.'),
    ('grating', 'grelha de piso (gradil)', "Don't drop anything through the grating."),
    ('platform', 'plataforma', 'Put the tools on the platform, not on the pipe.'),
    ('trench', 'vala', 'The underground line is in the trench.'),
    ('clean room', 'sala limpa', 'Wear the white suit in the clean room.'),
    ('skid', 'skid (conjunto montado em estrutura)', 'The pump skid arrives tomorrow.'),
]

V['docs'] = [
    ('work order', 'ordem de trabalho', 'Do you have the work order number?'),
    ('work pack', 'dossier de trabalho', 'Everything you need is in the work pack.'),
    ('permit to work (PTW)', 'autorização de trabalho', 'No permit, no work.'),
    ('isometric (iso)', 'isométrico', 'Check the iso for the weld numbers.'),
    ('P&ID', 'esquema de tubagem e instrumentação', 'The P&ID shows a drain here.'),
    ('general arrangement (GA)', 'planta de implantação', 'The GA shows the pipe rack layout.'),
    ('line list', 'lista de linhas', 'The line list gives the design pressure.'),
    ('MTO / BOM', 'lista de materiais', 'The bolts are on the BOM, item 12.'),
    ('spec / piping class', 'especificação / classe de tubagem', 'This line is class B1, stainless 316L.'),
    ('WPS', 'especificação do procedimento de soldadura', 'Use WPS 014 for this joint.'),
    ('weld map / weld log', 'mapa / registo de soldaduras', 'Write the welder stamp in the weld log.'),
    ('ITP', 'plano de inspeção e ensaio', 'The ITP says hold point before the hydrotest.'),
    ('hold point', 'ponto de paragem obrigatória', 'This is a hold point: wait for QC.'),
    ('MTC / 3.1 certificate', 'certificado de material 3.1', 'Keep the 3.1 certificate with the heat number.'),
    ('test pack', 'dossier de ensaio', 'The test pack is ready for the hydrotest.'),
    ('punch list', 'lista de pendentes', 'Missing support is on the punch list.'),
    ('red-line / as-built', 'desenho corrigido / tal como construído', 'Mark the change in red on the drawing.'),
    ('revision (rev.)', 'revisão', 'Make sure you have the latest revision, rev C.'),
    ('RFI', 'pedido de esclarecimento', 'We sent an RFI about the clash.'),
    ('timesheet', 'folha de horas', 'Fill in your timesheet every day.'),
]

V['cs'] = [
    ('carbon steel (CS)', 'aço carbono', 'This is a carbon steel line, so we paint it.'),
    ('mild steel', 'aço macio (baixo carbono)', 'The supports are mild steel.'),
    ('low-temperature carbon steel (LTCS)', 'aço carbono para baixa temperatura', 'A333 is low-temperature carbon steel.'),
    ('alloy steel', 'aço ligado', 'Alloy steel needs preheat and PWHT.'),
    ('galvanised steel', 'aço galvanizado', "Don't weld galvanised steel without extraction."),
    ('black pipe', 'tubo preto (sem revestimento)', 'Black pipe for the fire water line.'),
    ('seamless', 'sem costura', 'A106 is seamless pipe.'),
    ('welded / ERW', 'com costura / soldado', 'Put the seam on top, at ten or two o\'clock.'),
    ('mill scale', 'calamina', 'Grind off the mill scale before welding.'),
    ('rust / corrosion', 'ferrugem / corrosão', 'The pipe is rusty; clean it first.'),
    ('primer', 'primário', 'Apply primer within four hours of blasting.'),
    ('blasting', 'decapagem a jato', 'The spools go to blasting and painting.'),
    ('preheat', 'pré-aquecimento', 'Preheat to 100 °C before welding.'),
    ('PWHT', 'tratamento térmico após soldadura', 'This joint needs PWHT.'),
    ('hardness test', 'ensaio de dureza', 'They will do a hardness test after PWHT.'),
    ('weld-o-let / sock-o-let', 'derivação reforçada soldada (olet)', 'Install a sock-o-let for the gauge.'),
]

V['ss'] = [
    ('stainless steel (SS)', 'aço inox', 'Most of the job is stainless steel.'),
    ('austenitic', 'austenítico', '304 and 316 are austenitic stainless.'),
    ('304 / 304L', 'inox 304 / 304L (baixo carbono)', 'The L means low carbon: better for welding.'),
    ('316 / 316L', 'inox 316 / 316L (com molibdénio)', '316L is better against chlorides.'),
    ('duplex (2205)', 'inox duplex', 'Duplex needs a strict heat input.'),
    ('chromium oxide layer / passive layer', 'camada passiva de óxido de crómio', 'Scratches damage the passive layer.'),
    ('contamination', 'contaminação', 'Iron contamination causes rust spots.'),
    ('cross-contamination', 'contaminação cruzada', 'Keep CS and SS apart to avoid cross-contamination.'),
    ('free iron / ferrous particles', 'partículas de ferro livre', 'Grinding carbon steel nearby leaves free iron on the stainless.'),
    ('tea staining / rust spots', 'manchas de ferrugem superficiais', 'Those rust spots come from a carbon steel brush.'),
    ('pitting', 'picadas (corrosão por picadas)', 'Chlorides cause pitting in 304.'),
    ('chloride', 'cloreto', 'Use low-chloride water for the hydrotest.'),
    ('heat tint / discolouration', 'coloração térmica', 'Heat tint must be removed by pickling.'),
    ('sugaring / oxidised root', 'raiz oxidada («açucarada»)', 'No purge, the root is sugared: cut it out.'),
    ('sensitisation', 'sensitização', 'Too much heat causes sensitisation.'),
    ('pickling paste', 'pasta decapante', 'Apply pickling paste and rinse after 30 minutes.'),
    ('passivation', 'passivação', 'After pickling comes passivation.'),
    ('dedicated tools', 'ferramentas exclusivas (só inox)', 'Use dedicated tools for stainless only.'),
    ('PMI (positive material identification)', 'identificação positiva do material', 'QC will do PMI to confirm it is 316L.'),
    ('heat number', 'número de corrida', 'Transfer the heat number before cutting.'),
]

V['hyg'] = [
    ('hygienic / sanitary', 'higiénico / sanitário', 'This is a hygienic line for milk.'),
    ('tube (OD tube)', 'tubo calibrado pelo diâmetro externo', 'Hygienic tube is sized by OD: 38 x 1.2.'),
    ('DIN 11850 / ASTM A270', 'normas de tubo higiénico (série DIN / série polegada)', 'Is this DIN tube or inch tube?'),
    ('tri-clamp / clamp connection', 'ligação clamp', 'Tighten the clamp by hand, no tools.'),
    ('ferrule', 'virola (ponteira clamp)', 'Weld the ferrule square to the tube.'),
    ('clamp gasket', 'junta de clamp', 'Use an EPDM clamp gasket.'),
    ('DIN union / dairy coupling', 'união roscada DIN (lácteo)', 'The old line has DIN unions.'),
    ('surface finish (Ra)', 'acabamento de superfície (Ra)', 'Inside finish must be Ra 0.8 µm or better.'),
    ('electropolished', 'eletropolido', 'The tank outlet is electropolished.'),
    ('dead leg', 'zona morta (troço sem escoamento)', 'Keep the branch short: no dead legs.'),
    ('drainable / self-draining', 'drenável / autodrenante', 'The line must be fully drainable.'),
    ('slope / fall', 'pendente / inclinação', 'Give it a slope of 1 % towards the drain.'),
    ('CIP (clean in place)', 'limpeza no local (CIP)', 'The CIP return goes back to the tank.'),
    ('orbital welding', 'soldadura orbital', 'Hygienic joints are done with orbital welding.'),
    ('weld coupon', 'provete de soldadura', 'Make a weld coupon at the start of each shift.'),
    ('borescope / endoscope', 'boroscópio / endoscópio', 'QC checks the inside with a borescope.'),
    ('mix-proof valve', 'válvula antimistura', 'The mix-proof valve separates CIP and product.'),
    ('food grade', 'apto para contacto alimentar', 'Only food-grade lubricant on these fittings.'),
]

V['pipe'] = [
    ('pipe', 'tubo (série NPS / schedule)', 'Pipe is sized by NPS and schedule.'),
    ('tubing', 'tubo de pequeno diâmetro (instrumentação)', 'Instrument tubing is 12 mm OD.'),
    ('nominal size (NPS / DN)', 'diâmetro nominal', 'Two-inch NPS is DN 50.'),
    ('outside diameter (OD)', 'diâmetro exterior', 'The OD of a 2-inch pipe is 60.3 mm.'),
    ('inside diameter (ID)', 'diâmetro interior', 'Check the ID for the purge plug.'),
    ('wall thickness', 'espessura de parede', 'What is the wall thickness?'),
    ('schedule (Sch 10S, 40, 80)', 'série de espessura (schedule)', 'This is schedule 10S stainless.'),
    ('random length', 'comprimento comercial (barra)', 'Pipe comes in six-metre random lengths.'),
    ('plain end (PE)', 'ponta lisa', 'Plain end for socket welds.'),
    ('bevelled end (BE)', 'ponta biselada', 'Order it bevelled end.'),
    ('threaded end (TE)', 'ponta roscada', 'Threaded end, NPT.'),
    ('spool', 'spool (troço pré-fabricado)', 'Spool 3 goes between the pump and the tank.'),
    ('run', 'troço / percurso', 'The run is twelve metres long.'),
    ('header', 'coletor', 'Tie into the steam header.'),
    ('branch', 'derivação / ramal', 'The branch goes down to the pump.'),
    ('centreline (CL)', 'eixo / linha de centro', 'Measure to the centreline.'),
    ('bottom of pipe (BOP)', 'geratriz inferior do tubo', 'BOP elevation is 4.200.'),
    ('top of steel (TOS)', 'topo da estrutura metálica', 'From TOS to BOP is 300 mm.'),
]

V['fittings'] = [
    ('elbow 90° / 45°', 'curva 90° / 45°', 'We need two 90° elbows, long radius.'),
    ('long radius (LR) / short radius (SR)', 'raio longo / raio curto', 'Use LR unless the drawing says SR.'),
    ('bend (pipe bend)', 'curva dobrada', 'This is a bend, not a welded elbow.'),
    ('tee (equal / reducing)', 'tê (igual / de redução)', 'A reducing tee 3 x 2 inch.'),
    ('reducer (concentric / eccentric)', 'redução (concêntrica / excêntrica)', 'Eccentric reducer, flat on top, on the pump suction.'),
    ('cap', 'tampão (calote)', 'Weld a cap on the end.'),
    ('coupling / half coupling', 'união / meia-união (luva)', 'Weld a half coupling for the drain.'),
    ('union', 'união de três peças', 'Put a union so we can remove the valve.'),
    ('nipple', 'niple', 'A 2-inch long nipple, threaded both ends.'),
    ('plug', 'bujão', 'Put a plug in the vent.'),
    ('stub end', 'colarinho (stub end)', 'Lap joint flange with a stub end.'),
    ('socket weld (SW)', 'encaixe para soldar', 'Leave a 1.5 mm gap in the socket weld.'),
    ('butt weld (BW)', 'soldadura topo a topo', 'All joints above 2 inch are butt welds.'),
    ('olet (weldolet, sockolet, threadolet)', 'derivação olet', 'Cut the hole before you weld the weldolet.'),
    ('blind / spectacle blind', 'flange cega / óculo (raquete)', 'Turn the spectacle blind to closed.'),
    ('sight glass', 'visor', 'The sight glass shows the flow.'),
]

V['flanges'] = [
    ('flange', 'flange', 'Bolt the flange to the valve.'),
    ('weld neck (WN)', 'flange de pescoço', 'Weld neck flanges for high pressure.'),
    ('slip-on (SO)', 'flange de encaixe deslizante', 'Slip-on flange: weld inside and outside.'),
    ('blind flange (BL)', 'flange cega', 'Close it with a blind flange.'),
    ('lap joint / loose flange', 'flange louca', 'Loose flanges on stainless save money.'),
    ('raised face (RF) / flat face (FF)', 'face ressaltada / face plana', 'Never bolt RF to FF on cast iron.'),
    ('RTJ (ring type joint)', 'face para junta de anel', 'RTJ needs a ring gasket.'),
    ('rating / class 150, 300', 'classe de pressão', 'Class 150 flange, RF.'),
    ('PN 16 / PN 40', 'pressão nominal (EN)', 'PN 16 is the European standard here.'),
    ('bolt circle / PCD', 'círculo de furação', 'The bolt circle does not match.'),
    ('bolt holes straddle centreline', 'furos desencontrados do eixo (regra «dois furos»)', 'Bolt holes must straddle the centreline.'),
    ('flange face', 'face da flange', "Protect the flange face: don't scratch it."),
    ('serrations', 'estrias (acabamento da face)', 'The serrations are damaged.'),
    ('parallel / square', 'paralelo / em esquadria', 'The flange is not square to the pipe.'),
]

V['gaskets'] = [
    ('gasket', 'junta (vedante)', 'Use a new gasket every time.'),
    ('spiral wound gasket', 'junta espirometálica', 'Spiral wound with inner ring for stainless.'),
    ('PTFE / EPDM / graphite', 'PTFE / EPDM / grafite', 'EPDM for water, PTFE for chemicals.'),
    ('stud bolt', 'perno roscado (varão)', 'Stud bolts M16 x 90.'),
    ('hex nut', 'porca sextavada', 'Two nuts per stud.'),
    ('washer', 'anilha', 'Washers under the nuts on this flange.'),
    ('bolt torque', 'binário de aperto', 'The torque is 120 N·m.'),
    ('torque wrench', 'chave dinamométrica', 'Use the calibrated torque wrench.'),
    ('cross pattern / star pattern', 'aperto em cruz / estrela', 'Tighten in a star pattern, three passes.'),
    ('thread engagement', 'filetes em tomada', 'At least one thread past the nut.'),
    ('anti-seize / lubricant', 'massa anti-gripagem / lubrificante', 'Put anti-seize on stainless bolts.'),
    ('galling', 'gripagem (rosca inox)', 'Stainless threads gall without lubricant.'),
    ('leak / weep', 'fuga / pinga', 'The flange is weeping; retorque it.'),
]

V['valves'] = [
    ('gate valve', 'válvula de cunha (gaveta)', 'Gate valves are fully open or fully closed.'),
    ('globe valve', 'válvula de globo', 'The globe valve regulates the flow.'),
    ('ball valve', 'válvula de esfera', 'Quarter turn to close the ball valve.'),
    ('butterfly valve', 'válvula de borboleta', 'Butterfly valve between two flanges.'),
    ('check valve / non-return valve', 'válvula de retenção', 'Check the arrow on the check valve.'),
    ('control valve', 'válvula de controlo', 'The control valve is fail-closed.'),
    ('safety relief valve (PSV)', 'válvula de segurança', "Don't touch the PSV seal."),
    ('diaphragm valve', 'válvula de diafragma', 'Diaphragm valves are common in hygienic lines.'),
    ('needle valve', 'válvula de agulha', 'Needle valve for the gauge.'),
    ('body / bonnet', 'corpo / castelo', 'The bonnet is bolted to the body.'),
    ('stem / handwheel / lever', 'haste / volante / alavanca', 'The stem is bent; we cannot close it.'),
    ('seat / disc / wedge', 'sede / obturador / cunha', 'The seat is passing.'),
    ('packing / gland', 'empanque / bucim', 'Tighten the gland to stop the leak.'),
    ('actuator', 'atuador', 'Disconnect the air from the actuator first.'),
    ('flow arrow', 'seta de sentido de escoamento', 'Install it with the flow arrow towards the pump.'),
    ('passing valve', 'válvula que não veda (passa)', 'That valve is passing; we need a blind.'),
    ('normally open / closed (NO / NC)', 'normalmente aberta / fechada', 'The bypass valve is normally closed.'),
    ('locked open / locked closed', 'bloqueada aberta / fechada', 'This valve is locked closed: do not touch.'),
]

V['supports'] = [
    ('pipe support', 'suporte de tubagem', 'The pipe support number is on the iso.'),
    ('shoe', 'sapata', 'Weld the shoe on the bottom of the pipe.'),
    ('guide', 'guia', 'The guide stops sideways movement.'),
    ('anchor', 'ponto fixo', 'The anchor holds the pipe in all directions.'),
    ('rest / sliding support', 'apoio deslizante', 'Leave the rest free to slide.'),
    ('U-bolt', 'abraçadeira em U (U-bolt)', 'Fit the U-bolt loose, not tight.'),
    ('pipe clamp', 'abraçadeira', 'Use a clamp with rubber lining for stainless.'),
    ('hanger / rod hanger', 'pendural / tirante', 'Adjust the hanger rod to the right height.'),
    ('spring hanger', 'suporte de mola', 'Remove the travel stop after the hydrotest.'),
    ('trunnion / dummy leg', 'apoio de tubo soldado (trunnion)', 'A dummy leg under the elbow.'),
    ('base plate', 'placa de base', 'Anchor the base plate with four bolts.'),
    ('strut channel (Unistrut)', 'calha perfurada (tipo Unistrut)', 'Cut the strut channel to 600 mm.'),
    ('threaded rod', 'varão roscado', 'M10 threaded rod for the small lines.'),
    ('beam clamp', 'grampo de viga', 'Use beam clamps: no welding on the steel.'),
    ('shim / packer', 'calço', 'Put a shim to get the slope right.'),
    ('reinforcing pad / wear pad', 'chapa de reforço / desgaste', 'A wear pad between the pipe and the beam.'),
    ('isolation pad (SS/CS)', 'separador isolante (inox/carbono)', 'Put an isolation pad between the stainless pipe and the steel.'),
]

V['t_measure'] = [
    ('tape measure', 'fita métrica', 'Hold the end of the tape for me.'),
    ('folding rule', 'metro articulado', 'Pass me the folding rule.'),
    ('square / combination square', 'esquadro / esquadro combinado', 'Check it with the square.'),
    ('spirit level / torpedo level', 'nível de bolha', 'Put the level on top of the flange.'),
    ('laser level', 'nível laser', 'Set up the laser at one metre.'),
    ('plumb bob', 'fio de prumo', 'Drop a plumb bob from the centre.'),
    ('wrap-around (pipe wrap)', 'fita de traçagem (enrolar ao tubo)', 'Use a wrap-around to mark a square cut.'),
    ('centre finder / centre head', 'localizador de centro', 'Find the top centre with the centre finder.'),
    ('soapstone', 'giz de esteatite (pedra-sabão)', 'Mark it with soapstone, not with a scriber.'),
    ('paint marker', 'marcador de tinta', 'Use a chloride-free paint marker on stainless.'),
    ('calipers / vernier', 'paquímetro', 'Check the wall with the vernier.'),
    ('hi-lo gauge / welding gauge', 'calibre de soldadura (hi-lo)', 'Check the misalignment with the hi-lo gauge.'),
    ('feeler gauge', 'apalpa-folgas', 'The gap is 2 mm with the feeler gauge.'),
]

V['t_cut'] = [
    ('angle grinder', 'rebarbadora', 'Put the guard back on the grinder.'),
    ('cutting disc / cut-off wheel', 'disco de corte', 'Thin cutting disc for stainless.'),
    ('grinding disc', 'disco de desbaste', 'Grinding disc to remove the tack.'),
    ('flap disc', 'disco de lamelas', 'Finish with a 120-grit flap disc.'),
    ('wire brush (SS only)', 'escova de aço (só inox)', 'Use the stainless wire brush, the one with the blue tape.'),
    ('band saw', 'serrote de fita', 'Cut it on the band saw for a square end.'),
    ('pipe cutter / tube cutter', 'corta-tubos', 'Use the tube cutter on the small tubing.'),
    ('orbital saw / cold cutter', 'serra orbital / corte a frio', 'Orbital saw for hygienic tube: clean and square.'),
    ('bevelling machine', 'máquina de biselar', 'Bevel the end with the machine, 37.5 degrees.'),
    ('deburring tool / file', 'rebarbador / lima', 'Deburr the inside after cutting.'),
    ('plasma cutter', 'corte plasma', 'Plasma for the plate, not for hygienic tube.'),
    ('drill / magnetic drill', 'berbequim / berbequim magnético', 'Mag drill for the holes in the beam.'),
    ('hole saw', 'serra craniana', 'Use a 22 mm hole saw for the branch.'),
]

V['t_lift'] = [
    ('chain block / chain hoist', 'diferencial / talha de corrente', 'Hang the chain block from the beam.'),
    ('lever hoist / come-along', 'talha de alavanca / tirfor', 'Pull it over with the come-along.'),
    ('sling / round sling', 'cinta / cinta tubular', 'Use a round sling, not a chain, on stainless.'),
    ('shackle', 'manilha', 'Check the WLL on the shackle.'),
    ('SWL / WLL', 'carga máxima de utilização', 'The SWL is one tonne.'),
    ('pipe stand / roller stand', 'cavalete / cavalete de rolos', 'Put the pipe on the roller stands.'),
    ('pipe vice', 'torno de tubo', 'Hold it in the pipe vice.'),
    ('pallet truck / forklift', 'porta-paletes / empilhador', 'The forklift will bring the spools.'),
    ('tag line', 'cabo-guia', 'Use a tag line to control the load.'),
    ('scaffold / scaffold tag', 'andaime / etiqueta do andaime', 'Check the scaffold tag: green is OK.'),
    ('MEWP / scissor lift / boom lift', 'plataforma elevatória (tesoura / braço)', 'We need a scissor lift for the high section.'),
    ('ladder / step ladder', 'escada / escadote', 'Ladders are for access only, not for work.'),
]

V['t_weld'] = [
    ('TIG torch', 'tocha TIG', 'The TIG torch is water-cooled.'),
    ('tungsten electrode', 'elétrodo de tungsténio', 'Sharpen the tungsten.'),
    ('filler wire / filler rod', 'vareta / arame de adição', 'Use 316L filler rod.'),
    ('argon bottle / cylinder', 'garrafa de árgon', 'The argon bottle is nearly empty.'),
    ('regulator / flowmeter', 'redutor / caudalímetro', 'Set the flowmeter to 10 litres per minute.'),
    ('purge hose', 'mangueira de purga', 'Connect the purge hose to the plug.'),
    ('purge dam / purge plug', 'tampão de purga', 'Put the purge dams 200 mm each side.'),
    ('water-soluble purge paper', 'papel de purga solúvel', 'Use soluble paper where we cannot remove the plug.'),
    ('purge tape / aluminium tape', 'fita de purga (alumínio)', 'Tape the gap with purge tape.'),
    ('oxygen analyser / O2 meter', 'analisador de oxigénio', 'Weld only when O2 is below 50 ppm.'),
    ('alignment clamp / pipe clamp', 'grampo de alinhamento', 'Use the alignment clamp to fit up.'),
    ('welding machine / power source', 'máquina de soldar', 'Switch the machine to TIG.'),
    ('earth clamp / ground clamp', 'garra de massa', 'Put the earth clamp close to the joint.'),
    ('welding blanket / fire blanket', 'manta de proteção / ignífuga', 'Cover the cables with a fire blanket.'),
    ('electrode oven / quiver', 'estufa / termo de elétrodos', 'Keep the 7018 rods in the quiver.'),
]

V['verbs'] = [
    ('to measure', 'medir', 'Measure twice, cut once.'),
    ('to mark (out)', 'marcar / traçar', 'Mark the cut line all around.'),
    ('to cut', 'cortar', 'Cut it 5 mm long and grind to size.'),
    ('to bevel', 'biselar', 'Bevel both ends.'),
    ('to deburr', 'retirar rebarba', 'Deburr the inside edge.'),
    ('to clean / degrease', 'limpar / desengordurar', 'Degrease with acetone before welding.'),
    ('to fit up', 'montar / ajustar (para soldar)', 'Fit up the elbow and call the welder.'),
    ('to tack (weld)', 'pontear', 'Put four tacks, at 12, 3, 6 and 9.'),
    ('to line up / align', 'alinhar', 'Line up the two flanges.'),
    ('to level / plumb', 'nivelar / aprumar', 'Level the pipe before tacking the support.'),
    ('to purge', 'purgar', 'Purge for five minutes before you start.'),
    ('to weld (out)', 'soldar (completar a soldadura)', 'Weld it out after QC checks the fit-up.'),
    ('to grind (flush)', 'esmerilar (rente)', 'Grind the cap flush.'),
    ('to pickle / passivate', 'decapar / passivar', 'Pickle the welds on the outside.'),
    ('to bolt up / torque', 'aparafusar / apertar ao binário', 'Bolt up the flange and torque it.'),
    ('to hang / install', 'pendurar / instalar', 'Hang the spool on the supports.'),
    ('to tie in', 'ligar a uma linha existente', 'We tie in to the existing line on Monday.'),
    ('to dismantle / remove', 'desmontar / remover', 'Remove the old valve.'),
    ('to flush / blow', 'lavar / soprar', 'Flush the line before the test.'),
    ('to pressure test', 'ensaiar à pressão', 'We pressure test at 1.5 times design.'),
    ('to label / tag', 'etiquetar / identificar', 'Tag every spool with its number.'),
    ('to cap / blind off', 'tamponar / cegar', 'Cap the open ends at the end of the day.'),
]

V['weld'] = [
    ('GTAW / TIG', 'soldadura TIG (141)', 'Root and hot pass in TIG.'),
    ('GMAW / MIG/MAG', 'soldadura MIG/MAG (131/135)', 'Fill and cap with MAG on carbon steel.'),
    ('SMAW / stick', 'elétrodo revestido (111)', 'Stick welding for the supports.'),
    ('FCAW', 'fio fluxado (136)', 'FCAW is faster for thick carbon steel.'),
    ('joint preparation', 'preparação da junta', 'Joint preparation as per WPS.'),
    ('bevel angle', 'ângulo do chanfro', 'Bevel angle 37.5°, included angle 75°.'),
    ('root face / land', 'talão (face da raiz)', 'Root face 1 to 1.5 mm.'),
    ('root gap / root opening', 'abertura (folga) da raiz', 'Root gap 2.5 mm.'),
    ('root pass', 'passe de raiz', 'The root pass is done with purge.'),
    ('hot pass', 'segundo passe (passe quente)', 'Hot pass straight after the root.'),
    ('fill pass(es)', 'passes de enchimento', 'Two fill passes on this thickness.'),
    ('cap / capping pass', 'passe de acabamento', 'The cap must be 1 to 3 mm above the pipe.'),
    ('reinforcement', 'sobre-espessura', 'Too much reinforcement: grind it.'),
    ('interpass temperature', 'temperatura entre passes', 'Max interpass temperature 150 °C on stainless.'),
    ('heat input', 'entrega térmica', 'Low heat input on duplex.'),
    ('welding position (1G, 2G, 5G, 6G)', 'posição de soldadura', 'He is qualified 6G: all positions.'),
    ('welder qualification / WQT', 'qualificação de soldador', 'Show the QC your welder qualification.'),
    ('welder stamp / welder ID', 'punção / número do soldador', 'Mark the welder ID next to the weld.'),
    ('fillet weld', 'soldadura de ângulo', '6 mm fillet weld on the shoe.'),
    ('seal weld', 'soldadura de vedação', 'Seal weld the threaded plug.'),
    ('shop weld / field weld (FW)', 'soldadura de oficina / de campo', 'This is a field weld, number FW-07.'),
    ('field fit weld (FFW)', 'soldadura de campo com sobrecomprimento', 'FFW: leave 100 mm extra to cut on site.'),
    ('golden weld / closing weld', 'soldadura de fecho (sem ensaio hidráulico)', 'The golden weld gets 100 % RT and UT.'),
]

V['defects'] = [
    ('porosity', 'porosidade', 'Porosity: check the gas flow and the wind.'),
    ('lack of fusion', 'falta de fusão', 'Lack of fusion on the side wall.'),
    ('incomplete penetration', 'falta de penetração', 'Incomplete penetration in the root.'),
    ('excess penetration', 'excesso de penetração', 'Excess penetration inside the tube.'),
    ('concavity / suck-back', 'concavidade da raiz', 'Suck-back in the root at 12 o\'clock.'),
    ('undercut', 'mordedura', 'Undercut on the cap; repair it.'),
    ('burn-through', 'perfuração (queimado)', 'Burn-through: too much heat.'),
    ('crack', 'fissura', 'A crack means cut out, no discussion.'),
    ('crater crack', 'fissura de cratera', 'Fill the crater to avoid crater cracks.'),
    ('slag inclusion', 'inclusão de escória', 'Slag inclusion between passes.'),
    ('tungsten inclusion', 'inclusão de tungsténio', 'He touched the tungsten: tungsten inclusion.'),
    ('misalignment / hi-lo', 'desalinhamento (degrau)', 'Hi-lo maximum 1 mm on hygienic.'),
    ('spatter', 'salpicos', 'Remove the spatter.'),
    ('arc strike', 'escorvamento acidental (marca de arco)', 'No arc strikes on the pipe.'),
    ('repair / cut out', 'reparação / cortar a soldadura', 'Cut out and reweld.'),
]

V['ndt'] = [
    ('NDT / NDE', 'ensaios não destrutivos', 'NDT is 10 % on this line.'),
    ('visual inspection (VT)', 'inspeção visual', 'Every weld gets VT.'),
    ('dye penetrant (PT)', 'líquidos penetrantes', 'PT on the stainless fillet welds.'),
    ('magnetic particle (MT)', 'partículas magnéticas', 'MT only works on carbon steel.'),
    ('radiography (RT)', 'radiografia', 'RT tonight: nobody in the area.'),
    ('ultrasonic (UT)', 'ultrassons', 'UT on the thick wall.'),
    ('accepted / rejected', 'aceite / rejeitada', 'Weld 12 is rejected.'),
    ('acceptance criteria', 'critérios de aceitação', 'Acceptance criteria as per EN ISO 5817 level B.'),
    ('radiation barrier', 'barreira de radiação', 'Never cross the radiation barrier.'),
    ('ferrite test', 'medição de ferrite', 'Ferrite test on the duplex welds.'),
]

V['install'] = [
    ('erection / installation', 'montagem em obra', 'Erection starts after the steelwork.'),
    ('fit-up', 'montagem / pré-ajuste', 'QC wants to see the fit-up.'),
    ('tie-in point', 'ponto de ligação', 'Tie-in point TP-05.'),
    ('hot work', 'trabalho a quente', 'Grinding is hot work.'),
    ('cold cut', 'corte a frio', 'Cold cut only: the line had hydrocarbons.'),
    ('isolation', 'isolamento (do processo)', 'The isolation is done by operations.'),
    ('drained and vented', 'drenado e ventilado', 'Is the line drained and vented?'),
    ('cold spring / pull', 'pré-esforço a frio', 'No cold pull unless the drawing says so.'),
    ('clash', 'interferência (choque)', "There's a clash with the cable tray."),
    ('clearance', 'folga / distância livre', 'Leave 50 mm clearance for insulation.'),
    ('offset', 'desvio (deslocamento paralelo)', 'Make a 200 mm offset to clear the beam.'),
    ('rolling offset', 'desvio em dois planos', 'It is a rolling offset: two planes.'),
    ('take-out / centre-to-end', 'cota de centro à face (curva)', 'The take-out of a 2-inch LR elbow is 76 mm.'),
    ('cut length', 'comprimento de corte', 'Cut length is centre-to-centre minus take-outs minus gap.'),
    ('vent / drain', 'purgador de ar / dreno', 'Vent at the high point, drain at the low point.'),
    ('high point / low point', 'ponto alto / ponto baixo', 'Put a vent at the high point.'),
    ('insulation / cladding', 'isolamento térmico / revestimento', 'Insulation after the hydrotest.'),
    ('heat tracing', 'traçagem térmica', 'Leave room for the heat tracing.'),
]

V['testing'] = [
    ('hydrostatic test (hydrotest)', 'ensaio hidráulico', 'Hydrotest at 24 barg for one hour.'),
    ('pneumatic test', 'ensaio pneumático', 'Pneumatic test only with a special permit.'),
    ('leak test / service test', 'ensaio de estanquidade', 'Leak test with soapy water.'),
    ('test pressure / design pressure', 'pressão de ensaio / de cálculo', 'Test pressure is 1.43 times design pressure.'),
    ('holding time', 'tempo de patamar', 'Holding time 30 minutes, no pressure drop.'),
    ('pressure drop', 'queda de pressão', 'We have a pressure drop: look for leaks.'),
    ('test gauge (calibrated)', 'manómetro de ensaio (calibrado)', 'Two calibrated test gauges.'),
    ('test blind / test spade', 'flange cega de ensaio', 'Install a test blind at the pump.'),
    ('fill / pressurise / depressurise', 'encher / pressurizar / despressurizar', 'Depressurise slowly.'),
    ('flushing / blowing', 'lavagem / sopragem', 'Flushing until the water is clean.'),
    ('reinstatement', 'reposição (das peças retiradas)', 'Reinstatement: put back the control valve.'),
    ('punch list A / B', 'pendentes tipo A / B', 'Category A must be closed before start-up.'),
    ('walkdown', 'inspeção percorrendo a linha', 'Walkdown with the client tomorrow at nine.'),
    ('mechanical completion', 'conclusão mecânica', 'Mechanical completion by the end of the month.'),
    ('handover', 'entrega ao cliente', 'Handover of system 4 on Friday.'),
    ('commissioning / start-up', 'comissionamento / arranque', 'Commissioning starts next week.'),
]

V['safety'] = [
    ('VCA', 'certificado de segurança holandês (VCA)', 'Do you have your VCA certificate?'),
    ('site induction', 'acolhimento de segurança', 'Everyone needs the site induction.'),
    ('toolbox talk', 'conversa de segurança (início de turno)', 'Toolbox talk at seven in the cabin.'),
    ('LMRA', 'análise de risco de último minuto', 'Do your LMRA before you start.'),
    ('JSA / RA', 'análise de riscos da tarefa', 'The JSA is attached to the permit.'),
    ('hot work permit', 'autorização de trabalho a quente', 'The hot work permit expires at 17:00.'),
    ('LOTO (lockout / tagout)', 'consignação (bloqueio e etiqueta)', 'Put your own lock on the isolation.'),
    ('gas test / gas detector', 'medição de gases / detetor', 'Gas test every two hours.'),
    ('confined space', 'espaço confinado', 'The tank is a confined space: you need a permit and a hole watch.'),
    ('working at height', 'trabalho em altura', 'Above 2.5 m wear your harness.'),
    ('harness / lanyard', 'arnês / linha de vida', 'Clip your lanyard above your head.'),
    ('barrier / barricade tape', 'barreira / fita de sinalização', 'Put barrier tape around the work area.'),
    ('housekeeping', 'arrumação e limpeza', 'Good housekeeping: no cables on the walkway.'),
    ('near miss', 'quase acidente', 'Report the near miss, even if no one got hurt.'),
    ('incident / injury', 'incidente / lesão', 'Every injury must be reported.'),
    ('first aid / first aider', 'primeiros socorros / socorrista', 'Where is the first aid kit?'),
    ('stop work authority', 'direito de parar o trabalho', 'Anyone can stop work if it is unsafe.'),
    ('fire extinguisher', 'extintor', 'Put a fire extinguisher next to the welder.'),
    ('emergency shower / eyewash', 'chuveiro / lava-olhos de emergência', 'The eyewash is next to the pump.'),
    ('alarm / evacuation', 'alarme / evacuação', 'Continuous alarm means evacuate.'),
]

V['ppe'] = [
    ('PPE', 'EPI (equipamento de proteção individual)', 'Full PPE on site.'),
    ('hard hat / helmet', 'capacete', 'Hard hat with chin strap.'),
    ('safety glasses / goggles', 'óculos de proteção', 'Safety glasses at all times.'),
    ('face shield', 'viseira', 'Face shield for grinding.'),
    ('welding helmet', 'máscara de soldar', 'Auto-darkening welding helmet.'),
    ('hearing protection / ear plugs', 'proteção auditiva / tampões', 'Ear plugs in the compressor room.'),
    ('gloves (cut-resistant)', 'luvas (anticorte)', 'Cut-resistant gloves for handling sheet.'),
    ('safety boots / shoes (S3)', 'botas de segurança (S3)', 'S3 boots are mandatory.'),
    ('coveralls / FR clothing', 'fato-macaco / roupa ignífuga', 'FR coveralls in the process area.'),
    ('high-vis vest', 'colete refletor', 'High-vis vest outside the buildings.'),
    ('respirator / dust mask (FFP3)', 'máscara respiratória (FFP3)', 'FFP3 mask when grinding stainless.'),
    ('fume extraction', 'aspiração de fumos', 'Use fume extraction: stainless fumes contain chromium.'),
]

V['problems'] = [
    ("doesn't fit", 'não encaixa / não dá', "The spool doesn't fit: it's 20 mm short."),
    ('too long / too short', 'comprido demais / curto demais', 'It is 15 mm too long.'),
    ('out of level / out of plumb', 'desnivelado / fora de prumo', 'The line is out of level.'),
    ('out of square', 'fora de esquadria', 'The flange is 2 mm out of square.'),
    ('wrong material', 'material errado', 'This is the wrong material: 304 instead of 316L.'),
    ('missing', 'em falta', 'Two gaskets are missing.'),
    ('damaged', 'danificado', 'The flange face is damaged.'),
    ('blocked access', 'acesso bloqueado', 'The access is blocked by scaffolding.'),
    ('on hold', 'parado / em espera', 'This line is on hold until the new revision.'),
    ('delay', 'atraso', "We'll have a delay of two hours."),
    ('rework', 'retrabalho', 'This is rework, not our mistake.'),
    ('workaround', 'solução alternativa', 'Can we use a workaround for now?'),
    ('deviation', 'desvio (ao projeto)', 'We need approval for this deviation.'),
    ('shortage', 'falta de material', 'There is a shortage of 2-inch elbows.'),
]


def _row(e, p, x):
    return f'<tr><td>{html.escape(e)}</td><td>{html.escape(p)}</td><td>{html.escape(x)}</td></tr>'


def table(keys):
    rows = ''
    for k in keys.split(','):
        rows += ''.join(_row(*t) for t in V[k])
    return f'<table class="t vt"><tr><th>English</th><th>Português</th><th>Example on site</th></tr>{rows}</table>'


def all_terms():
    seen, out = set(), []
    for k in V:
        for e, p, _ in V[k]:
            e = e[3:] if e.startswith('to ') else e
            if e.lower() not in seen:
                seen.add(e.lower())
                out.append((e, p))
    return sorted(out, key=lambda t: t[0].lower().lstrip('("'))


def glossary(n, N):
    terms = all_terms()
    per = -(-len(terms) // N)
    part = terms[(n - 1) * per:n * per]
    half = -(-len(part) // 2)
    cols = [part[:half], part[half:]]
    rows = ''
    for i in range(half):
        cells = ''
        for j, c in enumerate(cols):
            if i < len(c):
                cells += f'<td class="e">{html.escape(c[i][0])}</td><td class="p">{html.escape(c[i][1])}</td>'
            else:
                cells += '<td></td><td></td>'
            if j == 0:
                cells += '<td class="sep"></td>'
        rows += f'<tr>{cells}</tr>'
    return f'<table class="gl">{rows}</table>'
