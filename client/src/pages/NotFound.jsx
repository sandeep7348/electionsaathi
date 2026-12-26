import { Link } from 'react-router';
import { useLanguage } from '../context/LanguageContext.jsx';
export function NotFound() { const { t } = useLanguage(); return <div className="mx-auto grid max-w-5xl justify-items-start gap-5 px-4 py-16"><h1 className="text-4xl">{t('notFound')}</h1><Link className="btn" to="/">{t('goHome')}</Link></div>; }
