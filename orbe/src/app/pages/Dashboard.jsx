import { useAuth } from '../auth.jsx';
import { useApi } from '../hooks.js';
import { linkProps } from '../../lib/router.js';
import { notifText } from '../AppShell.jsx';
import { Card, Empty, ErrorBox, LinkButton, Loading, PageHead, Pill, Ring, Stat, fmtDate, fmtRel, useT } from '../ui.jsx';

function ProfessionalDashboard({ data }) {
  const t = useT();
  const { user } = useAuth();
  const c = data.completeness;
  const l = data.learning;
  const sending = data.sending?.enabled ? (data.sending.paused ? 'sendingPaused' : 'sendingOn') : 'sendingOff';
  return (
    <>
      <PageHead kicker={t(`trades.${data.trade}`) !== `trades.${data.trade}` ? t(`trades.${data.trade}`) : t('roles.professional')} title={<>{t('dash.hello', { name: user.name.split(' ')[0] })}</>} lead={t('dash.leadPro')} />
      <div className="cols">
        <Card className="span-5" title={t('dash.completeness')} action={<LinkButton variant="line" {...linkProps('/app/perfil')}>{t('nav.profile')}</LinkButton>}>
          <div className="row" style={{ gap: '2rem', alignItems: 'center' }}>
            <Ring value={c.score} size={128} label={t('dash.completeness')} />
            <div style={{ flex: 1, minWidth: 180 }}>
              <p className="micro muted" style={{ marginBottom: '0.5rem' }}>{t('dash.improve')}</p>
              {c.suggestions.length === 0 ? <p className="serif" style={{ fontSize: '1.25rem' }}>✓</p> : (
                <ul className="list">
                  {c.suggestions.slice(0, 4).map((s) => (
                    <li key={s.key} className="list-item small"><span>{t(`dash.sugg.${s.key}`)}</span><span className="muted num">+{s.weight}</span></li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          {c.expiring.length > 0 && (
            <div className="note mt-2 small">
              <strong>{t('dash.expiring')}:</strong> {c.expiring.map((x) => `${x.name} (${fmtDate(x.expires_at, t.locale)})`).join(' · ')}
            </div>
          )}
        </Card>

        <Card className="span-7" tone="ink" title={t('dash.continue')} action={<LinkButton variant="line" {...linkProps('/app/linguas')}>{t('nav.learn')}</LinkButton>}>
          <div className="row" style={{ gap: 'clamp(1.5rem, 4vw, 3.5rem)', alignItems: 'flex-start' }}>
            <Stat n={l.streak} label={t('dash.streak')} />
            <Stat n={l.xpWeek} label={t('dash.xp')} />
            <Stat n={l.due} label={t('dash.due')} />
          </div>
          <div className="stack mt-2">
            {l.languages.map((x) => (
              <div key={x.language} className="stack" style={{ gap: '0.4rem' }}>
                <div className="row row--between small"><span>{x.language.toUpperCase()}</span><span className="num">{x.done}/{x.total}</span></div>
                <div className="bar" style={{ background: 'rgba(235,228,215,.15)' }}><span style={{ width: `${(x.done / x.total) * 100}%`, background: 'var(--sand)' }} /></div>
              </div>
            ))}
          </div>
          {l.certificates.length > 0 && (
            <div className="row mt-2">
              {l.certificates.map((ce) => <span key={ce.code} className="pill pill--strong" title={ce.code}>{ce.language.toUpperCase()} {ce.level} · ORBE</span>)}
            </div>
          )}
        </Card>

        <Card className="span-8" title={t('dash.recent')} action={<LinkButton variant="line" {...linkProps('/app/oportunidades')}>{t('nav.opportunities')}</LinkButton>}>
          <div className="row" style={{ gap: '3rem', marginBottom: '1.5rem' }}>
            <Stat n={data.sends.total} label={t('dash.sends')} />
            <Stat n={data.sends.viewed} label={t('dash.viewed')} />
            <Stat n={data.sends.interested} label={t('dash.positive')} />
          </div>
          {data.sends.recent.length === 0 ? <Empty>{t('opp.emptyHistory')}</Empty> : (
            <ul className="list">
              {data.sends.recent.map((s) => (
                <li key={s.id} className="list-item">
                  <div className="list-item-main"><span className="list-item-title">{s.company}</span><span className="list-item-sub">{s.vacancy || '—'} · {fmtRel(s.created_at, t.locale)}</span></div>
                  <Pill status={s.status}>{t(`sendStatus.${s.status}`)}</Pill>
                </li>
              ))}
            </ul>
          )}
          <p className="small muted mt-2">● {t(`dash.${sending}`)} · <a className="link" {...linkProps('/app/oportunidades')}>{t('dash.manage')}</a></p>
        </Card>

        <div className="span-4 stack">
          <Card title={t('common.notifications')} tone="bone">
            {data.notifications.length === 0 ? <p className="muted small">{t('common.none')}</p> : (
              <ul className="list">
                {data.notifications.slice(0, 5).map((n) => (
                  <li key={n.id} className="list-item small"><div className="list-item-main"><span>{notifText(t, n)}</span><span className="list-item-sub">{fmtRel(n.created_at, t.locale)}</span></div></li>
                ))}
              </ul>
            )}
          </Card>
          <Card title={t('dash.saved')}>
            {data.saved.length === 0 ? <p className="muted small">{t('common.none')}</p> : (
              <ul className="list">{data.saved.map((m) => <li key={m.id} className="list-item small"><a className="link" {...linkProps('/app/biblioteca')}>{m.title[t.lang] || m.title.en}</a></li>)}</ul>
            )}
            <p className="small muted mt-1">{data.portfolioCount} {t('dash.portfolioPhotos')}</p>
          </Card>
        </div>
      </div>
    </>
  );
}

function CompanyDashboard({ data }) {
  const t = useT();
  return (
    <>
      <PageHead kicker={t('roles.company')} title={data.company?.name} lead={t('dash.leadCompany')} actions={<LinkButton variant="solid" {...linkProps('/app/vagas')}>{t('company.newVacancy')}</LinkButton>} />
      <div className="cols">
        <Card className="span-4" tone="ink"><Stat n={data.stats.vacancies} label={t('dash.openVacancies')} /></Card>
        <Card className="span-4"><Stat n={data.stats.received} label={t('dash.received')} /></Card>
        <Card className="span-4" tone="bone"><Stat n={data.stats.interviews} label={t('dash.interviews')} /></Card>
        <Card className="span-12" title={t('common.notifications')} action={<LinkButton {...linkProps('/app/candidatos')}>{t('nav.candidates')}</LinkButton>}>
          {data.notifications.length === 0 ? <Empty>{t('company.noReceived')}</Empty> : (
            <ul className="list">
              {data.notifications.map((n) => <li key={n.id} className="list-item"><span>{notifText(t, n)}</span><span className="list-item-sub">{fmtRel(n.created_at, t.locale)}</span></li>)}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

function HrDashboard() {
  const t = useT();
  const { data, error, reload } = useApi('/hr/overview');
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return (
    <>
      <PageHead kicker={t('roles.hr')} title={t('dash.pipeline')} lead={t('dash.leadHr')} actions={<LinkButton variant="solid" {...linkProps('/app/crm')}>{t('nav.crm')}</LinkButton>} />
      <div className="cols">
        <Card className="span-12" tone="bone">
          <div className="row" style={{ gap: 'clamp(1.5rem, 4vw, 4rem)' }}>
            {Object.entries(data.pipeline).map(([k, n]) => <Stat key={k} n={n} label={t(`crmStatus.${k}`)} />)}
          </div>
        </Card>
        <Card className="span-6" title={t('dash.tasks')}>
          {data.tasksDue.length === 0 ? <Empty>{t('common.none')}</Empty> : (
            <ul className="list">
              {data.tasksDue.map((x) => (
                <li key={x.id} className="list-item"><div className="list-item-main"><a className="list-item-title link" {...linkProps(`/app/crm/${x.company_id}`)}>{x.title}</a><span className="list-item-sub">{x.company}</span></div><span className="small num">{fmtDate(x.due_at, t.locale)}</span></li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="span-6" title={t('dash.interviewsReq')}>
          {data.interviews.length === 0 ? <Empty>{t('common.none')}</Empty> : (
            <ul className="list">{data.interviews.map((x) => <li key={x.id} className="list-item"><span>{x.professional} → {x.company}</span><span className="list-item-sub">{fmtRel(x.updated_at, t.locale)}</span></li>)}</ul>
          )}
        </Card>
        <Card className="span-12" title={t('dash.recentSends')} action={<LinkButton {...linkProps('/app/envios')}>{t('nav.sends')}</LinkButton>}>
          <ul className="list">
            {data.recentSends.map((s) => (
              <li key={s.id} className="list-item">
                <div className="list-item-main"><span className="list-item-title">{s.professional} → {s.company}</span><span className="list-item-sub">{s.vacancy || '—'} · {t(`channel.${s.channel}`)} · {fmtRel(s.created_at, t.locale)}</span></div>
                <Pill status={s.status}>{t(`sendStatus.${s.status}`)}</Pill>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, error, reload } = useApi(user.role === 'hr' || user.role === 'admin' ? null : '/me/dashboard');
  if (user.role === 'hr') return <HrDashboard />;
  if (user.role === 'admin') return null; // routed to Analytics
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return user.role === 'company' ? <CompanyDashboard data={data} /> : <ProfessionalDashboard data={data} />;
}
