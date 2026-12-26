import { authApi } from '../api/client.js';
import { Field, PasswordField, Submit, useSubmit } from '../components/Form.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export function Account() {
  const { t } = useLanguage(), { user } = useAuth();
  const password = useSubmit(async f => { await authApi.changePassword({ currentPassword: f.elements.currentPassword.value, newPassword: f.elements.newPassword.value }); f.reset(); });
  return (
    <div className="mx-auto grid max-w-md gap-8 px-4 py-12"><div><h1 className="text-4xl">{t('account')}</h1><p className="mt-2 break-words text-muted">{user.email}</p></div>
      <form onSubmit={password.submit} noValidate className="grid gap-5"><h2 className="text-2xl">{t('changePassword')}</h2>
        <Field label={t('currentPassword')} name="currentPassword" type="password" autoComplete="current-password" error={password.fields.currentPassword} />
        <PasswordField label={t('newPassword')} hint={t('passwordHint')} name="newPassword" autoComplete="new-password" error={password.fields.newPassword} />
        <Submit form={password} label={t('changePassword')} done={t('passwordChanged')} /></form></div>
  );
}
