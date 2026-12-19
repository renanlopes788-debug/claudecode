"""Vocabulário do manual «Francês de obra para tubistas».
Cada lista: (francês com artigo, português PT-PT, frase de exemplo em francês). O glossário final é gerado a partir daqui."""
import html
import re

V = {}

V['people'] = [
    ('le conducteur de travaux', 'diretor de obra', 'Le conducteur de travaux veut un point d\'avancement tous les vendredis.'),
    ('le chef de chantier', 'encarregado geral', 'Demande au chef de chantier où il veut le spool.'),
    ('le chef d\'équipe', 'chefe de equipa', 'Mon chef d\'équipe signe les feuilles d\'heures.'),
    ('le chargé d\'affaires', 'gestor do projeto (da empresa)', 'Le chargé d\'affaires passe sur le chantier demain.'),
    ('le donneur d\'ordre / le client', 'dono de obra / cliente', 'Le client doit valider le tracé avant.'),
    ('l\'ingénieur méthodes / le préparateur', 'engenheiro de preparação', 'Le préparateur va modifier l\'isométrique.'),
    ('le contrôleur qualité', 'inspetor de qualidade', 'Le contrôleur veut voir la soudure avant la peinture.'),
    ('l\'inspecteur soudage', 'inspetor de soldadura', 'L\'inspecteur soudage vérifie le DMOS et le poinçon du soudeur.'),
    ('l\'animateur sécurité / le préventeur', 'técnico de segurança', 'Appelle le préventeur si quelqu\'un se blesse.'),
    ('l\'émetteur du permis', 'emissor da autorização de trabalho', 'L\'émetteur du permis doit signer avant de commencer.'),
    ('l\'exploitant', 'responsável de exploração (fábrica)', 'L\'exploitant doit savoir qu\'on travaille ici.'),
    ('l\'opérateur / le conducteur d\'installation', 'operador (da fábrica)', 'L\'opérateur va fermer la vanne pour nous.'),
    ('le surveillant feu', 'vigilante de fogo', 'Il faut un surveillant feu pour ce travail par point chaud.'),
    ('le tuyauteur', 'tubista', 'Moi, je suis tuyauteur ; lui, il est soudeur.'),
    ('le soudeur', 'soldador', 'Le soudeur est qualifié TIG inox toutes positions.'),
    ('l\'élingueur / le chef de manœuvre', 'aparelhador / sinaleiro de cargas', 'L\'élingueur va élinguer le spool.'),
    ('l\'échafaudeur', 'montador de andaimes', 'Les échafaudeurs arrivent à dix heures.'),
    ('le calorifugeur', 'isolador (térmico)', 'Laisse la ligne nue pour les calorifugeurs.'),
    ('le sous-traitant', 'subempreiteiro', 'Nous sommes sous-traitants de l\'entreprise principale.'),
    ('l\'intérimaire', 'trabalhador temporário', 'Il y a trois intérimaires dans l\'équipe.'),
    ('le magasinier', 'fiel de armazém', 'Le magasinier a la clé du conteneur.'),
    ('le collègue', 'colega', 'Mon collègue ne parle que portugais.'),
]

V['places'] = [
    ('le chantier', 'obra / estaleiro', 'On commence sur le chantier à sept heures.'),
    ('l\'usine / le site', 'fábrica / instalação', 'Cette usine fabrique des produits laitiers.'),
    ('l\'unité / la zone', 'unidade / zona', 'Le travail est en zone 300, unité 2.'),
    ('le rack de tuyauterie', 'esteira de tubagem (pipe rack)', 'La ligne passe sur le rack au niveau trois.'),
    ('l\'atelier de préfabrication', 'oficina de pré-fabricação', 'Les spools sont faits à l\'atelier.'),
    ('l\'aire de stockage', 'parque de materiais', 'Les tubes sont sur l\'aire de stockage, rack B.'),
    ('la base vie / le bungalow', 'contentor / escritório de obra', 'Les plans sont dans le bungalow.'),
    ('le réfectoire', 'refeitório', 'Pause déjeuner au réfectoire à midi.'),
    ('le poste de garde / l\'accueil', 'portaria', 'Montre ton badge au poste de garde.'),
    ('le point de rassemblement', 'ponto de encontro (evacuação)', 'Si l\'alarme sonne, va au point de rassemblement.'),
    ('la cote / le niveau', 'cota / piso', 'La vanne est à la cote plus 6,50 m.'),
    ('le caillebotis', 'grelha de piso (gradil)', 'Ne fais rien tomber à travers le caillebotis.'),
    ('la passerelle / la plateforme', 'passadiço / plataforma', 'Pose les outils sur la plateforme, pas sur le tube.'),
    ('la tranchée', 'vala', 'La conduite enterrée est dans la tranchée.'),
    ('la salle blanche', 'sala limpa', 'On met la combinaison blanche en salle blanche.'),
    ('le skid', 'skid (conjunto montado em estrutura)', 'Le skid de pompage arrive demain.'),
]

V['docs'] = [
    ('le bon de travail / l\'ordre de travail', 'ordem de trabalho', 'Tu as le numéro du bon de travail ?'),
    ('le dossier de travaux', 'dossier de trabalho', 'Tout est dans le dossier de travaux.'),
    ('le permis de travail', 'autorização de trabalho', 'Pas de permis, pas de travail.'),
    ('l\'isométrique (l\'iso)', 'isométrico', 'Regarde l\'iso pour les numéros de soudure.'),
    ('le PID / le schéma TI', 'P&ID (esquema de tubagem e instrumentação)', 'Le PID montre une purge ici.'),
    ('le plan d\'implantation', 'planta de implantação', 'Le plan d\'implantation montre le rack.'),
    ('la liste des lignes', 'lista de linhas', 'La liste des lignes donne la pression de calcul.'),
    ('la nomenclature', 'lista de materiais', 'Les goujons sont dans la nomenclature, repère 12.'),
    ('la classe de tuyauterie / la spec', 'classe / especificação de tubagem', 'Cette ligne est en classe B1, inox 316L.'),
    ('le DMOS', 'especificação do procedimento de soldadura (WPS)', 'Utilise le DMOS 014 pour ce joint.'),
    ('le QMOS', 'qualificação do procedimento (PQR)', 'Le QMOS couvre les épaisseurs jusqu\'à 8 mm.'),
    ('le cahier de soudage / le repérage des soudures', 'registo / mapa de soldaduras', 'Note le poinçon du soudeur dans le cahier de soudage.'),
    ('le plan de contrôle', 'plano de inspeção e ensaio', 'Le plan de contrôle prévoit un point d\'arrêt avant l\'épreuve.'),
    ('le point d\'arrêt', 'ponto de paragem obrigatória', 'C\'est un point d\'arrêt : on attend le contrôle.'),
    ('le certificat matière 3.1', 'certificado de material 3.1', 'Garde le certificat 3.1 avec le numéro de coulée.'),
    ('le dossier d\'épreuve', 'dossier de ensaio', 'Le dossier d\'épreuve est prêt.'),
    ('la liste des réserves', 'lista de pendentes', 'Le support manquant est dans les réserves.'),
    ('le plan de récolement', 'desenho tal como construído', 'Marque la modification en rouge pour le récolement.'),
    ('l\'indice de révision', 'revisão do desenho', 'Vérifie que tu as le dernier indice, l\'indice C.'),
    ('la demande d\'information', 'pedido de esclarecimento', 'On a envoyé une demande d\'information pour l\'interférence.'),
    ('la feuille d\'heures', 'folha de horas', 'Remplis ta feuille d\'heures tous les jours.'),
]

