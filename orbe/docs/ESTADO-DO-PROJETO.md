# Estado do projeto ORBE / OrbeTech — ponto de retoma

Atualizado: 17-12-2026. Ramo de trabalho: `claude/practical-noether-x0mt4v`.
Este ficheiro resume o que foi feito e as regras combinadas, para continuarmos de onde parámos.

## Regras combinadas (não esquecer)

- **Foco em Portugal**: escrever em português europeu (PT-PT) e usar os termos usados em Portugal (tubagem, tubista, oficina, obra).
- **Marca**: OrbeTech (substitui o nome ISOFIT, que **não** deve aparecer em lado nenhum).
- **CALDERTUBE**: nenhuma menção ao nome, logótipo ou marca **no manual** nem nos documentos escritos.
  Nos **vídeos** a menção ao nome é aceitável.
- **Imagens**: usar fotografias reais na apostila, não vetores.
- **Traduções**: registo formal, sem erros gramaticais, com vocabulário técnico.
- **Git**: trabalhar no ramo acima; não abrir pull request sem pedido explícito.

## O que já existe (tudo em `orbe/`)

### Plataforma ORBE (anterior ao curso)
- Site público (React + Vite + GSAP) e backend MVP (contas, perfis, CV, formação, biblioteca, matching, envio, CRM de RH).
- Âmbito alargado a soldadores, tubistas, caldeireiros e serralheiros.
- Deploy de demonstração (Dockerfile, Render).
- Documentos: `docs/briefing.md`, `docs/prompt-arquitetura.md`, `docs/plano-de-testes.md`, `docs/seguranca-e-privacidade.md`, `docs/guias/`.

### Prospeção (`docs/prospeccao/`)
- Levantamento de canais brasileiros de soldadura, tubagem e caldeiraria no YouTube, com contactos (CSV, XLSX, DOCX).
- Professores de inglês e francês no YouTube, com contactos e mensagem de parceria.
- Análise do canal CALDER_TUB e comparação com outros canais (documento interno).
- Ementa e lista de módulos do curso de tubulação e caldeiraria (Word e PDF).

### Curso de Tubista OrbeTech (`docs/curso-tubista/`)
- **Manual do Tubista** (PT-PT, Edição 2, 102 páginas): `OrbeTech-Manual-do-Tubista.pdf`.
  - Organizado em 3 níveis e 13 módulos: M0 Profissão e curso, M1 Segurança, M2 Matemática, M3 Materiais, acessórios e ferramentas,
    M4 Isométrico, M5 Avanços e lista de cortes, M6 Desvios e curvas especiais, M7 Traçar, cortar e biselar,
    M8 Montar e pontear, M9 Marcação, registos e inspeção, M10 Do spool à obra, M11 Normas, qualidade e END, M12 Projeto final (spool SP-01).
  - Anexos: A Soluções, B Glossário, C Tabelas, D Ficha de registo, E Créditos das fotografias.
  - Fonte e build em `fonte/build/` (`curso.json`, `build.py`, `render.js`).
- **Traduções do manual** (102 páginas cada, figuras traduzidas):
  - Inglês: `OrbeTech-Pipefitters-Manual-EN.pdf`.
  - Francês: `OrbeTech-Manuel-du-Tuyauteur-FR.pdf`.
  - Fontes: `curso.en.json`, `curso.fr.json`, `img-en/`, `img-fr/`, scripts em `fonte/build/figuras-i18n/`.
  - Gerar: `python3 build.py en|fr`.
- **Documento de organização do curso em vídeo** (Word): `OrbeTech-Organizacao-Curso-Video.docx`.
- **Apresentações PowerPoint**: `slides/`, com 13 módulos e 86 aulas (99 ficheiros PPTX). Ver `slides/LEIA-ME.md`.
- **Apresentações estilo Prezi do M0**: `prezi-M0/`, uma por aula, mais `PROMPT-agente-IA-Prezi.md`.
- **Audiolivros** (18 capítulos por idioma, MP3, voz sintética Kokoro):
  - Inglês, voz Emma (britânica), cerca de 3 h 27 min: `audio-en/`.
  - Francês, voz Siwis, cerca de 3 h 28 min: `audio-fr/`.
  - Scripts em `fonte/build/audio-i18n/`, pela ordem `texto.py` → `norma.py` → `fala.py`.
  - Para refazer: descarregar o modelo `kokoro-v1.0.onnx` e `voices-v1.0.bin` (thewh1teagle/kokoro-onnx, release model-files-v1.0) para `audio-i18n/tts/`, depois correr `python3 texto.py en` e `python3 fala.py en` (o mesmo com `fr`).
  - Limitações: voz sintética; os termos portugueses do glossário são lidos com sotaque estrangeiro.
