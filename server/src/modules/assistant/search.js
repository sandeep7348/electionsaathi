// It only points to approved guides with similar words, and never writes an answer.
// Everyday words for each guide in English, Hindi and Hindi in Latin letters. "*" matches any ending, ":n" is the weight (3 if not given).
const WORDS = {
  'new-voter': 'regist*, enrol*, first time, new voter, new card:2, new id:2, form 6, 18:2, turned 18, apply:1, make:2, banwa*, banana:2, banaye:2, naya voter, pehli baar, pahli baar, panjikaran, पंजीकरण, पंजीयन, पहली बार, नया वोटर, नए मतदाता, नया मतदाता, नया कार्ड:2, बनवा*, बनाना:2, बनाएँ:2, 18 साल',
  overseas: 'overseas, abroad, nri, foreign*, passport:2, visa:2, regist*:1, form 6a, videsh*, विदेश*, प्रवासी, एनआरआई, पासपोर्ट:2, वीज़ा:2',
  moved: 'moved, moving, shift*, reloc*, new address, address*:2, new house, new home, another city, new city, city:2, married:2, marriage:2, ghar badal*, makan badal*, naya pata, naya ghar, dusre shahar, dusre sheher, shahar:2, sheher:2, pata:2, नया पता, नए पते, घर बदल*, मकान बदल*, नया घर, दूसरे शहर, शहर:2, शिफ्ट, स्थानांतर*, पता:2, पते:2',
  correction: 'correct*, wrong:2, mistake*, error*, incorrect, update*:2, change*:1, details:1, galat*:2, galti:2, sudhar*, badal*:1, सुधार*, ग़लत:2, ग़लती:2, बदल*:1, विवरण:1',
  replacement: 'lost, lose, losing, missing, stolen, theft, damage*, torn, broken, mutilat*, destroy*, replac*, duplicate:2, find my card, kho, khoya, khoyi, kho gaya, gum, chori, phat gaya, fat gaya, toot*, kharab, खो, खोया, खोई, खो गया, गुम, चोरी, फट*, टूट*, ख़राब, डुप्लीकेट:2',
  disability: 'disab*, handicap*, blind, deaf, pwd, wheelchair, divyang*, viklang*, दिव्यांग*, विकलांग*, दृष्टिहीन, नेत्रहीन, बधिर',
  deletion: 'delet*, remov*, object*, died:7, dead:7, death:7, passed away:7, deceased:7, duplicate:2, form 7, hata*, mar gaya:7, mar gaye:7, mar gayi:7, mrityu:7, maut:7, dehant:7, nidhan:7, हटा*, हटवा*, मृत्यु:7, मौत:7, निधन:7, देहांत:7, मर गए:7, मर गया:7, मर गई:7, आपत्ति',
  name: 'name, surname, spelling*, married:2, marriage:2, wrong:1, naam, shaadi:2, shadi:2, नाम, उपनाम, वर्तनी, शादी:2',
  'birth-date': 'birth*, dob, age, born, birthday, janm*, janam*, umar, umr, aayu, जन्म*, उम्र, आयु',
  gender: 'gender, sex, transgender, third gender, ling, लिंग, थर्ड जेंडर',
  relative: 'father*, mother*, husband*, wife*, relative*, relation*, spouse, parent*, guardian, name:1, wrong:1, pita, pati, patni, mata, papa, पिता, पति, पत्नी, माता, संबंधी, अभिभावक, नाम:1',
  'address-error': 'address*, wrong:2, wrong address, pata, galat pata, galat:2, पता, पते, ग़लत:2, ग़लत पता',
  mobile: 'mobile*, phone*, number:1, sim, मोबाइल, फ़ोन, नंबर:1',
  photo: 'photo*, picture*, image, tasveer, tasvir, फ़ोटो, तस्वीर, चित्र'
};
// Ignores accents that people often leave out, such as the dot in फ़ and ँ against ं.
const clean = s => s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f\u093c\u200c\u200d]/g, '').replace(/\u0901/g, '\u0902').replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const list = Object.entries(WORDS).map(([id, words]) => [id, words.split(', ').map(w => { const [word, weight = 3] = w.split(':'), text = clean(word); return { text, any: word.endsWith('*'), phrase: text.includes(' '), weight: Number(weight) }; })]);

// True when one letter is missing, extra, different, or swapped with the next one.
function nearly(a, b) {
  if (a[0] !== b[0] || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
const exact = (token, w) => token === w.text || (w.any && token.startsWith(w.text));
// Short words are not guessed at: "last" is not "lost".
const typo = (token, w) => w.text.length > 4 && (nearly(token, w.text) || (w.any && [-1, 0, 1].some(n => nearly(token.slice(0, w.text.length + n), w.text))));

export function similarGuides(question, guides) {
  // "I don't know" in Hindi uses the word for "address".
  const text = clean(question).replace(/(^| )(पता (नहीं|नही|है|करना)|pata (nahi|nahin|nhi|hai|karna))(?= |$)/g, ' '), tokens = [...new Set(text.split(' ').filter(Boolean))];
  const known = new Set(tokens.filter(token => list.some(([, words]) => words.some(w => !w.phrase && exact(token, w))))); // A correct word is never treated as a typo of another.
  const score = words => words.filter(w => w.phrase && ` ${text} `.includes(` ${w.text}${w.any ? '' : ' '}`)).reduce((n, w) => n + w.weight, 0)
    + tokens.reduce((n, token) => n + Math.max(0, ...words.filter(w => !w.phrase && (known.has(token) ? exact : typo)(token, w)).map(w => w.weight)), 0);
  const scores = new Map(list.map(([id, words]) => [id, score(words)])), found = guides.filter(g => scores.get(g.id) >= 2).sort((a, b) => scores.get(b.id) - scores.get(a.id));
  return found.filter(g => scores.get(g.id) >= scores.get(found[0].id) * 0.6).slice(0, 3);
}
