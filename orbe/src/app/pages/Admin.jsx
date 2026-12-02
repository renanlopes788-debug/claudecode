import { useState } from 'react';
import { api } from '../api.js';
import { navigate } from '../../lib/router.js';
import { useApi } from '../hooks.js';
import { Button, Card, ErrorBox, HtmlFrame, Input, Loading, Modal, PageHead, Pill, Select, Stat, Table, Toggle, errorMessage, fmtDate, fmtRel, useT, useToast } from '../ui.jsx';

/** ISO-ish year-week keys matching SQLite strftime('%Y-%W') for the last 12 weeks. */
function lastWeeks(n = 12) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 7 * 864e5);
    const jan1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const day = Math.floor((d - jan1) / 864e5);
    const week = Math.floor((day + ((jan1.getUTCDay() + 6) % 7)) / 7);
    out.push(`${d.getUTCFullYear()}-${String(week).padStart(2, '0')}`);
  }
  return out;
}

function Bars({ series: raw }) {
  const by = Object.fromEntries(raw.map((s) => [s.week, s.n]));
  const series = lastWeeks().map((week) => ({ week, n: by[week] || 0 }));
  const max = Math.max(1, ...series.map((s) => s.n));
  return (
    <div className="chart-bars" role="img" aria-label={series.map((s) => `${s.week}: ${s.n}`).join(', ')}>
      {series.length === 0 ? <span style={{ flex: 1, opacity: 0.2 }} /> : series.map((s) => <span key={s.week} style={{ height: `${(s.n / max) * 100}%` }} title={`${s.week}: ${s.n}`} />)}
    </div>
  );
}

export function Analytics() {
  const t = useT();
  const toast = useToast();
  const { data, error, reload } = useApi('/admin/analytics');
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const tt = data.totals;
  const maxFunnel = Math.max(1, ...data.funnel.map((f) => f.n));
  const run = async () => { await api.post('/admin/jobs/sending.run'); toast(t('common.saved')); setTimeout(reload, 1500); };
  return (
    <>
      <PageHead kicker={t('roles.admin')} title={t('admin.analytics')} lead={t('dash.leadAdmin')} actions={<Button variant="line" onClick={run}>{t('admin.runSending')}</Button>} />
      <div className="cols">
        <Card className="span-12" tone="ink">
          <div className="row" style={{ gap: 'clamp(1.5rem, 4vw, 3.5rem)' }}>
            {['professionals', 'companies', 'lessonsCompleted', 'cvsGenerated', 'sends', 'positive', 'placements'].map((k) => <Stat key={k} n={tt[k]} label={t(`admin.totals.${k}`)} />)}
          </div>
        </Card>
        {[['registrations', 'admin.totals.professionals'], ['lessons', 'admin.totals.lessonsCompleted'], ['cvs', 'admin.totals.cvsGenerated'], ['sends', 'admin.totals.sends']].map(([k, label]) => (
          <Card key={k} className="span-6" kicker={t('admin.weekly')} title={t(label)}><Bars series={data.weekly[k]} /></Card>
        ))}
        <Card className="span-6" title={t('admin.funnel')}>
          <div className="stack" style={{ gap: '0.75rem' }}>
            {data.funnel.map((f) => (
              <div key={f.stage} className="stack" style={{ gap: '0.3rem' }}>
                <div className="row row--between small"><span>{t(`sendStatus.${f.stage}`)}</span><span className="num">{f.n}</span></div>
                <div className="bar"><span style={{ width: `${(f.n / maxFunnel) * 100}%` }} /></div>
              </div>
            ))}
            <p className="small muted">{t('admin.totals.viewed')}: {tt.viewed} · {t('admin.totals.responses')}: {tt.responses} · {t('admin.totals.downloads')}: {tt.downloads}</p>
          </div>
        </Card>
        <Card className="span-6" title={t('admin.byTrade')}>
          <ul className="list">{data.byTrade.map((x) => <li key={x.trade} className="list-item"><span>{t(`trades.${x.trade}`)}</span><span className="num">{x.n}</span></li>)}</ul>
          <p className="micro muted mt-2">{t('admin.queue')}</p>
          <ul className="list">{data.queue.map((q) => <li key={`${q.type}-${q.status}`} className="list-item small"><span>{q.type}</span><span><Pill status={q.status === 'done' ? 'ready' : q.status === 'failed' ? 'failed' : 'pending'}>{q.status}</Pill> <span className="num">{q.n}</span></span></li>)}</ul>
        </Card>
      </div>
    </>
  );
}

