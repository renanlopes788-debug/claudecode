import { useState } from 'react';
import { api, fileUrl } from '../api.js';
import { useApi } from '../hooks.js';
import { Button, Card, Empty, ErrorBox, Input, Loading, Modal, PageHead, Pill, Select, Textarea, Toggle, errorMessage, useT, useToast } from '../ui.jsx';

function UploadModal({ open, onClose, onDone }) {
  const t = useT();
  const toast = useToast();
  const blank = { title: '', description: '', material: '', size: '', location: '', work_date: '', visibility: 'companies', watermark: false };
  const [f, setF] = useState(blank);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v?.target ? v.target.value : v }));
  const pick = (e) => {
    const fl = e.target.files?.[0];
    setFile(fl || null);
    setPreview(fl ? URL.createObjectURL(fl) : null);
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    const form = new FormData();
    form.append('image', file);
    Object.entries(f).forEach(([k, v]) => v !== '' && form.append(k, String(v)));
    try {
      await api.upload('/profile/portfolio', form);
      toast(t('common.saved'));
      setF(blank);
      setFile(null);
      setPreview(null);
      onDone();
      onClose();
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal open={open} onClose={onClose} title={t('portfolio.add')} wide>
      <form className="grid-form" onSubmit={submit}>
        <label className="full" style={{ display: 'grid', placeItems: 'center', minHeight: 220, border: '1px dashed var(--sand)', background: 'var(--bone)', cursor: 'pointer', overflow: 'hidden' }}>
          {preview ? <img src={preview} alt="" style={{ maxHeight: 320, objectFit: 'contain' }} /> : <span className="muted">{t('portfolio.photo')} · JPG, PNG, WebP, HEIC · ≤ 15 MB</span>}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/heic" className="sr-only" onChange={pick} required />
        </label>
        <Input className="full" label={t('portfolio.titleLabel')} value={f.title} onChange={set('title')} required />
        <Textarea className="full" label={t('portfolio.description')} value={f.description} onChange={set('description')} />
        <Input label={t('portfolio.material')} value={f.material} onChange={set('material')} />
        <Input label={t('portfolio.size')} value={f.size} onChange={set('size')} />
        <Input label={t('portfolio.location')} value={f.location} onChange={set('location')} />
        <Input label={t('portfolio.date')} type="date" value={f.work_date} onChange={set('work_date')} />
        <Select label={t('portfolio.visibility')} value={f.visibility} onChange={set('visibility')} options={[{ value: 'companies', label: t('portfolio.public') }, { value: 'private', label: t('portfolio.private') }]} />
        <div style={{ alignSelf: 'end' }}><Toggle label={t('portfolio.watermark')} checked={f.watermark} onChange={set('watermark')} /></div>
        <div className="row full">
          <Button type="submit" disabled={busy || !file} arrow>{busy ? t('portfolio.uploading') : t('common.upload')}</Button>
          <Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Portfolio() {
  const t = useT();
  const { data, error, reload } = useApi('/profile');
  const [open, setOpen] = useState(false);
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const toggleVis = async (p) => {
    await api.patch(`/profile/portfolio/${p.id}`, { visibility: p.visibility === 'companies' ? 'private' : 'companies' });
    reload();
  };
  const del = async (p) => {
    await api.del(`/profile/portfolio/${p.id}`);
    reload();
  };
  return (
    <>
      <PageHead kicker={t('nav.portfolio')} title={t('portfolio.title')} lead={t('portfolio.lead')} actions={<Button arrow onClick={() => setOpen(true)}>{t('portfolio.add')}</Button>} />
      {data.portfolio.length === 0 ? (
        <Card><Empty action={<Button onClick={() => setOpen(true)}>{t('portfolio.add')}</Button>}>{t('portfolio.empty')}</Empty></Card>
      ) : (
        <div className="thumbs" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
          {data.portfolio.map((p) => (
            <figure key={p.id} className="thumb">
              <a className="thumb-img" href={fileUrl(`/api/files/portfolio/${p.id}/full`)} target="_blank" rel="noreferrer">
                <img src={fileUrl(`/api/files/portfolio/${p.id}/thumb`)} alt={p.title} loading="lazy" />
                <span className="thumb-badge"><Pill tone={p.visibility === 'companies' ? 'good' : 'muted'}>{p.visibility === 'companies' ? t('portfolio.public') : t('portfolio.private')}</Pill></span>
              </a>
              <figcaption className="stack" style={{ gap: '0.3rem' }}>
                <strong className="serif" style={{ fontWeight: 400, fontSize: '1.15rem' }}>{p.title}</strong>
                <span className="small muted">{[p.material, p.size, p.location].filter(Boolean).join(' · ')}</span>
                <span className="row">
                  <Button variant="ghost" size="sm" onClick={() => toggleVis(p)}>{p.visibility === 'companies' ? t('portfolio.private') : t('portfolio.public')}</Button>
                  <Button variant="ghost" size="sm" onClick={() => del(p)}>{t('common.delete')}</Button>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      <UploadModal open={open} onClose={() => setOpen(false)} onDone={reload} />
    </>
  );
}
