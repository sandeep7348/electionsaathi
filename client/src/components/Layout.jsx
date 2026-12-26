import { Link, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useIsPhone } from '../install.js';
import { TabBar } from './TabBar.jsx';
import { useSignOut } from './useSignOut.js';

export function Layout() {
  const { t, tError, language, setLanguage } = useLanguage(), { user } = useAuth(), { leave, problem } = useSignOut(), phone = useIsPhone(), Bar = phone ? 'div' : 'nav';
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:p-3">{t('skip')}</a>
      <p className="bg-saffron-tint px-4 py-2 text-center text-[15px] leading-snug">{t('disclaimer')}</p>
      <header className="border-b border-line print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-navy no-underline"><img src="/favicon.svg" alt="" width="32" height="32" />ElectionSaathi</Link>
          <Bar className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-label={Bar === 'nav' ? 'ElectionSaathi' : undefined}>
            <div role="group" aria-label={t('language')} className="flex overflow-hidden rounded-md border border-navy">
              {[['en', 'English'], ['hi', 'हिंदी']].map(([code, label]) => (
                <button key={code} lang={code} aria-pressed={language === code} onClick={() => setLanguage(code)} className={`min-h-11 cursor-pointer px-3 font-semibold ${language === code ? 'bg-navy text-white' : 'text-navy'}`}>{label}</button>))}
            </div>
            {!phone && <>{[['/', 'home'], ['/forms', 'forms'], ['/assistant', 'assistantShort'], ['/announcements', 'announcements'], ...(user ? [['/review', 'review'], ['/account', 'account']] : [])].map(([to, k]) => <Link key={to} className="link" to={to}>{t(k)}</Link>)}{user && <button className="link min-h-11 cursor-pointer" onClick={leave}>{t('signOut')}</button>}</>}
          </Bar>
        </div>
        {problem && <p role="alert" className="mx-auto max-w-5xl px-4 pb-3 font-semibold text-danger">{tError(problem)}</p>}
      </header>
      <main id="main" className="flex-1"><Outlet /></main>
      {phone ? <TabBar /> : !user && <footer className="border-t border-line print:hidden"><p className="mx-auto max-w-5xl px-4 py-4 text-[15px]"><Link className="link" to="/sign-in">{t('adminSignIn')}</Link></p></footer>}
    </div>
  );
}