V['cs'] = [
    ('l\'acier carbone', 'aço carbono', 'C\'est une ligne en acier carbone, on la peint.'),
    ('l\'acier doux', 'aço macio (baixo carbono)', 'Les supports sont en acier doux.'),
    ('l\'acier pour basse température', 'aço para baixa temperatura', 'L\'A333 est un acier pour basse température.'),
    ('l\'acier allié', 'aço ligado', 'L\'acier allié demande préchauffage et traitement thermique.'),
    ('l\'acier galvanisé', 'aço galvanizado', 'Ne soude pas le galvanisé sans aspiration.'),
    ('le tube noir', 'tubo preto (sem revestimento)', 'Tube noir pour le réseau incendie.'),
    ('sans soudure', 'sem costura', 'L\'A106 est un tube sans soudure.'),
    ('soudé (longitudinalement)', 'com costura', 'Mets la soudure longitudinale en haut, à 10 ou 2 heures.'),
    ('la calamine', 'calamina', 'Meule la calamine avant de souder.'),
    ('la rouille / la corrosion', 'ferrugem / corrosão', 'Le tube est rouillé : nettoie-le d\'abord.'),
    ('la peinture primaire', 'primário', 'Primaire dans les quatre heures après le sablage.'),
    ('le sablage / le grenaillage', 'decapagem a jato', 'Les spools partent au sablage et à la peinture.'),
    ('le préchauffage', 'pré-aquecimento', 'Préchauffage à 100 °C avant de souder.'),
    ('le traitement thermique après soudage (TTAS)', 'tratamento térmico após soldadura', 'Ce joint demande un TTAS.'),
    ('l\'essai de dureté', 'ensaio de dureza', 'Essai de dureté après le traitement thermique.'),
    ('le weldolet / le piquage renforcé', 'derivação reforçada (olet)', 'Pose un sockolet pour le manomètre.'),
]

V['ss'] = [
    ('l\'inox / l\'acier inoxydable', 'aço inox', 'La plupart du chantier est en inox.'),
    ('austénitique', 'austenítico', 'Le 304 et le 316 sont des inox austénitiques.'),
    ('le 304L (1.4307)', 'inox 304L (baixo carbono)', 'Le L veut dire bas carbone : meilleur au soudage.'),
    ('le 316L (1.4404)', 'inox 316L (com molibdénio)', 'Le 316L résiste mieux aux chlorures.'),
    ('le duplex (2205)', 'inox duplex', 'Le duplex demande une énergie de soudage contrôlée.'),
    ('la couche passive', 'camada passiva (óxido de crómio)', 'Les rayures abîment la couche passive.'),
    ('la pollution ferreuse', 'contaminação por ferro', 'La pollution ferreuse donne des points de rouille.'),
    ('la contamination croisée', 'contaminação cruzada', 'Sépare l\'acier et l\'inox pour éviter la contamination.'),
    ('les particules de fer', 'partículas de ferro livre', 'Meuler de l\'acier à côté laisse des particules de fer sur l\'inox.'),
    ('les points de rouille', 'manchas de ferrugem', 'Ces points de rouille viennent d\'une brosse en acier.'),
    ('la corrosion par piqûres', 'corrosão por picadas', 'Les chlorures provoquent des piqûres sur le 304.'),
    ('les chlorures', 'cloretos', 'Eau à faible teneur en chlorures pour l\'épreuve.'),
    ('la coloration thermique / la teinte de revenu', 'coloração térmica', 'La coloration doit être enlevée par décapage.'),
    ('la racine oxydée (« sucrée »)', 'raiz oxidada («açucarada»)', 'Pas de protection envers : la racine est sucrée, on coupe.'),
    ('la sensibilisation', 'sensitização', 'Trop de chaleur provoque la sensibilisation.'),
    ('la pâte de décapage', 'pasta decapante', 'Pâte de décapage, puis rinçage après 30 minutes.'),
    ('la passivation', 'passivação', 'Après le décapage vient la passivation.'),
    ('les outils dédiés inox', 'ferramentas exclusivas para inox', 'Utilise uniquement les outils dédiés inox.'),
    ('le contrôle PMI / l\'analyse de matière', 'identificação positiva do material', 'Le contrôleur va faire un PMI pour confirmer le 316L.'),
    ('le numéro de coulée', 'número de corrida', 'Reporte le numéro de coulée avant de couper.'),
]

