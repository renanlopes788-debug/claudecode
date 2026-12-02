# ORBE — Briefing do projeto

> Documento de contexto para quem vai orientar, planejar ou construir a plataforma ORBE.
> Versão 1.0 · dezembro de 2026 · Estado: MVP funcional em desenvolvimento.

---

## 1. Resumo em uma frase

A ORBE ensina línguas a profissionais de soldadura, tubulação industrial, caldeiraria e serralharia, transforma a experiência e as fotos de obra de cada um em um CV profissional automático, conecta-os a empresas cadastradas e oferece materiais técnicos, tudo com um único login individual.

**Ofícios no lançamento:** soldadores, tubistas, caldeireiros e serralheiros. A plataforma é desenhada para receber outros ofícios técnicos mais tarde, sem reescrever o produto: cada ofício traz o seu vocabulário, competências, campos de perfil, critérios de matching e materiais.

## 2. Quem está por trás

A **ORBE** é uma empresa de metalomecânica altamente especializada, sediada em Portugal, que une tecnologia e mão de obra técnica qualificada. A plataforma nasce do conhecimento interno da obra (isométricos, paradas programadas, inspeções) e de uma falha de mercado: não existe uma ponte séria entre profissionais qualificados e as empresas que precisam deles, sobretudo entre países e línguas diferentes.

## 3. O problema

| Para o profissional | Para a empresa |
| --- | --- |
| Domina o ofício mas não a língua do país onde está o trabalho (inglês, francês). | Precisa de soldadores, tubistas, caldeireiros e serralheiros qualificados com rapidez, muitas vezes para paradas de curta duração. |
| Não tem um CV apresentável, e a experiência real (juntas, posições, normas, materiais) não aparece em CVs genéricos. | Recebe CVs genéricos que não mostram processos, posições, certificações válidas nem obra feita. |
| Depende de intermediários pouco transparentes, às vezes abusivos (cobrança de taxas, promessas falsas). | Não tem como verificar rapidamente certificações e validade. |
| Perde oportunidades porque as certificações expiram sem aviso. | Gasta tempo com triagem manual. |

## 4. A proposta de valor

1. **Línguas técnicas** de A1 a B2 (inglês e francês no lançamento) focadas na linguagem da obra.
2. **CV automático** em PT, EN e FR, gerado a partir do perfil e do portfólio de fotos, e adaptado a cada empresa ou vaga.
3. **Ligação a empresas**: correspondência (matching) explicável e envio do CV com consentimento explícito, com controle total do profissional.
4. **Acompanhamento humano**: a equipe de RH da ORBE contata empresas, acompanha respostas e registra contratações.
5. **Biblioteca técnica**: manuais, tabelas, checklists, glossário EN-PT-FR, modelos e ferramentas (calculadora de comprimento de corte, esboço isométrico).

Diferenciais: foco técnico nos ofícios da metalomecânica (não é um "LinkedIn genérico"), automação com controle do usuário, acompanhamento humano, rede qualificada e privacidade desde a concepção.

## 5. Públicos e perfis de usuário

| Perfil | Quem é | O que precisa |
| --- | --- | --- |
| **Profissional / estudante** | Soldador, tubista, caldeireiro e serralheiro no lançamento; outros ofícios técnicos numa fase seguinte. Frequentemente migrante (Brasil, Portugal, PALOP, Leste europeu), trabalha em obra, usa sobretudo o celular, às vezes com conexão fraca. Literacia digital variável. | Aprender a língua do trabalho, ter um CV bom sem esforço, encontrar trabalho sério, saber o que foi enviado a quem. |
| **Empresa** | Empreiteiros, montadoras, metalomecânicas, serralharias e construção metálica, oficinas de pré-fabricação, empresas de manutenção industrial (oil & gas, química, energia, petroquímica), na UE e fora dela. | Encontrar profissionais certificados, ver obra real, responder rápido. |
| **Equipe de RH da ORBE (staff)** | Recrutadores internos. | CRM de empresas, pipeline, notas, tarefas, modelos de contato, envios em nome dos profissionais, registro de colocações, moderação de conteúdo. |
| **Administrador** | Equipe técnica/gestão da ORBE. | Usuários e funções, línguas, materiais, configurações, auditoria, indicadores. |

**Atenção ao público vulnerável:** trabalhadores migrantes são alvo frequente de fraudes de emprego, cobranças ilegais e tráfico laboral. A plataforma tem de ser desenhada para protegê-los (empresas verificadas, nunca cobrar taxas de colocação ao trabalhador, botão de denúncia, comunicação clara).

## 6. Funcionalidades (escopo do produto)

