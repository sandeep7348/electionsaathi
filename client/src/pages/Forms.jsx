import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { guideApi, readError } from '../api/client.js';
import { GuideSource } from '../components/GuideSource.jsx';
import { Listen } from '../components/Listen.jsx';
import { ShareGuide } from '../components/ShareGuide.jsx';
import { Loaded, useLoad } from '../components/Loaded.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useIsPhone } from '../install.js';

const asText = (g, l) => [g.title[l], g.summary[l], ...g.items.map(i => i.text[l] + (i.options ? ': ' + i.options.map(o => o[l]).join(', ') : ''))];
function Checklist({ guide, onDone }) {
  const { t, tError, language } = useLanguage(), [busy, setBusy] = useState(false), [problem, setProblem] = useState('');
  const top = useRef(null), phone = useIsPhone();
  useEffect(() => { if (phone) top.current?.scrollIntoView?.({ block: 'start' }); }, [phone]); // On a phone the checklist opens below a long list of choices.
  const toggle = async id => {
    setBusy(true); setProblem('');
    try { onDone(await guideApi.progress(guide.id, guide.done.includes(id) ? guide.done.filter(x => x !== id) : [...guide.done, id])); }
    catch (e) { setProblem(readError(e).code); }
    setBusy(false);
  };
  return (
    <section ref={top} className="grid scroll-mt-4 gap-5"><h2 className="text-3xl">{t('youNeed')} {guide.form}</h2><p className="max-w-[65ch]">{guide.summary[language]}</p>
      <div className="flex flex-wrap gap-3 print:hidden"><a className="btn btn-main" href="https://voters.eci.gov.in/" target="_blank" rel="noopener noreferrer">{t('applyOnline')}</a><a className="btn" href={guide.source.url} target="_blank" rel="noopener noreferrer">{t('downloadForm')}</a><button className="btn" onClick={() => window.print()}>{t('print')}</button><Listen text={asText(guide, language).join('. ')} /></div>
      <h3 className="text-2xl font-bold text-navy">{t('checklist')}</h3><p role="status">{guide.done.length} / {guide.items.length} {t('ready')} · {t('ticksHere')}</p>
      <ul className="grid max-w-3xl gap-4">{guide.items.map(i => (
        <li key={i.id}><label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-navy" checked={guide.done.includes(i.id)} disabled={busy} onChange={() => toggle(i.id)} /><span>{i.text[language]}</span></label>
          {i.options && <ul className="mt-2 ml-12 list-disc text-[15px]">{i.options.map(o => <li key={o.en}>{o[language]}</li>)}</ul>}</li>))}</ul>
      {guide.sample && <section className="grid justify-items-start gap-4 rounded-md bg-navy-tint p-5"><h3 className="text-2xl font-bold text-navy">{t('sampleTitle')}</h3><a className="btn btn-main print:hidden" href={guide.sample.url} target="_blank" rel="noopener noreferrer">{t('sampleOpen')}</a>
        <h4 className="text-lg font-bold text-navy">{t('sampleTips')}</h4><ol className="ml-6 grid max-w-3xl list-decimal gap-2">{guide.sample.tips.map(x => <li key={x.en}>{x[language]}</li>)}</ol><p className="max-w-[65ch] text-[15px]">{t('sampleNote')}</p></section>}
      {problem && <p role="alert" className="font-semibold text-danger">{tError(problem)}</p>}
      <p className="max-w-[65ch] font-semibold">{t('confirmNote')}</p><ShareGuide guide={guide} /><GuideSource guide={guide} />
    </section>
  );
}
export function Forms() {
  const { t, language } = useLanguage(), { user } = useAuth(), guides = useLoad(guideApi.list), [params, setParams] = useSearchParams();
  const chosen = guides.data?.find(g => g.id === params.get('need'));
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12"><h1 className="text-4xl">{t('formsTitle')}</h1>
      <Loaded from={guides}>{guides.data?.length ? <>
        <fieldset className="grid gap-3 print:hidden"><legend className="mb-3 text-xl font-semibold">{t('whatNeed')}</legend>
          {['register', 'update', 'card', 'remove'].map(group => [group, guides.data.filter(g => (g.group ?? 'update') === group)]).filter(([, list]) => list.length).map(([group, list]) => <div key={group} role="group" aria-labelledby={'g-' + group} className="mb-3 grid gap-3"><h2 id={'g-' + group} className="text-lg">{t('g_' + group)}</h2>
          <div className="grid gap-3 md:grid-cols-2">{list.map(g => <label key={g.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line px-4 py-2 has-checked:border-navy has-checked:bg-navy-tint"><input type="radio" name="need" className="size-5 accent-navy" checked={g === chosen} onChange={() => setParams({ need: g.id }, { replace: true })} />{g.title[language]}</label>)}</div></div>)}</fieldset>
        {chosen && <Checklist key={chosen.id} guide={chosen} onDone={done => guides.setData(all => all.map(g => g.id === chosen.id ? { ...g, done } : g))} />}
      </> : <div className="grid justify-items-start gap-4"><p className="max-w-[65ch]">{t('formsWaiting')}</p>{user ? <Link className="btn btn-main" to="/review">{t('review')}</Link> : <a className="btn" href="https://voters.eci.gov.in/" target="_blank" rel="noopener noreferrer">{t('voters')}</a>}</div>}</Loaded>
    </div>
  );
}