V['hyg'] = [
    ('l\'inox alimentaire / hygiénique', 'inox alimentar / higiénico', 'C\'est une ligne hygiénique pour le lait.'),
    ('le tube calibré au diamètre extérieur', 'tubo calibrado pelo diâmetro externo', 'Le tube alimentaire se désigne par le diamètre extérieur : 38 x 1,2.'),
    ('le tube DIN 11850 / ASTM A270', 'tubo higiénico série DIN / série polegada', 'C\'est du tube DIN ou du tube en pouces ?'),
    ('le raccord clamp', 'ligação clamp', 'Serre le clamp à la main, sans outil.'),
    ('la férule (embout clamp)', 'virola (ponteira clamp)', 'Soude la férule bien d\'équerre.'),
    ('le joint de clamp', 'junta de clamp', 'Joint de clamp en EPDM.'),
    ('le raccord SMS / DIN (union laitière)', 'união roscada SMS / DIN', 'L\'ancienne ligne a des raccords SMS.'),
    ('l\'état de surface (Ra)', 'acabamento de superfície (Ra)', 'Intérieur Ra 0,8 µm ou mieux.'),
    ('électropoli', 'eletropolido', 'La sortie de cuve est électropolie.'),
    ('le bras mort', 'zona morta (troço sem escoamento)', 'Piquage le plus court possible : pas de bras mort.'),
    ('vidangeable / autovidangeable', 'drenável / autodrenante', 'La ligne doit être entièrement vidangeable.'),
    ('la pente', 'pendente / inclinação', 'Donne une pente de 1 % vers la vidange.'),
    ('le NEP (nettoyage en place)', 'limpeza no local (CIP)', 'Le retour NEP revient à la cuve.'),
    ('le soudage orbital', 'soldadura orbital', 'Les soudures produit se font en orbital.'),
    ('l\'éprouvette de soudage', 'provete de soldadura', 'Une éprouvette au début de chaque poste.'),
    ('l\'endoscope', 'endoscópio / boroscópio', 'Le contrôleur vérifie l\'intérieur à l\'endoscope.'),
    ('la vanne double siège', 'válvula antimistura', 'La vanne double siège sépare le NEP et le produit.'),
    ('de qualité alimentaire', 'apto para contacto alimentar', 'Seulement de la graisse alimentaire sur ces raccords.'),
]

V['pipe'] = [
    ('le tube (série NPS / schedule)', 'tubo (série NPS / schedule)', 'Le tube se désigne par le DN et l\'épaisseur.'),
    ('le tube d\'instrumentation', 'tubo de instrumentação', 'Le tube d\'instrumentation fait 12 mm.'),
    ('le diamètre nominal (DN)', 'diâmetro nominal', 'Deux pouces, c\'est du DN 50.'),
    ('le diamètre extérieur (DE)', 'diâmetro exterior', 'Le diamètre extérieur d\'un 2 pouces est 60,3 mm.'),
    ('le diamètre intérieur (DI)', 'diâmetro interior', 'Vérifie le diamètre intérieur pour le bouchon de purge.'),
    ('l\'épaisseur', 'espessura de parede', 'Quelle est l\'épaisseur ?'),
    ('le schedule (Sch 10S, 40, 80)', 'série de espessura (schedule)', 'C\'est de l\'inox schedule 10S.'),
    ('la barre (longueur commerciale)', 'barra (comprimento comercial)', 'Le tube est livré en barres de six mètres.'),
    ('le bout lisse', 'ponta lisa', 'Bout lisse pour l\'emboîtement à souder.'),
    ('le bout chanfreiné', 'ponta biselada', 'Commande-le en bouts chanfreinés.'),
    ('le bout fileté', 'ponta roscada', 'Bout fileté, NPT.'),
    ('le spool / l\'élément préfabriqué', 'spool (troço pré-fabricado)', 'Le spool 3 va entre la pompe et la cuve.'),
    ('le tronçon', 'troço', 'Le tronçon fait douze mètres.'),
    ('le collecteur', 'coletor', 'On se raccorde sur le collecteur vapeur.'),
    ('le piquage / la dérivation', 'derivação / ramal', 'Le piquage descend vers la pompe.'),
    ('l\'axe', 'eixo / linha de centro', 'Mesure à l\'axe.'),
    ('la génératrice inférieure (fil d\'eau)', 'geratriz inferior do tubo', 'La génératrice inférieure est à la cote 4,200.'),
    ('le dessus de charpente', 'topo da estrutura metálica', 'Du dessus de charpente au tube : 300 mm.'),
]

V['fittings'] = [
    ('le coude 90° / 45°', 'curva 90° / 45°', 'Il nous faut deux coudes 90° grand rayon.'),
    ('le grand rayon / le petit rayon', 'raio longo / raio curto', 'Grand rayon, sauf si le plan dit petit rayon.'),
    ('le cintre', 'curva dobrada', 'Ici c\'est un cintre, pas un coude soudé.'),
    ('le té égal / le té réduit', 'tê igual / tê de redução', 'Un té réduit 3 x 2 pouces.'),
    ('la réduction concentrique / excentrique', 'redução concêntrica / excêntrica', 'Réduction excentrique, méplat en haut, à l\'aspiration de la pompe.'),
    ('le fond bombé / la calotte', 'tampão (calote)', 'Soude un fond bombé au bout.'),
    ('le manchon / le demi-manchon', 'luva / meia-luva', 'Soude un demi-manchon pour la vidange.'),
    ('le raccord union', 'união de três peças', 'Mets un raccord union pour pouvoir déposer la vanne.'),
    ('le mamelon', 'niple', 'Un mamelon 2 pouces, fileté des deux côtés.'),
    ('le bouchon', 'bujão', 'Mets un bouchon sur l\'évent.'),
    ('le collet (à souder)', 'colarinho (stub end)', 'Bride tournante avec collet.'),
    ('l\'emboîtement à souder (SW)', 'encaixe para soldar', 'Laisse 1,5 mm de jeu dans l\'emboîtement.'),
    ('le soudage bout à bout (BW)', 'soldadura topo a topo', 'Au-dessus de 2 pouces, tout est bout à bout.'),
    ('l\'olet (weldolet, sockolet)', 'derivação olet', 'Perce le trou avant de souder le weldolet.'),
    ('le joint plein / le joint à lunette', 'flange cega / óculo (raquete)', 'Tourne le joint à lunette en position fermée.'),
    ('le voyant', 'visor', 'Le voyant montre l\'écoulement.'),
]

