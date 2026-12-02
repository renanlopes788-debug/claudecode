/**
 * Application interface strings. PT (default) and EN are complete; when the site language is FR
 * the application falls back to EN (learning content, CVs and the public site are fully FR).
 */
const pt = {
  common: {
    save: 'Guardar', saved: 'Guardado', cancel: 'Cancelar', delete: 'Eliminar', edit: 'Editar', add: 'Adicionar', close: 'Fechar',
    back: 'Voltar', next: 'Seguinte', search: 'Pesquisar', loading: 'A carregar…', none: 'Nada por aqui ainda.', all: 'Todos',
    yes: 'Sim', no: 'Não', open: 'Abrir', download: 'Descarregar', upload: 'Carregar', send: 'Enviar', confirm: 'Confirmar',
    error: 'Algo correu mal. Tente novamente.', required: 'Campo obrigatório.', optional: 'opcional', view: 'Ver', status: 'Estado',
    date: 'Data', score: 'Correspondência', logout: 'Sair', site: 'Site ORBE', notifications: 'Notificações', markRead: 'Marcar como lidas',
    language: 'Idioma', menu: 'Menu', retry: 'Tentar novamente', create: 'Criar', from: 'de', to: 'até', present: 'atual', new: 'Novo',
  },
  roles: { professional: 'Profissional', company: 'Empresa', hr: 'Equipa RH', admin: 'Administração' },
  nav: {
    dashboard: 'Painel', profile: 'Perfil', portfolio: 'Portfólio', cv: 'CV', opportunities: 'Oportunidades', learn: 'Línguas',
    library: 'Biblioteca', account: 'Conta', company: 'Empresa', vacancies: 'Vagas', candidates: 'Candidatos', crm: 'CRM empresas',
    professionals: 'Profissionais', sends: 'Envios', templates: 'Modelos', users: 'Utilizadores', content: 'Conteúdos', audit: 'Auditoria',
    mail: 'Correio (dev)', tools: 'Ferramentas',
  },
  trades: { welder: 'Soldador', pipefitter: 'Tubista', boilermaker: 'Caldeireiro', metalworker: 'Serralheiro', fabricator: 'Serralheiro', supervisor: 'Encarregado / Supervisor', designer: 'Projetista' },
  materials: { carbon_steel: 'Aço carbono', stainless: 'Inox', chrome_moly: 'Cromo-molibdénio', duplex: 'Duplex', nickel_alloys: 'Ligas de níquel', aluminium: 'Alumínio', galvanized: 'Aço galvanizado', copper_nickel: 'Cobre-níquel', hdpe: 'PEAD' },
  availability: { immediate: 'Imediata', '30d': 'Em 30 dias', '90d': 'Em 90 dias', unavailable: 'Indisponível' },
  sendStatus: { queued: 'Em fila', sent: 'Enviado', viewed: 'Visto', interested: 'Interesse', interview: 'Entrevista', hired: 'Contratado', declined: 'Recusado', failed: 'Falhou' },
  crmStatus: { new: 'Novo', contacted: 'Contactado', interested: 'Interessado', interview: 'Entrevista', hired: 'Contratação', lost: 'Perdido' },
  channel: { auto: 'Automático', manual: 'Manual', hr: 'Equipa RH' },
  reasons: {
    trade: 'Ofício', trade_related: 'Ofício relacionado', certifications: 'Certificações', processes: 'Processos', positions: 'Posições',
    location: 'Localização / mobilidade', standards: 'Normas', materials: 'Materiais', experience: 'Experiência', availability: 'Disponibilidade', language: 'Língua', unavailable: 'Indisponível',
  },
  notif: {
    cv_sent: 'O seu CV foi enviado a {company}.', cv_viewed: '{company} viu o seu CV.', company_interested: '{company} mostrou interesse.',
    company_interview: '{company} pediu uma entrevista.', company_declined: '{company} não avançou desta vez.', cert_expiring: 'A certificação {name} expira a {expires}.',
    certificate: 'Novo certificado ORBE: {language} {level}.', placement: 'Colocação registada em {company}. Parabéns!', cv_received: 'Novo CV recebido: {professional}.',
    interview_requested: '{company} pediu entrevista.',
  },
  errors: {
    invalid_credentials: 'Email ou palavra-passe incorretos.', account_locked: 'Conta bloqueada temporariamente após várias tentativas. Tente daqui a 15 minutos.',
    email_taken: 'Já existe uma conta com este email.', password_too_short: 'A palavra-passe precisa de pelo menos 10 caracteres.', password_common: 'Essa palavra-passe é demasiado comum.',
    password_contains_email: 'A palavra-passe não pode conter o seu email.', password_contains_name: 'A palavra-passe não pode conter o seu nome.', terms_required: 'É necessário aceitar os termos.',
    token_invalid: 'O link é inválido ou expirou.', code_invalid: 'Código incorreto.', consent_required: 'Precisa de dar o consentimento de envio primeiro.', already_sent: 'Já enviou o CV a esta empresa nos últimos 90 dias.',
    upload_rejected: 'Ficheiro rejeitado: tipo não permitido.', file_too_large: 'Ficheiro demasiado grande.', rate_limited: 'Demasiados pedidos. Aguarde um pouco.', validation: 'Verifique os campos assinalados.',
    access_level: 'Este material requer outro nível de acesso.', link_invalid: 'Este link não é válido.', link_expired: 'Este link expirou.', unauthenticated: 'Inicie sessão para continuar.',
    email_not_verified: 'Confirme o seu email primeiro.', slug_taken: 'Esse identificador já existe.',
    demo_unavailable: 'Esta função precisa do servidor e não está disponível na demonstração.',
  },
  demo: {
    banner: 'Modo demonstração: a plataforma corre neste navegador com dados de exemplo. Nenhum email é enviado e nada sai do seu computador.',
    reset: 'Repor dados de demonstração',
    fileNote: 'Na demonstração os documentos abrem aqui. Com o servidor, o PDF é descarregado.',
    openLink: 'Abrir o link seguro (vista da empresa)',
  },
  auth: {
    loginTitle: ['Bem-vindo', 'de volta.'], loginLead: 'Um só acesso para lições, perfil, portfólio, CV e candidaturas.', email: 'Email', password: 'Palavra-passe',
    show: 'Mostrar', hide: 'Ocultar', submit: 'Entrar', forgot: 'Esqueceu-se da palavra-passe?', noAccount: 'Ainda não tem conta?', create: 'Criar conta',
    mfaTitle: 'Verificação em dois passos', mfaLead: 'Introduza o código de 6 dígitos da sua aplicação de autenticação.', code: 'Código', verify: 'Verificar',
    registerTitle: ['Crie a sua', 'conta.'], registerLead: 'Gratuito para profissionais e empresas. Confirma o email e começa.', iam: 'Sou', name: 'Nome completo', companyName: 'Nome da empresa',
    acceptTerms: 'Li e aceito os Termos de Utilização e a Política de Privacidade.', marketing: 'Quero receber as Notas da oficina (opcional).', registerSubmit: 'Criar conta',
    haveAccount: 'Já tem conta?', passwordHint: 'Mínimo 10 caracteres. Uma frase é mais segura do que uma palavra.',
    verifyTitle: 'Confirmação de email', verifying: 'A confirmar…', verified: 'Email confirmado. Pode continuar.', goApp: 'Ir para o painel',
    forgotTitle: 'Recuperar acesso', forgotLead: 'Enviamos um link para definir uma nova palavra-passe.', forgotSent: 'Se existir uma conta com este email, enviámos um link. Verifique a caixa de entrada.',
    resetTitle: 'Nova palavra-passe', resetSubmit: 'Guardar palavra-passe', resetDone: 'Palavra-passe alterada. Inicie sessão.',
    unverified: 'Confirme o seu email para ativar todas as funções.', resend: 'Reenviar email', resent: 'Email reenviado.', devLink: 'Ambiente de desenvolvimento: abra o email em',
    unsubscribed: 'Subscrição anulada. Não voltará a receber estes emails.', secure: 'Ligação segura · Autenticação de dois fatores opcional', back: 'Voltar ao site',
  },
  dash: {
    hello: 'Olá, {name}.', leadPro: 'O seu percurso numa página: perfil, línguas e oportunidades no seu ofício.', completeness: 'Perfil completo', improve: 'Para melhorar',
    streak: 'dias seguidos', xp: 'XP esta semana', due: 'cartões para rever', sends: 'Envios', viewed: 'Vistos', positive: 'Respostas positivas',
    recent: 'Envios recentes', saved: 'Materiais guardados', continue: 'Continuar a aprender', certificates: 'Certificados', sendingOn: 'Envio automático ativo', sendingOff: 'Envio automático desligado',
    sendingPaused: 'Envio automático em pausa', manage: 'Gerir', expiring: 'Certificações a expirar', portfolioPhotos: 'fotos no portfólio',
    sugg: { basics: 'Complete os dados pessoais e de contacto', trade: 'Indique o seu ofício', years: 'Indique os anos de experiência', experience: 'Adicione experiência profissional', experience_detail: 'Descreva cada experiência', certifications: 'Adicione certificações válidas', welding: 'Indique processos e posições de soldadura', standards: 'Indique as normas que conhece', materials: 'Indique os materiais com que trabalha', languages: 'Adicione as línguas que fala', portfolio: 'Publique pelo menos 3 fotos de obra', summary: 'Escreva um resumo profissional' },
    leadCompany: 'Vagas, candidatos e respostas num só lugar.', openVacancies: 'Vagas abertas', received: 'CVs recebidos', interviews: 'Entrevistas',
    leadHr: 'Pipeline de empresas, tarefas e envios da equipa.', pipeline: 'Pipeline', tasks: 'Tarefas', interviewsReq: 'Entrevistas pedidas', recentSends: 'Envios recentes',
    leadAdmin: 'Indicadores da plataforma.',
  },
  profile: {
    title: 'Perfil profissional', lead: 'Quanto mais completo, melhor o CV e as correspondências.', basics: 'Dados pessoais', trade: 'Ofício e experiência',
    welding: 'Soldadura, materiais e normas', mobility: 'Disponibilidade e mobilidade', summary: 'Resumo', name: 'Nome', headline: 'Título profissional', phone: 'Telefone',
    nationality: 'Nacionalidade', country: 'País', city: 'Cidade', tradeLabel: 'Ofício', years: 'Anos de experiência', materials: 'Materiais', pipeMin: 'Diâmetro mín. (″)', pipeMax: 'Diâmetro máx. (″)',
    processes: 'Processos', positions: 'Posições', standards: 'Normas', availability: 'Disponibilidade', countries: 'Países onde aceita trabalhar (separados por vírgula)',
    travel: 'Disponível para deslocações', relocation: 'Disponível para mudar de residência', salary: 'Expectativa salarial', currency: 'Moeda', period: 'Período',
    periods: { hour: 'hora', day: 'dia', month: 'mês', year: 'ano' }, summaryLabel: 'Resumo profissional (aparece no CV)', experience: 'Experiência', addExperience: 'Adicionar experiência',
    company: 'Empresa', role: 'Função', location: 'Local', start: 'Início', end: 'Fim (vazio = atual)', description: 'Descrição', certifications: 'Certificações',
    addCert: 'Adicionar certificação', certName: 'Certificação', issuer: 'Entidade', code: 'N.º', issued: 'Emissão', expires: 'Validade', expired: 'Expirada', expiresSoon: 'Expira em breve',
    languages: 'Línguas', addLanguage: 'Adicionar língua', level: 'Nível', orbeVerified: 'Certificado ORBE', documents: 'Documentos', addDocument: 'Carregar documento', docTitle: 'Título do documento', privateDocs: 'Privados: só você e a equipa ORBE os veem.',
  },
  portfolio: {
    title: 'Portfólio de obra', lead: 'Fotografias do seu trabalho concluído. Comprimidas automaticamente; a localização GPS é removida.', add: 'Adicionar fotografia',
    photo: 'Fotografia', titleLabel: 'Título', description: 'Descrição', material: 'Material', size: 'Diâmetro / espessura', location: 'Local', date: 'Data da obra',
    visibility: 'Visibilidade', public: 'Visível para empresas', private: 'Privada', watermark: 'Adicionar marca de água com o meu nome', uploading: 'A carregar e comprimir…', empty: 'Ainda não há fotografias. Comece pelas suas melhores juntas.',
  },
  cv: {
    title: 'CV automático', lead: 'Gerado a partir do seu perfil e portfólio. Escolha língua, modelo e, se quiser, uma vaga para o adaptar.', language: 'Língua do CV', template: 'Modelo',
    templates: { atelier: 'Atelier', linha: 'Linha', oficina: 'Oficina' }, target: 'Adaptar a uma vaga', generic: 'Versão geral', generate: 'Gerar PDF', generating: 'A gerar…',
    history: 'PDFs gerados', ready: 'Pronto', pending: 'A gerar', failed: 'Falhou', preview: 'Pré-visualização (versão web)', openWeb: 'Abrir versão web',
  },
  opp: {
    title: 'Oportunidades e envios', lead: 'Correspondências com vagas de empresas registadas. Nada é enviado sem o seu consentimento.', matches: 'Correspondências', prefs: 'Envio automático', history: 'Histórico de envios',
    sendNow: 'Enviar CV', sent: 'Enviado', why: 'Porquê', consentTitle: 'Consentimento para envio do CV', consentText: 'Autorizo a ORBE a enviar o meu CV e um link seguro para o meu perfil e portfólio às empresas registadas que correspondam ao meu perfil, de acordo com as preferências abaixo. Posso pausar ou retirar este consentimento a qualquer momento.',
    consentGive: 'Dar consentimento', consentWithdraw: 'Retirar consentimento', consentOn: 'Consentimento dado', enabled: 'Enviar automaticamente', paused: 'Pausar envios', minScore: 'Correspondência mínima',
    perWeek: 'Máximo por semana', sectors: 'Só estes sectores (vazio = todos)', countriesF: 'Só estes países (vazio = todos)', blocked: 'Nunca enviar a', cvLang: 'Língua do CV enviado', cvTemplate: 'Modelo',
    company: 'Empresa', vacancy: 'Vaga', when: 'Quando', viewedAt: 'Visto em', channelL: 'Canal', emptyHistory: 'Ainda não foi enviado nenhum CV.', noMatches: 'Sem correspondências de momento. Complete o perfil para aparecerem mais.',
    start: 'Início', duration: 'Duração', safeguards: 'Proteções: máximo semanal, 90 dias sem repetir a mesma empresa, link seguro que expira em 30 dias e registo de cada envio.',
  },
  learn: {
    title: 'Línguas técnicas', lead: 'Inglês e francês para a obra e a oficina, do A1 ao B2: soldadura, tubagem, caldeiraria e serralharia.', path: 'Percurso', flashcards: 'Flashcards', glossary: 'Glossário', level: 'Nível', lessons: 'lições',
    start: 'Começar', review: 'Rever', certified: 'Certificado', score: 'Resultado', intro: 'Introdução', vocab: 'Vocabulário', phrases: 'Frases', practice: 'Exercícios', speaking: 'Prática oral',
    listen: 'Ouvir', check: 'Verificar', correct: 'Certo', wrong: 'Ainda não', answer: 'Resposta', finish: 'Terminar lição', result: 'Resultado', passed: 'Lição concluída', notPassed: 'Precisa de 70 % para concluir. Tente outra vez.',
    newCert: 'Novo certificado: nível {level} concluído. Já aparece no seu perfil e CV.', record: 'Gravar', stop: 'Parar', recorded: 'Gravação guardada', model: 'Exemplo', mic: 'O microfone não está disponível neste dispositivo.',
    chooseMeaning: 'O que significa?', chooseWord: 'Como se diz', orderWords: 'Ordene as palavras', fillBlank: 'Complete a frase', matchPairs: 'Ligue os pares', reset: 'Recomeçar',
    cardsDue: 'cartões para hoje', noCards: 'Nada para rever agora. Conclua lições para adicionar vocabulário.', showAnswer: 'Mostrar resposta', again: 'De novo', hard: 'Difícil', good: 'Bem', easy: 'Fácil',
    allCats: 'Todas as categorias', backToPath: 'Voltar ao percurso', streak: 'dias seguidos', tapToHear: 'Toque para ouvir',
  },
  lib: {
    title: 'Biblioteca técnica', lead: 'Manuais, tabelas, checklists, glossário e modelos. Pesquisável e sempre atualizado.', categories: { handbook: 'Manuais', table: 'Tabelas', checklist: 'Checklists', glossary: 'Glossário', template: 'Modelos', video: 'Vídeos', course: 'Curso' },
    access: { free: 'Gratuito', premium: 'Premium', course: 'Curso' }, bookmarked: 'Guardados', locked: 'Requer acesso {access}', version: 'versão', downloads: 'downloads', tools: 'Ferramentas profissionais',
    calc: 'Calculadora de comprimento de corte', sketch: 'Esboço isométrico', sketchLead: 'Desenhe linhas nos eixos isométricos (30°). Clique para pontos, duplo clique para terminar.', clear: 'Limpar', undo: 'Desfazer', exportPng: 'Exportar PNG',
  },
  account: {
    title: 'Conta e privacidade', security: 'Segurança', changePassword: 'Alterar palavra-passe', current: 'Palavra-passe atual', newPassword: 'Nova palavra-passe', twofa: 'Autenticação de dois fatores',
    twofaOn: 'Ativa', twofaOff: 'Desativada', enable2fa: 'Ativar', disable2fa: 'Desativar', scan: 'Leia o código com Google Authenticator, Microsoft Authenticator ou similar e introduza o código gerado.',
    privacy: 'Privacidade e dados', consents: 'Consentimentos', marketing: 'Notas da oficina (newsletter)', cvSending: 'Envio do CV a empresas', export: 'Exportar os meus dados (JSON)',
    exportLead: 'Uma cópia de todos os dados associados à sua conta (RGPD art. 15 e 20 · LGPD art. 18).', deleteTitle: 'Eliminar conta', deleteLead: 'Apaga o perfil, portfólio, documentos, CVs e progresso. Os links partilhados deixam de funcionar. Não pode ser desfeito.',
    deleteConfirm: 'Confirme com a sua palavra-passe', deleteButton: 'Eliminar definitivamente', history: 'Histórico de consentimentos', interfaceLang: 'Idioma da interface',
  },
  company: {
    title: 'Perfil da empresa', lead: 'Visível para a equipa ORBE e para os profissionais a quem envia pedidos.', name: 'Nome', sector: 'Sector', country: 'País', city: 'Cidade', website: 'Website',
    description: 'Descrição', contactName: 'Pessoa de contacto', contactEmail: 'Email para receber CVs', vacancies: 'Vagas', newVacancy: 'Nova vaga', vacancyTitle: 'Título', trade: 'Ofício',
    start: 'Início', duration: 'Duração', headcount: 'N.º de pessoas', requirements: 'Requisitos', certs: 'Certificações (separadas por vírgula)', minYears: 'Anos mínimos', langReq: 'Língua exigida',
    statusL: { open: 'Aberta', paused: 'Em pausa', closed: 'Fechada' }, matches: 'Profissionais compatíveis', received: 'CVs recebidos', noReceived: 'Ainda não recebeu CVs. Publique uma vaga para começar.',
    markInterested: 'Tenho interesse', requestInterview: 'Pedir entrevista', decline: 'Recusar', contactHidden: 'O contacto aparece quando mostrar interesse.', optInNote: 'Só aparecem profissionais que autorizaram ser apresentados a empresas.',
  },
  hr: {
    crmTitle: 'CRM de empresas', crmLead: 'Pipeline, notas, tarefas e contactos de cada empresa.', addCompany: 'Adicionar empresa', prospect: 'Prospeto', registered: 'Registada', owner: 'Responsável',
    notes: 'Notas', addNote: 'Adicionar nota', tasks: 'Tarefas', addTask: 'Adicionar tarefa', due: 'Prazo', outreach: 'Contactar com modelo', sendOutreach: 'Enviar email', sends: 'Profissionais enviados',
    placements: 'Colocações', registerPlacement: 'Registar colocação', proTitle: 'Profissionais', proLead: 'Pesquise, veja o perfil e envie em nome do profissional (com o consentimento dele).',
    sendTo: 'Enviar a', consentMissing: 'Sem consentimento de envio', sendsTitle: 'Todos os envios', sendsLead: 'O que foi enviado, a quem, e o resultado.', templatesTitle: 'Modelos de contacto',
    mergeFields: 'Campos: {{company}}, {{contact}}, {{sender}}', subject: 'Assunto', body: 'Texto', vacancies: 'Vagas', changeStatus: 'Alterar estado',
  },
  admin: {
    analytics: 'Indicadores', totals: { professionals: 'Profissionais', companies: 'Empresas registadas', prospects: 'Prospetos', lessonsCompleted: 'Lições concluídas', certificates: 'Certificados', cvsGenerated: 'CVs gerados', sends: 'Envios', viewed: 'Vistos', responses: 'Respostas', positive: 'Positivas', placements: 'Colocações', downloads: 'Downloads' },
    funnel: 'Funil de envios', weekly: 'Últimas 12 semanas', byTrade: 'Profissionais por ofício', topMaterials: 'Materiais mais descarregados', queue: 'Fila de tarefas', runSending: 'Executar envio agora',
    usersTitle: 'Utilizadores', role: 'Função', verified: 'Verificado', disable: 'Bloquear', enable: 'Desbloquear', plan: 'Plano', contentTitle: 'Conteúdos', languages: 'Línguas de aprendizagem',
    reload: 'Recarregar pacotes', newMaterial: 'Novo material', newVersion: 'Nova versão', slug: 'Identificador (url)', titlePt: 'Título PT', titleEn: 'Título EN', category: 'Categoria', access: 'Acesso',
    auditTitle: 'Registo de auditoria', mailTitle: 'Caixa de saída (desenvolvimento)', mailLead: 'Em desenvolvimento os emails ficam aqui em vez de serem enviados.',
  },
  share: {
    kicker: 'Perfil partilhado pela ORBE', for: 'Para {company}', vacancy: 'Vaga', match: 'Correspondência', cvPdf: 'CV em PDF', webCv: 'CV versão web', interested: 'Tenho interesse',
    interview: 'Pedir entrevista', decline: 'Não avançar', thanks: 'Resposta registada. O profissional e a equipa ORBE foram notificados.', contact: 'Contacto', expires: 'Link válido até {date}.', work: 'Obra selecionada',
  },
};

