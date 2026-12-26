import { useState } from 'react';
import { announcementApi, metaApi, readError } from '../api/client.js';
import { Field, Submit, useSubmit } from '../components/Form.jsx';
import { localDay } from '../components/GuideSource.jsx';
import { Listen } from '../components/Listen.jsx';
import { Loaded, useLoad } from '../components/Loaded.jsx';
import { StateSelect } from '../components/StateSelect.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { chooseState, chosenState } from '../saved.js';

const area = { as: 'textarea', rows: 4, maxLength: 2000, style: { paddingBlock: '0.625rem' } };
function PostForm({ onPosted }) {
  const { t } = useLanguage(), [state, setState] = useState(null);
  const form = useSubmit(async f => { const v = n => f.elements[n].value; onPosted(await announcementApi.add({ title: { en: v('titleEn'), hi: v('titleHi') }, body: { en: v('bodyEn'), hi: v('bodyHi') }, url: v('url'), publishedOn: v('publishedOn'), state })); f.reset(); setState(null); });
  const e = form.fields;
  return (
    <details className="rounded-md border border-line p-5"><summary className="cursor-pointer text-xl font-semibold text-navy">{t('postNews')}</summary>
      <form onSubmit={form.submit} noValidate className="mt-5 grid max-w-2xl gap-5"><p>{t('postNote')}</p>
        <Field label={`${t('newsTitle')} (English)`} name="titleEn" maxLength={150} error={e['title.en']} /><Field label={`${t('newsTitle')} (हिंदी)`} name="titleHi" lang="hi" maxLength={150} error={e['title.hi']} />
        <Field {...area} label={`${t('newsBody')} (English)`} name="bodyEn" error={e['body.en']} /><Field {...area} label={`${t('newsBody')} (हिंदी)`} name="bodyHi" lang="hi" error={e['body.hi']} />
        <Field label={t('officialLink')} hint={t('officialHint')} name="url" type="url" error={e.url} /><Field label={t('publishedOn')} name="publishedOn" type="date" error={e.publishedOn} /><StateSelect value={state} onChange={setState} error={e.state} /><Submit form={form} label={t('post')} done={t('added')} /></form></details>
  );
}
export function Announcements() {
  const { t, tError, language } = useLanguage(), { user } = useAuth(), list = useLoad(announcementApi.list), states = useLoad(metaApi.states), [problem, setProblem] = useState(''), boss = Boolean(user), [state, setState] = useState(chosenState);
  const pick = code => { setState(code); chooseState(code); list.retry(); };
  const remove = async a => { setProblem(''); try { await announcementApi.remove(a.id); list.setData(all => all.filter(x => x.id !== a.id)); } catch (e) { setProblem(readError(e).code); } };
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12"><h1 className="text-4xl">{t('announcements')}</h1>
      {boss && <PostForm onPosted={a => list.setData(all => [a, ...(all ?? [])].sort((x, y) => y.publishedOn.localeCompare(x.publishedOn)))} />}
      {!boss && <div className="max-w-md"><StateSelect value={state} onChange={pick} hint={t('stateNews')} /></div>}
      {problem && <p role="alert" className="font-semibold text-danger">{tError(problem)}</p>}
      <Loaded from={list}>{list.data?.length ? list.data.map(a => (
        <article key={a.id} className="grid gap-3 border-t border-line pt-6"><h2 className="text-2xl break-words">{a.title[language]}</h2><p className="text-[15px] text-muted">{localDay(a.publishedOn + 'T00:00', language)} · {a.state ? states.data?.find(s => s.code === a.state)?.name ?? a.state : t('allIndia')}</p>
          <p className="max-w-[65ch] whitespace-pre-line break-words">{a.body[language]}</p><div className="flex flex-wrap items-center gap-4"><a className="link" href={a.url} target="_blank" rel="noopener noreferrer">{t('readOfficial')} ({new URL(a.url).hostname})</a><Listen text={`${a.title[language]}. ${a.body[language]}`} />{boss && <button className="link min-h-11 cursor-pointer" aria-label={`${t('delete')}: ${a.title[language]}`} onClick={() => remove(a)}>{t('delete')}</button>}</div></article>)) : <p>{t('noNews')}</p>}</Loaded>
    </div>
  );
}
