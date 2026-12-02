import { useEffect, useState } from 'react';
import { api, fileUrl } from '../api.js';
import { useApi } from '../hooks.js';
import { linkProps } from '../../lib/router.js';
import { Button, Card, Chips, Empty, ErrorBox, Input, Loading, Modal, PageHead, Pill, Ring, Select, Table, Textarea, errorMessage, fmtDate, fmtRel, useT, useToast } from '../ui.jsx';
import { Reasons } from './Opportunities.jsx';
import { TRADES, PROCESSES, POSITIONS, STANDARDS, MATERIALS } from './Profile.jsx';

export function CompanyProfile() {
  const t = useT();
  const toast = useToast();
  const { data, error, reload } = useApi('/company');
  const [f, setF] = useState(null);
  useEffect(() => { if (data) setF(data.company); }, [data]);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!f) return <Loading />;
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    try {
      const { name, sector, country, city, website, description, contact_name, contact_email } = f;
      await api.put('/company', { name, sector, country, city, website, description, contact_name, contact_email });
      toast(t('common.saved'));
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
  };
  return (
    <form onSubmit={save}>
      <PageHead kicker={t('nav.company')} title={t('company.title')} lead={t('company.lead')} actions={<Button type="submit" arrow>{t('common.save')}</Button>} />
      <Card>
        <div className="grid-form">
          <Input label={t('company.name')} value={f.name || ''} onChange={set('name')} />
          <Input label={t('company.sector')} value={f.sector || ''} onChange={set('sector')} />
          <Input label={t('company.country')} value={f.country || ''} onChange={set('country')} />
          <Input label={t('company.city')} value={f.city || ''} onChange={set('city')} />
          <Input className="full" label={t('company.website')} type="url" placeholder="https://" value={f.website || ''} onChange={set('website')} />
          <Textarea className="full" label={t('company.description')} value={f.description || ''} onChange={set('description')} />
          <Input label={t('company.contactName')} value={f.contact_name || ''} onChange={set('contact_name')} />
          <Input label={t('company.contactEmail')} type="email" value={f.contact_email || ''} onChange={set('contact_email')} />
        </div>
      </Card>
    </form>
  );
}

function VacancyModal({ open, onClose, initial, onSaved }) {
  const t = useT();
  const toast = useToast();
  const blank = { title: '', trade: 'welder', country: '', city: '', start_date: '', duration: '', headcount: 1, status: 'open', requirements: { certifications: [], processes: [], positions: [], standards: [], materials: [], minYears: 0, languages: [] } };
  const [f, setF] = useState(blank);
  useEffect(() => setF(initial ? { ...blank, ...initial, requirements: { ...blank.requirements, ...initial.requirements } } : blank), [initial, open]); // eslint-disable-line
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v?.target ? v.target.value : v }));
  const setR = (k) => (v) => setF((x) => ({ ...x, requirements: { ...x.requirements, [k]: v?.target ? v.target.value : v } }));
  const lang = f.requirements.languages?.[0] || { language: '', level: 'A2' };
  const save = async (e) => {
    e.preventDefault();
    const r = f.requirements;
    const body = {
      title: f.title, trade: f.trade, country: f.country, city: f.city, start_date: f.start_date || null, duration: f.duration, headcount: Number(f.headcount) || 1, status: f.status,
      requirements: {
        ...r, minYears: Number(r.minYears) || 0,
        certifications: typeof r.certifications === 'string' ? r.certifications.split(',').map((s) => s.trim()).filter(Boolean) : r.certifications,
        languages: lang.language ? [lang] : [],
      },
    };
    try {
      if (initial?.id) await api.put(`/company/vacancies/${initial.id}`, body);
      else await api.post('/company/vacancies', body);
      onSaved();
      onClose();
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
  };
  const opt = (arr, p) => arr.map((v) => ({ value: v, label: p ? t(`${p}.${v}`) : v }));
  return (
    <Modal open={open} onClose={onClose} title={initial?.id ? t('common.edit') : t('company.newVacancy')} wide>
      <form className="grid-form" onSubmit={save}>
        <Input className="full" label={t('company.vacancyTitle')} value={f.title} onChange={set('title')} required />
        <Select label={t('company.trade')} value={f.trade} onChange={set('trade')} options={opt(TRADES, 'trades')} />
        <Select label={t('common.status')} value={f.status} onChange={set('status')} options={['open', 'paused', 'closed'].map((v) => ({ value: v, label: t(`company.statusL.${v}`) }))} />
        <Input label={t('company.country')} value={f.country || ''} onChange={set('country')} />
        <Input label={t('company.city')} value={f.city || ''} onChange={set('city')} />
        <Input label={t('company.start')} type="date" value={f.start_date || ''} onChange={set('start_date')} />
        <Input label={t('company.duration')} value={f.duration || ''} onChange={set('duration')} />
        <Input label={t('company.headcount')} type="number" min="1" value={f.headcount} onChange={set('headcount')} />
        <Input label={t('company.minYears')} type="number" min="0" value={f.requirements.minYears || 0} onChange={setR('minYears')} />
        <p className="micro muted full" style={{ marginTop: '0.5rem' }}>{t('company.requirements')}</p>
        <Input className="full" label={t('company.certs')} value={Array.isArray(f.requirements.certifications) ? f.requirements.certifications.join(', ') : f.requirements.certifications} onChange={setR('certifications')} />
        <div className="full"><Chips label={t('profile.processes')} options={opt(PROCESSES)} value={f.requirements.processes} onChange={setR('processes')} /></div>
        <div className="full"><Chips label={t('profile.positions')} options={opt(POSITIONS)} value={f.requirements.positions} onChange={setR('positions')} /></div>
        <div className="full"><Chips label={t('profile.standards')} options={opt(STANDARDS)} value={f.requirements.standards} onChange={setR('standards')} /></div>
        <div className="full"><Chips label={t('profile.materials')} options={opt(MATERIALS, 'materials')} value={f.requirements.materials} onChange={setR('materials')} /></div>
        <Select label={t('company.langReq')} value={lang.language} placeholder="—" onChange={(e) => setR('languages')([{ ...lang, language: e.target.value }])} options={[{ value: 'en', label: 'English' }, { value: 'fr', label: 'Français' }, { value: 'pt', label: 'Português' }, { value: 'de', label: 'Deutsch' }]} />
        <Select label={t('profile.level')} value={lang.level} onChange={(e) => setR('languages')([{ ...lang, level: e.target.value }])} options={['A1', 'A2', 'B1', 'B2', 'C1'].map((v) => ({ value: v, label: v }))} />
        <div className="row full"><Button type="submit" arrow>{t('common.save')}</Button><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button></div>
      </form>
    </Modal>
  );
}