const en = {
  common: {
    save: 'Save', saved: 'Saved', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', add: 'Add', close: 'Close', back: 'Back', next: 'Next', search: 'Search', loading: 'Loading…',
    none: 'Nothing here yet.', all: 'All', yes: 'Yes', no: 'No', open: 'Open', download: 'Download', upload: 'Upload', send: 'Send', confirm: 'Confirm', error: 'Something went wrong. Please try again.',
    required: 'Required field.', optional: 'optional', view: 'View', status: 'Status', date: 'Date', score: 'Match', logout: 'Log out', site: 'ORBE website', notifications: 'Notifications',
    markRead: 'Mark as read', language: 'Language', menu: 'Menu', retry: 'Try again', create: 'Create', from: 'from', to: 'to', present: 'present', new: 'New',
  },
  roles: { professional: 'Professional', company: 'Company', hr: 'HR team', admin: 'Administration' },
  nav: {
    dashboard: 'Dashboard', profile: 'Profile', portfolio: 'Portfolio', cv: 'CV', opportunities: 'Opportunities', learn: 'Languages', library: 'Library', account: 'Account', company: 'Company',
    vacancies: 'Vacancies', candidates: 'Candidates', crm: 'Company CRM', professionals: 'Professionals', sends: 'Sends', templates: 'Templates', users: 'Users', content: 'Content', audit: 'Audit',
    mail: 'Mail (dev)', tools: 'Tools',
  },
  trades: { welder: 'Welder', pipefitter: 'Pipefitter', boilermaker: 'Boilermaker', metalworker: 'Metalworker', fabricator: 'Metalworker', supervisor: 'Foreman / Supervisor', designer: 'Piping designer' },
  materials: { carbon_steel: 'Carbon steel', stainless: 'Stainless', chrome_moly: 'Chrome-moly', duplex: 'Duplex', nickel_alloys: 'Nickel alloys', aluminium: 'Aluminium', galvanized: 'Galvanized steel', copper_nickel: 'Copper-nickel', hdpe: 'HDPE' },
  availability: { immediate: 'Immediate', '30d': 'Within 30 days', '90d': 'Within 90 days', unavailable: 'Unavailable' },
  sendStatus: { queued: 'Queued', sent: 'Sent', viewed: 'Viewed', interested: 'Interested', interview: 'Interview', hired: 'Hired', declined: 'Declined', failed: 'Failed' },
  crmStatus: { new: 'New', contacted: 'Contacted', interested: 'Interested', interview: 'Interview', hired: 'Hired', lost: 'Lost' },
  channel: { auto: 'Automatic', manual: 'Manual', hr: 'HR team' },
  reasons: {
    trade: 'Trade', trade_related: 'Related trade', certifications: 'Certifications', processes: 'Processes', positions: 'Positions', location: 'Location / mobility', standards: 'Codes',
    materials: 'Materials', experience: 'Experience', availability: 'Availability', language: 'Language', unavailable: 'Unavailable',
  },
  notif: {
    cv_sent: 'Your CV was sent to {company}.', cv_viewed: '{company} viewed your CV.', company_interested: '{company} is interested.', company_interview: '{company} requested an interview.',
    company_declined: '{company} did not move forward this time.', cert_expiring: 'Certification {name} expires on {expires}.', certificate: 'New ORBE certificate: {language} {level}.',
    placement: 'Placement recorded at {company}. Congratulations!', cv_received: 'New CV received: {professional}.', interview_requested: '{company} requested an interview.',
  },
  errors: {
    invalid_credentials: 'Wrong email or password.', account_locked: 'Account temporarily locked after several attempts. Try again in 15 minutes.', email_taken: 'An account with this email already exists.',
    password_too_short: 'The password needs at least 10 characters.', password_common: 'That password is too common.', password_contains_email: 'The password cannot contain your email.',
    password_contains_name: 'The password cannot contain your name.', terms_required: 'You need to accept the terms.', token_invalid: 'The link is invalid or expired.', code_invalid: 'Wrong code.',
    consent_required: 'Give your sending consent first.', already_sent: 'You already sent your CV to this company in the last 90 days.', upload_rejected: 'File rejected: type not allowed.',
    file_too_large: 'File too large.', rate_limited: 'Too many requests. Please wait a moment.', validation: 'Check the highlighted fields.', access_level: 'This material requires another access level.',
    link_invalid: 'This link is not valid.', link_expired: 'This link has expired.', unauthenticated: 'Log in to continue.', email_not_verified: 'Confirm your email first.', slug_taken: 'That identifier already exists.',
    demo_unavailable: 'This feature needs the server and is not available in the demo.',
  },
  demo: {
    banner: 'Demo mode: the platform runs in this browser with sample data. No email is sent and nothing leaves your computer.',
    reset: 'Reset demo data',
    fileNote: 'In the demo, documents open here. With the server, the PDF is downloaded.',
    openLink: 'Open the secure link (company view)',
  },
  auth: {
    loginTitle: ['Welcome', 'back.'], loginLead: 'One login for lessons, profile, portfolio, CV and applications.', email: 'Email', password: 'Password', show: 'Show', hide: 'Hide', submit: 'Log in',
    forgot: 'Forgot your password?', noAccount: 'No account yet?', create: 'Create account', mfaTitle: 'Two-step verification', mfaLead: 'Enter the 6-digit code from your authenticator app.', code: 'Code', verify: 'Verify',
    registerTitle: ['Create your', 'account.'], registerLead: 'Free for professionals and companies. Confirm your email and start.', iam: 'I am', name: 'Full name', companyName: 'Company name',
    acceptTerms: 'I have read and accept the Terms of Use and the Privacy Policy.', marketing: 'Send me the Workshop notes (optional).', registerSubmit: 'Create account', haveAccount: 'Already have an account?',
    passwordHint: 'At least 10 characters. A phrase is safer than a word.', verifyTitle: 'Email confirmation', verifying: 'Confirming…', verified: 'Email confirmed. You can continue.', goApp: 'Go to dashboard',
    forgotTitle: 'Recover access', forgotLead: 'We send a link to set a new password.', forgotSent: 'If an account exists for this email, we sent a link. Check your inbox.', resetTitle: 'New password',
    resetSubmit: 'Save password', resetDone: 'Password changed. Log in.', unverified: 'Confirm your email to enable every feature.', resend: 'Resend email', resent: 'Email resent.', devLink: 'Development environment: open the email at',
    unsubscribed: 'Unsubscribed. You will not receive these emails again.', secure: 'Secure connection · Optional two-factor authentication', back: 'Back to site',
  },
  dash: {
    hello: 'Hello, {name}.', leadPro: 'Your journey on one page: profile, languages and opportunities.', completeness: 'Profile complete', improve: 'To improve', streak: 'day streak', xp: 'XP this week',
    due: 'cards to review', sends: 'Sends', viewed: 'Viewed', positive: 'Positive replies', recent: 'Recent sends', saved: 'Saved materials', continue: 'Keep learning', certificates: 'Certificates',
    sendingOn: 'Automatic sending on', sendingOff: 'Automatic sending off', sendingPaused: 'Automatic sending paused', manage: 'Manage', expiring: 'Certifications expiring', portfolioPhotos: 'photos in portfolio',
    sugg: { basics: 'Complete personal and contact details', trade: 'Set your trade', years: 'Add years of experience', experience: 'Add work experience', experience_detail: 'Describe each experience', certifications: 'Add valid certifications', welding: 'Add welding processes and positions', standards: 'Add the codes you know', materials: 'Add the materials you work with', languages: 'Add the languages you speak', portfolio: 'Publish at least 3 work photos', summary: 'Write a professional summary' },
    leadCompany: 'Vacancies, candidates and replies in one place.', openVacancies: 'Open vacancies', received: 'CVs received', interviews: 'Interviews', leadHr: 'Company pipeline, tasks and team sends.',
    pipeline: 'Pipeline', tasks: 'Tasks', interviewsReq: 'Interviews requested', recentSends: 'Recent sends', leadAdmin: 'Platform indicators.',
  },
  profile: {
    title: 'Professional profile', lead: 'The more complete, the better your CV and matches.', basics: 'Personal details', trade: 'Trade and experience', welding: 'Welding, materials and codes', mobility: 'Availability and mobility',
    summary: 'Summary', name: 'Name', headline: 'Professional headline', phone: 'Phone', nationality: 'Nationality', country: 'Country', city: 'City', tradeLabel: 'Trade', years: 'Years of experience',
    materials: 'Materials', pipeMin: 'Min. size (″)', pipeMax: 'Max. size (″)', processes: 'Processes', positions: 'Positions', standards: 'Codes', availability: 'Availability',
    countries: 'Countries you accept to work in (comma separated)', travel: 'Willing to travel', relocation: 'Willing to relocate', salary: 'Salary expectation', currency: 'Currency', period: 'Period',
    periods: { hour: 'hour', day: 'day', month: 'month', year: 'year' }, summaryLabel: 'Professional summary (shown on the CV)', experience: 'Experience', addExperience: 'Add experience',
    company: 'Company', role: 'Role', location: 'Location', start: 'Start', end: 'End (empty = current)', description: 'Description', certifications: 'Certifications', addCert: 'Add certification',
    certName: 'Certification', issuer: 'Issuer', code: 'No.', issued: 'Issued', expires: 'Expires', expired: 'Expired', expiresSoon: 'Expires soon', languages: 'Languages', addLanguage: 'Add language',
    level: 'Level', orbeVerified: 'ORBE certified', documents: 'Documents', addDocument: 'Upload document', docTitle: 'Document title', privateDocs: 'Private: only you and the ORBE team see them.',
  },
  portfolio: {
    title: 'Work portfolio', lead: 'Photos of your completed work. Compressed automatically; GPS location is removed.', add: 'Add photo', photo: 'Photo', titleLabel: 'Title', description: 'Description',
    material: 'Material', size: 'Size / thickness', location: 'Location', date: 'Work date', visibility: 'Visibility', public: 'Visible to companies', private: 'Private', watermark: 'Add a watermark with my name',
    uploading: 'Uploading and compressing…', empty: 'No photos yet. Start with your best joints.',
  },
  cv: {
    title: 'Automatic CV', lead: 'Built from your profile and portfolio. Choose language, template and, optionally, a vacancy to tailor it.', language: 'CV language', template: 'Template',
    templates: { atelier: 'Atelier', linha: 'Linha', oficina: 'Oficina' }, target: 'Tailor to a vacancy', generic: 'General version', generate: 'Generate PDF', generating: 'Generating…',
    history: 'Generated PDFs', ready: 'Ready', pending: 'Generating', failed: 'Failed', preview: 'Preview (web version)', openWeb: 'Open web version',
  },
  opp: {
    title: 'Opportunities and sends', lead: 'Matches with vacancies from registered companies. Nothing is sent without your consent.', matches: 'Matches', prefs: 'Automatic sending', history: 'Send history',
    sendNow: 'Send CV', sent: 'Sent', why: 'Why', consentTitle: 'Consent to send my CV', consentText: 'I authorise ORBE to send my CV and a secure link to my profile and portfolio to registered companies that match my profile, according to the preferences below. I can pause or withdraw this consent at any time.',
    consentGive: 'Give consent', consentWithdraw: 'Withdraw consent', consentOn: 'Consent given', enabled: 'Send automatically', paused: 'Pause sending', minScore: 'Minimum match', perWeek: 'Maximum per week',
    sectors: 'Only these sectors (empty = all)', countriesF: 'Only these countries (empty = all)', blocked: 'Never send to', cvLang: 'Language of the CV sent', cvTemplate: 'Template', company: 'Company',
    vacancy: 'Vacancy', when: 'When', viewedAt: 'Viewed', channelL: 'Channel', emptyHistory: 'No CV has been sent yet.', noMatches: 'No matches right now. Complete your profile to see more.', start: 'Start',
    duration: 'Duration', safeguards: 'Safeguards: weekly maximum, 90 days before the same company again, secure link expiring in 30 days, and a record of every send.',
  },
  learn: {
    title: 'Technical languages', lead: 'English and French for the site and the shop, A1 to B2: welding, piping, boilermaking and metalwork.', path: 'Path', flashcards: 'Flashcards', glossary: 'Glossary', level: 'Level', lessons: 'lessons', start: 'Start',
    review: 'Review', certified: 'Certified', score: 'Score', intro: 'Introduction', vocab: 'Vocabulary', phrases: 'Phrases', practice: 'Exercises', speaking: 'Speaking practice', listen: 'Listen',
    check: 'Check', correct: 'Correct', wrong: 'Not yet', answer: 'Answer', finish: 'Finish lesson', result: 'Result', passed: 'Lesson complete', notPassed: 'You need 70% to complete it. Try again.',
    newCert: 'New certificate: level {level} complete. It now shows on your profile and CV.', record: 'Record', stop: 'Stop', recorded: 'Recording saved', model: 'Example', mic: 'The microphone is not available on this device.',
    chooseMeaning: 'What does it mean?', chooseWord: 'How do you say', orderWords: 'Put the words in order', fillBlank: 'Complete the sentence', matchPairs: 'Match the pairs', reset: 'Reset',
    cardsDue: 'cards for today', noCards: 'Nothing to review now. Complete lessons to add vocabulary.', showAnswer: 'Show answer', again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy',
    allCats: 'All categories', backToPath: 'Back to path', streak: 'day streak', tapToHear: 'Tap to hear',
  },
  lib: {
    title: 'Technical library', lead: 'Handbooks, tables, checklists, glossary and templates. Searchable and always current.', categories: { handbook: 'Handbooks', table: 'Tables', checklist: 'Checklists', glossary: 'Glossary', template: 'Templates', video: 'Videos', course: 'Course' },
    access: { free: 'Free', premium: 'Premium', course: 'Course' }, bookmarked: 'Saved', locked: 'Requires {access} access', version: 'version', downloads: 'downloads', tools: 'Professional tools',
    calc: 'Cut-length calculator', sketch: 'Isometric sketchpad', sketchLead: 'Draw on the isometric axes (30°). Click to add points, double-click to finish.', clear: 'Clear', undo: 'Undo', exportPng: 'Export PNG',
  },
  account: {
    title: 'Account and privacy', security: 'Security', changePassword: 'Change password', current: 'Current password', newPassword: 'New password', twofa: 'Two-factor authentication',
    twofaOn: 'On', twofaOff: 'Off', enable2fa: 'Turn on', disable2fa: 'Turn off', scan: 'Scan the code with Google Authenticator, Microsoft Authenticator or similar and enter the generated code.',
    privacy: 'Privacy and data', consents: 'Consents', marketing: 'Workshop notes (newsletter)', cvSending: 'Sending my CV to companies', export: 'Export my data (JSON)',
    exportLead: 'A copy of all data linked to your account (GDPR art. 15 & 20 · LGPD art. 18).', deleteTitle: 'Delete account', deleteLead: 'Erases profile, portfolio, documents, CVs and progress. Shared links stop working. This cannot be undone.',
    deleteConfirm: 'Confirm with your password', deleteButton: 'Delete permanently', history: 'Consent history', interfaceLang: 'Interface language',
  },
  company: {
    title: 'Company profile', lead: 'Visible to the ORBE team and to professionals you contact.', name: 'Name', sector: 'Sector', country: 'Country', city: 'City', website: 'Website', description: 'Description',
    contactName: 'Contact person', contactEmail: 'Email that receives CVs', vacancies: 'Vacancies', newVacancy: 'New vacancy', vacancyTitle: 'Title', trade: 'Trade', start: 'Start', duration: 'Duration',
    headcount: 'Headcount', requirements: 'Requirements', certs: 'Certifications (comma separated)', minYears: 'Minimum years', langReq: 'Required language', statusL: { open: 'Open', paused: 'Paused', closed: 'Closed' },
    matches: 'Matching professionals', received: 'CVs received', noReceived: 'No CVs yet. Publish a vacancy to start.', markInterested: "I'm interested", requestInterview: 'Request interview', decline: 'Decline',
    contactHidden: 'Contact details appear when you show interest.', optInNote: 'Only professionals who agreed to be presented to companies appear here.',
  },
  hr: {
    crmTitle: 'Company CRM', crmLead: 'Pipeline, notes, tasks and contacts for every company.', addCompany: 'Add company', prospect: 'Prospect', registered: 'Registered', owner: 'Owner', notes: 'Notes',
    addNote: 'Add note', tasks: 'Tasks', addTask: 'Add task', due: 'Due', outreach: 'Contact with template', sendOutreach: 'Send email', sends: 'Professionals sent', placements: 'Placements',
    registerPlacement: 'Record placement', proTitle: 'Professionals', proLead: 'Search, view the profile and send on the professional’s behalf (with their consent).', sendTo: 'Send to',
    consentMissing: 'No sending consent', sendsTitle: 'All sends', sendsLead: 'What was sent, to whom, and the outcome.', templatesTitle: 'Outreach templates', mergeFields: 'Fields: {{company}}, {{contact}}, {{sender}}',
    subject: 'Subject', body: 'Body', vacancies: 'Vacancies', changeStatus: 'Change status',
  },
  admin: {
    analytics: 'Indicators', totals: { professionals: 'Professionals', companies: 'Registered companies', prospects: 'Prospects', lessonsCompleted: 'Lessons completed', certificates: 'Certificates', cvsGenerated: 'CVs generated', sends: 'Sends', viewed: 'Viewed', responses: 'Responses', positive: 'Positive', placements: 'Placements', downloads: 'Downloads' },
    funnel: 'Send funnel', weekly: 'Last 12 weeks', byTrade: 'Professionals by trade', topMaterials: 'Most downloaded materials', queue: 'Job queue', runSending: 'Run sending now', usersTitle: 'Users',
    role: 'Role', verified: 'Verified', disable: 'Block', enable: 'Unblock', plan: 'Plan', contentTitle: 'Content', languages: 'Learning languages', reload: 'Reload packs', newMaterial: 'New material',
    newVersion: 'New version', slug: 'Identifier (url)', titlePt: 'Title PT', titleEn: 'Title EN', category: 'Category', access: 'Access', auditTitle: 'Audit log', mailTitle: 'Outbox (development)',
    mailLead: 'In development emails stay here instead of being sent.',
  },
  share: {
    kicker: 'Profile shared by ORBE', for: 'For {company}', vacancy: 'Vacancy', match: 'Match', cvPdf: 'CV as PDF', webCv: 'Web CV', interested: "I'm interested", interview: 'Request interview',
    decline: 'Not moving forward', thanks: 'Reply recorded. The professional and the ORBE team were notified.', contact: 'Contact', expires: 'Link valid until {date}.', work: 'Selected work',
  },
};

export const APP_STRINGS = { pt, en, fr: en };

export function makeT(lang) {
  const dict = APP_STRINGS[lang] || pt;
  return (key, vars) => {
    let v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict);
    if (v == null) v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), en);
    if (v == null) return key;
    if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
    return v;
  };
}
