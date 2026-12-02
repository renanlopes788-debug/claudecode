import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { Button, Card, Chips, DocLink, Empty, ErrorBox, Input, Loading, Modal, PageHead, Pill, Ring, Select, Textarea, Toggle, errorMessage, fmtDate, useT, useToast } from '../ui.jsx';

export const TRADES = ['welder', 'pipefitter', 'boilermaker', 'metalworker'];
export const MATERIALS = ['carbon_steel', 'stainless', 'chrome_moly', 'duplex', 'nickel_alloys', 'aluminium', 'galvanized', 'copper_nickel', 'hdpe'];
export const PROCESSES = ['SMAW', 'GTAW', 'GMAW', 'FCAW', 'SAW', 'Orbital GTAW'];
export const POSITIONS = ['1G', '2G', '3G', '4G', '5G', '6G', '6GR', '1F', '2F', '3F', '4F'];
export const STANDARDS = ['ASME B31.1', 'ASME B31.3', 'ASME B16.5', 'ASME B16.9', 'ASME IX', 'ASME VIII', 'API 1104', 'API 650', 'AWS D1.1', 'EN ISO 9606-1', 'EN ISO 9606-2', 'EN ISO 3834', 'EN 1090-2', 'EN 13480', 'PED 2014/68/EU'];
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'native'];
export const LANGS = ['pt', 'en', 'fr', 'es', 'de', 'it', 'nl'];
const LANG_NAMES = { pt: 'Português', en: 'English', fr: 'Français', es: 'Español', de: 'Deutsch', it: 'Italiano', nl: 'Nederlands' };
const today = () => new Date().toISOString().slice(0, 10);
const soon = () => new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);

function ExperienceModal({ open, onClose, onSaved, initial }) {
  const t = useT();
  const [f, setF] = useState({});
  const [error, setError] = useState(null);
  useEffect(() => setF(initial || { company: '', role: '', location: '', start_date: '', end_date: '', description: '' }), [initial, open]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    try {
      if (initial?.id) await api.put(`/profile/experiences/${initial.id}`, f);
      else await api.post('/profile/experiences', f);
      onSaved();
      onClose();
    } catch (err) {
      setError(err);
    }
  };
  return (
    <Modal open={open} onClose={onClose} title={t('profile.experience')}>
      <form className="grid-form" onSubmit={save}>
        <Input label={t('profile.company')} value={f.company || ''} onChange={set('company')} required />
        <Input label={t('profile.role')} value={f.role || ''} onChange={set('role')} required />
        <Input className="full" label={t('profile.location')} value={f.location || ''} onChange={set('location')} />
        <Input label={t('profile.start')} type="date" value={f.start_date || ''} onChange={set('start_date')} />
        <Input label={t('profile.end')} type="date" value={f.end_date || ''} onChange={set('end_date')} />
        <Textarea className="full" label={t('profile.description')} value={f.description || ''} onChange={set('description')} />
        {error && <p className="field-error full">{errorMessage(t, error)}</p>}
        <div className="row full"><Button type="submit">{t('common.save')}</Button><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button></div>
      </form>
    </Modal>
  );
}

function CertModal({ open, onClose, onSaved }) {
  const t = useT();
  const [f, setF] = useState({ name: '', issuer: '', code: '', issued_at: '', expires_at: '' });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    await api.post('/profile/certifications', f);
    onSaved();
    onClose();
    setF({ name: '', issuer: '', code: '', issued_at: '', expires_at: '' });
  };
  return (
    <Modal open={open} onClose={onClose} title={t('profile.addCert')}>
      <form className="grid-form" onSubmit={save}>
        <Input className="full" label={t('profile.certName')} hint="ex.: ISO 9606-1 141 P BW FM1 · ASME IX WPQ 6G" value={f.name} onChange={set('name')} required />
        <Input label={t('profile.issuer')} value={f.issuer} onChange={set('issuer')} />
        <Input label={t('profile.code')} value={f.code} onChange={set('code')} />
        <Input label={t('profile.issued')} type="date" value={f.issued_at} onChange={set('issued_at')} />
        <Input label={t('profile.expires')} type="date" value={f.expires_at} onChange={set('expires_at')} />
        <div className="row full"><Button type="submit">{t('common.save')}</Button><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button></div>
      </form>
    </Modal>
  );
}

