# Roadmap e modelo de negócio

## Fase 1 — uso pessoal (MVP, pronto)
Tudo descrito no README: perfil, vagas, currículos com IA, upload/edição/padronização, envio por SMTP,
rastreamento, IMAP, notificações, painel, planos com limites, LGPD.

## Fase 2 — abrir para outros profissionais
- **Produção**: PostgreSQL, migrações com Alembic, armazenamento de arquivos em S3/GCS, HTTPS,
  backups, monitoramento de erros (Sentry) e fila de tarefas (Celery/RQ) no lugar do agendador em processo.
- **Login com Google e Microsoft (OAuth)**: envio pela API do Gmail/Graph em vez de senha de app,
  e detecção de respostas por *push* (Gmail watch / Graph subscriptions) em vez de IMAP.
- **Segurança**: proteção CSRF nos formulários, verificação de e-mail, recuperação de senha,
  2FA, limite de tentativas de login.
- **Entregabilidade**: limites diários de envio por conta, aquecimento, aviso de SPF/DKIM/DMARC.
- **Termos de uso e política de privacidade** revisados por advogado; registro de consentimento
  já existe (`users.consent_at`); nomear encarregado (DPO) e definir retenção de dados.
- **Pagamentos**: Stripe ou Mercado Pago (Pix, boleto, cartão) com webhooks atualizando `users.plan`;
  hoje a troca de plano funciona em modo demonstração em `routers/account.py::choose_plan`.

## Fase 3 — intermediação profissional ↔ empresas
- **Portal da empresa**: empresas publicam vagas e recebem candidaturas já padronizadas e ranqueadas
  pela compatibilidade; o profissional se candidata com um clique.
- **Integrações de vagas**: importar anúncios por link (LinkedIn, Gupy, Indeed, Vagas.com) e alertas de
  vagas compatíveis com o perfil.
- **Integração com calendário** (Google Calendar) para entrevistas e lembretes.
- **Extensão de navegador** para capturar vagas enquanto o usuário navega.

## Modelo de receita
| Fonte | Como |
|-------|------|
| Assinatura do profissional | Planos Gratuito / Profissional (R$ 29,90) / Premium (R$ 59,90) — limites em `app/config.py` |
| Créditos avulsos | Pacotes de gerações com IA ou envios extras |
| Empresas (B2B) | Publicação de vagas, acesso a candidatos ranqueados, cobrança por vaga ou por contratação |
| Serviços premium | Revisão humana do currículo, simulação de entrevista com IA |

Métricas a acompanhar: taxa de resposta por candidatura, conversão Gratuito → pago, custo de IA por
usuário ativo e churn mensal.
