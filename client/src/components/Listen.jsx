import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';

const synth = () => globalThis.speechSynthesis;
// Reads text aloud with the voices already on the device.
export function Listen({ text }) {
  const { t } = useLanguage(), [on, setOn] = useState(false), [missing, setMissing] = useState(false);
  useEffect(() => { synth()?.getVoices(); return () => synth()?.cancel(); }, [text]); // Asking early makes the browser load its voices.
  if (!synth()) return null;
  const toggle = () => {
    synth().cancel(); setMissing(false); if (on) return setOn(false);
    const lang = /[\u0900-\u097F]/.test(text) ? 'hi' : 'en', voices = synth().getVoices(), voice = voices.find(v => v.lang.replace('_', '-') === lang + '-IN') ?? voices.find(v => v.lang.startsWith(lang));
    if (voices.length && !voice) return setMissing(true);
    // One sentence at a time, because some browsers cut off long speech.
    const parts = text.split(/(?<=[.।?!])\s+|\n+/).filter(p => p.trim()); setOn(true);
    parts.forEach((part, i) => synth().speak(Object.assign(new SpeechSynthesisUtterance(part), { lang: lang + '-IN', ...(voice && { voice }), onend: () => { if (i === parts.length - 1) setOn(false); }, onerror: () => setOn(false) })));
  };
  return <><button type="button" className="btn print:hidden" onClick={toggle}>{t(on ? 'stop' : 'listen')}</button>{missing && <p role="status" className="basis-full text-[15px]">{t('noVoice')}</p>}</>;
}
