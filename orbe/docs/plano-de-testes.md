# ORBE — Plano de testes

## 1. Âmbito

Site público, aplicação (profissional, empresa, equipa RH, administração), API, tarefas em segundo plano (geração de CV, envio de email, envio automático) e documentos gerados (CV e biblioteca).

## 2. Níveis de teste

| Nível | Ferramenta | Onde | Quando |
| --- | --- | --- | --- |
| Unitários | `node:test` | `tests/unit.test.js` | Cada commit |
| API / integração | `node:test` + `fetch`, BD em memória | `tests/api.test.js` | Cada commit |
| Ponta a ponta (E2E) | Playwright | roteiro na secção 5 | Antes de cada release |
| Visual / responsivo | Playwright (capturas 390 / 768 / 1440 px) | roteiro na secção 6 | Antes de cada release |
| Acessibilidade | axe DevTools, leitor de ecrã (NVDA / VoiceOver), teclado | secção 7 | Antes de cada release |
| Desempenho | Lighthouse (mobile, 4G lento) | secção 8 | Antes de cada release |
| Segurança | checklist + OWASP ZAP baseline | `docs/seguranca-e-privacidade.md` | Mensal e antes de produção |

Executar a suite automática:

```bash
npm test
```

## 3. Testes automáticos existentes (25)

**Unitários:** comprimento de corte (take-offs LR 90/45, folgas, pontas lisas), conversão pés-polegadas, cobertura de posições 6G, pontuação de matching (completo = 100, ofício não relacionado, ofício relacionado abaixo do exato, certificação expirada, penalização de língua), política e hashing de palavras-passe (scrypt), repetição espaçada SM-2, triagem de uploads (magic bytes, lista permitida, poliglotas HTML).

**API:** CSRF obrigatório; registo → verificação de email (token de uso único) → acesso; controlo de acesso por função; bloqueio após 5 tentativas e resposta igual para emails existentes e inexistentes na recuperação; 2FA TOTP (sessão parcial sem acesso); upload de portfólio (compressão para 2400 px WebP, remoção de EXIF/GPS, rejeição de ficheiros disfarçados); CV (pré-visualização PT/EN/FR, PDF pela fila de tarefas); envio automático (consentimento, intervalo de 90 dias, link seguro, contacto só após interesse, anulação de subscrição, retirada de consentimento); link expirado; aprendizagem (correção no servidor, respostas nunca enviadas ao cliente, certificado que atualiza o perfil, flashcards); empresa (só profissionais que autorizaram); privacidade (exportação e eliminação); CRM (pipeline, notas, contacto respeita lista de supressão); indicadores de administração.

## 4. Casos funcionais por módulo (manuais / E2E)

### Contas e funções
- [ ] Registo de profissional e de empresa; email de verificação recebido (`/app/correio` em desenvolvimento).
- [ ] Login, logout, "esqueci-me da palavra-passe", nova palavra-passe termina todas as sessões.
- [ ] Ativar e desativar 2FA; login com código; código errado recusado.
- [ ] Cada função só vê o seu menu; URLs de outra função redirecionam para o painel.

### Perfil e portfólio
- [ ] Todos os campos guardam e reaparecem; a percentagem de perfil completo muda.
- [ ] Certificação expirada / a expirar mostra aviso; notificação diária de validade.
- [ ] Fotografia: JPG, PNG, WebP e HEIC aceites; PDF ou HTML recusados; visibilidade privada nunca aparece a empresas.
- [ ] Marca de água opcional aparece no canto inferior direito.

### CV automático
- [ ] Pré-visualização nas 3 línguas e 3 modelos; PDF gerado e descarregável.
- [ ] CV adaptado a uma vaga ordena experiência e fotos relevantes e mostra "Preparado para…".
- [ ] Níveis de língua certificados pela ORBE aparecem marcados.

