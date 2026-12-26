import { useState } from 'react';
import { Link } from 'react-router';
import { askAssistant } from '../api/client.js';
import { Field, Submit, useSubmit } from '../components/Form.jsx';
import { GuideSource } from '../components/GuideSource.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export function Assistant() {
  const { t, language } = useLanguage(), [question, setQuestion] = useState(''), [log, setLog] = useState([]);
  const form = useSubmit(async () => { const asked = question.trim(), reply = await askAssistant(asked); setLog(l => [{ id: l.length, asked, ...reply }, ...l]); setQuestion(q => q.trim() === asked ? '' : q); });
  return (
    <div className="mx-auto grid max-w-3xl gap-8 px-4 py-12"><div><h1 className="text-4xl">{t('assistant')}</h1><p className="mt-2">{t('assistantNote')}</p></div>
      <form onSubmit={form.submit} noValidate className="grid gap-4"><Field as="textarea" label={t('yourQuestion')} hint={t('assistantPrivacy')} name="question" rows={3} maxLength={500} style={{ paddingBlock: '0.625rem' }} value={question} onChange={e => setQuestion(e.target.value)} error={form.fields.question} /><Submit form={form} label={t('ask')} /></form>
      {!log.length && <section className="grid justify-items-start gap-2"><h2 className="text-xl">{t('tryAsking')}</h2>{['example1', 'example2', 'example3'].map(k => <button key={k} className="link min-h-11 cursor-pointer text-left" onClick={() => setQuestion(t(k))}>{t(k)}</button>)}</section>}
      <div aria-live="polite" className="grid gap-8">{log.map(x => (
        <article key={x.id} className="grid gap-3 border-t border-line pt-6"><h2 className="text-xl break-words">{x.asked}</h2>
          <p>{t(x.suggestions.length ? 'similarFound' : 'similarNone')}</p>{x.suggestions.map(g => <div key={g.id} className="grid gap-1 rounded-md bg-navy-tint p-5"><h3 className="text-lg font-bold text-navy">{g.title[language]}</h3><p>{g.summary[language]}</p><p><Link className="link" aria-label={`${t('openChecklist')}: ${g.title[language]}`} to={`/forms?need=${g.id}`}>{t('openChecklist')}</Link></p><GuideSource guide={g} /></div>)}
          <p><Link className="link" to="/forms">{t('allChecklists')}</Link></p>{!x.suggestions.length && <p>{t('noAnswer')} <a className="link" href="https://voters.eci.gov.in/" target="_blank" rel="noopener noreferrer">{t('voters')}</a></p>}</article>))}</div>
    </div>
  );
}
