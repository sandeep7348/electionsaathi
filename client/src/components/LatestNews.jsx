import { Link } from 'react-router';
import { announcementApi } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { localDay } from './GuideSource.jsx';
import { useLoad } from './Loaded.jsx';

// The home page shows this only when there is news. The Announcements page explains any problem.
export function LatestNews() {
  const { t, language } = useLanguage(), { data } = useLoad(announcementApi.list); if (!data?.length) return null;
  return <section className="grid gap-4"><h2 className="text-2xl">{t('latestNews')}</h2><ul className="grid gap-4 md:grid-cols-3">{data.slice(0, 3).map(a => <li key={a.id} className="min-w-0 rounded-md border border-line p-5 break-words"><Link className="link text-lg" to="/announcements">{a.title[language]}</Link><br /><span className="text-[15px] text-muted">{localDay(a.publishedOn + 'T00:00', language)}</span></li>)}</ul></section>;
}
