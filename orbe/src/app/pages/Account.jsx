import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../hooks.js';
import { navigate } from '../../lib/router.js';
import { LangSwitch } from '../../components/Header.jsx';
import { Button, Card, DocLink, Input, Loading, PageHead, Pill, Toggle, errorMessage, fmtDate, useT, useToast } from '../ui.jsx';

export default function Account() {
  const t = useT();
  const toast = useToast();
  const { user, refresh } = useAuth();
  const consents = useApi('/me/consents');
  const [pw, setPw] = useState({ current: '', next: '' });
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState('');
  const [delPw, setDelPw] = useState('');
  const [disablePw, setDisablePw] = useState('');

  const changePw = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/password', pw);
      setPw({ current: '', next: '' });
      toast(t('common.saved'));
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
  };
  const start2fa = async () => setSetup(await api.post('/auth/2fa/setup'));
  const enable2fa = async () => {
    try {
      await api.post('/auth/2fa/enable', { code });
      setSetup(null);
      setCode('');
      await refresh();
      toast(t('common.saved'));
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
  };
  const disable2fa = async () => {
    try {
      await api.post('/auth/2fa/disable', { password: disablePw });
      setDisablePw('');
      await refresh();
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
  };
  const setConsent = async (kind, value) => {
    await api.put('/me/consents', { [kind]: value });
    consents.reload();
  };
  const del = async () => {
    try {
      await api.post('/me/delete', { password: delPw });
      await refresh();
      navigate('/');
    } catch (err) {
      toast(errorMessage(t, err), 'bad');
    }
  };

  return (
    <>
      <PageHead kicker={t('nav.account')} title={t('account.title')} lead={user.email} />
      <div className="cols">
        <Card className="span-6" title={t('account.changePassword')} kicker={t('account.security')}>
          <form className="stack" onSubmit={changePw}>
            <Input label={t('account.current')} type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw((x) => ({ ...x, current: e.target.value }))} />
            <Input label={t('account.newPassword')} type="password" autoComplete="new-password" hint={t('auth.passwordHint')} value={pw.next} onChange={(e) => setPw((x) => ({ ...x, next: e.target.value }))} />
            <div><Button type="submit">{t('common.save')}</Button></div>
          </form>
        </Card>
        <Card className="span-6" title={t('account.twofa')} kicker={t('account.security')} action={<Pill tone={user.totp ? 'good' : 'muted'}>{user.totp ? t('account.twofaOn') : t('account.twofaOff')}</Pill>}>
          {user.totp ? (
            <div className="row" style={{ alignItems: 'end' }}>
              <Input label={t('auth.password')} type="password" value={disablePw} onChange={(e) => setDisablePw(e.target.value)} />
              <Button variant="line" onClick={disable2fa}>{t('account.disable2fa')}</Button>
            </div>
          ) : setup ? (
            <div className="stack">
              <p className="small">{t('account.scan')}</p>
              <img src={setup.qr} alt="QR code" width="180" height="180" />
              <p className="micro muted" style={{ wordBreak: 'break-all' }}>{setup.secret}</p>
              <div className="row" style={{ alignItems: 'end' }}>
                <Input label={t('auth.code')} inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
                <Button onClick={enable2fa}>{t('account.enable2fa')}</Button>
              </div>
            </div>
          ) : <Button arrow onClick={start2fa}>{t('account.enable2fa')}</Button>}
        </Card>

        <Card className="span-6" title={t('account.consents')} kicker={t('account.privacy')}>
          {!consents.data ? <Loading /> : (
            <div className="stack">
              <Toggle label={t('account.marketing')} checked={!!consents.data.current.marketing} onChange={(v) => setConsent('marketing', v)} />
              {user.role === 'professional' && <Toggle label={t('account.cvSending')} checked={!!consents.data.current.cv_sending} onChange={(v) => setConsent('cv_sending', v)} />}
              <details>
                <summary className="small link" style={{ cursor: 'pointer' }}>{t('account.history')}</summary>
                <ul className="list mt-1">
                  {consents.data.history.map((h, i) => (
                    <li key={i} className="list-item small"><span>{h.kind} · v{h.version}</span><span>{h.granted ? '✓' : '✕'} {fmtDate(h.created_at, t.locale)}</span></li>
                  ))}
                </ul>
              </details>
            </div>
          )}
        </Card>
        <Card className="span-6" title={t('account.interfaceLang')}>
          <LangSwitch />
          <hr style={{ border: 0, borderTop: '1px solid var(--rule)', margin: '1.5rem 0' }} />
          <p className="micro muted">{t('account.privacy')}</p>
          <p className="small" style={{ margin: '0.5rem 0 1rem' }}>{t('account.exportLead')}</p>
          <DocLink className="ab ab--line" href="/api/me/export" jsonPath="/me/export" download newTab={false}>{t('account.export')}</DocLink>
        </Card>
        <Card className="span-12" title={t('account.deleteTitle')} tone="bone">
          <p className="small">{t('account.deleteLead')}</p>
          <div className="row mt-1" style={{ alignItems: 'end' }}>
            <Input label={t('account.deleteConfirm')} type="password" value={delPw} onChange={(e) => setDelPw(e.target.value)} />
            <Button variant="danger" disabled={!delPw} onClick={del}>{t('account.deleteButton')}</Button>
          </div>
        </Card>
      </div>
    </>
  );
}
