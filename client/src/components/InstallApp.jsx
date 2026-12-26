import { useLanguage } from '../context/LanguageContext.jsx';
import { install, isApple, isInstalled, useInstallOffer } from '../install.js';

// Shown only where installing is possible.
export function InstallApp() {
  const { t } = useLanguage(), offer = useInstallOffer(); if (isInstalled() || !(offer || (isApple() && globalThis.isSecureContext))) return null;
  return <section className="grid justify-items-start gap-3 rounded-md bg-navy-tint p-5"><h2 className="text-xl">{t('installTitle')}</h2>{offer ? <><p>{t('installText')}</p><button className="btn btn-main" onClick={install}>{t('installButton')}</button></> : <p>{t('installApple')}</p>}</section>;
}
