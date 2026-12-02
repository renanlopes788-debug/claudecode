import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { Button, Card, Chips, DocLink, Empty, ErrorBox, Input, Loading, PageHead, Pill, Ring, Select, Table, Tabs, Toggle, errorMessage, fmtDate, fmtRel, useT, useToast } from '../ui.jsx';

export function Reasons({ reasons }) {
  const t = useT();
  return (
    <div className="reasons">
      {reasons.map((r, i) => (
        <span key={i} className={`reason ${r.ok ? 'is-ok' : 'is-miss'}`} title={r.missing?.length ? r.missing.join(', ') : r.detail || ''}>
          {r.ok ? '✓' : '·'} {t(`reasons.${r.key}`)}{r.detail && r.key === 'language' ? ` ${r.detail}` : ''}{r.missing?.length ? ` (−${r.missing.join(', ')})` : ''}
        </span>
      ))}
    </div>
  );
}

function Matches() {
  const t = useT();
  const toast = useToast();
  const { data, error, reload } = useApi('/sending/matches');
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  if (!data.matches.length) return <Card><Empty>{t('opp.noMatches')}</Empty></Card>;
  const send = async (m) => {
    try {
      await api.post('/sending/send', { vacancyId: m.vacancy.id });
      toast(t('opp.sent'));
      reload();
    } catch (e) {
      toast(errorMessage(t, e), 'bad');
    }
  };
  return (
    <div className="stack">
      {data.matches.map((m) => (
        <Card key={m.vacancy.id}>
          <div className="row" style={{ gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'nowrap' }}>
            <Ring value={m.score} size={76} label={t('common.score')} />
            <div className="stack" style={{ gap: '0.6rem', flex: 1, minWidth: 0 }}>
              <div className="row row--between">
                <div>
                  <p className="micro muted">{m.vacancy.company} · {[m.vacancy.city, m.vacancy.country].filter(Boolean).join(', ')}</p>
                  <h3 className="card-title">{m.vacancy.title}</h3>
                </div>
                {m.sent ? <Pill status="sent">{t('opp.sent')}</Pill> : <Button size="sm" arrow onClick={() => send(m)}>{t('opp.sendNow')}</Button>}
              </div>
              <p className="small muted">{t('opp.start')} {fmtDate(m.vacancy.start_date, t.locale)} · {t('opp.duration')} {m.vacancy.duration || '—'}</p>
              <Reasons reasons={m.reasons} />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Prefs() {
  const t = useT();
  const toast = useToast();
  const { data, error, reload } = useApi('/sending/prefs');
  const [p, setP] = useState(null);
  useEffect(() => { if (data) setP({ ...data.prefs, countries: data.prefs.countries.join(', ') }); }, [data]);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data || !p) return <Loading />;
  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v?.target ? v.target.value : v }));
  const consent = async (value) => {
    await api.put('/sending/prefs', { consent: value });
    toast(t('common.saved'));
    reload();
  };
  const save = async () => {
    try {
      await api.put('/sending/prefs', {
        enabled: p.enabled, paused: p.paused, sectors: p.sectors, countries: p.countries.split(',').map((s) => s.trim()).filter(Boolean),
        blocked_companies: p.blocked_companies, min_score: Number(p.min_score), max_per_week: Number(p.max_per_week), cv_language: p.cv_language, cv_template: p.cv_template,
      });
      toast(t('common.saved'));
      reload();
    } catch (e) {
      toast(errorMessage(t, e), 'bad');
    }
  };
  return (
    <div className="cols">
      <Card className="span-5" tone="ink" title={t('opp.consentTitle')}>
        <p style={{ color: 'rgba(235,228,215,.85)' }}>{t('opp.consentText')}</p>
        <div className="row mt-2">
          {data.consent ? (
            <><Pill tone="good">{t('opp.consentOn')}</Pill><Button variant="line" size="sm" onClick={() => consent(false)}>{t('opp.consentWithdraw')}</Button></>
          ) : (
            <Button variant="light" arrow onClick={() => consent(true)}>{t('opp.consentGive')}</Button>
          )}
        </div>
        <p className="small mt-2" style={{ color: 'var(--muted-on-dark)' }}>{t('opp.safeguards')}</p>
      </Card>
      <Card className="span-7" title={t('opp.prefs')}>
        <div className="stack">
          <Toggle label={t('opp.enabled')} checked={p.enabled} onChange={set('enabled')} disabled={!data.consent} />
          <Toggle label={t('opp.paused')} checked={p.paused} onChange={set('paused')} disabled={!p.enabled} />
          <div className="grid-form">
            <Input label={`${t('opp.minScore')} (30–100)`} type="number" min="30" max="100" value={p.min_score} onChange={set('min_score')} />
            <Input label={t('opp.perWeek')} type="number" min="1" max="20" value={p.max_per_week} onChange={set('max_per_week')} />
            <Select label={t('opp.cvLang')} value={p.cv_language} onChange={set('cv_language')} options={[{ value: 'en', label: 'English' }, { value: 'fr', label: 'Français' }, { value: 'pt', label: 'Português' }]} />
            <Select label={t('opp.cvTemplate')} value={p.cv_template} onChange={set('cv_template')} options={['atelier', 'linha', 'oficina'].map((v) => ({ value: v, label: t(`cv.templates.${v}`) }))} />
          </div>
          <Chips label={t('opp.sectors')} options={data.sectors.map((s) => ({ value: s, label: s }))} value={p.sectors} onChange={set('sectors')} />
          <Input label={t('opp.countriesF')} value={p.countries} onChange={set('countries')} />
          <Chips label={t('opp.blocked')} options={data.companies.map((c) => ({ value: c.id, label: c.name }))} value={p.blocked_companies} onChange={set('blocked_companies')} />
          <div><Button arrow onClick={save}>{t('common.save')}</Button></div>
        </div>
      </Card>
    </div>
  );
}

function History() {
  const t = useT();
  const { data, error, reload } = useApi('/sending/history');
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return (
    <Card>
      <Table
        rows={data.sends}
        empty={t('opp.emptyHistory')}
        columns={[
          { key: 'company', label: t('opp.company'), render: (s) => <strong>{s.company}</strong> },
          { key: 'vacancy', label: t('opp.vacancy'), render: (s) => s.vacancy || '—' },
          { key: 'when', label: t('opp.when'), render: (s) => fmtDate(s.sent_at || s.created_at, t.locale) },
          { key: 'cv', label: 'CV', render: (s) => (s.cv_id ? <DocLink href={`/api/cv/${s.cv_id}/pdf`} htmlPath={`/cv/${s.cv_id}/html`} newTab={false}>{`${(s.cv_language || '').toUpperCase()} PDF`}</DocLink> : '—') },
          { key: 'channel', label: t('opp.channelL'), render: (s) => t(`channel.${s.channel}`) },
          { key: 'viewed', label: t('opp.viewedAt'), render: (s) => (s.viewed_at ? fmtRel(s.viewed_at, t.locale) : '—') },
          { key: 'status', label: t('common.status'), render: (s) => <Pill status={s.status}>{t(`sendStatus.${s.status}`)}</Pill> },
        ]}
      />
    </Card>
  );
}

export default function Opportunities() {
  const t = useT();
  const [tab, setTab] = useState('matches');
  return (
    <>
      <PageHead kicker={t('nav.opportunities')} title={t('opp.title')} lead={t('opp.lead')} />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'matches', label: t('opp.matches') }, { value: 'prefs', label: t('opp.prefs') }, { value: 'history', label: t('opp.history') }]} />
      {tab === 'matches' && <Matches />}
      {tab === 'prefs' && <Prefs />}
      {tab === 'history' && <History />}
    </>
  );
}
