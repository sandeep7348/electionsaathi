// Plain text only, so nothing a person typed can become a link or a layout.
const foot = { en: '\n\nElectionSaathi is independent. It is not connected to the Election Commission of India or any government.', hi: '\n\nElectionSaathi स्वतंत्र है। इसका भारत निर्वाचन आयोग या किसी सरकार से कोई संबंध नहीं है।' };
const pick = (language, en, hi) => { const m = language === 'hi' ? hi : en; return { subject: m[0], text: m[1] + foot[language === 'hi' ? 'hi' : 'en'] }; };

export const resetMessage = (language, link) => pick(language,
  ['Reset your ElectionSaathi password', `Open this link to choose a new password. It works once, for 30 minutes:\n${link}\n\nIf you did not ask for this, ignore this email. Your password has not changed.`],
  ['अपना ElectionSaathi पासवर्ड बदलें', `नया पासवर्ड चुनने के लिए यह लिंक खोलें। यह एक बार और 30 मिनट तक चलेगा:\n${link}\n\nअगर आपने यह नहीं माँगा है, तो इस ईमेल को छोड़ दें। आपका पासवर्ड नहीं बदला है।`]);
