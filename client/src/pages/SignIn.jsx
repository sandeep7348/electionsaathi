import { Link } from 'react-router';
import { Field, PasswordField, Submit, useSubmit } from '../components/Form.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export function SignIn() {
  const { t } = useLanguage(), { signIn } = useAuth();
  const form = useSubmit(f => signIn({ email: f.elements.email.value, password: f.elements.password.value }));
  return (
    <form onSubmit={form.submit} noValidate className="mx-auto grid max-w-md gap-5 px-4 py-12">
      <h1 className="text-4xl">{t('adminSignIn')}</h1><p>{t('noAccountNeeded')} <Link className="link" to="/">{t('goHome')}</Link></p>
      <Field label={t('email')} name="email" type="email" autoComplete="email" error={form.fields.email} />
      <PasswordField label={t('password')} name="password" autoComplete="current-password" error={form.fields.password} />
      <Submit form={form} label={t('signIn')} />
      <p><Link className="link" to="/forgot">{t('forgot')}</Link></p>
    </form>
  );
}
