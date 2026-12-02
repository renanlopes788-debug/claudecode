# ORBE

Plataforma para profissionais de tubagem industrial e caldeiraria: línguas técnicas, CV automático, ligação a empresas registadas e biblioteca técnica, com um só login.

## Executar localmente

```bash
npm install
npm run dev
```

- Site e aplicação: http://localhost:5173
- API: http://localhost:8787 (o Vite encaminha `/api`)
- Na primeira execução são criados dados de demonstração. Todas as contas usam a palavra-passe `OrbeDemo#2026`:

| Função | Email |
| --- | --- |
| Profissional | `joao.silva@orbe.test` (também `ana.costa@`, `carlos.mendes@`) |
| Empresa | `recrutement@normandie.test` (também `jobs@rhein.test`, `rh@atlantico.test`) |
| Equipa RH | `rh@orbe.test` |
| Administração | `admin@orbe.test` |

Em desenvolvimento, os emails ficam na caixa de saída: entre como admin › *Correio (dev)*.

Outros comandos:

```bash
npm test            # 25 testes automáticos (unitários + API)
npm run build       # build de produção do front end
npm start           # produção: API + front end compilado em http://localhost:8787
npm run db:reset    # apaga data/ (BD e ficheiros); os dados de demo são recriados no arranque seguinte
npm run images      # volta a gerar as fotografias otimizadas
```

Requer Node.js 22.5 ou superior (usa o SQLite nativo do Node).

## Arquitetura

```
src/                    React + Vite + GSAP
  components, pages     site público editorial (8 secções, PT/EN/FR)
  app/                  aplicação, carregada à parte (lazy)
    ui.jsx              design system (botões, campos, anel de progresso, tabelas, modais…)
    pages/              painéis e ecrãs por função
server/                 API Express
  migrations/           esquema relacional (SQLite; portável para PostgreSQL)
  routes/               auth, profile, cv, sending, public, company, hr, learn, library, admin, me
  services/             matching, CV (HTML + PDF), envio, aprendizagem, biblioteca, email, armazenamento, antivírus
  jobs/queue.js         fila de tarefas persistente (CV, emails, envio automático, validade de certificações)
  content/<língua>/     pacotes de aprendizagem (nova língua = nova pasta, sem alterar código)
tests/                  node:test
docs/                   plano de testes, segurança e privacidade, guias de utilizador
```

**Autenticação:** scrypt, sessões em cookie HttpOnly, verificação de email, recuperação, 2FA TOTP, bloqueio por tentativas, RBAC, CSRF.
**CV:** gerado do perfil e portfólio em PT/EN/FR, 3 modelos editoriais, adaptado a cada vaga; versão web e PDF com as fontes da marca.
**Matching:** pontuação explicável (ofício, certificações válidas, processos, posições com cobertura 6G, localização e mobilidade, normas, materiais, experiência, disponibilidade, línguas).
**Envio automático:** consentimento explícito, preferências, limites, 90 dias entre envios à mesma empresa, link seguro de 30 dias, anulação de subscrição, histórico completo.
**Línguas:** EN e FR, A1–B2, glossário EN-PT-FR com áudio (síntese de voz), exercícios corrigidos no servidor, flashcards SM-2, gravação de voz, certificados que atualizam o CV.
**Biblioteca:** manual técnico, tabelas, checklists, glossário e modelos gerados em PDF; acessos gratuito, premium e curso; versões; estatísticas.

### Publicar uma demonstração online (Render, gratuito)

1. Crie conta em https://render.com e ligue o GitHub.
2. **New › Blueprint**, escolha o repositório `renanlopes788-debug/claudecode` e o branch `claude/practical-noether-x0mt4v` (o `render.yaml` da raiz cria o serviço `orbe-demo`).
3. Aguarde o build (~5 min) e abra o endereço `https://orbe-demo-xxxx.onrender.com`.

Modo demonstração (`DEMO_MODE=1`): as contas de teste aparecem no login e os links de email aparecem no ecrã (nenhum email real é enviado). No plano gratuito o serviço adormece após ~15 min sem visitas (o 1.º acesso demora ~1 min) e os dados voltam ao estado inicial a cada reinício. Não usar com pessoas reais.

### Passar a produção

Ver `docs/seguranca-e-privacidade.md` (secção F). Em resumo: PostgreSQL gerido, armazenamento de objetos (S3/R2/GCS), fornecedor de email com domínio verificado (SPF/DKIM/DMARC), ClamAV ativo, HTTPS, segredos fora do repositório e backups.

## Marca e imagens

- O logo em `src/components/Logo.jsx` é um redesenho vetorial do ficheiro fornecido. Para usar o ficheiro oficial, substitua-o aí: todas as utilizações passam por esse componente.
- As fotografias são de licença livre (Unsplash/Pexels), ver `CREDITS.md`. As legendas do portfólio no site são exemplos até haver obra real dos profissionais.
- Dados de exemplo a substituir: `contacto@orbe.pt` e as ligações para redes sociais.