### 6.1 Site público
Site editorial e de alto padrão visual (não pode parecer template gerado por IA): cabeçalho minimalista com troca PT/EN/FR, hero cinematográfico, apresentação da ORBE, portfólio de obra, serviços, diferenciais, contato com CTA para profissionais e empresas, rodapé com newsletter. Animações sutis (GSAP), respeitando `prefers-reduced-motion`, responsivo e rápido.

### 6.2 Contas individuais
- Login próprio por pessoa (email + senha), verificação de email, recuperação de senha, 2FA opcional (obrigatório para staff).
- Logins separados para empresas e staff, com permissões por função.
- Painel privado: progresso, completude do perfil, candidaturas/envios, mensagens/notificações, materiais salvos.
- Privacidade: consentimentos claros, exportação de dados e exclusão de conta a pedido (RGPD/UE-Portugal e LGPD/Brasil).

### 6.3 Plataforma de línguas
- Inglês e francês no lançamento; arquitetura pronta para novas línguas sem mudar código (pacotes de conteúdo).
- Conteúdo por ofício: vocabulário de soldadura (processos, posições, consumíveis, defeitos), tubulação (tubos, acessórios, válvulas, flanges), caldeiraria (chapa, reservatórios, traçagem) e serralharia (perfis, estruturas metálicas, caixilharia, corte e dobra), mais ferramentas e segurança, leitura de desenhos e especificações, leitura de cotas em voz alta, relatórios diários, conversas de segurança, entrevistas, conversas de trabalho.
- Trilha A1–B2, lições curtas, glossário ilustrado com áudio, exercícios e quizzes, flashcards com repetição espaçada, prática oral com gravação, progresso, sequências (streaks) e certificados.
- O nível e os cursos concluídos alimentam automaticamente o perfil e o CV.

### 6.4 Intermediação profissional-empresa (negócio central)
**a) Perfil profissional:** dados pessoais, ofício (soldador, tubista, caldeireiro ou serralheiro; pode ter mais de um), anos de experiência, histórico, materiais (aço carbono, inox, cromo-molibdênio…), diâmetros, processos e posições de soldagem (SMAW, GTAW, 6G…), normas (ASME B31.3, B16.5…), certificações com validade, línguas e nível, disponibilidade, mobilidade (países, viagens, mudança), pretensão salarial (opcional), documentos. **Portfólio de fotos** com título, descrição, material, tamanho, local e data; compressão automática, marca d'água opcional, controle de privacidade.

**b) CV automático:** PDF e versão web em PT/EN/FR, vários modelos no estilo editorial da ORBE, seleção e ordenação automática das experiências e fotos mais relevantes para cada empresa/vaga, versões adaptadas e pontuação de completude com sugestões.

**c) Matching e envio automatizado:** empresas cadastram perfil e necessidades; matching por ofício, competências, certificações, localização e disponibilidade; envio automático do CV às empresas compatíveis **com consentimento prévio**, controles claros (escolher empresas ou setores, pausar, parar, ver exatamente o que foi enviado e quando), link seguro para o perfil completo; boas práticas de entregabilidade, link de descadastro, limites de envio, nada de spam, trilha de auditoria completa.

**d) Fluxo da equipe de RH:** CRM com empresas, status, notas, tarefas, lembretes, modelos de contato e pipeline (novo › contatado › interessado › entrevista › contratado); contato proativo em nome dos profissionais; visibilidade de quem foi enviado a quem e do resultado; notificações ao profissional quando a empresa vê o CV, mostra interesse ou pede entrevista.

### 6.5 Biblioteca de arquivos e materiais
Materiais por ofício. Manuais e e-books (incluindo *"Industrial Piping and Boilermaking: A Technical Reference Handbook"*), tabelas rápidas (dimensões e schedules de tubos, classes e parafusos de flanges, take-offs, símbolos de soldadura, perfis metálicos, abreviações, conversões), checklists, glossário EN-PT-FR, modelos (relatório diário, RFI, CV), vídeos e documentos de curso. Organização por categoria e nível, busca, favoritos, download em PDF, níveis de acesso (gratuito para cadastrados, premium, por curso), upload e controle de versões pelo admin, estatísticas de uso. Ferramentas: esboço isométrico e calculadora de comprimento de corte (cota de centro menos take-offs e folgas; LR 90 = 38,1 × NPS, LR 45 = 15,9 × NPS, 90 + 45 = 54 × NPS) com conversão pés-polegadas ↔ mm.

### 6.6 Analytics para administração
Cadastros, conclusão de cursos, CVs gerados, envios, respostas das empresas, colocações.

## 7. Requisitos não funcionais