function VacancyMatches({ vacancy }) {
  const t = useT();
  const { data } = useApi(`/company/vacancies/${vacancy.id}/matches`);
  if (!data) return <Loading />;
  if (!data.matches.length) return <Empty>{t('common.none')}</Empty>;
  return (
    <div className="stack">
      <p className="small muted">{t('company.optInNote')}</p>
      {data.matches.map((m) => (
        <div key={m.userId} className="row" style={{ gap: '1.25rem', alignItems: 'flex-start', flexWrap: 'nowrap', paddingTop: '1rem', borderTop: '1px solid var(--rule)' }}>
          <Ring value={m.score} size={64} />
          <div className="stack" style={{ gap: '0.4rem', flex: 1, minWidth: 0 }}>
            <a className="card-title link" {...linkProps(`/app/candidatos/${m.userId}`)}>{m.name}</a>
            <p className="small muted">{t(`trades.${m.trade}`)} · {m.years} · {[m.city, m.country].filter(Boolean).join(', ')} · {t(`availability.${m.availability}`)}</p>
            <Reasons reasons={m.reasons} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Vacancies() {
  const t = useT();
  const { data, error, reload } = useApi('/company/vacancies');
  const [modal, setModal] = useState(null);
  const [matchesFor, setMatchesFor] = useState(null);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return (
    <>
      <PageHead kicker={t('nav.vacancies')} title={t('company.vacancies')} actions={<Button arrow onClick={() => setModal({})}>{t('company.newVacancy')}</Button>} />
      {data.vacancies.length === 0 ? <Card><Empty action={<Button onClick={() => setModal({})}>{t('company.newVacancy')}</Button>}>{t('company.noReceived')}</Empty></Card> : (
        <div className="stack">
          {data.vacancies.map((v) => (
            <Card key={v.id}>
              <div className="row row--between">
                <div>
                  <p className="micro muted">{t(`trades.${v.trade}`)} · {[v.city, v.country].filter(Boolean).join(', ')} · {fmtDate(v.start_date, t.locale)} · {v.headcount}×</p>
                  <h2 className="card-title">{v.title}</h2>
                </div>
                <div className="row">
                  <Pill status={v.status}>{t(`company.statusL.${v.status}`)}</Pill>
                  <span className="small muted">{v.received} CV</span>
                  <Button variant="line" size="sm" onClick={() => setMatchesFor(matchesFor === v.id ? null : v.id)}>{t('company.matches')}</Button>
                  <Button variant="ghost" size="sm" onClick={() => setModal(v)}>{t('common.edit')}</Button>
                </div>
              </div>
              <div className="reasons mt-1">
                {[...(v.requirements.certifications || []), ...(v.requirements.processes || []), ...(v.requirements.positions || []), ...(v.requirements.standards || [])].map((r) => <span key={r} className="reason">{r}</span>)}
                {(v.requirements.languages || []).map((l) => <span key={l.language} className="reason">{l.language.toUpperCase()} {l.level}</span>)}
              </div>
              {matchesFor === v.id && <div className="mt-2"><VacancyMatches vacancy={v} /></div>}
            </Card>
          ))}
        </div>
      )}
      <VacancyModal open={!!modal} initial={modal?.id ? modal : null} onClose={() => setModal(null)} onSaved={reload} />
    </>
  );
}

export function Candidates() {
  const t = useT();
  const toast = useToast();
  const { data, error, reload } = useApi('/company/received');
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const setStatus = async (id, status) => {
    await api.post(`/company/received/${id}/status`, { status });
    toast(t('common.saved'));
    reload();
  };
  return (
    <>
      <PageHead kicker={t('nav.candidates')} title={t('company.received')} />
      <Card>
        <Table rows={data.received} empty={t('company.noReceived')}
          columns={[
            { key: 'name', label: t('profile.name'), render: (r) => <a className="link" {...linkProps(`/app/candidatos/${r.user_id}`)}><strong>{r.name}</strong></a> },
            { key: 'trade', label: t('profile.tradeLabel'), render: (r) => `${t(`trades.${r.trade}`)} · ${r.years_experience ?? '—'}` },
            { key: 'vacancy', label: t('opp.vacancy'), render: (r) => r.vacancy || '—' },
            { key: 'score', label: t('common.score'), render: (r) => <span className="num">{r.score ?? '—'}</span> },
            { key: 'sent', label: t('opp.when'), render: (r) => fmtRel(r.sent_at, t.locale) },
            { key: 'status', label: t('common.status'), render: (r) => <Pill status={r.status}>{t(`sendStatus.${r.status}`)}</Pill> },
            { key: 'act', label: '', render: (r) => (
              <div className="row">
                <Button size="sm" variant="line" onClick={() => setStatus(r.id, 'interested')}>{t('company.markInterested')}</Button>
                <Button size="sm" onClick={() => setStatus(r.id, 'interview')}>{t('company.requestInterview')}</Button>
              </div>
            ) },
          ]}
        />
      </Card>
    </>
  );
}

export function ProfessionalView({ id, source = 'company' }) {
  const t = useT();
  const { data, error, reload } = useApi(source === 'company' ? `/company/professionals/${id}` : `/hr/professionals/${id}`);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const p = data.profile;
  const name = data.name || data.user?.name;
  const email = data.email ?? data.user?.email;
  return (
    <>
      <PageHead kicker={`${t(`trades.${p.trade}`)} · ${p.years_experience ?? '—'} ${t('profile.years').toLowerCase()}`} title={name} lead={p.headline} />
      <div className="cols">
        <Card className="span-4" tone="bone" title={t('share.contact')}>
          {email ? <dl className="kv"><dt>Email</dt><dd>{email}</dd><dt>{t('profile.phone')}</dt><dd>{p.phone || '—'}</dd></dl> : <p className="small muted">{t('company.contactHidden')}</p>}
          <dl className="kv mt-2">
            <dt>{t('profile.city')}</dt><dd>{[p.city, p.country].filter(Boolean).join(', ')}</dd>
            <dt>{t('profile.availability')}</dt><dd>{t(`availability.${p.availability}`)}</dd>
            <dt>{t('profile.processes')}</dt><dd>{(p.welding_processes || []).join(' · ') || '—'}</dd>
            <dt>{t('profile.positions')}</dt><dd>{(p.welding_positions || []).join(' · ') || '—'}</dd>
            <dt>{t('profile.standards')}</dt><dd>{(p.standards || []).join(' · ') || '—'}</dd>
            <dt>{t('profile.languages')}</dt><dd>{data.languages.map((l) => `${l.language.toUpperCase()} ${l.level}${l.source === 'orbe' ? ' ✓' : ''}`).join(' · ')}</dd>
          </dl>
        </Card>
        <div className="span-8 stack">
          {p.summary && <Card><p className="serif" style={{ fontSize: '1.3rem', fontWeight: 300, lineHeight: 1.45 }}>{p.summary}</p></Card>}
          <Card title={t('profile.experience')}>
            <ul className="list">{data.experiences.map((x) => <li key={x.id} className="list-item"><div className="list-item-main"><span className="list-item-title">{x.role} — {x.company}</span><span className="list-item-sub">{x.location} · {fmtDate(x.start_date, t.locale)} — {x.end_date ? fmtDate(x.end_date, t.locale) : t('common.present')}</span>{x.description && <span className="small">{x.description}</span>}</div></li>)}</ul>
          </Card>
          <Card title={t('profile.certifications')}>
            <ul className="list">{data.certifications.map((c) => <li key={c.id} className="list-item"><span>{c.name}</span><span className="list-item-sub">{c.expires_at ? fmtDate(c.expires_at, t.locale) : ''}</span></li>)}</ul>
          </Card>
          <Card title={t('share.work')}>
            <div className="thumbs">
              {data.portfolio.filter((x) => source !== 'company' || x.visibility === 'companies').map((x) => (
                <figure key={x.id} className="thumb"><div className="thumb-img"><img src={fileUrl(`/api/files/portfolio/${x.id}/thumb`)} alt={x.title} loading="lazy" /></div><figcaption className="small">{x.title}<br /><span className="muted">{[x.material, x.size].filter(Boolean).join(' · ')}</span></figcaption></figure>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