V['flanges'] = [
    ('la bride', 'flange', 'Boulonne la bride sur la vanne.'),
    ('la bride à collerette (WN)', 'flange de pescoço', 'Brides à collerette pour la haute pression.'),
    ('la bride à emboîter / plate (SO)', 'flange de encaixe deslizante', 'Bride plate : soudure intérieure et extérieure.'),
    ('la bride pleine', 'flange cega', 'Ferme-la avec une bride pleine.'),
    ('la bride tournante', 'flange louca', 'Les brides tournantes font économiser l\'inox.'),
    ('la face surélevée (RF) / la face plate (FF)', 'face ressaltada / face plana', 'Jamais RF contre FF sur de la fonte.'),
    ('la face à gorge (RTJ)', 'face para junta de anel', 'Le RTJ demande un joint annulaire.'),
    ('la classe 150 / 300', 'classe de pressão', 'Bride classe 150, RF.'),
    ('le PN 16 / PN 40', 'pressão nominal (EN)', 'Ici on est en PN 16.'),
    ('le cercle de perçage', 'círculo de furação', 'Le cercle de perçage ne correspond pas.'),
    ('les trous à cheval sur l\'axe', 'furos desencontrados do eixo', 'Les trous doivent être à cheval sur l\'axe.'),
    ('la portée de joint', 'face de vedação da flange', 'Protège la portée de joint : pas de rayures.'),
    ('les stries', 'estrias (acabamento da face)', 'Les stries sont abîmées.'),
    ('parallèle / d\'équerre', 'paralelo / em esquadria', 'La bride n\'est pas d\'équerre avec le tube.'),
]

V['gaskets'] = [
    ('le joint', 'junta (vedante)', 'Un joint neuf à chaque fois.'),
    ('le joint spiralé', 'junta espirometálica', 'Joint spiralé avec anneau intérieur pour l\'inox.'),
    ('le PTFE / l\'EPDM / le graphite', 'PTFE / EPDM / grafite', 'EPDM pour l\'eau, PTFE pour les produits chimiques.'),
    ('le goujon / la tige filetée', 'perno roscado / varão', 'Goujons M16 x 90.'),
    ('l\'écrou hexagonal', 'porca sextavada', 'Deux écrous par goujon.'),
    ('la rondelle', 'anilha', 'Des rondelles sous les écrous sur cette bride.'),
    ('le couple de serrage', 'binário de aperto', 'Le couple est de 120 N·m.'),
    ('la clé dynamométrique', 'chave dinamométrica', 'Prends la clé dynamométrique étalonnée.'),
    ('le serrage en croix / en étoile', 'aperto em cruz / estrela', 'Serrage en étoile, en trois passes.'),
    ('les filets dépassants', 'filetes de fora da porca', 'Au moins un filet dépassant après l\'écrou.'),
    ('la graisse anti-grippage', 'massa anti-gripagem', 'Graisse anti-grippage sur les goujons inox.'),
    ('le grippage', 'gripagem (roscas inox)', 'Les filets inox grippent sans graisse.'),
    ('la fuite / le suintement', 'fuga / pinga', 'La bride suinte : resserre-la.'),
]

V['valves'] = [
    ('le robinet-vanne / la vanne à opercule', 'válvula de cunha (gaveta)', 'La vanne à opercule est toute ouverte ou toute fermée.'),
    ('le robinet à soupape', 'válvula de globo', 'Le robinet à soupape règle le débit.'),
    ('la vanne à boisseau sphérique', 'válvula de esfera', 'Un quart de tour pour fermer la vanne à boisseau.'),
    ('la vanne papillon', 'válvula de borboleta', 'Vanne papillon entre deux brides.'),
    ('le clapet anti-retour', 'válvula de retenção', 'Vérifie la flèche sur le clapet.'),
    ('la vanne de régulation', 'válvula de controlo', 'La vanne de régulation est fermée par manque d\'air.'),
    ('la soupape de sûreté', 'válvula de segurança', 'On ne touche pas au plomb de la soupape.'),
    ('la vanne à membrane', 'válvula de diafragma', 'Vannes à membrane sur les lignes hygiéniques.'),
    ('le robinet à pointeau', 'válvula de agulha', 'Robinet à pointeau pour le manomètre.'),
    ('le corps / le chapeau', 'corpo / castelo', 'Le chapeau est boulonné sur le corps.'),
    ('la tige / le volant / le levier', 'haste / volante / alavanca', 'La tige est tordue, on ne peut pas fermer.'),
    ('le siège / le clapet / l\'opercule', 'sede / obturador / cunha', 'Le siège n\'est plus étanche.'),
    ('la garniture / le presse-étoupe', 'empanque / bucim', 'Serre le presse-étoupe pour arrêter la fuite.'),
    ('l\'actionneur', 'atuador', 'Coupe l\'air de l\'actionneur d\'abord.'),
    ('la flèche de sens d\'écoulement', 'seta do sentido de escoamento', 'Flèche dans le sens du fluide, vers la pompe.'),
    ('la vanne qui passe', 'válvula que não veda', 'Cette vanne passe : il faut un joint plein.'),
    ('normalement ouverte / fermée (NO / NF)', 'normalmente aberta / fechada', 'Le by-pass est normalement fermé.'),
    ('cadenassée ouverte / fermée', 'bloqueada aberta / fechada', 'Vanne cadenassée fermée : on n\'y touche pas.'),
]

V['supports'] = [
    ('le support', 'suporte de tubagem', 'Le numéro du support est sur l\'iso.'),
    ('le patin', 'sapata', 'Soude le patin sous le tube.'),
    ('le guide', 'guia', 'Le guide empêche le déplacement latéral.'),
    ('le point fixe', 'ponto fixo', 'Le point fixe bloque le tube dans toutes les directions.'),
    ('l\'appui glissant', 'apoio deslizante', 'Laisse l\'appui glisser librement.'),
    ('l\'étrier en U / le boulon en U', 'abraçadeira em U (U-bolt)', 'Pose l\'étrier sans serrer.'),
    ('le collier', 'abraçadeira', 'Collier avec caoutchouc pour l\'inox.'),
    ('la suspente / la tige de suspension', 'pendural / tirante', 'Règle la suspente à la bonne hauteur.'),
    ('le support à ressort', 'suporte de mola', 'Enlève le blocage du ressort après l\'épreuve.'),
    ('le tourillon / la béquille', 'apoio de tubo soldado (trunnion)', 'Une béquille sous le coude.'),
    ('la platine', 'placa de base', 'Fixe la platine avec quatre chevilles.'),
    ('le rail perforé (type Unistrut)', 'calha perfurada', 'Coupe le rail à 600 mm.'),
    ('la tige filetée', 'varão roscado', 'Tige filetée M10 pour les petites lignes.'),
    ('la pince de poutre', 'grampo de viga', 'Pinces de poutre : pas de soudure sur la charpente.'),
    ('la cale', 'calço', 'Mets une cale pour avoir la bonne pente.'),
    ('la plaque de renfort / d\'usure', 'chapa de reforço / desgaste', 'Une plaque d\'usure entre le tube et la poutre.'),
    ('la cale isolante (inox/acier)', 'separador isolante (inox/carbono)', 'Une cale isolante entre le tube inox et la charpente.'),
]

