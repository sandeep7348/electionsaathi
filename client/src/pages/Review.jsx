import { useState } from 'react';
import { guideApi, readError } from '../api/client.js';
import { GuideSource } from '../components/GuideSource.jsx';
import { Loaded, useLoad } from '../components/Loaded.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const Both = ({ text }) => <><span lang="en">{text.en}</span><br /><span lang="hi" className="text-muted">{text.hi}</span></>;

// The server decides who may use this. Other people see its "not allowed" message.
export function Review() {
  const { t, tError } = useLanguage(), guides = useLoad(guideApi.review), [busy, setBusy] = useState(''), [problem, setProblem] = useState({});
  const decide = async g => {
    setBusy(g.id); setProblem({});
    try { const approved = await (g.approved ? guideApi.withdraw(g.id) : guideApi.approve(g.id, g.version)); guides.setData(all => all.map(x => x.id === g.id ? { ...x, approved } : x)); }
    catch (e) { setProblem({ id: g.id, code: readError(e).code }); }
    setBusy('');
  };
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12"><div><h1 className="text-4xl">{t('review')}</h1><p className="mt-2 max-w-[65ch]">{t('reviewNote')}</p>{guides.data && <p role="status" className="mt-2 font-semibold">{guides.data.filter(g => g.approved).length} / {guides.data.length} {t('approved')}</p>}</div>
      <Loaded from={guides}>{guides.data?.map(g => (
        <section key={g.id} className="grid gap-4 border-t border-line pt-8"><h2 className="text-2xl">{g.sampleUrl && <span className="block text-base">{t('sampleTitle')}</span>}<Both text={g.title} /></h2>{g.sampleUrl && <a className="btn justify-self-start" href={g.sampleUrl} target="_blank" rel="noopener noreferrer">{t('sampleOpen')}</a>}<p className="font-semibold">{t('formWord')} {g.form} · {t(g.approved ? 'approved' : 'notApproved')}</p><GuideSource guide={g} />{g.summary && <p><Both text={g.summary} /></p>}
          <ol className="ml-6 grid list-decimal gap-3">{g.items.map(i => <li key={i.id}><Both text={i.text} />{i.options && <ul className="mt-2 ml-6 list-disc text-[15px]">{i.options.map(o => <li key={o.en}><Both text={o} /></li>)}</ul>}</li>)}</ol>
          {problem.id === g.id && <p role="alert" className="font-semibold text-danger">{tError(problem.code)}</p>}
          <button className={`btn justify-self-start ${g.approved ? '' : 'btn-main'}`} disabled={busy === g.id} aria-label={`${t(g.approved ? 'withdraw' : 'approve')}: ${g.sampleUrl ? t('sampleTitle') + ', ' : ''}${g.title.en}`} onClick={() => decide(g)}>{t(g.approved ? 'withdraw' : 'approve')}</button></section>))}</Loaded>
    </div>
  );
}
