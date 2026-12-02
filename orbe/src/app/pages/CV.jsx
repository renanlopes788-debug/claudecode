import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { Button, Card, Chips, DocLink, Empty, HtmlFrame, PageHead, Pill, Select, fmtRel, useT, useToast } from '../ui.jsx';

export default function CV() {
  const t = useT();
  const toast = useToast();
  const [language, setLanguage] = useState(t.lang === 'pt' ? 'pt' : 'en');
  const [template, setTemplate] = useState('atelier');
  const [vacancyId, setVacancyId] = useState('');
  const matches = useApi('/sending/matches');
  const list = useApi('/cv');
  const [busy, setBusy] = useState(false);
  const q = new URLSearchParams({ language, template, ...(vacancyId ? { vacancyId } : {}) }).toString();

  // poll while a PDF is being generated
  useEffect(() => {
    if (!list.data?.cvs.some((c) => c.status === 'pending')) return undefined;
    const id = setTimeout(list.reload, 1500);
    return () => clearTimeout(id);
  }, [list.data, list.reload]);

  const generate = async () => {
    setBusy(true);
    try {
      await api.post('/cv', { language, template, ...(vacancyId ? { vacancyId } : {}) });
      list.reload();
    } catch {
      toast(t('common.error'), 'bad');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead kicker={t('nav.cv')} title={t('cv.title')} lead={t('cv.lead')} actions={<Button arrow disabled={busy} onClick={generate}>{busy ? t('cv.generating') : t('cv.generate')}</Button>} />
      <div className="cols">
        <div className="span-4 stack">
          <Card>
            <div className="stack">
              <Chips label={t('cv.language')} multi={false} value={language} onChange={setLanguage} options={[{ value: 'pt', label: 'Português' }, { value: 'en', label: 'English' }, { value: 'fr', label: 'Français' }]} />
              <Chips label={t('cv.template')} multi={false} value={template} onChange={setTemplate} options={['atelier', 'linha', 'oficina'].map((v) => ({ value: v, label: t(`cv.templates.${v}`) }))} />
              <Select label={t('cv.target')} value={vacancyId} onChange={(e) => setVacancyId(e.target.value)} placeholder={t('cv.generic')}
                options={(matches.data?.matches || []).map((m) => ({ value: m.vacancy.id, label: `${m.vacancy.company} — ${m.vacancy.title} (${m.score})` }))} />
              <DocLink className="link small" href={`/api/cv/preview?${q}`} htmlPath={`/cv/preview?${q}`}>{t('cv.openWeb')} ↗</DocLink>
            </div>
          </Card>
          <Card title={t('cv.history')}>
            {!list.data?.cvs.length ? <Empty>{t('common.none')}</Empty> : (
              <ul className="list">
                {list.data.cvs.map((c) => (
                  <li key={c.id} className="list-item">
                    <div className="list-item-main">
                      <span className="list-item-title">{c.language.toUpperCase()} · {t(`cv.templates.${c.template}`)}</span>
                      <span className="list-item-sub">{c.company_name ? `${c.company_name} · ` : ''}{fmtRel(c.created_at, t.locale)}</span>
                    </div>
                    {c.status === 'ready' ? <DocLink className="ab ab--line ab--sm" href={`/api/cv/${c.id}/pdf`} htmlPath={`/cv/${c.id}/html`} newTab={false}>PDF</DocLink> : <Pill status={c.status}>{t(`cv.${c.status}`)}</Pill>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <Card className="span-8" title={t('cv.preview')} tone="bone">
          <HtmlFrame key={q} className="iframe-cv" title={t('cv.preview')} apiPath={`/cv/preview?${q}`} />
        </Card>
      </div>
    </>
  );
}