V['t_measure'] = [
    ('le mètre ruban', 'fita métrica', 'Tiens le bout du mètre, s\'il te plaît.'),
    ('le mètre pliant', 'metro articulado', 'Passe-moi le mètre pliant.'),
    ('l\'équerre', 'esquadro', 'Vérifie avec l\'équerre.'),
    ('le niveau à bulle', 'nível de bolha', 'Pose le niveau sur la bride.'),
    ('le niveau laser', 'nível laser', 'Installe le laser à un mètre.'),
    ('le fil à plomb', 'fio de prumo', 'Descends un fil à plomb depuis l\'axe.'),
    ('la bande de traçage', 'fita de traçagem (enrolar ao tubo)', 'Utilise la bande de traçage pour une coupe d\'équerre.'),
    ('le trouve-centre', 'localizador de centro', 'Trouve le haut du tube avec le trouve-centre.'),
    ('la craie de traceur / la stéatite', 'giz de esteatite', 'Marque à la craie, pas à la pointe à tracer.'),
    ('le marqueur peinture', 'marcador de tinta', 'Marqueur sans chlore sur l\'inox.'),
    ('le pied à coulisse', 'paquímetro', 'Mesure l\'épaisseur au pied à coulisse.'),
    ('la jauge de soudure (hi-lo)', 'calibre de soldadura (hi-lo)', 'Contrôle le désalignement avec la jauge.'),
    ('la jauge d\'épaisseur (cales)', 'apalpa-folgas', 'Le jeu fait 2 mm à la jauge.'),
]

V['t_cut'] = [
    ('la meuleuse', 'rebarbadora', 'Remets le carter sur la meuleuse.'),
    ('le disque à tronçonner', 'disco de corte', 'Disque à tronçonner fin pour l\'inox.'),
    ('le disque à meuler / à ébarber', 'disco de desbaste', 'Disque à ébarber pour enlever le point.'),
    ('le disque à lamelles', 'disco de lamelas', 'Finis au disque à lamelles grain 120.'),
    ('la brosse métallique inox', 'escova de aço (só inox)', 'La brosse inox, celle avec le ruban bleu.'),
    ('la scie à ruban', 'serrote de fita', 'Coupe à la scie à ruban pour un bout d\'équerre.'),
    ('le coupe-tube', 'corta-tubos', 'Coupe-tube pour le petit tube.'),
    ('la scie orbitale', 'serra orbital (corte a frio)', 'Scie orbitale pour le tube alimentaire.'),
    ('la chanfreineuse', 'máquina de biselar', 'Chanfreine à la machine, 37,5 degrés.'),
    ('l\'ébavureur / la lime', 'rebarbador / lima', 'Ébavure l\'intérieur après la coupe.'),
    ('le découpeur plasma', 'corte plasma', 'Plasma pour la tôle, pas pour le tube alimentaire.'),
    ('la perceuse / la perceuse magnétique', 'berbequim / berbequim magnético', 'Perceuse magnétique pour les trous dans la poutre.'),
    ('la scie cloche', 'serra craniana', 'Scie cloche de 22 mm pour le piquage.'),
]

V['t_lift'] = [
    ('le palan à chaîne', 'diferencial / talha de corrente', 'Accroche le palan à la poutre.'),
    ('le palan à levier / le tire-fort', 'talha de alavanca / tirfor', 'Tire-le avec le tire-fort.'),
    ('l\'élingue (ronde)', 'cinta (tubular)', 'Élingue ronde, pas de chaîne, sur l\'inox.'),
    ('la manille', 'manilha', 'Vérifie la CMU de la manille.'),
    ('la CMU', 'carga máxima de utilização', 'La CMU est d\'une tonne.'),
    ('le chevalet / la servante à rouleaux', 'cavalete / cavalete de rolos', 'Pose le tube sur les servantes à rouleaux.'),
    ('l\'étau à tube', 'torno de tubo', 'Tiens-le dans l\'étau à tube.'),
    ('le transpalette / le chariot élévateur', 'porta-paletes / empilhador', 'Le chariot va amener les spools.'),
    ('la corde de guidage', 'cabo-guia', 'Une corde de guidage pour contrôler la charge.'),
    ('l\'échafaudage / la fiche d\'échafaudage', 'andaime / etiqueta do andaime', 'Regarde la fiche : vert, c\'est bon.'),
    ('la nacelle (PEMP)', 'plataforma elevatória', 'Il nous faut une nacelle ciseaux pour la partie haute.'),
    ('l\'échelle / l\'escabeau', 'escada / escadote', 'L\'échelle sert à accéder, pas à travailler.'),
]

V['t_weld'] = [
    ('la torche TIG', 'tocha TIG', 'La torche TIG est refroidie à l\'eau.'),
    ('l\'électrode de tungstène', 'elétrodo de tungsténio', 'Affûte le tungstène.'),
    ('la baguette / le fil d\'apport', 'vareta / arame de adição', 'Baguette 316L.'),
    ('la bouteille d\'argon', 'garrafa de árgon', 'La bouteille d\'argon est presque vide.'),
    ('le détendeur / le débitmètre', 'redutor / caudalímetro', 'Règle le débitmètre à 10 litres par minute.'),
    ('le tuyau de protection envers', 'mangueira de purga', 'Branche le tuyau sur le bouchon.'),
    ('le bouchon de purge / le ballon', 'tampão de purga', 'Les bouchons à 200 mm de chaque côté.'),
    ('le papier soluble', 'papel de purga solúvel', 'Papier soluble là où on ne peut pas récupérer le bouchon.'),
    ('le ruban aluminium', 'fita de alumínio (purga)', 'Ferme le jeu avec du ruban alu.'),
    ('l\'analyseur d\'oxygène / l\'oxymètre', 'analisador de oxigénio', 'On soude quand l\'O₂ est sous 50 ppm.'),
    ('le clamp d\'accostage', 'grampo de alinhamento', 'Utilise le clamp pour accoster.'),
    ('le poste à souder', 'máquina de soldar', 'Mets le poste en TIG.'),
    ('la pince de masse', 'garra de massa', 'Mets la masse près du joint.'),
    ('la couverture anti-feu', 'manta ignífuga', 'Couvre les câbles avec une couverture anti-feu.'),
    ('l\'étuve / le carquois', 'estufa / termo de elétrodos', 'Garde les électrodes basiques dans le carquois.'),
]