export default function Profile() {
  const t = useT();
  const toast = useToast();
  const { data, error, reload, setData } = useApi('/profile');
  const [f, setF] = useState(null);
  const [saving, setSaving] = useState(false);
  const [expModal, setExpModal] = useState(null);
  const [certModal, setCertModal] = useState(false);
  const [langs, setLangs] = useState([]);
  const [docTitle, setDocTitle] = useState('');

  useEffect(() => {
    if (!data) return;
    const p = data.profile;
    setF({ ...p, name: data.user.name, mobility_countries: (p.mobility_countries || []).join(', ') });
    setLangs(data.languages);
  }, [data]);

  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data || !f) return <Loading />;
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v?.target ? v.target.value : v }));
  const opt = (arr, prefix) => arr.map((v) => ({ value: v, label: prefix ? t(`${prefix}.${v}`) : v }));

  const save = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const body = {
        name: f.name, headline: f.headline, phone: f.phone, nationality: f.nationality, country: f.country, city: f.city, trade: f.trade || null,
        years_experience: f.years_experience === '' ? null : f.years_experience, materials: f.materials, pipe_size_min: f.pipe_size_min === '' ? null : f.pipe_size_min,
        pipe_size_max: f.pipe_size_max === '' ? null : f.pipe_size_max, welding_processes: f.welding_processes, welding_positions: f.welding_positions, standards: f.standards,
        availability: f.availability, mobility_countries: String(f.mobility_countries || '').split(',').map((s) => s.trim()).filter(Boolean), travel: f.travel, relocation: f.relocation,
        salary_expectation: f.salary_expectation === '' ? null : f.salary_expectation, salary_currency: f.salary_currency, salary_period: f.salary_period, summary: f.summary,
      };
      const r = await api.put('/profile', body);
      await api.put('/profile/languages', { languages: langs.filter((l) => l.source !== 'orbe') });
      setData({ ...r, languages: (await api.get('/profile')).languages });
      toast(t('common.saved'));
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    } finally {
      setSaving(false);
    }
  };

  const delExp = async (id) => { await api.del(`/profile/experiences/${id}`); reload(); };
  const delCert = async (id) => { await api.del(`/profile/certifications/${id}`); reload(); };
  const uploadDoc = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    form.append('title', docTitle || file.name);
    try {
      await api.upload('/profile/documents', form);
      setDocTitle('');
      reload();
      toast(t('common.saved'));
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
    e.target.value = '';
  };

  return (
    <form onSubmit={save}>
      <PageHead
        kicker={t('nav.profile')}
        title={t('profile.title')}
        lead={t('profile.lead')}
        actions={<><Ring value={data.completeness.score} size={72} label={t('dash.completeness')} /><Button type="submit" disabled={saving} arrow>{t('common.save')}</Button></>}
      />
      <div className="cols">
        <Card className="span-12" kicker="01" title={t('profile.basics')}>
          <div className="grid-form grid-form--3">
            <Input label={t('profile.name')} value={f.name || ''} onChange={set('name')} autoComplete="name" />
            <Input className="full" label={t('profile.headline')} value={f.headline || ''} onChange={set('headline')} />
            <Input label={t('profile.phone')} type="tel" value={f.phone || ''} onChange={set('phone')} autoComplete="tel" />
            <Input label={t('profile.nationality')} value={f.nationality || ''} onChange={set('nationality')} />
            <Input label={t('profile.country')} value={f.country || ''} onChange={set('country')} autoComplete="country-name" />
            <Input label={t('profile.city')} value={f.city || ''} onChange={set('city')} autoComplete="address-level2" />
          </div>
        </Card>

        <Card className="span-6" kicker="02" title={t('profile.trade')}>
          <div className="stack">
            <Chips label={t('profile.tradeLabel')} multi={false} options={opt(TRADES, 'trades')} value={f.trade} onChange={set('trade')} />
            <div className="grid-form">
              <Input label={t('profile.years')} type="number" min="0" max="60" value={f.years_experience ?? ''} onChange={set('years_experience')} />
              <Select label={t('profile.availability')} value={f.availability} onChange={set('availability')} options={opt(['immediate', '30d', '90d', 'unavailable'], 'availability')} />
            </div>
          </div>
        </Card>

        <Card className="span-6" kicker="03" title={t('profile.welding')}>
          <div className="stack">
            <Chips label={t('profile.processes')} options={opt(PROCESSES)} value={f.welding_processes} onChange={set('welding_processes')} />
            <Chips label={t('profile.positions')} options={opt(POSITIONS)} value={f.welding_positions} onChange={set('welding_positions')} />
          </div>
        </Card>

        <Card className="span-12">
          <div className="stack">
            <Chips label={t('profile.materials')} options={opt(MATERIALS, 'materials')} value={f.materials} onChange={set('materials')} />
            <Chips label={t('profile.standards')} options={opt(STANDARDS)} value={f.standards} onChange={set('standards')} />
            <div className="grid-form grid-form--3">
              <Input label={t('profile.pipeMin')} type="number" step="0.25" min="0" value={f.pipe_size_min ?? ''} onChange={set('pipe_size_min')} />
              <Input label={t('profile.pipeMax')} type="number" step="0.25" min="0" value={f.pipe_size_max ?? ''} onChange={set('pipe_size_max')} />
            </div>
          </div>
        </Card>

        <Card className="span-6" kicker="04" title={t('profile.mobility')}>
          <div className="stack">
            <Input label={t('profile.countries')} value={f.mobility_countries} onChange={set('mobility_countries')} />
            <Toggle label={t('profile.travel')} checked={f.travel} onChange={set('travel')} />
            <Toggle label={t('profile.relocation')} checked={f.relocation} onChange={set('relocation')} />
            <div className="grid-form grid-form--3">
              <Input label={`${t('profile.salary')} (${t('common.optional')})`} type="number" min="0" value={f.salary_expectation ?? ''} onChange={set('salary_expectation')} />
              <Select label={t('profile.currency')} value={f.salary_currency || 'EUR'} onChange={set('salary_currency')} options={['EUR', 'USD', 'GBP', 'BRL', 'CHF'].map((v) => ({ value: v, label: v }))} />
              <Select label={t('profile.period')} value={f.salary_period || 'month'} onChange={set('salary_period')} options={['hour', 'day', 'month', 'year'].map((v) => ({ value: v, label: t(`profile.periods.${v}`) }))} />
            </div>
          </div>
        </Card>

        <Card className="span-6" kicker="05" title={t('profile.summary')}>
          <Textarea label={t('profile.summaryLabel')} rows={7} maxLength={1500} value={f.summary || ''} onChange={set('summary')} hint={`${(f.summary || '').length}/1500`} />
        </Card>

        <Card className="span-12" kicker="06" title={t('profile.experience')} action={<Button variant="line" size="sm" onClick={() => setExpModal({})}>{t('profile.addExperience')}</Button>}>
          {data.experiences.length === 0 ? <Empty>{t('common.none')}</Empty> : (
            <ul className="list">
              {data.experiences.map((x) => (
                <li key={x.id} className="list-item">
                  <div className="list-item-main">
                    <span className="list-item-title serif" style={{ fontSize: '1.15rem', fontWeight: 400 }}>{x.role}</span>
                    <span className="list-item-sub">{x.company}{x.location ? ` · ${x.location}` : ''} · {fmtDate(x.start_date, t.locale, { month: 'short', year: 'numeric' })} — {x.end_date ? fmtDate(x.end_date, t.locale, { month: 'short', year: 'numeric' }) : t('common.present')}</span>
                  </div>
                  <div className="row">
                    <Button variant="ghost" size="sm" onClick={() => setExpModal(x)}>{t('common.edit')}</Button>
                    <Button variant="ghost" size="sm" onClick={() => delExp(x.id)}>{t('common.delete')}</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="span-7" kicker="07" title={t('profile.certifications')} action={<Button variant="line" size="sm" onClick={() => setCertModal(true)}>{t('profile.addCert')}</Button>}>
          {data.certifications.length === 0 ? <Empty>{t('common.none')}</Empty> : (
            <ul className="list">
              {data.certifications.map((c) => {
                const expired = c.expires_at && c.expires_at < today();
                const expiring = !expired && c.expires_at && c.expires_at <= soon();
                return (
                  <li key={c.id} className="list-item">
                    <div className="list-item-main">
                      <span className="list-item-title">{c.name}</span>
                      <span className="list-item-sub">{[c.issuer, c.code].filter(Boolean).join(' · ')}{c.expires_at ? ` · ${t('profile.expires')} ${fmtDate(c.expires_at, t.locale)}` : ''}</span>
                    </div>
                    <div className="row">
                      {expired && <Pill tone="bad">{t('profile.expired')}</Pill>}
                      {expiring && <Pill tone="warn">{t('profile.expiresSoon')}</Pill>}
                      <Button variant="ghost" size="sm" onClick={() => delCert(c.id)}>{t('common.delete')}</Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="span-5" kicker="08" title={t('profile.languages')} action={<Button variant="line" size="sm" onClick={() => setLangs((l) => [...l, { language: 'en', level: 'A2', source: 'self' }])}>{t('profile.addLanguage')}</Button>}>
          <div className="stack">
            {langs.map((l, i) => (
              <div key={`${l.language}-${i}`} className="grid-form" style={{ alignItems: 'end' }}>
                {l.source === 'orbe' ? (
                  <>
                    <div className="af"><label>{t('profile.languages')}</label><span style={{ padding: '0.7rem 0' }}>{LANG_NAMES[l.language]}</span></div>
                    <div className="row" style={{ paddingBottom: '0.6rem' }}><strong className="num">{l.level}</strong><Pill tone="strong">{t('profile.orbeVerified')}</Pill></div>
                  </>
                ) : (
                  <>
                    <Select label={t('profile.languages')} value={l.language} onChange={(e) => setLangs((x) => x.map((y, j) => (j === i ? { ...y, language: e.target.value } : y)))} options={LANGS.map((v) => ({ value: v, label: LANG_NAMES[v] }))} />
                    <div className="row" style={{ alignItems: 'end' }}>
                      <Select label={t('profile.level')} value={l.level} onChange={(e) => setLangs((x) => x.map((y, j) => (j === i ? { ...y, level: e.target.value } : y)))} options={LEVELS.map((v) => ({ value: v, label: v === 'native' ? 'Nativo / Native' : v }))} />
                      <Button variant="ghost" size="sm" onClick={() => setLangs((x) => x.filter((_, j) => j !== i))} aria-label={t('common.delete')}>×</Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card className="span-12" kicker="09" title={t('profile.documents')}>
          <p className="small muted" style={{ marginBottom: '1rem' }}>{t('profile.privateDocs')}</p>
          <ul className="list">
            {data.documents.map((d) => (
              <li key={d.id} className="list-item">
                <div className="list-item-main"><DocLink className="list-item-title link" href={`/api/files/documents/${d.id}`}>{d.title}</DocLink><span className="list-item-sub">{d.original_name} · {Math.round(d.size / 1024)} KB</span></div>
                <Button variant="ghost" size="sm" onClick={async () => { await api.del(`/profile/documents/${d.id}`); reload(); }}>{t('common.delete')}</Button>
              </li>
            ))}
          </ul>
          <div className="row mt-1" style={{ alignItems: 'end' }}>
            <Input label={t('profile.docTitle')} value={docTitle} onChange={(e) => setDocTitle(e.target.value)} />
            <label className="ab ab--line" style={{ cursor: 'pointer' }}>
              <span>{t('profile.addDocument')}</span>
              <input type="file" accept="application/pdf,image/jpeg,image/png" className="sr-only" onChange={uploadDoc} />
            </label>
          </div>
        </Card>
      </div>
      <div className="row mt-2"><Button type="submit" disabled={saving} arrow>{t('common.save')}</Button></div>
      <ExperienceModal open={!!expModal} initial={expModal?.id ? expModal : null} onClose={() => setExpModal(null)} onSaved={reload} />
      <CertModal open={certModal} onClose={() => setCertModal(false)} onSaved={reload} />
    </form>
  );
}
