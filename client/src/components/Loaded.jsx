import { useCallback, useEffect, useState } from 'react';
import { readError } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';

// Loads data for a page. "load" must be a stable function, such as one from api/client.js.
export function useLoad(load) {
  const [data, setData] = useState(null), [code, setCode] = useState('');
  const run = useCallback(() => { let on = true; setCode(''); load().then(d => on && setData(d)).catch(e => on && setCode(readError(e).code)); return () => { on = false; }; }, [load]);
  useEffect(() => run(), [run]);
  return { data, setData, code, retry: run };
}
export function Loaded({ from, children }) {
  const { t, tError } = useLanguage();
  if (from.code) return <div className="grid justify-items-start gap-4"><p role="alert">{tError(from.code)}</p><button className="btn" onClick={from.retry}>{t('retry')}</button></div>;
  return from.data ? children : <p role="status">{t('loading')}</p>;
}