V['verbs'] = [
    ('mesurer', 'medir', 'Mesure deux fois, coupe une fois.'),
    ('tracer', 'marcar / traçar', 'Trace la coupe tout autour.'),
    ('couper / tronçonner', 'cortar', 'Coupe 5 mm plus long et meule à la cote.'),
    ('chanfreiner', 'biselar', 'Chanfreine les deux bouts.'),
    ('ébavurer', 'retirar rebarba', 'Ébavure l\'arête intérieure.'),
    ('nettoyer / dégraisser', 'limpar / desengordurar', 'Dégraisse à l\'acétone avant de souder.'),
    ('accoster / présenter', 'montar / ajustar (para soldar)', 'Accoste le coude et appelle le soudeur.'),
    ('pointer', 'pontear', 'Mets quatre points : à 12, 3, 6 et 9 heures.'),
    ('aligner', 'alinhar', 'Aligne les deux brides.'),
    ('mettre de niveau / d\'aplomb', 'nivelar / aprumar', 'Mets le tube de niveau avant de pointer le support.'),
    ('inerter / protéger à l\'envers', 'purgar (com gás)', 'Inerte cinq minutes avant de commencer.'),
    ('souder / terminer la soudure', 'soldar / completar a soldadura', 'Termine la soudure après le contrôle de l\'accostage.'),
    ('meuler / araser', 'esmerilar / esmerilar rente', 'Arase la passe de finition.'),
    ('décaper / passiver', 'decapar / passivar', 'Décape les soudures à l\'extérieur.'),
    ('boulonner / serrer au couple', 'aparafusar / apertar ao binário', 'Boulonne la bride et serre au couple.'),
    ('poser / installer', 'montar / instalar', 'Pose le spool sur les supports.'),
    ('raccorder', 'ligar (a uma linha)', 'On se raccorde sur la ligne existante lundi.'),
    ('démonter / déposer', 'desmontar / retirar', 'Dépose l\'ancienne vanne.'),
    ('rincer / souffler', 'lavar / soprar', 'Rince la ligne avant l\'épreuve.'),
    ('éprouver', 'ensaiar à pressão', 'On éprouve à 1,5 fois la pression de calcul.'),
    ('repérer / étiqueter', 'identificar / etiquetar', 'Repère chaque spool avec son numéro.'),
    ('boucher / obturer', 'tamponar / tapar', 'Bouche les extrémités le soir.'),
]

V['weld'] = [
    ('le soudage TIG (141)', 'soldadura TIG', 'Racine et deuxième passe en TIG.'),
    ('le soudage MIG / MAG (131 / 135)', 'soldadura MIG / MAG', 'Remplissage et finition en MAG sur l\'acier.'),
    ('le soudage à l\'électrode enrobée (111)', 'elétrodo revestido', 'Électrode enrobée pour les supports.'),
    ('le fil fourré (136)', 'fio fluxado', 'Le fil fourré va plus vite sur l\'acier épais.'),
    ('la préparation du joint', 'preparação da junta', 'Préparation selon le DMOS.'),
    ('l\'angle de chanfrein', 'ângulo do chanfro', 'Chanfrein à 37,5°, angle d\'ouverture 75°.'),
    ('le talon', 'talão (face da raiz)', 'Talon de 1 à 1,5 mm.'),
    ('l\'écartement / le jeu à la racine', 'abertura (folga) da raiz', 'Écartement de 2,5 mm.'),
    ('la passe de racine', 'passe de raiz', 'La racine se fait avec protection envers.'),
    ('la deuxième passe (passe à chaud)', 'segundo passe (passe quente)', 'Deuxième passe juste après la racine.'),
    ('les passes de remplissage', 'passes de enchimento', 'Deux passes de remplissage sur cette épaisseur.'),
    ('la passe de finition', 'passe de acabamento', 'La finition doit dépasser de 1 à 3 mm.'),
    ('la surépaisseur', 'sobre-espessura', 'Trop de surépaisseur : meule-la.'),
    ('la température entre passes', 'temperatura entre passes', '150 °C maximum entre passes sur l\'inox.'),
    ('l\'énergie de soudage', 'entrega térmica', 'Énergie faible sur le duplex.'),
    ('la position de soudage (PA, PC, PH, H-L045)', 'posição de soldadura', 'Il est qualifié en H-L045 : toutes positions.'),
    ('la qualification du soudeur', 'qualificação do soldador', 'Montre ta qualification au contrôleur.'),
    ('le poinçon du soudeur', 'punção / número do soldador', 'Marque le poinçon à côté de la soudure.'),
    ('la soudure d\'angle', 'soldadura de ângulo', 'Soudure d\'angle de 6 mm sur le patin.'),
    ('la soudure d\'étanchéité', 'soldadura de vedação', 'Soudure d\'étanchéité sur le bouchon fileté.'),
    ('la soudure atelier / chantier', 'soldadura de oficina / de campo', 'C\'est une soudure chantier, numéro SC-07.'),
    ('la soudure d\'ajustage (surlongueur)', 'soldadura de campo com sobrecomprimento', 'Laisse 100 mm de surlongueur à recouper sur place.'),
    ('la soudure de fermeture (non éprouvée)', 'soldadura de fecho (sem ensaio hidráulico)', 'La soudure de fermeture est radiographiée à 100 %.'),
]

