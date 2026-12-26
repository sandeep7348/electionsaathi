import { Link } from 'react-router';
import { InstallApp } from '../components/InstallApp.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSignOut } from '../components/useSignOut.js';

export function More() {
  const { t, tError } = useLanguage(), { user } = useAuth(), { leave, problem } = useSignOut(), row = 'flex min-h-14 w-full cursor-pointer items-center border-b border-line text-left text-lg font-semibold text-navy no-underline';
  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8"><h1 className="text-4xl">{t('more')}</h1>
      <ul>{[...(user ? [['/review', 'review'], ['/account', 'account']] : [['/sign-in', 'adminSignIn']])].map(([to, k]) => <li key={to}><Link className={row} to={to}>{t(k)}</Link></li>)}{user && <li><button className={row} onClick={leave}>{t('signOut')}</button></li>}</ul>
      {problem && <p role="alert" className="font-semibold text-danger">{tError(problem)}</p>}<InstallApp /></div>
  );
}
