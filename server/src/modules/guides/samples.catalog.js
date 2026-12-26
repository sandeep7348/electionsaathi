import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { GUIDES } from './guides.catalog.js';

// Filled samples made by scripts/make-samples.py, with advice on filling each form. Each needs its own approval.
// The version covers the PDF and the advice, so changing either cancels the approval.
const l = (en, hi) => ({ en, hi });
const all = [
  l('Copy the layout, not the details. Everything in the sample is made up.', 'केवल भरने का तरीका देखें, विवरण न उतारें। नमूने की हर जानकारी बनावटी है।'),
  l('Write clearly, one letter in each box, with an empty box between words.', 'साफ़ लिखें, हर खाने में एक अक्षर, और शब्दों के बीच एक खाना ख़ाली छोड़ें।'),
  l('Check that names, dates and addresses match the documents you attach.', 'जाँच लें कि नाम, तारीखें और पते साथ लगाए दस्तावेज़ों से मेल खाते हैं।'),
  l('Leave “To be filled by office” and the acknowledgement part at the end empty.', '“To be filled by office” और अंत में पावती वाला हिस्सा ख़ाली छोड़ें।'),
  l('Sign, and write the date and place. A false statement is punishable by law.', 'हस्ताक्षर करें, तारीख और स्थान लिखें। झूठा बयान क़ानूनन दंडनीय है।')];
const aadhaar = l('Tick only one Aadhaar box: either write the number, or tick that you do not have one.', 'आधार का केवल एक खाना चुनें: या तो नंबर लिखें, या निशान लगाएँ कि नंबर नहीं है।');
const attach = l('Tick the document you are attaching, and attach a self-attested copy of that same document.', 'जो दस्तावेज़ लगा रहे हैं उसी पर निशान लगाएँ, और उसी की स्वप्रमाणित प्रति लगाएँ।');
const one = l('In part (II), tick only one purpose, and fill only the numbered section that matches it.', 'भाग (II) में केवल एक उद्देश्य चुनें, और केवल उससे जुड़ा क्रमांक वाला हिस्सा भरें।');
const fix = [one, l('Tick only what needs correcting, at most 4 entries, and write only the correct details in the boxes.', 'केवल उसी पर निशान लगाएँ जिसे सुधारना है, अधिकतम 4 प्रविष्टियाँ, और खानों में केवल सही विवरण लिखें।'), l('Write the name of the document you attach as proof, and attach a self-attested copy.', 'प्रमाण के लिए लगाए दस्तावेज़ का नाम लिखें और उसकी स्वप्रमाणित प्रति लगाएँ।'), aadhaar];
const photo = l('Use a recent, unsigned colour photo (4.5 × 3.5 cm) showing the full face from the front, on a white background.', 'हाल की, बिना हस्ताक्षर की रंगीन फ़ोटो (4.5 × 3.5 सेमी) लगाएँ, जिसमें सामने से पूरा चेहरा और सफ़ेद पृष्ठभूमि हो।');
const own = {
  'new-voter': [l('Use Form 6 only if your name is not in any electoral roll. If it is, use Form 8.', 'फ़ॉर्म 6 तभी भरें जब आपका नाम किसी मतदाता सूची में न हो। नाम है तो फ़ॉर्म 8 भरें।'), l('Write your name in the official language of your state, and again in English in BLOCK LETTERS.', 'अपना नाम राज्य की राजभाषा में लिखें, और फिर अंग्रेज़ी में बड़े अक्षरों (BLOCK LETTERS) में।'), photo, aadhaar, attach, l('Strike off declaration (iv) if you attach one of the listed proofs of date of birth, as the sample shows.', 'जन्म तिथि का सूची में दिया कोई प्रमाण लगा रहे हों तो घोषणा (iv) काट दें, जैसा नमूने में है।')],
  overseas: [l('Fill items marked * in capital letters, and copy the details as they are in your Indian passport.', '* वाली जानकारी बड़े अक्षरों में भरें, और विवरण वैसा ही लिखें जैसा भारतीय पासपोर्ट में है।'), l('For gender, put a cross mark, not a tick.', 'लिंग के खाने में सही का नहीं, क्रॉस का निशान लगाएँ।'), l('By post, attach self-attested copies of the passport pages and the visa page. The guidelines say applications without them can be summarily rejected.', 'डाक से भेजें तो पासपोर्ट के पन्नों और वीज़ा की स्वप्रमाणित प्रतियाँ लगाएँ। दिशानिर्देश के अनुसार इनके बिना आवेदन सीधे अस्वीकृत हो सकता है।'), l('Declarations (b), (i) and (j) offer choices that the sample leaves open. Ask the registration officer if you are not sure how to mark yours.', 'घोषणा (b), (i) और (j) में विकल्प हैं, जो नमूने में खुले छोड़े गए हैं। तय न कर पाएँ तो पंजीकरण अधिकारी से पूछें।')],
  moved: [one, l('Write your new address in full, with the PIN code.', 'अपना नया पूरा पता पिन कोड सहित लिखें।'), attach, aadhaar],
  replacement: [one, l('Tick one reason. If the card is lost, attach a copy of the FIR or police report. If it is damaged, return the old card.', 'एक कारण पर निशान लगाएँ। कार्ड खो गया हो तो FIR या पुलिस रिपोर्ट की प्रति लगाएँ। ख़राब हो तो पुराना कार्ड लौटाएँ।'), aadhaar],
  disability: [one, l('Tick the category, write the percentage, and tick whether a certificate is attached.', 'श्रेणी पर निशान लगाएँ, प्रतिशत लिखें, और बताएँ कि प्रमाणपत्र लगा है या नहीं।'), aadhaar],
  deletion: [l('In part (2), tick only one of (i), (ii) or (iii), and only one reason under it.', 'भाग (2) में (i), (ii) या (iii) में से केवल एक पर, और उसके नीचे केवल एक कारण पर निशान लगाएँ।'), l('Your own details go in part (1). The person whose name is to be removed goes in part (3).', 'भाग (1) में अपना विवरण लिखें। जिसका नाम हटवाना है उसका विवरण भाग (3) में लिखें।'), l('The sample shows the case of a death, with the death certificate attached.', 'नमूने में मृत्यु का मामला दिखाया गया है, जिसमें मृत्यु प्रमाणपत्र लगा है।')],
  relative: [l('Tick “Relation Type” only if the relation itself is wrong. If only the name is wrong, tick “Relation Name” alone.', '“Relation Type” पर तभी निशान लगाएँ जब संबंध ही ग़लत हो। केवल नाम ग़लत हो तो सिर्फ़ “Relation Name” पर लगाएँ।'), ...fix],
  photo: [photo, ...fix]
};
export const SAMPLES = GUIDES.map(({ id, form, title, source }) => {
  const file = `${id}.pdf`, tips = [...(own[id] ?? fix), ...all], pdf = readFileSync(new URL(`../../../samples/${file}`, import.meta.url));
  return { id: `sample-${id}`, guideId: id, form, title, source, file, tips, version: createHash('sha256').update(pdf).update(JSON.stringify(tips)).digest('hex').slice(0, 16) };
});
export const findSample = id => SAMPLES.find(s => s.id === id);