V['defects'] = [
    ('les soufflures / la porosité', 'porosidade', 'Soufflures : vérifie le débit de gaz et le vent.'),
    ('le manque de fusion (collage)', 'falta de fusão', 'Collage sur le bord du chanfrein.'),
    ('le manque de pénétration', 'falta de penetração', 'Manque de pénétration à la racine.'),
    ('l\'excès de pénétration', 'excesso de penetração', 'Excès de pénétration dans le tube.'),
    ('la retassure / la concavité à la racine', 'concavidade da raiz', 'Concavité à la racine à 12 heures.'),
    ('le caniveau', 'mordedura', 'Caniveau sur la finition : à reprendre.'),
    ('le percement', 'perfuração (queimado)', 'Percement : trop de chaleur.'),
    ('la fissure', 'fissura', 'Une fissure, on coupe, sans discuter.'),
    ('la fissure de cratère', 'fissura de cratera', 'Remplis le cratère pour éviter les fissures.'),
    ('l\'inclusion de laitier', 'inclusão de escória', 'Inclusion de laitier entre deux passes.'),
    ('l\'inclusion de tungstène', 'inclusão de tungsténio', 'Il a touché avec le tungstène : inclusion.'),
    ('le défaut d\'alignement (dénivellation)', 'desalinhamento (degrau)', 'Dénivellation 1 mm maximum en alimentaire.'),
    ('les projections', 'salpicos', 'Enlève les projections.'),
    ('le coup d\'arc / l\'amorçage accidentel', 'marca de arco acidental', 'Pas d\'amorçage sur le tube.'),
    ('la réparation / la découpe', 'reparação / cortar a soldadura', 'On découpe et on refait la soudure.'),
]

V['ndt'] = [
    ('le CND (contrôle non destructif)', 'ensaios não destrutivos', 'CND à 10 % sur cette ligne.'),
    ('l\'examen visuel (VT)', 'inspeção visual', 'Toutes les soudures ont un examen visuel.'),
    ('le ressuage (PT)', 'líquidos penetrantes', 'Ressuage sur les soudures d\'angle inox.'),
    ('la magnétoscopie (MT)', 'partículas magnéticas', 'La magnétoscopie ne marche que sur l\'acier.'),
    ('la radiographie (RT)', 'radiografia', 'Radio cette nuit : personne dans la zone.'),
    ('les ultrasons (UT)', 'ultrassons', 'Ultrasons sur la forte épaisseur.'),
    ('accepté / refusé', 'aceite / rejeitada', 'La soudure 12 est refusée.'),
    ('les critères d\'acceptation', 'critérios de aceitação', 'Critères selon l\'EN ISO 5817 niveau B.'),
    ('le balisage radio', 'barreira de radiação', 'Ne franchis jamais le balisage radio.'),
    ('la mesure de ferrite', 'medição de ferrite', 'Mesure de ferrite sur les soudures duplex.'),
]

V['install'] = [
    ('le montage', 'montagem em obra', 'Le montage commence après la charpente.'),
    ('l\'accostage', 'montagem / pré-ajuste', 'Le contrôleur veut voir l\'accostage.'),
    ('le point de raccordement', 'ponto de ligação', 'Point de raccordement PR-05.'),
    ('le travail par point chaud', 'trabalho a quente', 'Meuler, c\'est un travail par point chaud.'),
    ('la coupe à froid', 'corte a frio', 'Coupe à froid uniquement : la ligne contenait des hydrocarbures.'),
    ('la consignation', 'consignação (isolamento do processo)', 'La consignation est faite par l\'exploitation.'),
    ('vidangé et dégazé', 'drenado e desgaseificado', 'La ligne est vidangée et dégazée ?'),
    ('la précontrainte à froid', 'pré-esforço a frio', 'Pas de précontrainte sauf si le plan le dit.'),
    ('l\'interférence', 'interferência (choque)', 'Il y a une interférence avec le chemin de câbles.'),
    ('le dégagement / l\'espace libre', 'folga / distância livre', 'Laisse 50 mm pour le calorifuge.'),
    ('le dévoiement', 'desvio (deslocamento paralelo)', 'Fais un dévoiement de 200 mm pour passer la poutre.'),
    ('le dévoiement dans deux plans', 'desvio em dois planos', 'C\'est un dévoiement dans deux plans.'),
    ('l\'encombrement (cote axe-face)', 'cota de centro à face (curva)', 'L\'encombrement d\'un coude 2 pouces grand rayon fait 76 mm.'),
    ('la longueur de coupe', 'comprimento de corte', 'Longueur de coupe = entraxe moins encombrements moins jeux.'),
    ('l\'évent / la vidange', 'purgador de ar / dreno', 'Évent au point haut, vidange au point bas.'),
    ('le point haut / le point bas', 'ponto alto / ponto baixo', 'Mets un évent au point haut.'),
    ('le calorifuge / la tôle de finition', 'isolamento térmico / revestimento', 'Calorifuge après l\'épreuve.'),
    ('le traçage électrique', 'traçagem térmica', 'Laisse de la place pour le traçage.'),
]

V['testing'] = [
    ('l\'épreuve hydraulique', 'ensaio hidráulico', 'Épreuve à 24 bar pendant une heure.'),
    ('l\'épreuve pneumatique', 'ensaio pneumático', 'Épreuve pneumatique seulement avec autorisation spéciale.'),
    ('l\'essai d\'étanchéité', 'ensaio de estanquidade', 'Essai d\'étanchéité à l\'eau savonneuse.'),
    ('la pression d\'épreuve / de calcul', 'pressão de ensaio / de cálculo', 'La pression d\'épreuve est de 1,43 fois la pression de calcul.'),
    ('le palier', 'patamar (de pressão)', 'Palier de 30 minutes, sans chute de pression.'),
    ('la chute de pression', 'queda de pressão', 'On a une chute de pression : cherche la fuite.'),
    ('le manomètre étalonné', 'manómetro calibrado', 'Deux manomètres étalonnés.'),
    ('le disque d\'épreuve', 'flange cega de ensaio', 'Pose un disque d\'épreuve à la pompe.'),
    ('remplir / mettre en pression / dépressuriser', 'encher / pressurizar / despressurizar', 'Dépressurise doucement.'),
    ('le rinçage / le soufflage', 'lavagem / sopragem', 'Rinçage jusqu\'à ce que l\'eau soit propre.'),
    ('le remontage', 'reposição das peças retiradas', 'Remontage : on remet la vanne de régulation.'),
    ('les réserves A / B', 'pendentes tipo A / B', 'Les réserves A doivent être levées avant la mise en service.'),
    ('la visite de ligne', 'inspeção percorrendo a linha', 'Visite de ligne avec le client demain à neuf heures.'),
    ('la fin de montage', 'conclusão mecânica', 'Fin de montage à la fin du mois.'),
    ('la réception', 'entrega ao cliente', 'Réception du réseau 4 vendredi.'),
    ('la mise en service', 'comissionamento / arranque', 'La mise en service commence la semaine prochaine.'),
]

