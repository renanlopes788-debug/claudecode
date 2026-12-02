import { useState } from 'react';
import { api, fileUrl } from '../api.js';
import { useApi } from '../hooks.js';
import { Card, Empty, ErrorBox, Input, Loading, PageHead, Pill, Button, fmtDate, useT, useToast } from '../ui.jsx';
import { CatIcon } from './Learn.jsx';

const CAT_TO_ICON = { handbook: 'pipe', table: 'drawings', checklist: 'safety', glossary: 'work', template: 'drawings', video: 'tools', course: 'work' };

export default function Library() {
  const t = useT();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [saved, setSaved] = useState(false);
  const { data, error, reload, setData } = useApi(`/library?q=${encodeURIComponent(q)}${cat ? `&category=${cat}` : ''}${saved ? '&bookmarked=1' : ''}`);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  const toggle = async (m) => {
    const r = await api.post(`/library/${m.id}/bookmark`);
    setData((d) => ({ ...d, materials: d.materials.map((x) => (x.id === m.id ? { ...x, bookmarked: r.bookmarked } : x)) }));
  };
  return (
    <>
      <PageHead kicker={t('nav.library')} title={t('lib.title')} lead={t('lib.lead')} />
      <div className="row" style={{ marginBottom: '1.75rem', alignItems: 'end', gap: '1.25rem' }}>
        <div style={{ minWidth: 260, flex: '0 1 340px' }}><Input type="search" label={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="chips-row">
          <button type="button" className={`chip ${!cat && !saved ? 'is-on' : ''}`} onClick={() => { setCat(''); setSaved(false); }}>{t('common.all')}</button>
          {(data?.categories || []).filter((c) => c !== 'video').map((c) => (
            <button key={c} type="button" className={`chip ${cat === c ? 'is-on' : ''}`} onClick={() => { setCat(c); setSaved(false); }}>{t(`lib.categories.${c}`)}</button>
          ))}
          <button type="button" className={`chip ${saved ? 'is-on' : ''}`} onClick={() => setSaved((s) => !s)}>★ {t('lib.bookmarked')}</button>
        </div>
      </div>
      {!data ? <Loading /> : data.materials.length === 0 ? <Card><Empty>{t('common.none')}</Empty></Card> : (
        <div className="thumbs" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {data.materials.map((m, i) => (
            <Card key={m.id} tone={i === 0 && !cat && !q ? 'ink' : undefined} className="stack" >
              <div className="row row--between">
                <CatIcon cat={CAT_TO_ICON[m.category]} />
                <div className="row">
                  <Pill tone={m.access === 'free' ? 'neutral' : m.access === 'premium' ? 'warn' : 'info'}>{t(`lib.access.${m.access}`)}</Pill>
                  <button type="button" className="icon-btn" aria-pressed={m.bookmarked} aria-label={t('lib.bookmarked')} onClick={() => toggle(m)} style={{ color: m.bookmarked ? 'var(--navy)' : 'inherit' }}>
                    {m.bookmarked ? '★' : '☆'}
                  </button>
                </div>
              </div>
              <p className="micro muted">{t(`lib.categories.${m.category}`)} · {t('lib.version')} {m.current_version} · {m.downloads} {t('lib.downloads')}</p>
              <h2 className="card-title">{m.title[t.lang] || m.title.en}</h2>
              <p className="small" style={{ opacity: 0.8 }}>{m.description[t.lang] || m.description.en}</p>
              <div className="row" style={{ marginTop: 'auto' }}>
                {m.locked ? (
                  <span className="small muted">🔒 {t('lib.locked', { access: t(`lib.access.${m.access}`) })}</span>
                ) : (
                  <>
                    <a className={`ab ${i === 0 && !cat && !q ? 'ab--light' : 'ab--solid'} ab--sm`} href={fileUrl(`/api/library/${m.id}/download`)} target="_blank" rel="noreferrer" onClick={() => { api.post(`/library/${m.id}/downloaded`).catch(() => {}); setTimeout(reload, 800); }}><span>{t('common.download')} PDF</span></a>
                    <a className="ab ab--line ab--sm" href={fileUrl(`/api/library/${m.id}/download?inline=1`)} target="_blank" rel="noreferrer"><span>{t('common.open')}</span></a>
                  </>
                )}
              </div>
              <p className="micro muted">{fmtDate(m.updated_at || m.created_at, t.locale)}</p>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