- **Guia do Mentor «Como funciona uma linha de tubagem»** (55 páginas, PT/EN/FR):
  `OrbeTech-Guia-Linhas-de-Tubagem-PT.pdf`, `OrbeTech-Piping-Lines-Guide-EN.pdf`, `OrbeTech-Guide-Lignes-de-Tuyauterie-FR.pdf`.
  - 5 partes, 20 capítulos: funcionamento geral, componentes e funções, válvulas, leitura de P&ID,
    linhas de vapor, ar comprimido e químicos, do projeto ao arranque; glossário, revisão e créditos.
  - Fonte em `fonte/guia-linhas/`: `pages-<lang>/*.html`, esquemas SVG trilingues em `diag.py`,
    `python3 build.py pt|en|fr` e depois `NODE_PATH=$(npm root -g) node render.cjs guia.<lang>.html <saída>.pdf`.
  - Fotos Pexels/Unsplash em `fonte/guia-linhas/img/` (e reutiliza `fonte/img/`).
  - Marca confirmada pelo utilizador: OrbeTech (não «OrbeEdTech»).
- **Manual «Inglês de obra para tubistas: aço carbono e inox»** (67 páginas, explicações PT-PT, conteúdo em inglês):
  `OrbeTech-Ingles-de-Obra-Tubista.pdf`. Feito para o utilizador, que vai trabalhar como tubista nos Países Baixos
  a partir de 4 de janeiro de 2027 (maioritariamente inox; é o único da equipa que fala inglês e interpreta para o soldador).
  - 5 partes, 20 capítulos + anexos: números e polegadas, pessoas, documentos, isométricos; aço carbono, inox, inox higiénico,
    tubo, acessórios, flanges, válvulas, suportes; ferramentas, verbos, cálculos, soldadura, purga, defeitos, montagem e ensaio;
    segurança (VCA, LMRA, autorizações); frases-chave, 8 diálogos, interpretação para o soldador, cultura holandesa, mensagens;
    abreviaturas, glossário EN–PT automático (409 termos), exercícios com soluções, créditos.
  - Fonte em `fonte/ingles-obra/`: vocabulário em `vocab.py` (marcadores `{{V:chave}}`, glossário `{{GLOSS:n/N}}`),
    esquemas novos em `diag2.py` (reutiliza `../guia-linhas/diag.py` em inglês), `python3 build.py` e depois
    `NODE_PATH=$(npm root -g) node render.cjs manual.html <saída>.pdf`.
  - Próximos passos possíveis: guia de bolso, áudio em inglês dos diálogos, simulações de conversa (Claude como encarregado holandês).
- **Manual «Francês de obra para tubistas: aço carbono e inox»** (67 páginas, explicações PT-PT, conteúdo em francês técnico):
  `OrbeTech-Frances-de-Obra-Tubista.pdf`. Mesma estrutura do manual de inglês, adaptada a França, Bélgica, Suíça e Luxemburgo.
  - Melhorias face à versão inglesa: pronúncia, números 70–99 (septante/huitante/nonante), tu/vous, falsos amigos PT–FR
    (serrer, salir, tirer, attendre…), segurança à francesa (plan de prévention, permis de feu, consignation, droit de retrait),
    destacamento (A1, SIPSI, Limosa, ITM), gíria de obra, variantes belgas/suíças, glossário FR–PT automático (412 termos).
  - Fonte em `fonte/frances-obra/`: `vocab_fr.py`, esquemas em francês em `diag3.py`, CSS partilhado com `../ingles-obra/io.css`;
    mesmo processo de build (`python3 build.py` + `render.cjs`).

## Ideias em aberto para retomar

- Áudio do manual em PT-PT (não pedido ainda).
- Apresentações estilo Prezi para os módulos M1 a M12 (só o M0 foi feito).
- Outra voz ou velocidade nos audiolivros, se o utilizador quiser após ouvir.