V['safety'] = [
    ('l\'accueil sécurité', 'acolhimento de segurança', 'Tout le monde passe à l\'accueil sécurité.'),
    ('le quart d\'heure sécurité', 'conversa de segurança (início de turno)', 'Quart d\'heure sécurité à sept heures au bungalow.'),
    ('l\'analyse de risques au poste', 'análise de riscos de último minuto', 'Fais ton analyse de risques avant de commencer.'),
    ('le plan de prévention', 'plano de prevenção (empresa exterior)', 'Le plan de prévention est signé avec le client.'),
    ('le permis de feu', 'autorização de trabalho a quente', 'Le permis de feu expire à 17 h.'),
    ('la consignation / la déconsignation', 'consignação / desconsignação', 'Mets ton propre cadenas sur la consignation.'),
    ('la mesure de gaz / le détecteur 4 gaz', 'medição de gases / detetor', 'Mesure de gaz toutes les deux heures.'),
    ('l\'espace confiné', 'espaço confinado', 'La cuve est un espace confiné : permis et surveillant.'),
    ('le travail en hauteur', 'trabalho em altura', 'Travail en hauteur : harnais obligatoire.'),
    ('le harnais / la longe', 'arnês / linha de vida', 'Accroche ta longe au-dessus de ta tête.'),
    ('le balisage / la rubalise', 'barreira / fita de sinalização', 'Mets de la rubalise autour de la zone.'),
    ('l\'ordre et la propreté', 'arrumação e limpeza', 'Pas de câbles dans le passage.'),
    ('le presque-accident', 'quase acidente', 'Déclare le presque-accident, même sans blessé.'),
    ('l\'accident du travail (AT)', 'acidente de trabalho', 'Tout accident doit être déclaré.'),
    ('les premiers secours / le SST', 'primeiros socorros / socorrista', 'Où est la trousse de secours ?'),
    ('le droit de retrait', 'direito de recusar trabalho perigoso', 'En cas de danger grave, j\'ai le droit de retrait.'),
    ('l\'extincteur', 'extintor', 'Mets un extincteur à côté du soudeur.'),
    ('la douche de sécurité / le rince-œil', 'chuveiro / lava-olhos de emergência', 'Le rince-œil est à côté de la pompe.'),
    ('l\'alarme / l\'évacuation', 'alarme / evacuação', 'Alarme continue : on évacue.'),
    ('le VCA (Belgique)', 'certificado de segurança VCA', 'En Belgique, on te demandera ton VCA.'),
]

V['ppe'] = [
    ('les EPI', 'EPI (equipamento de proteção individual)', 'EPI complets sur le chantier.'),
    ('le casque (à jugulaire)', 'capacete (com francalete)', 'Casque avec jugulaire.'),
    ('les lunettes de protection', 'óculos de proteção', 'Lunettes en permanence.'),
    ('l\'écran facial', 'viseira', 'Écran facial pour meuler.'),
    ('le masque de soudeur', 'máscara de soldar', 'Masque de soudeur à teinte automatique.'),
    ('les bouchons d\'oreille / le casque antibruit', 'tampões / proteção auditiva', 'Bouchons dans la salle des compresseurs.'),
    ('les gants anti-coupure', 'luvas anticorte', 'Gants anti-coupure pour la tôle.'),
    ('les chaussures de sécurité (S3)', 'botas de segurança (S3)', 'Chaussures S3 obligatoires.'),
    ('la combinaison / les vêtements ignifugés', 'fato-macaco / roupa ignífuga', 'Combinaison ignifugée en zone process.'),
    ('le gilet haute visibilité', 'colete refletor', 'Gilet haute visibilité à l\'extérieur.'),
    ('le masque FFP3', 'máscara respiratória FFP3', 'Masque FFP3 pour meuler l\'inox.'),
    ('l\'aspiration des fumées', 'aspiração de fumos', 'Aspiration des fumées : les fumées d\'inox contiennent du chrome.'),
]

V['problems'] = [
    ('ça ne rentre pas', 'não encaixa / não dá', 'Le spool ne rentre pas : il manque 20 mm.'),
    ('trop long / trop court', 'comprido / curto demais', 'Il est trop long de 15 mm.'),
    ('pas de niveau / pas d\'aplomb', 'desnivelado / fora de prumo', 'La ligne n\'est pas de niveau.'),
    ('pas d\'équerre', 'fora de esquadria', 'La bride n\'est pas d\'équerre, 2 mm.'),
    ('la mauvaise matière', 'material errado', 'C\'est la mauvaise matière : du 304 au lieu du 316L.'),
    ('manquant', 'em falta', 'Il manque deux joints.'),
    ('abîmé / endommagé', 'danificado', 'La portée de joint est abîmée.'),
    ('l\'accès bloqué', 'acesso bloqueado', 'L\'accès est bloqué par l\'échafaudage.'),
    ('en attente / suspendu', 'em espera / parado', 'Cette ligne est en attente du nouvel indice.'),
    ('le retard', 'atraso', 'On aura deux heures de retard.'),
    ('la reprise', 'retrabalho', 'C\'est une reprise, pas notre erreur.'),
    ('la solution provisoire', 'solução provisória', 'On peut faire une solution provisoire ?'),
    ('la dérogation / l\'écart', 'desvio ao projeto (autorizado)', 'Il faut une dérogation pour cette modification.'),
    ('la rupture de stock', 'falta de material em armazém', 'Rupture de stock sur les coudes 2 pouces.'),
]


ART = re.compile(r"^(le |la |les |l'|l’)", re.I)


def _row(e, p, x):
    return f'<tr><td>{html.escape(e)}</td><td>{html.escape(p)}</td><td>{html.escape(x)}</td></tr>'


def table(keys):
    rows = ''
    for k in keys.split(','):
        rows += ''.join(_row(*t) for t in V[k])
    return f'<table class="t vt"><tr><th>Français</th><th>Português</th><th>Exemple sur le chantier</th></tr>{rows}</table>'


def _key(e):
    import unicodedata
    s = ART.sub('', e.lower()).lstrip('(«" ')
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')


def all_terms():
    seen, out = set(), []
    for k in V:
        for e, p, _ in V[k]:
            if e.lower() not in seen:
                seen.add(e.lower())
                out.append((e, p))
    return sorted(out, key=lambda t: _key(t[0]))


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
