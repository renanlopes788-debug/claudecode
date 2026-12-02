import { useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { linkProps, navigate } from '../../lib/router.js';
import { Button, Card, Empty, ErrorBox, Input, Loading, Modal, PageHead, Pill, Ring, Select, Table, Tabs, Textarea, errorMessage, fmtDate, fmtRel, useT, useToast } from '../ui.jsx';
import { ProfessionalView } from './Company.jsx';
import { Reasons } from './Opportunities.jsx';

const STAGES = ['new', 'contacted', 'interested', 'interview', 'hired', 'lost'];

function AddCompany({ open, onClose, onSaved }) {
  const t = useT();
  const [f, setF] = useState({ name: '', sector: '', country: '', city: '', contact_name: '', contact_email: '' });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    const r = await api.post('/hr/companies', f);
    onSaved();
    onClose();
    navigate(`/app/crm/${r.id}`);
  };
  return (
    <Modal open={open} onClose={onClose} title={t('hr.addCompany')}>
      <form className="grid-form" onSubmit={save}>
        <Input className="full" label={t('company.name')} value={f.name} onChange={set('name')} required />
        <Input label={t('company.sector')} value={f.sector} onChange={set('sector')} />
        <Input label={t('company.country')} value={f.country} onChange={set('country')} />
        <Input label={t('company.contactName')} value={f.contact_name} onChange={set('contact_name')} />
        <Input label="Email" type="email" value={f.contact_email} onChange={set('contact_email')} />
        <div className="row full"><Button type="submit">{t('common.save')}</Button></div>
      </form>
    </Modal>
  );
}

