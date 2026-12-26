import { useEffect, useState } from 'react';
import { metaApi } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { Field } from './Form.jsx';

export function StateSelect({ value, onChange, error, hint }) {
  const { t } = useLanguage(), [states, setStates] = useState([]);
  useEffect(() => { let on = true; metaApi.states().then(s => on && setStates(s)).catch(() => {}); return () => { on = false; }; }, []);
  return <Field as="select" label={t('state')} value={states.length ? value ?? '' : ''} onChange={e => onChange(e.target.value || null)} error={error} hint={hint} disabled={!states.length}>
    <option value="">{t('chooseState')}</option>{states.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}</Field>;
}
