import { useEffect, useId, useRef, useState } from 'react';
import { readError } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';

// Runs a submit action, blocks double clicks and collects errors.
export function useSubmit(action) {
  const [state, set] = useState({ busy: false, code: '', fields: {}, done: false }), live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const submit = async e => {
    e.preventDefault(); if (state.busy) return;
    set({ busy: true, code: '', fields: {}, done: false });
    try { await action(e.currentTarget); if (live.current) set({ busy: false, code: '', fields: {}, done: true }); }
    catch (err) { const { code, fields } = readError(err); if (live.current) set({ busy: false, code, fields, done: false }); }
  };
  return { ...state, submit };
}
export function Field({ label, hint, error, as: Tag = 'input', children, ...props }) {
  const id = useId(), { tError } = useLanguage(), note = [hint && id + 'h', error && id + 'e'].filter(Boolean).join(' ');
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">{label}</label>
      <Tag id={id} className="field" aria-invalid={error ? 'true' : undefined} aria-describedby={note || undefined} {...props}>{children}</Tag>
      {hint && <p id={id + 'h'} className="text-[15px] text-muted">{hint}</p>}
      {error && <p id={id + 'e'} className="font-semibold text-danger">{tError(error)}</p>}
    </div>
  );
}
export function PasswordField(props) {
  const [show, setShow] = useState(false), { t } = useLanguage();
  return <div className="grid gap-2"><Field {...props} type={show ? 'text' : 'password'} /><label className="flex min-h-8 items-center gap-2 text-[15px]"><input type="checkbox" className="size-5 accent-navy" checked={show} onChange={e => setShow(e.target.checked)} />{t('showPassword')}</label></div>;
}
export function Submit({ form, label, done, className = 'btn btn-main' }) {
  const { t, tError } = useLanguage();
  return <div className="grid justify-items-start gap-3">{form.code && <p role="alert" className="font-semibold text-danger">{tError(form.code)}</p>}
    <button className={className} disabled={form.busy}>{form.busy ? t('working') : label}</button><p role="status" className="font-semibold text-navy empty:hidden">{form.done && done}</p></div>;
}
