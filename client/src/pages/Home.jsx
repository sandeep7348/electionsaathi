import { Link } from 'react-router';
import { InstallApp } from '../components/InstallApp.jsx';
import { LatestNews } from '../components/LatestNews.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const features = [['/forms', 'formsTitle', 'formsText'], ['/assistant', 'assistant', 'assistantText'], ['/announcements', 'announcements', 'announcementsText']];
const services = [['https://voters.eci.gov.in/', 'voters', 'votersText'], ['https://electoralsearch.eci.gov.in/', 'search', 'searchText'], ['https://www.eci.gov.in/', 'eci', 'eciText']];

export function Home() {
  const { t } = useLanguage();
  return (<>
    <section className="bg-navy text-white"><div className="mx-auto grid max-w-5xl justify-items-start gap-4 px-4 py-8 sm:gap-5 sm:py-16">
      <h1 className="max-w-[16ch] text-3xl text-white sm:text-6xl">{t('heroTitle')}</h1><p className="max-w-[52ch] text-lg sm:text-xl">{t('heroText')}</p>
      <Link to="/forms" className="btn border-saffron bg-saffron text-navy-dark hover:bg-[#ffb04a]">{t('formsTitle')}</Link></div></section>
    <div className="mx-auto grid max-w-5xl gap-12 px-4 py-10">
      <section className="grid gap-4"><h2 className="text-2xl">{t('featuresTitle')}</h2>
        <ul className="grid gap-4 md:grid-cols-3">{features.map(([to, title, text]) => <li key={to} className="grid content-start gap-2 rounded-md bg-navy-tint p-5"><Link className="link text-xl" to={to}>{t(title)}</Link><p>{t(text)}</p></li>)}</ul></section>
      <InstallApp />
      <LatestNews />
      <section className="grid gap-4"><h2 className="text-2xl">{t('servicesTitle')}</h2>
        <ul className="grid gap-4 md:grid-cols-3">{services.map(([href, title, text]) => (
          <li key={href} className="grid content-start gap-2 rounded-md border border-line p-5"><a className="link text-lg" href={href} target="_blank" rel="noopener noreferrer">{t(title)}</a><p>{t(text)}</p></li>))}</ul>
        <p className="text-[15px] text-muted">{t('servicesNote')}</p></section>
    </div>
  </>);
}
