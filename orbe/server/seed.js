import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { config } from './config.js';
import { one, run, tx } from './db.js';
import { hashPassword } from './lib/password.js';
import { now, randomToken, uid } from './lib/util.js';
import { POLICY_VERSION } from './routes/auth.js';
import { storage } from './services/storage.js';
import { storeMaterialFile } from './routes/library.js';
import * as docs from './services/library-docs.js';
import { completeLesson } from './services/learning.js';

/**
 * Demo data so every screen has realistic content. All people and companies are fictitious
 * and use the reserved .test domain. Password for every demo account: OrbeDemo#2026
 */
export const DEMO_PASSWORD = 'OrbeDemo#2026';

export async function seed({ withMaterials = true } = {}) {
  if (one('SELECT 1 FROM users LIMIT 1')) return false;
  const hash = await hashPassword(DEMO_PASSWORD);
  const t = now();
  const user = (email, role, name, locale = 'pt') => {
    const id = uid();
    run('INSERT INTO users (id, email, password_hash, role, name, locale, email_verified_at) VALUES (?,?,?,?,?,?,?)', id, email, hash, role, name, locale, t);
    for (const k of ['terms', 'privacy']) run('INSERT INTO consents (user_id, kind, granted, version) VALUES (?,?,1,?)', id, k, POLICY_VERSION);
    return id;
  };

  const ids = {};
  tx(() => {
    ids.admin = user('admin@orbe.test', 'admin', 'Inês Moreira');
    ids.hr = user('rh@orbe.test', 'hr', 'Rui Antunes');

    // Professionals
    const pro = (email, name, p, extra = {}) => {
      const id = user(email, 'professional', name, extra.locale || 'pt');
      run(`INSERT INTO profiles (user_id, headline, phone, nationality, country, city, trade, years_experience, materials, pipe_size_min, pipe_size_max,
           welding_processes, welding_positions, standards, availability, mobility_countries, travel, relocation, salary_expectation, salary_currency, salary_period, summary, public_slug, updated_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        id, p.headline, p.phone, p.nationality, p.country, p.city, p.trade, p.years, JSON.stringify(p.materials), p.min, p.max,
        JSON.stringify(p.processes), JSON.stringify(p.positions), JSON.stringify(p.standards), p.availability, JSON.stringify(p.mobility), 1, p.relocation ? 1 : 0,
        p.salary, 'EUR', 'month', p.summary, randomToken(9), t);
      run('INSERT INTO sending_prefs (user_id, enabled, cv_language, min_score, max_per_week) VALUES (?,?,?,?,?)', id, extra.sending ? 1 : 0, extra.cvLang || 'en', 60, 5);
      run('INSERT INTO subscriptions (user_id) VALUES (?)', id);
      if (extra.sending) run("INSERT INTO consents (user_id, kind, granted, version) VALUES (?,'cv_sending',1,?)", id, POLICY_VERSION);
      for (const e of p.experiences) run('INSERT INTO experiences (id, user_id, company, role, location, start_date, end_date, description, tags) VALUES (?,?,?,?,?,?,?,?,?)', uid(), id, e[0], e[1], e[2], e[3], e[4], e[5], '[]');
      for (const c of p.certs) run('INSERT INTO certifications (id, user_id, name, issuer, code, issued_at, expires_at) VALUES (?,?,?,?,?,?,?)', uid(), id, c[0], c[1], c[2], c[3], c[4]);
      for (const l of p.langs) run('INSERT INTO profile_languages (user_id, language, level, source) VALUES (?,?,?,?)', id, l[0], l[1], 'self');
      return id;
    };

    ids.joao = pro('joao.silva@orbe.test', 'João Silva', {
      headline: 'Soldador de tubagem 6G · TIG e elétrodo revestido', phone: '+351 912 000 101', nationality: 'Portuguesa', country: 'Portugal', city: 'Setúbal',
      trade: 'welder', years: 12, materials: ['carbon_steel', 'stainless', 'chrome_moly'], min: 0.5, max: 24, processes: ['GTAW', 'SMAW'], positions: ['6G', '2G', '5G'],
      standards: ['ASME IX', 'ASME B31.3', 'EN ISO 9606-1'], availability: 'immediate', mobility: ['France', 'Belgium', 'Netherlands', 'Spain'], relocation: false, salary: 3200,
      summary: 'Soldador de tubagem com 12 anos em refinarias, químicas e paragens programadas. Qualificado 6G em GTAW e SMAW em aço carbono, inox e P91. Taxa de reparação inferior a 2 %.',
      experiences: [
        ['Atlântico Industrial Services', 'Soldador de tubagem 6G', 'Sines, PT', '2021-03-01', null, 'Linhas de processo em aço carbono e inox (2″–24″) em paragens de refinaria. Raiz GTAW, enchimento SMAW, juntas radiografadas a 100 %.'],
        ['Normandie Tuyauterie', 'Soldador TIG', 'Le Havre, FR', '2018-05-01', '2021-02-01', 'Tubagem de vapor em P91 com pré-aquecimento e TTPS. Trabalho em equipa franco-portuguesa.'],
        ['Metalúrgica do Sado', 'Serralheiro-soldador', 'Setúbal, PT', '2013-09-01', '2018-04-01', 'Pré-fabricação de spools em oficina, ASME B31.3.'],
      ],
      certs: [['ISO 9606-1 141 P BW FM1 S t12 D60 H-L045', 'TÜV Rheinland', 'PT-9606-4471', '2024-06-10', '2027-06-10'], ['ASME IX WPQ 6G GTAW/SMAW', 'Bureau Veritas', 'BV-WPQ-2231', '2024-01-15', '2026-12-28'], ['Formação SST trabalho a quente', 'ACT', 'SST-1180', '2023-02-01', null]],
      langs: [['pt', 'native'], ['es', 'B1']],
    }, { sending: true, cvLang: 'en' });

    ids.ana = pro('ana.costa@orbe.test', 'Ana Costa', {
      headline: 'Tubista e encarregada de montagem', phone: '+351 913 000 202', nationality: 'Portuguesa', country: 'Portugal', city: 'Porto',
      trade: 'pipefitter', years: 9, materials: ['carbon_steel', 'stainless'], min: 1, max: 30, processes: [], positions: [], standards: ['ASME B31.3', 'ASME B16.5'],
      availability: '30d', mobility: ['France', 'Germany'], relocation: true, salary: 2900,
      summary: 'Tubista com 9 anos em montagem de pipe racks e skids. Leitura de isométricos e P&ID, coordenação de equipas até 8 pessoas.',
      experiences: [['Rhein Anlagenbau', 'Tubista sénior', 'Ludwigshafen, DE', '2020-01-01', null, 'Montagem de racks e testes hidrostáticos.'], ['Atlântico Industrial Services', 'Tubista', 'Sines, PT', '2016-02-01', '2019-12-01', 'Spools 2″–30″, flanges classe 150–600.']],
      certs: [['Trabalhos em altura', 'APSEI', 'ALT-551', '2024-03-01', '2027-03-01']],
      langs: [['pt', 'native'], ['en', 'A2']],
    }, { sending: true, cvLang: 'fr' });

    ids.carlos = pro('carlos.mendes@orbe.test', 'Carlos Mendes', {
      headline: 'Caldeireiro · chapa grossa e reservatórios', phone: '+351 914 000 303', nationality: 'Brasileira', country: 'Portugal', city: 'Aveiro',
      trade: 'boilermaker', years: 15, materials: ['carbon_steel', 'stainless', 'duplex'], min: 2, max: 48, processes: ['SMAW', 'FCAW', 'SAW'], positions: ['3G', '4G'],
      standards: ['ASME VIII', 'API 650', 'EN 13480'], availability: 'immediate', mobility: ['Spain', 'France'], relocation: false, salary: 3000,
      summary: 'Caldeireiro com 15 anos em reservatórios, tanques API 650 e estruturas de chapa grossa.',
      experiences: [['Caldeiraria Aveirense', 'Caldeireiro chefe de equipa', 'Aveiro, PT', '2017-01-01', null, 'Tanques API 650 e reservatórios ASME VIII.']],
      certs: [['ISO 9606-1 136 P BW', 'ISQ', 'ISQ-77812', '2023-05-01', '2025-05-01']],
      langs: [['pt', 'native'], ['es', 'B2']],
    }, { sending: false });

    ids.paulo = pro('paulo.rocha@orbe.test', 'Paulo Rocha', {
      headline: 'Serralheiro · estruturas metálicas e caixilharia', phone: '+351 915 000 404', nationality: 'Portuguesa', country: 'Portugal', city: 'Leiria',
      trade: 'metalworker', years: 11, materials: ['carbon_steel', 'galvanized', 'aluminium', 'stainless'], min: null, max: null, processes: ['GMAW', 'SMAW'], positions: ['2F', '3F', '4F', '2G'],
      standards: ['EN 1090-2', 'EN ISO 9606-1'], availability: '30d', mobility: ['France', 'Belgium', 'Luxembourg'], relocation: false, salary: 2600,
      summary: 'Serralheiro com 11 anos em estruturas metálicas, coberturas e caixilharia. Leitura de desenho, corte, quinagem, soldadura MAG e montagem em obra.',
      experiences: [['Metalúrgica do Lis', 'Serralheiro chefe de equipa', 'Leiria, PT', '2019-03-01', null, 'Estruturas de naves industriais EN 1090-2 EXC2, perfis IPE e HEB, ligações aparafusadas e soldadas.'], ['Serralharia Central', 'Serralheiro', 'Pombal, PT', '2014-06-01', '2019-02-01', 'Portões, guardas, escadas e caixilharia em aço e alumínio.']],
      certs: [['ISO 9606-1 135 P FW FM1 S', 'ISQ', 'ISQ-90211', '2024-09-01', '2027-09-01'], ['Trabalhos em altura', 'APSEI', 'ALT-882', '2025-01-15', '2028-01-15']],
      langs: [['pt', 'native'], ['fr', 'A2']],
    }, { sending: false });

    // Companies
    const company = (name, sector, country, city, email, contact, owner, registered = 1, status = 'new') => {
      const id = uid();
      const ownerId = owner ? user(email, 'company', contact, 'en') : null;
      run('INSERT INTO companies (id, owner_user_id, name, sector, country, city, website, description, contact_name, contact_email, registered, crm_status, hr_owner_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
        id, ownerId, name, sector, country, city, null, `${name} — ${sector}.`, contact, email, registered, status, ids.hr);
      return id;
    };
    ids.atlantico = company('Atlântico Industrial Services', 'Oil & gas', 'Portugal', 'Sines', 'rh@atlantico.test', 'Marta Leal', true, 1, 'interested');
    ids.normandie = company('Normandie Tuyauterie', 'Petrochemical', 'France', 'Le Havre', 'recrutement@normandie.test', 'Julien Morel', true, 1, 'contacted');
    ids.rhein = company('Rhein Anlagenbau', 'Chemical', 'Germany', 'Ludwigshafen', 'jobs@rhein.test', 'Katrin Weber', true, 1, 'new');
    ids.nordic = company('Nordic Process Piping', 'Energy', 'Netherlands', 'Rotterdam', 'hr@nordicpp.test', 'Sanne de Vries', false, 0, 'new');
    ids.iberica = company('Ibérica Montajes', 'Power', 'Spain', 'Tarragona', 'personal@iberica.test', 'Lucía Ortega', false, 0, 'contacted');

    const vac = (companyId, title, trade, country, city, req, start, duration, headcount) =>
      run('INSERT INTO vacancies (id, company_id, title, trade, country, city, start_date, duration, headcount, requirements) VALUES (?,?,?,?,?,?,?,?,?,?)',
        uid(), companyId, title, trade, country, city, start, duration, headcount, JSON.stringify(req));
    vac(ids.normandie, 'Soudeur tuyauteur 6G — arrêt raffinerie', 'welder', 'France', 'Le Havre', { certifications: ['9606-1'], processes: ['GTAW', 'SMAW'], positions: ['6G'], standards: ['ASME B31.3'], materials: ['carbon_steel', 'chrome_moly'], minYears: 5, languages: [{ language: 'fr', level: 'A2' }] }, '2027-02-01', '6 semaines', 12);
    vac(ids.rhein, 'Pipe welder — stainless process lines', 'welder', 'Germany', 'Ludwigshafen', { certifications: ['9606-1'], processes: ['GTAW'], positions: ['6G'], materials: ['stainless'], minYears: 4, languages: [{ language: 'en', level: 'A2' }] }, '2027-01-15', '4 months', 6);
    vac(ids.atlantico, 'Tubista — montagem de racks', 'pipefitter', 'Portugal', 'Sines', { standards: ['ASME B31.3', 'ASME B16.5'], materials: ['carbon_steel'], minYears: 5 }, '2027-01-10', '3 meses', 8);
    vac(ids.atlantico, 'Serralheiro — estruturas metálicas', 'metalworker', 'Portugal', 'Sines', { certifications: ['9606-1'], processes: ['GMAW'], standards: ['EN 1090-2'], materials: ['carbon_steel', 'galvanized'], minYears: 5 }, '2027-02-15', '4 meses', 5);
    vac(ids.rhein, 'Pipefitter — rack installation', 'pipefitter', 'Germany', 'Ludwigshafen', { standards: ['ASME B31.3'], minYears: 6, languages: [{ language: 'en', level: 'B1' }] }, '2027-03-01', '6 months', 4);

    run("INSERT INTO crm_notes (id, company_id, author_id, body) VALUES (?,?,?,?)", uid(), ids.normandie, ids.hr, 'Chamada com Julien: precisam de 12 soldadores 6G para a paragem de fevereiro. Enviar perfis com francês A2+.');
    run("INSERT INTO crm_notes (id, company_id, author_id, body) VALUES (?,?,?,?)", uid(), ids.atlantico, ids.hr, 'Interessados em tubistas para Sines. Reunião marcada.');
    run('INSERT INTO crm_tasks (id, company_id, assignee_id, title, due_at) VALUES (?,?,?,?,?)', uid(), ids.normandie, ids.hr, 'Confirmar datas do arrêt e alojamento', new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10));
    run('INSERT INTO crm_tasks (id, company_id, assignee_id, title, due_at) VALUES (?,?,?,?,?)', uid(), ids.nordic, ids.hr, 'Primeiro contacto — apresentar a ORBE', new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10));
    run('INSERT INTO outreach_templates (id, name, locale, subject, body) VALUES (?,?,?,?,?)', uid(), 'Introduction (EN)', 'en', 'Qualified piping professionals for {{company}}',
      'Dear {{contact}},\n\nORBE trains and represents qualified pipefitters, welders and boilermakers, with certified technical English and French.\n\nWe would be glad to present profiles matched to your next projects. Registration is free for companies.\n\nBest regards,\n{{sender}} — ORBE HR');
    run('INSERT INTO outreach_templates (id, name, locale, subject, body) VALUES (?,?,?,?,?)', uid(), 'Présentation (FR)', 'fr', 'Des professionnels qualifiés pour {{company}}',
      'Bonjour {{contact}},\n\nORBE forme et représente des tuyauteurs, soudeurs et chaudronniers qualifiés, avec un niveau de français technique certifié.\n\nNous serions ravis de vous présenter des profils adaptés à vos prochains chantiers.\n\nCordialement,\n{{sender}} — RH ORBE');
  });

  // Portfolio photos for João (from the site imagery)
  const imgDir = path.join(config.root, 'public', 'img');
  const photos = [
    ['welder-tig-1024.webp', 'Raiz GTAW em P91, posição 6G', 'Cromo-molibdénio P91', '6″', 'Le Havre, FR'],
    ['piping-stainless-1024.webp', 'Skid de processo em inox', 'Inox 316L', '1″–4″', 'Setúbal, PT'],
    ['heavy-fabrication-1024.webp', 'Componente de caldeiraria pesada', 'S355', '40 mm', 'Aveiro, PT'],
    ['pipe-handling-1024.webp', 'Montagem em campo de linha 12″', 'Aço carbono A106', '12″', 'Sines, PT'],
  ];
  let i = 0;
  for (const [file, title, material, size, location] of photos) {
    const src = path.join(imgDir, file);
    if (!fs.existsSync(src)) continue;
    const buf = await sharp(src).webp({ quality: 80 }).toBuffer();
    const meta = await sharp(buf).metadata();
    const id = uid();
    const key = `portfolio/${ids.joao}/${id}.webp`;
    const tkey = `portfolio/${ids.joao}/${id}-thumb.webp`;
    await storage.put(key, buf);
    await storage.put(tkey, await sharp(buf).resize({ width: 640 }).webp({ quality: 72 }).toBuffer());
    run('INSERT INTO portfolio_items (id, user_id, title, material, size, location, work_date, visibility, image_key, thumb_key, width, height, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
      id, ids.joao, title, material, size, location, `202${4 + (i % 2)}-0${i + 3}-01`, 'companies', key, tkey, meta.width, meta.height, i);
    i++;
  }

  // Some learning progress for João (English A1 complete → ORBE certificate)
  for (const l of ['en.A1.tools-ppe', 'en.A1.pipe-fittings', 'en.A1.numbers-dimensions']) completeLesson(ids.joao, l, 90);
  completeLesson(ids.joao, 'fr.A1.tools-ppe', 80);

  if (withMaterials) {
    const mat = async (slug, category, title, description, buf, { level = 'all', access = 'free', course = null } = {}) => {
      const fileId = await storeMaterialFile(buf, `${slug}.pdf`, ids.admin);
      const id = uid();
      run('INSERT INTO materials (id, slug, title, description, category, level, access, course_language, updated_at) VALUES (?,?,?,?,?,?,?,?,?)', id, slug, JSON.stringify(title), JSON.stringify(description), category, level, access, course, now());
      run('INSERT INTO material_versions (material_id, version, file_id, notes, uploaded_by) VALUES (?,?,?,?,?)', id, 1, fileId, 'Initial version', ids.admin);
      return id;
    };
    const T = (pt, en, fr) => ({ pt, en, fr });
    await mat('piping-boilermaking-handbook', 'handbook', T('Industrial Piping and Boilermaking: manual técnico de referência', 'Industrial Piping and Boilermaking: A Technical Reference Handbook', 'Industrial Piping and Boilermaking : manuel technique de référence'),
      T('Dimensões de tubo, flanges, take-offs, comprimento de corte, soldadura, inspeção, abreviaturas e conversões.', 'Pipe dimensions, flanges, take-offs, cut length, welding, inspection, abbreviations and conversions.', 'Dimensions de tubes, brides, encombrements, longueur de coupe, soudage, contrôle, abréviations et conversions.'), await docs.handbook());
    await mat('quick-reference-tables', 'table', T('Tabelas rápidas: tubo, flanges e take-offs', 'Quick tables: pipe, flanges and take-offs', 'Tableaux rapides : tubes, brides et encombrements'),
      T('Schedules, classes de flange e furação, take-offs e conversões de unidades.', 'Schedules, flange classes and bolting, take-offs and unit conversions.', 'Schedules, classes de brides et boulonnerie, encombrements et conversions.'), await docs.quickTables());
    await mat('pre-weld-checklist', 'checklist', T('Checklist antes de soldar', 'Pre-weld checklist', 'Check-list avant soudage'), T('11 verificações antes de cada junta.', '11 checks before every joint.', '11 vérifications avant chaque joint.'), await docs.checklist('pre-weld'));
    await mat('hydrotest-checklist', 'checklist', T('Checklist de teste hidrostático', 'Hydrostatic test checklist', 'Check-list d’épreuve hydraulique'), T('Preparação, execução e fecho do teste.', 'Preparation, execution and close-out.', 'Préparation, exécution et clôture.'), await docs.checklist('hydrotest'), { level: 'advanced' });
    await mat('toolbox-talk-checklist', 'checklist', T('Checklist da conversa de segurança', 'Toolbox talk checklist', 'Check-list du quart d’heure sécurité'), T('Para conduzir a conversa antes do turno.', 'To lead the talk before the shift.', 'Pour animer la causerie avant le poste.'), await docs.checklist('toolbox-talk'));
    await mat('technical-glossary', 'glossary', T('Glossário técnico EN—PT—FR', 'Technical glossary EN—PT—FR', 'Glossaire technique EN—PT—FR'), T('Termos de tubagem, soldadura, segurança e inspeção.', 'Piping, welding, safety and inspection terms.', 'Termes de tuyauterie, soudage, sécurité et contrôle.'), await docs.glossaryPdf());
    await mat('daily-report-template', 'template', T('Modelo de relatório diário', 'Daily report template', 'Modèle de rapport journalier'), T('Formulário para imprimir ou preencher.', 'Form to print or fill.', 'Formulaire à imprimer ou remplir.'), await docs.template('daily-report'));
    await mat('rfi-template', 'template', T('Modelo de RFI', 'RFI template', 'Modèle de demande d’information'), T('Pedido de informação à engenharia.', 'Request for information to engineering.', 'Demande d’information à l’ingénierie.'), await docs.template('rfi'));
    await mat('cv-template', 'template', T('Modelo de CV para ofícios', 'CV template for trades', 'Modèle de CV pour les métiers'), T('Estrutura recomendada para um CV técnico.', 'Recommended structure for a technical CV.', 'Structure recommandée pour un CV technique.'), await docs.template('cv'), { access: 'premium' });
    await mat('english-phrasebook', 'course', T('Inglês para os ofícios — frases do curso', 'English for the trades — course phrasebook', 'Anglais des métiers — phrases du cours'), T('Todas as frases das lições, por nível.', 'All lesson phrases, by level.', 'Toutes les phrases des leçons, par niveau.'), await docs.coursePdf('en'), { access: 'course', course: 'en' });
    await mat('french-phrasebook', 'course', T('Francês para os ofícios — frases do curso', 'French for the trades — course phrasebook', 'Français des métiers — phrases du cours'), T('Todas as frases das lições, por nível.', 'All lesson phrases, by level.', 'Toutes les phrases des leçons, par niveau.'), await docs.coursePdf('fr'), { access: 'course', course: 'fr' });
  }
  return ids;
}
