import { NavLink } from 'react-router';
import { useLanguage } from '../context/LanguageContext.jsx';

const icons = { home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', forms: 'M6 2h9l4 4v16H6zM9 11h7M9 15h7M9 7h3', ask: 'M4 4h16v12H11l-5 5v-5H4zM8 8h8M8 12h5', news: 'M4 9h4l9-5v16l-9-5H4zM8 15v5h3v-3.5M20 10v4', more: 'M4 6h16M4 12h16M4 18h16' };
const tabs = [['/', 'home', 'home'], ['/forms', 'forms', 'forms'], ['/assistant', 'ask', 'assistantShort'], ['/announcements', 'news', 'newsShort'], ['/more', 'more', 'more']];

export function TabBar() {
  const { t } = useLanguage();
  return (
    <nav aria-label="ElectionSaathi" className="sticky bottom-0 z-10 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] print:hidden"><ul className="grid grid-cols-5">{tabs.map(([to, icon, label]) => (
      <li key={to}><NavLink to={to} end={to === '/'} className={({ isActive }) => `grid min-h-15 content-center justify-items-center gap-1 text-[13px] leading-none font-semibold no-underline ${isActive ? 'bg-navy-tint text-navy' : 'text-muted'}`}><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[icon]} /></svg>{t(label)}</NavLink></li>))}</ul></nav>
  );
}