- **Mobile-first**, responsivo, rápido em conexões fracas (metas: LCP < 2,5 s em 4G, CLS < 0,05, INP < 200 ms).
- **Segurança:** senhas com hash forte, HTTPS, controle de acesso por função, rate limiting, armazenamento seguro de arquivos, antivírus nos uploads, backups.
- **Escalável:** serviços separados (ou módulos bem isolados) para autenticação, aprendizagem, matching e envio de email.
- **Acessibilidade:** WCAG 2.2 AA (teclado, contraste, HTML semântico, textos alternativos).
- **i18n:** interface PT/EN no mínimo (o site já tem PT/EN/FR); conteúdo de aprendizagem em pacotes de língua.
- **Privacidade:** RGPD (UE/Portugal) e LGPD (Brasil) desde a concepção.

## 8. Marca e direção visual

- Nome: **ORBE**. Logo: anel circular fino azul-marinho com reflexo azul suave no canto superior esquerdo, envolvendo a palavra "ORBE" em sans-serif geométrica, leve e arredondada, com espaçamento largo. Usar exatamente como fornecido; nunca distorcer, recolorir nem aplicar efeitos. O motivo do anel aparece em indicadores de progresso e detalhes.
- Paleta: preto, bege, branco e tons naturais (pedra, areia, cinza quente, terra). Azul-marinho (~#0B1F44) só como acento muito contido. Nada de gradientes "de IA", neon ou roxo-azul.
- Tipografia editorial: serifada de alto contraste nos títulos (Fraunces), sans-serif refinada no texto (Inter Tight).
- Fotografia industrial realista, tons quentes e levemente dessaturados.
- Composições assimétricas, muito espaço em branco, números e legendas grandes; nada de grades de cards simétricas ou clichês de SaaS.

## 9. Mercados, idiomas e enquadramento legal (a validar com advogado)

- Sede em Portugal; profissionais de Portugal, Brasil e outros países; empresas na UE (Portugal, França, Bélgica, Países Baixos, Alemanha, Espanha) e fora dela.
- **Proteção de dados:** RGPD (UE), Lei 58/2019 (Portugal), LGPD (Brasil). Matching e envio automático = perfilagem: avaliar RGPD art. 22 e LGPD art. 20 (direito de revisão de decisões automatizadas) e fazer uma AIPD/DPIA.
- **Regulamento Europeu de IA (AI Act):** sistemas usados para filtrar candidaturas ou avaliar candidatos estão na lista de alto risco (Anexo III, emprego). Verificar se o matching se enquadra como "sistema de IA" e o calendário de obrigações em vigor.
- **Atividade de colocação:** em Portugal, a intermediação na colocação de trabalhadores pode exigir licença de agência privada de colocação (DL 260/2009 e alterações). A Convenção 181 da OIT proíbe cobrar taxas de colocação aos trabalhadores. Isso afeta o modelo de negócio.
- **Destacamento de trabalhadores** na UE (Diretiva 96/71/CE, revista pela 2018/957) quando a ORBE ou as empresas enviarem pessoas a outro país.
- **Email comercial:** ePrivacy / Lei 41/2004 (PT); B2B com interesse legítimo e opt-out claro.
- **Consumidor e termos:** termos de uso, política de privacidade e cookies em PT, EN e FR.

## 10. Modelo de negócio (hipóteses para discutir)

- Profissionais: cadastro, perfil, CV e envio **gratuitos** (necessário pela regra de não cobrar taxas de colocação). Cursos de língua: base gratuita + premium (certificados, conteúdo avançado), a validar juridicamente.
- Empresas: cadastro gratuito; planos pagos para acesso a perfis, vagas destacadas, volume de envios, ou fee por contratação (success fee).
- Serviços da ORBE como empresa de metalomecânica: equipes próprias formadas pela plataforma.
- B2B/B2G: formação linguística para empresas, centros de formação, programas de emprego.

## 11. Indicadores de sucesso

Cadastros de profissionais e empresas; completude média do perfil; lições concluídas e certificados emitidos; CVs gerados; envios; taxa de visualização e de resposta das empresas; entrevistas; **colocações**; retenção (D30); NPS; zero incidentes de segurança; tempo de resposta a pedidos de titulares de dados.

## 12. Estado atual (dezembro de 2026)

Repositório `renanlopes788-debug/claudecode`, branch `claude/practical-noether-x0mt4v`, pasta `orbe/`.

**Já existe e funciona (MVP):**
- Site público completo (React + Vite + GSAP, PT/EN/FR, 8 seções, imagens otimizadas AVIF/WebP).
- Aplicação para os 4 perfis com design system próprio.
- API Node.js/Express com SQLite nativo do Node, migrações, sessões em cookie HttpOnly, senha com scrypt, 2FA TOTP, verificação de email, recuperação, bloqueio por tentativas, RBAC, defesa CSRF, rate limiting, auditoria.
- Perfil, portfólio (compressão e remoção de EXIF/GPS), CV automático (HTML + PDF, 3 modelos, 3 línguas, adaptado à vaga).
- Matching explicável, envio automático com consentimento e salvaguardas, link seguro de 30 dias, descadastro, histórico.
- Módulo de línguas (EN e FR, A1–B2, glossário de 84 termos, exercícios corrigidos no servidor, flashcards SM-2, gravação de voz, certificados).
- Biblioteca com 11 PDFs gerados, acessos e versões; CRM de RH; analytics; fila de tarefas persistente.
- 25 testes automáticos; plano de testes, checklist RGPD/LGPD e guias de usuário em `orbe/docs/`.

**Limitações conhecidas:** emails ficam numa caixa de saída de desenvolvimento (falta provedor real com domínio verificado); interface da aplicação em FR usa EN; pronúncia por síntese de voz do navegador; sem pagamentos; SQLite e disco local (precisa de PostgreSQL e armazenamento de objetos em produção); antivírus só por configuração; logo redesenhado em vetor a partir de imagem com marca d'água (aguarda arquivo oficial).

## 13. Riscos principais

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Empresas falsas / ofertas fraudulentas contra trabalhadores vulneráveis | Muito alto (dano real a pessoas, reputação) | Verificação de empresa (NIF/VAT, domínio, documentos), moderação, denúncia, nunca cobrar taxas ao trabalhador |
| Vazamento de dados pessoais e documentos | Muito alto | Segurança por camadas, criptografia, menor privilégio, auditoria, testes de intrusão |
| Envio automático percebido como spam | Alto | Só empresas cadastradas, limites, descadastro, domínio aquecido, consentimento |
| Enquadramento legal (agência de colocação, AI Act) | Alto | Parecer jurídico antes do lançamento |
| Baixa adoção pelos profissionais (literacia digital, tempo) | Alto | Mobile-first, onboarding por WhatsApp/SMS, conteúdo útil já no primeiro dia |
| Poucas empresas no início (problema do ovo e da galinha) | Alto | Equipe de RH proativa, rede da própria ORBE |
| Qualidade do conteúdo didático | Médio | Revisão por professores e profissionais do ofício |

## 14. Decisões em aberto

1. Construir autenticação própria (como no MVP) ou usar um provedor gerenciado.
2. Hospedagem: nuvem grande (AWS/GCP/Azure, região UE) vs. provedor europeu mais simples (Scaleway, OVHcloud, Hetzner).
3. Monólito modular vs. microsserviços (recomendação técnica: monólito modular primeiro).
4. Modelo de monetização e licenciamento como agência de colocação.
5. Áudio de pronúncia: TTS neural pré-gerado vs. gravações de nativos.
6. Verificação de certificações (manual pela RH, integração com organismos certificadores, ou declaração do profissional).
7. Ordem e critérios para incluir novos ofícios depois dos quatro iniciais.
8. Canal de comunicação com profissionais (email, WhatsApp Business, SMS, app nativo/PWA).
9. Tamanho da equipe, orçamento e prazo do lançamento.

## 15. Roteiro sugerido

| Fase | Conteúdo | Estado |
| --- | --- | --- |
| 0. Site público | Site editorial PT/EN/FR | Feito |
| 1. Design system e telas | Painéis e telas-chave | Feito |
| 2. MVP funcional | Contas, perfil, portfólio, CV, línguas, biblioteca, empresas, matching, envio, CRM | Feito (ambiente local) |
| 3. Endurecimento para produção | PostgreSQL, armazenamento de objetos, email real, antivírus, infraestrutura, CI/CD, observabilidade, pentest, documentos legais | Próximo |
| 4. Piloto fechado | 50–100 profissionais, 5–10 empresas, medição, ajustes | — |
| 5. Lançamento público | Marketing, pagamentos, verificação de empresas em escala | — |
| 6. Expansão | Novos ofícios, novas línguas (alemão, neerlandês, espanhol), app/PWA offline, verificação de certificações, ML no matching com governança | — |

## 16. Glossário rápido

**Soldador** (une metais por fusão, em chapa, perfil ou tubo), **tubista** (pipefitter), **caldeireiro** (boilermaker), **serralheiro** (fabrica e monta estruturas e peças metálicas: perfis, portas, portões, guardas, caixilharia), **SMAW/GTAW/GMAW** (eletrodo revestido/TIG/MIG-MAG), **6G** (posição de qualificação em tubo inclinado a 45°, cobre as demais), **NPS** (diâmetro nominal em polegadas), **schedule** (série de espessura), **take-off** (cota do acessório), **spool** (trecho pré-fabricado), **isométrico** (desenho 3D da linha), **WPS/PQR** (especificação e qualificação do procedimento de soldagem), **END/NDT** (ensaios não destrutivos), **parada/shutdown** (manutenção programada de planta).
