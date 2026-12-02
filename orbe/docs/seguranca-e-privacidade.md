# ORBE — Checklist de segurança e privacidade (RGPD · LGPD)

Legenda: ✅ implementado no MVP · ⏳ a fazer antes de produção · ☐ processo / organizacional

## A. Autenticação e sessões

- ✅ Palavras-passe com **scrypt** (KDF resistente a memória, nativo do Node/OpenSSL), sal aleatório, comparação em tempo constante.
- ✅ Política NIST 800-63B: mínimo 10 caracteres, bloqueio de palavras-passe comuns e das que contêm o email ou o nome.
- ✅ Verificação de email com token aleatório de uso único, guardado só como hash SHA-256, validade de 48 h.
- ✅ Recuperação com token de 1 h; resposta idêntica exista ou não a conta (sem enumeração); a nova palavra-passe termina todas as sessões.
- ✅ 2FA opcional (TOTP RFC 6238); sessão "meio autenticada" sem acesso a dados até ao código.
- ✅ Bloqueio de 15 min após 5 tentativas falhadas; limite de pedidos nos endpoints de credenciais (30 / 15 min / IP).
- ✅ Sessões em cookie `HttpOnly`, `SameSite=Lax`, `Secure` em produção; token aleatório guardado como hash; expiração de 14 dias.
- ⏳ Avaliar passkeys (WebAuthn) e 2FA obrigatório para equipa RH e administração.

## B. Autorização e aplicação