export function Users() {
  const t = useT();
  const [q, setQ] = useState('');
  const { data, error, reload } = useApi(`/admin/users?q=${encodeURIComponent(q)}`);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  const patch = async (u, body) => { await api.patch(`/admin/users/${u.id}`, body); reload(); };
  return (
    <>
      <PageHead kicker={t('nav.users')} title={t('admin.usersTitle')} />
      <div style={{ maxWidth: 360, marginBottom: '1.25rem' }}><Input type="search" label={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!data ? <Loading /> : (
        <Card>
          <Table rows={data.users}
            columns={[
              { key: 'name', label: t('profile.name'), render: (u) => <div className="list-item-main"><strong>{u.name}</strong><span className="list-item-sub">{u.email}</span></div> },
              { key: 'role', label: t('admin.role'), render: (u) => (
                <select aria-label={t('admin.role')} value={u.role} onChange={(e) => patch(u, { role: e.target.value })} style={{ border: '1px solid var(--rule)', padding: '0.3rem', background: 'transparent' }}>
                  {['professional', 'company', 'hr', 'admin'].map((r) => <option key={r} value={r}>{t(`roles.${r}`)}</option>)}
                </select>
              ) },
              { key: 'v', label: t('admin.verified'), render: (u) => (u.email_verified_at ? '✓' : '—') },
              { key: '2fa', label: '2FA', render: (u) => (u.totp_enabled ? '✓' : '—') },
              { key: 'c', label: t('common.date'), render: (u) => fmtDate(u.created_at, t.locale) },
              { key: 's', label: t('common.status'), render: (u) => (u.deleted_at ? <Pill tone="muted">deleted</Pill> : u.locked_until > new Date().toISOString() ? <Pill tone="bad">locked</Pill> : <Pill tone="good">active</Pill>) },
              { key: 'a', label: '', render: (u) => !u.deleted_at && (
                <div className="row">
                  <Button size="sm" variant="line" onClick={() => patch(u, { disabled: !(u.locked_until > new Date().toISOString()) })}>{u.locked_until > new Date().toISOString() ? t('admin.enable') : t('admin.disable')}</Button>
                  {u.role === 'professional' && <Button size="sm" variant="ghost" onClick={() => patch(u, { plan: 'premium' })}>Premium</Button>}
                </div>
              ) },
            ]}
          />
        </Card>
      )}
    </>
  );
}

function MaterialForm({ open, onClose, onSaved, versionOf }) {
  const t = useT();
  const toast = useToast();
  const [f, setF] = useState({ slug: '', title_pt: '', title_en: '', description_pt: '', category: 'handbook', level: 'all', access: 'free', notes: '' });
  const [file, setFile] = useState(null);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append('file', file);
    if (versionOf) form.append('notes', f.notes);
    else Object.entries(f).forEach(([k, v]) => v && k !== 'notes' && form.append(k, v));
    try {
      await api.upload(versionOf ? `/library/${versionOf.id}/versions` : '/library', form);
      onSaved();
      onClose();
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
  };
  return (
    <Modal open={open} onClose={onClose} title={versionOf ? `${t('admin.newVersion')} — ${versionOf.title.pt}` : t('admin.newMaterial')}>
      <form className="grid-form" onSubmit={save}>
        <label className="full ab ab--line" style={{ cursor: 'pointer' }}><span>{file ? file.name : 'PDF / MP4'}</span><input type="file" accept="application/pdf,video/mp4" className="sr-only" onChange={(e) => setFile(e.target.files?.[0])} required /></label>
        {versionOf ? <Input className="full" label="Notas / Notes" value={f.notes} onChange={set('notes')} /> : (
          <>
            <Input label={t('admin.slug')} value={f.slug} onChange={set('slug')} pattern="[a-z0-9-]+" required />
            <Select label={t('admin.category')} value={f.category} onChange={set('category')} options={['handbook', 'table', 'checklist', 'glossary', 'template', 'video', 'course'].map((c) => ({ value: c, label: t(`lib.categories.${c}`) }))} />
            <Input label={t('admin.titlePt')} value={f.title_pt} onChange={set('title_pt')} required />
            <Input label={t('admin.titleEn')} value={f.title_en} onChange={set('title_en')} />
            <Input className="full" label={t('company.description')} value={f.description_pt} onChange={set('description_pt')} />
            <Select label={t('admin.access')} value={f.access} onChange={set('access')} options={['free', 'premium', 'course'].map((c) => ({ value: c, label: t(`lib.access.${c}`) }))} />
            <Select label={t('learn.level')} value={f.level} onChange={set('level')} options={['all', 'basic', 'advanced', 'A1', 'A2', 'B1', 'B2'].map((c) => ({ value: c, label: c }))} />
          </>
        )}
        <div className="row full"><Button type="submit" disabled={!file}>{t('common.upload')}</Button></div>
      </form>
    </Modal>
  );
}

