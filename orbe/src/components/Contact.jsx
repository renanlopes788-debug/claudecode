import { useRef, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useReveal } from '../lib/useReveal.js';
import Picture from './Picture.jsx';
import Lines from './Lines.jsx';
import Magnetic from './Magnetic.jsx';
import { Arrow } from './Icons.jsx';
import '../styles/contact.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const CONTACT_EMAIL = 'contacto@orbe.pt';

function ContactForm() {
  const { t } = useI18n();
  const f = t.contact.form;
  const [values, setValues] = useState({ name: '', email: '', type: 'pro', message: '', consent: false });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!values.name.trim()) err.name = f.required;
    if (!EMAIL_RE.test(values.email)) err.email = values.email ? f.invalidEmail : f.required;
    if (!values.message.trim()) err.message = f.required;
    if (!values.consent) err.consent = f.consentRequired;
    setErrors(err);
    if (Object.keys(err).length) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    // Front-end only for now: the MVP posts this to the contact service (queued email + CRM lead).
    setSent(true);
  };

  if (sent) {
    return (
      <div className="contact-sent" role="status">
        <span className="contact-sent-ring" aria-hidden="true" />
        <p className="h3">{f.sent}</p>
      </div>
    );
  }

  const fieldProps = (k) => ({
    id: `c-${k}`,
    'aria-invalid': errors[k] ? 'true' : undefined,
    'aria-describedby': errors[k] ? `c-${k}-err` : undefined,
  });
  const Err = ({ k }) => (errors[k] ? <span id={`c-${k}-err`} className="field-error">{errors[k]}</span> : null);

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <h3 className="micro contact-form-title">{f.title}</h3>
      <div className="field">
        <label htmlFor="c-name">{f.name}</label>
        <input {...fieldProps('name')} autoComplete="name" value={values.name} onChange={set('name')} />
        <Err k="name" />
      </div>
      <div className="field">
        <label htmlFor="c-email">{f.email}</label>
        <input {...fieldProps('email')} type="email" autoComplete="email" value={values.email} onChange={set('email')} />
        <Err k="email" />
      </div>
      <fieldset className="field contact-type">
        <legend className="field-label">{f.type}</legend>
        <div className="contact-type-opts">
          {[['pro', f.typePro], ['company', f.typeCompany], ['other', f.typeOther]].map(([v, l]) => (
            <label key={v} className={`contact-chip ${values.type === v ? 'is-on' : ''}`}>
              <input type="radio" name="type" value={v} checked={values.type === v} onChange={set('type')} className="sr-only" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field contact-wide">
        <label htmlFor="c-message">{f.message}</label>
        <textarea {...fieldProps('message')} rows={4} value={values.message} onChange={set('message')} />
        <Err k="message" />
      </div>
      <div className="contact-wide">
        <label className="check">
          <input type="checkbox" {...fieldProps('consent')} checked={values.consent} onChange={set('consent')} />
          <span>{f.consent}</span>
        </label>
        <Err k="consent" />
      </div>
      <div className="contact-wide">
        <Magnetic strength={0.2}>
          <button type="submit" className="btn btn--light-solid">
            {f.send}
            <Arrow />
          </button>
        </Magnetic>
      </div>
    </form>
  );
}

export default function Contact({ onRegister }) {
  const { t } = useI18n();
  const root = useRef(null);
  useReveal(root);

  const Cta = ({ data, idx, company }) => (
    <a
      href={company ? '/app/registar?tipo=empresa' : '/app/registar'}
      className="contact-cta"
      data-reveal="fade"
      data-delay={idx * 0.1}
      onClick={(e) => {
        e.preventDefault();
        onRegister(company);
      }}
    >
      <span className="micro">{data.kicker}</span>
      <span className="contact-cta-title h2">{data.title}</span>
      <span className="contact-cta-text">{data.text}</span>
      <span className="contact-cta-arrow" aria-hidden="true"><Arrow /></span>
    </a>
  );

  return (
    <section ref={root} id="contacto" className="contact on-dark" aria-labelledby="contact-title">
      <div className="contact-bg" aria-hidden="true">
        <Picture name="plant-night" alt="" sizes="100vw" />
      </div>
      <div className="wrap section">
        <p className="label" data-reveal="fade"><span className="num">(05)</span> {t.contact.label}</p>
        <h2 id="contact-title" className="display contact-title" data-reveal="lines">
          <Lines lines={t.contact.title} italic={[1]} indent={{ 1: '1.2em' }} />
        </h2>

        <div className="contact-ctas">
          <Cta data={t.contact.pro} idx={0} />
          <Cta data={t.contact.company} idx={1} company />
        </div>

        <div className="grid contact-bottom">
          <div className="contact-direct" data-reveal="fade">
            <span className="micro muted">{t.contact.direct}</span>
            <a href={`mailto:${CONTACT_EMAIL}`} className="link contact-mail serif">{CONTACT_EMAIL}</a>
            <span className="muted">{t.footer.location}</span>
          </div>
          <div className="contact-form-wrap" data-reveal="fade">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