- ✅ Controlo de acesso por função (profissional, empresa, RH, administração) em cada rota da API.
- ✅ Isolamento de dados: cada consulta filtra pelo utilizador ou pela empresa da sessão.
- ✅ Defesa CSRF: cabeçalho personalizado obrigatório em pedidos que alteram dados + `SameSite`.
- ✅ Validação de todos os campos no servidor (tipos, tamanhos, listas permitidas).
- ✅ SQL sempre parametrizado.
- ✅ Cabeçalhos de segurança com Helmet (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors`); HSTS em produção.
- ✅ Erros sem stack traces para o cliente.
- ✅ CVs em HTML servidos com CSP própria (sem scripts) e `noindex`.

## C. Ficheiros e uploads

- ✅ Armazenamento privado: nenhum ficheiro é público; cada download passa por uma rota autorizada.
- ✅ Tipo verificado pelos *magic bytes* + lista permitida (imagens, PDF, áudio); HTML e poliglotas rejeitados.
- ✅ Hook de antivírus: `CLAMAV=on` envia cada upload ao ClamAV (`clamdscan`).
- ✅ Fotografias recomprimidas (WebP, máx. 2400 px) e **metadados EXIF/GPS removidos**.
- ✅ Limites de tamanho (imagem 15 MB, documento 20 MB, áudio 10 MB).
- ⏳ Produção: armazenamento de objetos (S3/R2/GCS) com cifragem em repouso, URLs assinadas de curta duração e ClamAV obrigatório.

## D. Envio automático e email

- ✅ Envio só com **consentimento explícito e específico** (`cv_sending`), registado com versão, data e IP; retirada imediata desliga o envio.
- ✅ Controlos do profissional: ativar, pausar, pontuação mínima, sectores, países, empresas bloqueadas, máximo semanal, língua e modelo.
- ✅ Só para empresas **registadas**; intervalo de 90 dias por empresa; limites por empresa por dia e globais por hora.
- ✅ Link seguro por envio (token aleatório guardado como hash, 30 dias); contacto direto só depois de a empresa mostrar interesse.
- ✅ "Anular subscrição" num clique (assinado com HMAC, RFC 8058) + lista de supressão respeitada em envios e contactos RH.
- ✅ Histórico completo para o profissional e registo de auditoria.
- ⏳ Domínio de envio verificado com SPF, DKIM e DMARC; fornecedor de email transacional; tratamento de bounces e queixas para a lista de supressão.

## E. Privacidade desde a conceção (RGPD art. 25 · LGPD art. 46)

- ✅ Minimização: a empresa vê só o necessário; telefone e email escondidos até haver interesse; a expectativa salarial nunca é partilhada.
- ✅ Consentimentos separados (termos, privacidade, envio de CV, marketing) e histórico consultável pelo titular.
- ✅ **Direito de acesso e portabilidade**: exportação JSON em "Conta e privacidade".
- ✅ **Direito ao apagamento**: eliminação de conta apaga perfil, portfólio, documentos, CVs, aprendizagem e sessões, apaga os ficheiros e revoga os links partilhados; os envios ficam só como estatística anonimizada.
- ✅ Retificação: o titular edita todos os seus dados.
- ✅ Registo de auditoria (logins, consentimentos, envios, exportações, eliminações, alterações de administração).
- ☐ Registo das atividades de tratamento (RGPD art. 30) — modelo abaixo.
- ☐ Política de Privacidade e Termos (PT, EN, FR) revistos por jurista; aviso de cookies (o site atual só usa armazenamento local para a língua, estritamente necessário).
- ☐ Encarregado de Proteção de Dados (DPO) / Encarregado LGPD nomeado e publicado.
- ☐ Acordos de subcontratação (DPA) com alojamento, email e armazenamento; transferências internacionais com cláusulas-tipo (SCC).
- ☐ Avaliação de impacto (AIPD/DPIA) para o matching e o envio automático (tratamento em larga escala com perfilagem).
- ☐ Prazos de conservação: contas inativas 24 meses → aviso → eliminação; logs de auditoria 12 meses; outbox 90 dias.
- ☐ Processo de resposta a pedidos dos titulares em até 30 dias (RGPD) / 15 dias (LGPD).
- ☐ Procedimento de violação de dados: notificar a CNPD em 72 h e a ANPD em prazo razoável.

### Registo de atividades de tratamento (resumo)

| Tratamento | Finalidade | Base legal (RGPD / LGPD) | Dados | Destinatários | Conservação |
| --- | --- | --- | --- | --- | --- |
| Conta | Prestação do serviço | Contrato (6.1.b / 7.V) | email, nome, palavra-passe (hash) | — | Enquanto a conta existir |
| Perfil e CV | Gerar CV, matching | Contrato | profissionais, certificações, fotos | Empresas só com consentimento | Enquanto a conta existir |
| Envio de CV | Apresentar a empresas | Consentimento (6.1.a / 7.I) | CV, link do perfil | Empresas registadas | Até retirada + estatística anónima |
| Aprendizagem | Ensino e certificação | Contrato | progresso, gravações de voz | — | Enquanto a conta existir |
| Newsletter | Comunicação | Consentimento | email | Fornecedor de email | Até retirada |
| CRM empresas | Relação comercial B2B | Interesse legítimo (6.1.f / 7.IX) | contactos profissionais | Equipa RH | 24 meses sem atividade |
| Segurança | Prevenção de fraude | Interesse legítimo | IP, eventos de auditoria | — | 12 meses |

## F. Infraestrutura (produção)

- ⏳ HTTPS em todo o lado (TLS 1.2+), HSTS, redirecionamento HTTP → HTTPS.
- ⏳ PostgreSQL gerido com cifragem em repouso, backups diários encriptados (retenção 30 dias), teste de restauro trimestral.
- ⏳ Segredos em gestor de segredos (`APP_SECRET`, credenciais de email e armazenamento), nunca no repositório.
- ⏳ Serviços separados: autenticação, aprendizagem, matching e envio de email (a API já está modular por rotas e a fila de tarefas é a fronteira natural).
- ⏳ Monitorização, alertas e logs centralizados sem dados pessoais desnecessários.
- ⏳ `npm audit` / Dependabot e atualização mensal de dependências; teste de intrusão antes do lançamento.
