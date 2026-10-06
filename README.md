# CurrículoPro

Plataforma para criar currículos personalizados para cada vaga, enviá-los automaticamente por e-mail
às empresas e acompanhar envio, visualização e resposta — pensada para uso pessoal e para ser
oferecida a outros profissionais como serviço (SaaS).

## Funcionalidades

| # | Funcionalidade | Onde fica |
|---|----------------|-----------|
| 1 | **Currículo personalizado para a vaga**: cole o anúncio; o sistema extrai empresa, cargo, e-mail e palavras-chave, mede a compatibilidade (estilo ATS) e gera um currículo sob medida a partir do seu perfil. | `Vagas` → `Gerar currículo` |
| 2 | **Banco de dados do perfil**: dados pessoais, objetivos, experiências, formação, competências, idiomas, certificações, projetos e informações extras. | `Meu perfil` |
| 3 | **Envio automático por e-mail** com assunto e carta de apresentação formal já preenchidos (IA ou modelo), PDF anexado, envio imediato, rascunho ou **agendado**. | `Enviar currículo` |
| 4 | **Upload de currículos prontos** (PDF/DOCX/TXT) com as opções **Editar**, **Incluir mais informações** (do perfil + instruções livres), **Padronizar** (texto + modelo visual) ou **Enviar o arquivo original como está**. | `Currículos` → `Novo / importar` |
| 5 | **Acompanhamento**: pixel de abertura do e-mail, link rastreado de visualização do currículo, detecção de **respostas via IMAP**, linha do tempo por candidatura e **notificações** por e-mail, Telegram e webhook (Slack, Discord, Zapier, Make, n8n). | `Candidaturas`, `Configurações` |
| 6 | Extras: painel com funil e taxas de visualização/resposta, lembretes automáticos de **follow-up**, pontuação ATS com palavras-chave ausentes, 3 modelos visuais (PDF e Word), multiusuário com isolamento de dados, senhas SMTP/IMAP criptografadas, exportação e exclusão de dados (**LGPD**). | — |
| 7 | **Base para monetização**: planos (Gratuito / Profissional / Premium) com limites mensais de envios e gerações com IA já aplicados. | `Planos` |

## Publicar para testar (Render, gratuito)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/renanlopes788-debug/claudecode)

1. Clique no botão acima e entre no Render com sua conta do GitHub (autorize o acesso ao repositório).
2. Em `ANTHROPIC_API_KEY`, cole sua chave (opcional — sem ela o sistema roda no modo offline).
3. Clique em **Apply**. Em alguns minutos o endereço fica disponível, no formato `https://curriculopro-xxxx.onrender.com`.

Limitações do plano gratuito: o serviço "dorme" após 15 min sem acesso (o primeiro acesso depois disso
leva ~1 min) e o disco é temporário — contas e currículos são apagados a cada nova publicação ou reinício.
Serve para testar; para uso real, adicione um banco PostgreSQL (`DATABASE_URL`) e um disco persistente.

## Como rodar

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env          # edite SECRET_KEY e, opcionalmente, ANTHROPIC_API_KEY
uvicorn app.main:app --reload
```

Acesse http://localhost:8000, crie sua conta e siga os "Primeiros passos" do painel.

Com Docker: `cp .env.example .env && docker compose up --build`.

Testes: `python -m pytest`.

### Configurando o envio (Gmail)

1. Ative a verificação em duas etapas na sua Conta Google.
2. Crie uma **senha de app** em Conta Google → Segurança → Senhas de app.
3. Em `Configurações`: SMTP `smtp.gmail.com`, porta `587`, usuário = seu Gmail, senha = senha de app.
   Para detectar respostas: IMAP `imap.gmail.com`, porta `993` (marque "usar a mesma senha").
4. Clique em **Enviar e-mail de teste**.

### Inteligência artificial

Com `ANTHROPIC_API_KEY` definida, o sistema usa o Claude (`claude-opus-5-5` por padrão; mude com `AI_MODEL`)
para analisar vagas, interpretar currículos enviados, personalizar, padronizar, complementar e escrever a
carta de apresentação. As instruções proíbem inventar experiências, datas ou formações. As chamadas usam o
fallback do lado do servidor (`fallbacks: "default"`): se o modelo recusar um pedido, a API tenta de novo
automaticamente com um modelo alternativo.

Sem chave, tudo continua funcionando em **modo offline**: as competências e atividades são reordenadas por
relevância para a vaga, a leitura dos currículos é feita por regras e as cartas usam um modelo formal.

### Rastreamento: o que esperar

- **Abertura do e-mail** usa um pixel invisível. Alguns clientes (Gmail, Apple Mail) carregam as imagens
  por proxy ou de forma antecipada, então trate esse dado como indicativo, não como prova.
- **Visualização do currículo** é registrada quando o recrutador clica em "Visualizar currículo online",
  um sinal bem mais confiável.
- **Respostas** são detectadas lendo a caixa de entrada (IMAP) a cada `SCHEDULER_INTERVAL_MINUTES`,
  casando pelo cabeçalho `In-Reply-To` ou pelo remetente/domínio da empresa.
- Para os links funcionarem fora da sua máquina, publique o sistema e ajuste `PUBLIC_BASE_URL`.

## Arquitetura

```
app/
  main.py               FastAPI, sessões e agendador
  config.py             variáveis de ambiente e planos
  models.py             SQLAlchemy: User, Profile, Experience, Education, JobPosting,
                        Resume, Application, ApplicationEvent, UserSettings, UsageRecord
  schemas.py            estrutura padronizada do currículo (Pydantic)
  routers/              auth, perfil, vagas, currículos, candidaturas + rastreamento, conta/planos
  services/
    ai.py               integração com o Claude + modo offline
    ats.py              palavras-chave e compatibilidade
    parser.py           leitura de PDF/DOCX/TXT
    renderer.py         geração de PDF (fpdf2) e DOCX (python-docx)
    mailer.py           SMTP com anexos, pixel e link rastreado
    inbox.py            leitura de respostas via IMAP
    notifier.py         e-mail, Telegram e webhooks
    applications.py     ciclo de vida da candidatura
    scheduler.py        envios agendados, respostas e follow-ups
    quota.py            limites por plano
  templates/, static/   interface web (Jinja2, CSS responsivo com modo escuro)
tests/                  testes de ponta a ponta e de serviços
docs/ROADMAP.md         próximos passos técnicos e modelo de negócio
```

SQLite é o padrão; para produção, aponte `DATABASE_URL` para PostgreSQL.
