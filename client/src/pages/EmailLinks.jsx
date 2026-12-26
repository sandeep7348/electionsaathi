import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { emailApi } from '../api/client.js';
import { Field, PasswordField, Submit, useSubmit } from '../components/Form.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const box = 'mx-auto grid max-w-md gap-5 px-4 py-12';
// Reads the token from the link, then hides it so it is not left in the address bar or history.
function useLinkToken() {
  const [token] = useState(useLocation().hash.slice(1));
  useEffect(() => { if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname); }, []);
  return token;
}
export function ForgotPassword() {
  const { t } = useLanguage(), form = useSubmit(f => emailApi.forgot(f.elements.email.value));
  return <form onSubmit={form.submit} noValidate className={box}><h1 className="text-4xl">{t('forgotTitle')}</h1><p>{t('forgotText')}</p><Field label={t('email')} name="email" type="email" autoComplete="email" error={form.fields.email} /><Submit form={form} label={t('sendLink')} done={t('linkSent')} /><p><Link className="link" to="/sign-in">{t('signIn')}</Link></p></form>;
}
export function ResetPassword() {
  const { t } = useLanguage(), { setUser } = useAuth(), token = useLinkToken();
  const form = useSubmit(async f => { await emailApi.reset(token, f.elements.newPassword.value); setUser(null); });
  if (form.done) return <div className={box}><h1 className="text-4xl">{t('resetDone')}</h1><p>{t('resetDoneText')}</p><Link className="btn btn-main" to="/sign-in">{t('signIn')}</Link></div>;
  return <form onSubmit={form.submit} noValidate className={box}><h1 className="text-4xl">{t('resetTitle')}</h1><PasswordField label={t('newPassword')} hint={t('passwordHint')} name="newPassword" autoComplete="new-password" error={form.fields.newPassword} /><Submit form={token ? form : { ...form, code: 'link_invalid' }} label={t('changePassword')} /><p><Link className="link" to="/forgot">{t('newLink')}</Link></p></form>;
}
