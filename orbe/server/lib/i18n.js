/** Server-side strings for emails and generated documents (PT, EN, FR). */
export const MAIL = {
  pt: {
    verifySubject: 'Confirme o seu email na ORBE',
    verifyHeading: 'Confirme o seu email.',
    verifyBody: 'Falta um passo para ativar a sua conta ORBE. O link é válido durante 48 horas.',
    verifyCta: 'Confirmar email',
    resetSubject: 'Redefinir a palavra-passe ORBE',
    resetHeading: 'Nova palavra-passe.',
    resetBody: 'Recebemos um pedido para redefinir a sua palavra-passe. Se não foi você, ignore este email. O link é válido durante 1 hora.',
    resetCta: 'Definir nova palavra-passe',
  },
  en: {
    verifySubject: 'Confirm your email for ORBE',
    verifyHeading: 'Confirm your email.',
    verifyBody: 'One step left to activate your ORBE account. The link is valid for 48 hours.',
    verifyCta: 'Confirm email',
    resetSubject: 'Reset your ORBE password',
    resetHeading: 'New password.',
    resetBody: 'We received a request to reset your password. If it wasn’t you, ignore this email. The link is valid for 1 hour.',
    resetCta: 'Set a new password',
  },
  fr: {
    verifySubject: 'Confirmez votre email pour ORBE',
    verifyHeading: 'Confirmez votre email.',
    verifyBody: 'Il reste une étape pour activer votre compte ORBE. Le lien est valable 48 heures.',
    verifyCta: 'Confirmer l’email',
    resetSubject: 'Réinitialiser votre mot de passe ORBE',
    resetHeading: 'Nouveau mot de passe.',
    resetBody: 'Nous avons reçu une demande de réinitialisation. Si ce n’était pas vous, ignorez cet email. Le lien est valable 1 heure.',
    resetCta: 'Définir un nouveau mot de passe',
  },
};
export const mailT = (locale) => MAIL[locale] || MAIL.en;