export function Content() {
  const t = useT();
  const lib = useApi('/library');
  const langs = useApi('/admin/languages');
  const [modal, setModal] = useState(null);
  const toggle = async (l) => { await api.patch(`/admin/languages/${l.code}`, { enabled: !l.enabled }); langs.reload(); };
  return (
    <>
      <PageHead kicker={t('nav.content')} title={t('admin.contentTitle')} actions={<Button arrow onClick={() => setModal({ type: 'new' })}>{t('admin.newMaterial')}</Button>} />
      <div className="cols">
        <Card className="span-8" title={t('nav.library')}>
          {!lib.data ? <Loading /> : (
            <Table rows={lib.data.materials}
              columns={[
                { key: 't', label: t('admin.titlePt'), render: (m) => <div className="list-item-main"><strong>{m.title.pt}</strong><span className="list-item-sub">{m.slug}</span></div> },
                { key: 'c', label: t('admin.category'), render: (m) => t(`lib.categories.${m.category}`) },
                { key: 'a', label: t('admin.access'), render: (m) => t(`lib.access.${m.access}`) },
                { key: 'v', label: 'v', render: (m) => <span className="num">{m.current_version}</span> },
                { key: 'd', label: '↓', render: (m) => <span className="num">{m.downloads}</span> },
                { key: 'x', label: '', render: (m) => <Button size="sm" variant="line" onClick={() => setModal({ type: 'version', m })}>{t('admin.newVersion')}</Button> },
              ]}
            />
          )}
        </Card>
        <Card className="span-4" title={t('admin.languages')} action={<Button size="sm" variant="ghost" onClick={async () => { await api.post('/admin/languages/reload'); langs.reload(); }}>{t('admin.reload')}</Button>}>
          {!langs.data ? <Loading /> : (
            <div className="stack">
              {langs.data.languages.map((l) => <Toggle key={l.code} label={`${l.name} (${l.code})`} hint={`${l.lessons} ${t('learn.lessons')}`} checked={!!l.enabled} onChange={() => toggle(l)} />)}
              <p className="small muted">server/content/&lt;code&gt;/course.json</p>
            </div>
          )}
        </Card>
      </div>
      <MaterialForm open={!!modal} versionOf={modal?.type === 'version' ? modal.m : null} onClose={() => setModal(null)} onSaved={lib.reload} />
    </>
  );
}

export function Audit() {
  const t = useT();
  const { data } = useApi('/admin/audit');
  return (
    <>
      <PageHead kicker={t('nav.audit')} title={t('admin.auditTitle')} />
      {!data ? <Loading /> : (
        <Card>
          <Table rows={data.entries}
            columns={[
              { key: 'd', label: t('common.date'), render: (a) => fmtRel(a.created_at, t.locale) },
              { key: 'u', label: 'Actor', render: (a) => a.actor || '—' },
              { key: 'a', label: 'Action', render: (a) => <code className="small">{a.action}</code> },
              { key: 'e', label: 'Entity', render: (a) => <span className="small muted">{a.entity} {a.entity_id?.slice(0, 8)}</span> },
              { key: 'ip', label: 'IP', render: (a) => <span className="small muted">{a.ip || ''}</span> },
            ]}
          />
        </Card>
      )}
    </>
  );
}

export function Mail() {
  const t = useT();
  const { data } = useApi('/admin/outbox');
  const [sel, setSel] = useState(null);
  return (
    <>
      <PageHead kicker={t('nav.mail')} title={t('admin.mailTitle')} lead={t('admin.mailLead')} />
      <div className="cols">
        <Card className="span-5">
          {!data ? <Loading /> : (
            <ul className="list">
              {data.messages.map((m) => (
                <li key={m.id} className="list-item" style={{ cursor: 'pointer', background: sel === m.id ? 'var(--bone)' : undefined }} onClick={() => setSel(m.id)}>
                  <div className="list-item-main"><span className="list-item-title">{m.subject}</span><span className="list-item-sub">{m.to_email} · {m.category} · {fmtRel(m.created_at, t.locale)}</span></div>
                  <Pill tone={m.status === 'sent' ? 'good' : m.status === 'suppressed' ? 'warn' : 'neutral'}>{m.status}</Pill>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="span-7" tone="bone">{sel ? (
          <div className="stack">
            {data?.messages.find((m) => m.id === sel)?.shareToken && <div><Button arrow onClick={() => navigate(`/p/${data.messages.find((m) => m.id === sel).shareToken}`)}>{t('demo.openLink')}</Button></div>}
            <HtmlFrame apiPath={`/admin/outbox/${sel}`} title="email" style={{ width: '100%', height: 640, border: 0, background: '#fff' }} />
          </div>
        ) : <p className="muted">←</p>}</Card>
      </div>
    </>
  );
}
