import { useLanguage } from '../context/LanguageContext.jsx';

export const localDay = (value, language) => new Date(value).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
export function GuideSource({ guide }) {
  const { t, language } = useLanguage(), { source } = guide;
  return <p className="text-[15px] text-muted">{t('source')}: <a className="link" href={source.url} target="_blank" rel="noopener noreferrer">{t('formWord')} {guide.form} (eci.gov.in)</a> · <a className="link" href={`/api/guides/documents/${source.file}`} target="_blank" rel="noopener noreferrer">{t('storedCopy')}</a> · {t('retrieved')} {localDay(source.retrieved + 'T00:00', language)}{guide.checkedAt && <> · {t('checked')} {localDay(guide.checkedAt, language)}</>}</p>;
}
