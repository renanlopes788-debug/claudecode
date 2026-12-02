import { useEffect, useState } from 'react';
import Logo from '../../components/Logo.jsx';
import { LangSwitch } from '../../components/Header.jsx';
import { api, fileUrl } from '../api.js';
import { Button, Card, DocLink, ErrorBox, Loading, Pill, Ring, errorMessage, fmtDate, useT } from '../ui.jsx';

/** What a company sees when it opens the secure link from the CV email. */
export default function Share({ token }) {
  const t = useT();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const load = () => api.get(`/public/share/${token}`).then(setData).catch(setError);
  useEffect(() => { load(); }, [token]); // eslint-disable-line
  const respond = async (action) => {
    await api.post(`/public/share/${token}/respond`, { action });
    setDone(true);
    load();
  };
  if (error) return <main className="content" style={{ margin: '0 auto' }}><ErrorBox error={error} /><p className="mt-2">{errorMessage(t, error)}</p></main>;
  if (!data) return <Loading />;
  const cv = data.cv;
  return (
    <div style={{ background: 'var(--paper)', minHeight: '100vh' }}>
      <header className="topbar" style={{ position: 'sticky' }}>
        <span style={{ width: 44, height: 44, display: 'block' }}><Logo /></span>
        <span className="topbar-crumb">{t('share.kicker')}</span>
        <div className="topbar-actions"><LangSwitch /></div>
      </header>
      <main className="content" style={{ margin: '0 auto' }} id="conteudo">
        <div className="ph">
          <div className="ph-text">
            <p className="label ph-kicker">{t('share.for', { company: data.company })}{data.vacancy ? ` · ${data.vacancy}` : ''}</p>
            <h1 className="ph-title">{cv.name}</h1>
            <p className="ph-lead">{cv.headline}{cv.location ? ` · ${cv.location}` : ''}</p>
          </div>
          {data.score != null && <Ring value={data.score} size={96} label={t('share.match')} />}
        </div>
        <div className="cols">
          <div className="span-8 stack">
            {cv.summary && <Card><p className="serif" style={{ fontSize: '1.35rem', fontWeight: 300, lineHeight: 1.45 }}>{cv.summary}</p></Card>}
            <Card title={cv.labels?.experience || t('profile.experience')}>
              <ul className="list">{cv.experiences.map((e, i) => <li key={i} className="list-item" style={{ alignItems: 'flex-start' }}><div className="list-item-main"><span className="list-item-title serif" style={{ fontWeight: 400, fontSize: '1.15rem' }}>{e.role}</span><span className="list-item-sub">{[e.company, e.location].filter(Boolean).join(' · ')} · {fmtDate(e.start, t.locale, { month: 'short', year: 'numeric' })} — {e.end ? fmtDate(e.end, t.locale, { month: 'short', year: 'numeric' }) : t('common.present')}</span>{e.description && <span className="small">{e.description}</span>}</div></li>)}</ul>
            </Card>
            {data.portfolio.length > 0 && <Card title={t('share.work')}>
              <div className="thumbs" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
                {data.portfolio.map((p) => (
                  <figure key={p.id} className="thumb">
                    <a className="thumb-img" href={fileUrl(`/api/public/share/${token}/photo/${p.id}?size=full`)} target="_blank" rel="noreferrer"><img src={fileUrl(`/api/public/share/${token}/photo/${p.id}`)} alt={p.title} loading="lazy" /></a>
                    <figcaption className="small"><strong>{p.title}</strong><br /><span className="muted">{[p.material, p.size, p.location].filter(Boolean).join(' · ')}</span></figcaption>
                  </figure>
                ))}
              </div>
            </Card>}
          </div>
          <div className="span-4 stack">
            <Card tone="ink" title={t('common.status')}>
              <p><Pill status={data.status}>{t(`sendStatus.${data.status}`)}</Pill></p>
              {done && <p className="small mt-1">{t('share.thanks')}</p>}
              <div className="stack mt-2" style={{ gap: '0.5rem' }}>
                <Button variant="light" arrow onClick={() => respond('interview')}>{t('share.interview')}</Button>
                <Button variant="line" onClick={() => respond('interested')}>{t('share.interested')}</Button>
                <Button variant="ghost" style={{ color: 'var(--bone)' }} onClick={() => respond('declined')}>{t('share.decline')}</Button>
              </div>
              {data.contact && (
                <dl className="kv mt-2"><dt>Email</dt><dd>{data.contact.email}</dd><dt>{t('profile.phone')}</dt><dd>{data.contact.phone || '—'}</dd></dl>
              )}
            </Card>
            <Card>
              <div className="stack" style={{ gap: '0.5rem' }}>
                <DocLink className="ab ab--solid" href={`/api/public/share/${token}/cv.pdf`} htmlPath={`/cv/${data.cvId}/html`}>{t('share.cvPdf')}</DocLink>
                <DocLink className="ab ab--line" href={`/api/public/share/${token}/cv.html`} htmlPath={`/cv/${data.cvId}/html`}>{t('share.webCv')}</DocLink>
              </div>
              <dl className="kv mt-2">
                {cv.skills.map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <ul className="list mt-1">{cv.certifications.map((c, i) => <li key={i} className="list-item small"><span>{c.name}</span><span className="muted">{c.expires || ''}</span></li>)}</ul>
              <ul className="list mt-1">{cv.languages.map((l, i) => <li key={i} className="list-item small"><span>{l.name} {l.level}</span>{l.verified && <Pill tone="strong">ORBE</Pill>}</li>)}</ul>
              <p className="micro muted mt-2">{t('share.expires', { date: fmtDate(data.expires, t.locale) })}</p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