### Línguas
- [ ] Percurso A1–B2 em inglês e francês; áudio de pronúncia (síntese de voz) em cada termo.
- [ ] Todos os tipos de exercício respondem e são corrigidos; menos de 70 % não conclui.
- [ ] Concluir um nível inteiro emite certificado e atualiza o perfil e o CV.
- [ ] Flashcards: "De novo" volta a aparecer; "Fácil" aumenta o intervalo; sequência de dias.
- [ ] Gravação de voz: pede permissão, grava, reproduz e guarda.

### Biblioteca
- [ ] Pesquisa, filtros por categoria, favoritos.
- [ ] Gratuito descarrega; Premium e Curso bloqueados até haver acesso; contador de downloads.
- [ ] Administração: novo material e nova versão; a versão anterior continua no histórico.

### Empresas e matching
- [ ] Criar, editar e fechar vagas; requisitos refletem-se nas correspondências.
- [ ] Lista de candidatos compatíveis mostra apenas quem deu consentimento.
- [ ] "Tenho interesse" / "Pedir entrevista" notificam o profissional e a equipa RH.

### Envio automático
- [ ] Sem consentimento: impossível ativar.
- [ ] Respeita: pontuação mínima, sectores, países, empresas bloqueadas, máximo semanal, pausa.
- [ ] Mesma empresa não recebe o mesmo profissional durante 90 dias.
- [ ] Email contém link seguro (30 dias) e "anular subscrição"; após anular, nenhum envio para esse endereço.
- [ ] Histórico mostra exatamente o quê, a quem, quando e o estado.

### CRM RH
- [ ] Mudar estado no quadro e na ficha; notas, tarefas com prazo, responsável.
- [ ] Contacto com modelo e campos de substituição; nota automática no histórico.
- [ ] Enviar CV em nome do profissional (só com consentimento); registar colocação.

### Privacidade
- [ ] Exportação JSON contém conta, perfil, consentimentos, envios, aprendizagem.
- [ ] Eliminação pede palavra-passe, apaga ficheiros, revoga links e sessões.

## 5. Roteiro E2E (Playwright)

1. Registo → link de verificação → painel.
2. Perfil (título, cidade, ofício, anos) → guardar.
3. Portfólio: carregar fotografia.
4. Lição EN A1 → terminar → resultado.
5. Oportunidades → dar consentimento → CV → gerar PDF.
6. Como empresa: abrir `/p/<token>` → "Pedir entrevista" → contacto revelado.
7. Mobile (iPhone 13): painel, menu lateral, oportunidades.

Este roteiro foi executado com sucesso durante o desenvolvimento.

## 6. Matriz de dispositivos

| Dispositivo | Navegadores |
| --- | --- |
| Telemóvel 360–414 px | Chrome Android, Safari iOS |
| Tablet 768–1024 px | Safari iPadOS, Chrome |
| Portátil 1280–1440 px | Chrome, Firefox, Safari, Edge |
| Ecrã grande ≥ 1920 px | Chrome |

## 7. Acessibilidade (WCAG 2.2 AA)

- [ ] Navegação completa só com teclado (Tab, Shift+Tab, Enter, Espaço, Esc) incluindo menu, modais, lightbox, exercícios.
- [ ] Foco sempre visível; "saltar para o conteúdo".
- [ ] Contraste ≥ 4,5:1 no texto (tokens `--muted` verificados).
- [ ] Textos alternativos em todas as imagens, nas três línguas.
- [ ] Estados não dependem só da cor (texto nos selos de estado).
- [ ] `prefers-reduced-motion` desliga animações, cortina e cursor.
- [ ] Leitor de ecrã anuncia toasts e resultados (`aria-live`).

## 8. Desempenho (metas)

- LCP < 2,5 s (4G), CLS < 0,05, INP < 200 ms.
- JS inicial do site ≈ 95 kB gzip; a aplicação é carregada à parte.
- Imagens AVIF/WebP com `srcset`; carregamento diferido abaixo da dobra.

## 9. Critérios de saída

Todos os testes automáticos passam, nenhum defeito crítico ou alto em aberto, roteiro E2E verde em Chrome e Safari, Lighthouse ≥ 90 em acessibilidade e boas práticas.