export function Crm() {
  const t = useT();
  const [q, setQ] = useState('');
  const [view, setView] = useState('board');
  const [add, setAdd] = useState(false);
  const { data, error, reload } = useApi(`/hr/companies?q=${encodeURIComponent(q)}`);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  const move = async (c, crm_status) => {
    await api.patch(`/hr/companies/${c.id}`, { crm_status });
    reload();
  };
  return (
    <>
      <PageHead kicker={t('nav.crm')} title={t('hr.crmTitle')} lead={t('hr.crmLead')} actions={<Button arrow onClick={() => setAdd(true)}>{t('hr.addCompany')}</Button>} />
      <div className="row row--between" style={{ marginBottom: '1.25rem', alignItems: 'end' }}>
        <div style={{ minWidth: 260 }}><Input type="search" label={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Tabs value={view} onChange={setView} tabs={[{ value: 'board', label: t('dash.pipeline') }, { value: 'list', label: 'Lista / List' }]} />
      </div>
      {!data ? <Loading /> : view === 'board' ? (
        <div className="kanban">
          {STAGES.map((s) => {
            const items = data.companies.filter((c) => c.crm_status === s);
            return (
              <section key={s} className="kanban-col" aria-label={t(`crmStatus.${s}`)}>
                <h3><span>{t(`crmStatus.${s}`)}</span><span className="num">{items.length}</span></h3>
                {items.map((c) => (
                  <div key={c.id} className="kanban-card">
                    <a className="link" style={{ fontWeight: 500 }} {...linkProps(`/app/crm/${c.id}`)}>{c.name}</a>
                    <span className="small muted">{[c.sector, c.country].filter(Boolean).join(' · ')}</span>
                    <span className="row small"><Pill tone={c.registered ? 'good' : 'muted'}>{c.registered ? t('hr.registered') : t('hr.prospect')}</Pill><span className="muted">{c.open_vacancies} vag. · {c.sends} env.</span></span>
                    <select aria-label={t('hr.changeStatus')} value={c.crm_status} onChange={(e) => move(c, e.target.value)} style={{ marginTop: '0.4rem', fontSize: '0.8rem', border: '1px solid var(--rule)', padding: '0.3rem', background: 'transparent' }}>
                      {STAGES.map((x) => <option key={x} value={x}>{t(`crmStatus.${x}`)}</option>)}
                    </select>
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      ) : (
        <Card>
          <Table rows={data.companies} onRow={(c) => navigate(`/app/crm/${c.id}`)}
            columns={[
              { key: 'name', label: t('company.name'), render: (c) => <strong>{c.name}</strong> },
              { key: 'sector', label: t('company.sector') },
              { key: 'country', label: t('company.country') },
              { key: 'reg', label: '', render: (c) => <Pill tone={c.registered ? 'good' : 'muted'}>{c.registered ? t('hr.registered') : t('hr.prospect')}</Pill> },
              { key: 'status', label: t('common.status'), render: (c) => <Pill status={c.crm_status}>{t(`crmStatus.${c.crm_status}`)}</Pill> },
              { key: 'owner', label: t('hr.owner'), render: (c) => c.hr_owner || '—' },
              { key: 'last', label: t('hr.notes'), render: (c) => (c.last_note ? fmtRel(c.last_note, t.locale) : '—') },
            ]}
          />
        </Card>
      )}
      <AddCompany open={add} onClose={() => setAdd(false)} onSaved={reload} />
    </>
  );
}

export function CrmCompany({ id }) {
  const t = useT();
  const toast = useToast();
  const { data, error, reload } = useApi(`/hr/companies/${id}`);
  const tpls = useApi('/hr/templates');
  const [note, setNote] = useState('');
  const [task, setTask] = useState({ title: '', due_at: '' });
  const [tpl, setTpl] = useState('');
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const c = data.company;
  const patch = async (body) => { await api.patch(`/hr/companies/${id}`, body); reload(); };
  const addNote = async (e) => { e.preventDefault(); if (!note.trim()) return; await api.post(`/hr/companies/${id}/notes`, { body: note }); setNote(''); reload(); };
  const addTask = async (e) => { e.preventDefault(); if (!task.title) return; await api.post(`/hr/companies/${id}/tasks`, task); setTask({ title: '', due_at: '' }); reload(); };
  const outreach = async () => {
    try {
      const r = await api.post(`/hr/companies/${id}/outreach`, { templateId: tpl });
      toast(r.suppressed ? 'Suppressed (unsubscribed)' : t('common.saved'), r.suppressed ? 'bad' : 'good');
      reload();
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
  };
  const placement = async (s) => {
    await api.post('/hr/placements', { userId: s.user_id, companyId: id, sendId: s.id });
    toast(t('common.saved'));
    reload();
  };
  return (
    <>
      <PageHead kicker={`${c.sector || ''} · ${[c.city, c.country].filter(Boolean).join(', ')}`} title={c.name}
        lead={<span className="row"><Pill tone={c.registered ? 'good' : 'muted'}>{c.registered ? t('hr.registered') : t('hr.prospect')}</Pill><span>{c.contact_name} · {c.contact_email}</span></span>}
        actions={<a className="ab ab--line" {...linkProps('/app/crm')}><span>{t('common.back')}</span></a>} />
      <div className="cols">
        <Card className="span-12" tone="bone">
          <div className="grid-form grid-form--3" style={{ alignItems: 'end' }}>
            <Select label={t('common.status')} value={c.crm_status} onChange={(e) => patch({ crm_status: e.target.value })} options={STAGES.map((s) => ({ value: s, label: t(`crmStatus.${s}`) }))} />
            <Select label={t('hr.owner')} value={c.hr_owner_id || ''} placeholder="—" onChange={(e) => patch({ hr_owner_id: e.target.value })} options={data.staff.map((s) => ({ value: s.id, label: s.name }))} />
            <div className="row" style={{ alignItems: 'end', flexWrap: 'nowrap' }}>
              <Select label={t('hr.outreach')} value={tpl} placeholder="—" onChange={(e) => setTpl(e.target.value)} options={(tpls.data?.templates || []).map((x) => ({ value: x.id, label: x.name }))} />
              <Button size="sm" disabled={!tpl} onClick={outreach}>{t('hr.sendOutreach')}</Button>
            </div>
          </div>
        </Card>
        <Card className="span-7" title={t('hr.notes')}>
          <form className="row" style={{ alignItems: 'end', flexWrap: 'nowrap', marginBottom: '1rem' }} onSubmit={addNote}>
            <div style={{ flex: 1 }}><Textarea label={t('hr.addNote')} rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <Button type="submit" size="sm">{t('common.add')}</Button>
          </form>
          <ul className="list">
            {data.notes.map((n) => <li key={n.id} className="list-item" style={{ alignItems: 'flex-start' }}><div className="list-item-main"><span style={{ whiteSpace: 'pre-wrap' }}>{n.body}</span><span className="list-item-sub">{n.author} · {fmtRel(n.created_at, t.locale)}</span></div></li>)}
          </ul>
        </Card>
        <Card className="span-5" title={t('hr.tasks')}>
          <form className="grid-form" onSubmit={addTask} style={{ alignItems: 'end', marginBottom: '1rem' }}>
            <Input label={t('hr.addTask')} value={task.title} onChange={(e) => setTask((x) => ({ ...x, title: e.target.value }))} />
            <div className="row" style={{ alignItems: 'end', flexWrap: 'nowrap' }}><Input label={t('hr.due')} type="date" value={task.due_at} onChange={(e) => setTask((x) => ({ ...x, due_at: e.target.value }))} /><Button type="submit" size="sm">+</Button></div>
          </form>
          <ul className="list">
            {data.tasks.map((x) => (
              <li key={x.id} className="list-item">
                <label className="check" style={{ color: 'var(--ink)' }}>
                  <input type="checkbox" checked={!!x.done_at} onChange={async (e) => { await api.patch(`/hr/tasks/${x.id}`, { done: e.target.checked }); reload(); }} />
                  <span style={{ textDecoration: x.done_at ? 'line-through' : 'none' }}>{x.title}</span>
                </label>
                <span className="small muted num">{fmtDate(x.due_at, t.locale)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="span-12" title={t('hr.sends')}>
          <Table rows={data.sends} empty={t('common.none')}
            columns={[
              { key: 'p', label: t('nav.professionals'), render: (s) => <a className="link" {...linkProps(`/app/profissionais/${s.user_id}`)}>{s.professional}</a> },
              { key: 'v', label: t('opp.vacancy'), render: (s) => s.vacancy || '—' },
              { key: 'sc', label: t('common.score'), render: (s) => s.score ?? '—' },
              { key: 'c', label: t('opp.channelL'), render: (s) => t(`channel.${s.channel}`) },
              { key: 'd', label: t('opp.when'), render: (s) => fmtRel(s.created_at, t.locale) },
              { key: 's', label: t('common.status'), render: (s) => <Pill status={s.status}>{t(`sendStatus.${s.status}`)}</Pill> },
              { key: 'a', label: '', render: (s) => (s.status !== 'hired' ? <Button size="sm" variant="line" onClick={() => placement(s)}>{t('hr.registerPlacement')}</Button> : '✓') },
            ]}
          />
        </Card>
        <Card className="span-12" title={t('hr.vacancies')}>
          {data.vacancies.length === 0 ? <p className="muted small">{t('common.none')}</p> : (
            <ul className="list">{data.vacancies.map((v) => <li key={v.id} className="list-item"><span>{v.title} · {t(`trades.${v.trade}`)}</span><Pill status={v.status}>{t(`company.statusL.${v.status}`)}</Pill></li>)}</ul>
          )}
        </Card>
      </div>
    </>
  );
}

export function Professionals() {
  const t = useT();
  const [q, setQ] = useState('');
  const { data, error, reload } = useApi(`/hr/professionals?q=${encodeURIComponent(q)}`);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  return (
    <>
      <PageHead kicker={t('nav.professionals')} title={t('hr.proTitle')} lead={t('hr.proLead')} />
      <div style={{ maxWidth: 360, marginBottom: '1.25rem' }}><Input type="search" label={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!data ? <Loading /> : (
        <Card>
          <Table rows={data.professionals} onRow={(p) => navigate(`/app/profissionais/${p.id}`)}
            columns={[
              { key: 'name', label: t('profile.name'), render: (p) => <strong>{p.name}</strong> },
              { key: 'trade', label: t('profile.tradeLabel'), render: (p) => (p.trade ? t(`trades.${p.trade}`) : '—') },
              { key: 'city', label: t('profile.city'), render: (p) => [p.city, p.country].filter(Boolean).join(', ') },
              { key: 'av', label: t('profile.availability'), render: (p) => t(`availability.${p.availability}`) },
              { key: 'cp', label: '%', render: (p) => <span className="num">{p.completeness}</span> },
              { key: 'cs', label: t('account.cvSending'), render: (p) => <Pill tone={p.consent ? 'good' : 'muted'}>{p.consent ? '✓' : '—'}</Pill> },
            ]}
          />
        </Card>
      )}
    </>
  );
}

export function ProfessionalHr({ id }) {
  const t = useT();
  const toast = useToast();
  const { data, reload } = useApi(`/hr/professionals/${id}`);
  const send = async (m) => {
    try {
      await api.post('/hr/sends', { userId: id, vacancyId: m.vacancy.id, companyId: m.vacancy.company_id });
      toast(t('opp.sent'));
      reload();
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
  };
  return (
    <>
      <ProfessionalView id={id} source="hr" />
      {data && (
        <div className="cols mt-2">
          <Card className="span-7" title={t('opp.matches')} action={!data.consent && <Pill tone="warn">{t('hr.consentMissing')}</Pill>}>
            <div className="stack">
              {data.matches.map((m) => (
                <div key={m.vacancy.id} className="row" style={{ gap: '1rem', flexWrap: 'nowrap', alignItems: 'flex-start', paddingTop: '1rem', borderTop: '1px solid var(--rule)' }}>
                  <Ring value={m.score} size={56} />
                  <div className="stack" style={{ gap: '0.4rem', flex: 1 }}>
                    <strong>{m.vacancy.company} — {m.vacancy.title}</strong>
                    <Reasons reasons={m.reasons} />
                  </div>
                  <Button size="sm" disabled={!data.consent} onClick={() => send(m)}>{t('hr.sendTo')}</Button>
                </div>
              ))}
            </div>
          </Card>
          <Card className="span-5" title={t('nav.sends')}>
            <ul className="list">{data.sends.map((s) => <li key={s.id} className="list-item"><span>{s.company}</span><Pill status={s.status}>{t(`sendStatus.${s.status}`)}</Pill></li>)}</ul>
          </Card>
        </div>
      )}
    </>
  );
}

export function Sends() {
  const t = useT();
  const [status, setStatus] = useState('');
  const { data, error, reload } = useApi(`/hr/sends${status ? `?status=${status}` : ''}`);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  const update = async (s, st) => { await api.patch(`/hr/sends/${s.id}`, { status: st }); reload(); };
  return (
    <>
      <PageHead kicker={t('nav.sends')} title={t('hr.sendsTitle')} lead={t('hr.sendsLead')} />
      <Tabs value={status} onChange={setStatus} tabs={[{ value: '', label: t('common.all') }, ...['sent', 'viewed', 'interested', 'interview', 'hired', 'declined'].map((s) => ({ value: s, label: t(`sendStatus.${s}`) }))]} />
      {!data ? <Loading /> : (
        <Card>
          <Table rows={data.sends} empty={t('common.none')}
            columns={[
              { key: 'p', label: t('nav.professionals'), render: (s) => <a className="link" {...linkProps(`/app/profissionais/${s.user_id}`)}>{s.professional}</a> },
              { key: 'c', label: t('opp.company'), render: (s) => <a className="link" {...linkProps(`/app/crm/${s.company_id}`)}>{s.company}</a> },
              { key: 'v', label: t('opp.vacancy'), render: (s) => s.vacancy || '—' },
              { key: 'sc', label: t('common.score'), render: (s) => s.score ?? '—' },
              { key: 'ch', label: t('opp.channelL'), render: (s) => t(`channel.${s.channel}`) },
              { key: 'd', label: t('opp.when'), render: (s) => fmtDate(s.created_at, t.locale) },
              { key: 'vw', label: t('opp.viewedAt'), render: (s) => (s.viewed_at ? fmtRel(s.viewed_at, t.locale) : '—') },
              { key: 's', label: t('common.status'), render: (s) => (
                <select aria-label={t('hr.changeStatus')} value={s.status} onChange={(e) => update(s, e.target.value)} style={{ border: '1px solid var(--rule)', padding: '0.3rem', background: 'transparent' }}>
                  {['sent', 'viewed', 'interested', 'interview', 'hired', 'declined', 'failed', 'queued'].map((x) => <option key={x} value={x} disabled={['failed', 'queued'].includes(x)}>{t(`sendStatus.${x}`)}</option>)}
                </select>
              ) },
            ]}
          />
        </Card>
      )}
    </>
  );
}

export function Templates() {
  const t = useT();
  const { data, reload } = useApi('/hr/templates');
  const [f, setF] = useState({ name: '', locale: 'en', subject: '', body: '' });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => { e.preventDefault(); await api.post('/hr/templates', f); setF({ name: '', locale: 'en', subject: '', body: '' }); reload(); };
  return (
    <>
      <PageHead kicker={t('nav.templates')} title={t('hr.templatesTitle')} lead={t('hr.mergeFields')} />
      <div className="cols">
        <div className="span-7 stack">
          {!data ? <Loading /> : data.templates.map((x) => (
            <Card key={x.id} kicker={x.locale.toUpperCase()} title={x.name}>
              <p style={{ fontWeight: 500 }}>{x.subject}</p>
              <p className="small muted mt-1" style={{ whiteSpace: 'pre-wrap' }}>{x.body}</p>
            </Card>
          ))}
        </div>
        <Card className="span-5" title={t('common.new')}>
          <form className="stack" onSubmit={save}>
            <Input label={t('company.name')} value={f.name} onChange={set('name')} required />
            <Select label={t('common.language')} value={f.locale} onChange={set('locale')} options={[{ value: 'pt', label: 'PT' }, { value: 'en', label: 'EN' }, { value: 'fr', label: 'FR' }]} />
            <Input label={t('hr.subject')} value={f.subject} onChange={set('subject')} required />
            <Textarea label={t('hr.body')} rows={8} value={f.body} onChange={set('body')} required />
            <div><Button type="submit">{t('common.save')}</Button></div>
          </form>
        </Card>
      </div>
    </>
  );
}
