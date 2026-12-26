import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { strings } from '../i18n/strings.js';

const Ctx = createContext(null), KEY = 'electionsaathi-language';
const first = () => { try { const v = localStorage.getItem(KEY); if (v in strings) return v; } catch { /* storage is off */ } return navigator.language?.startsWith('hi') ? 'hi' : 'en'; };

export function LanguageProvider({ children }) {
  const [language, set] = useState(first);
  const setLanguage = useCallback(v => { if (Object.hasOwn(strings, v)) { set(v); try { localStorage.setItem(KEY, v); } catch { /* storage is off */ } } }, []);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const value = useMemo(() => ({ language, setLanguage, t: k => strings[language][k] ?? strings.en[k] ?? k, tError: c => strings[language]['e_' + c] ?? strings[language].e_server_error }), [language, setLanguage]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useLanguage = () => useContext(Ctx);
