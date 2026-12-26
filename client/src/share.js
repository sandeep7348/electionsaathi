const PORTAL = 'https://voters.eci.gov.in/';

// WhatsApp shows *text* in bold and _text_ in italics.
export function whatsappMessage(guide, language, t) {
  const items = guide.items.map((i, n) => [`${n + 1}. ${i.text[language]}`, ...(i.options ?? []).map(o => `    • ${o[language]}`)].join('\n'));
  return [`*${t('formWord')} ${guide.form} | ${guide.title[language]}*\n${guide.summary[language]}`, `*${t('checklist')}*\n${items.join('\n')}`,
    `*${t('applyOnline')}*\n${PORTAL}`, `*${t('downloadForm')}*\n${guide.source.url}`, `_${t('confirmNote')}_`, `*ElectionSaathi*\n_${t('disclaimer')}_`].join('\n\n');
}
