import { DictionaryEntry } from '../types/dictionary';

export type ToneOption = 'formal' | 'warm' | 'concise';

export type RegionOption =
  | 'standard'
  | 'up_bihar'
  | 'maharashtra'
  | 'gujarat'
  | 'south'
  | 'kashmir';

export interface RegionMeta {
  id: RegionOption;
  label: string;
  shortLabel: string;
  culturalNote: string;
}

export const REGION_OPTIONS: RegionMeta[] = [
  {
    id: 'standard',
    label: 'Standard Hindi',
    shortLabel: 'Standard',
    culturalNote: 'Uses neutral Khadi Boli honorifics (आप / कृपया / धन्यवाद) suitable across Pan-India formal communication.',
  },
  {
    id: 'up_bihar',
    label: 'UP / Bihar',
    shortLabel: 'UP · Bihar',
    culturalNote: 'Values warm familial respect (आदरणीय, सादर, कृपा कर) and avoids abrupt imperatives.',
  },
  {
    id: 'maharashtra',
    label: 'Maharashtra',
    shortLabel: 'Maharashtra',
    culturalNote: 'Blends crisp professional directness with respectful -जी / नमस्कार / आभारी हूँ phrasing.',
  },
  {
    id: 'gujarat',
    label: 'Gujarat',
    shortLabel: 'Gujarat',
    culturalNote: 'Prioritizes courteous business warmth (नमस्ते जी, सादर अनुरोध, आभार) and collaborative phrasing.',
  },
  {
    id: 'south',
    label: 'South India',
    shortLabel: 'South',
    culturalNote: 'Prefers clear, polite English-anchored courtesy with respectful honorifics (-जी / Sir / Ma’am) rather than heavy Sanskritized idioms.',
  },
  {
    id: 'kashmir',
    label: 'Kashmir',
    shortLabel: 'Kashmir',
    culturalNote: 'Values gracious, unhurried hospitality and respectful opening salutations (आदाब / सादर नमस्कार).',
  },
];

export const TONE_OPTIONS: Array<{ id: ToneOption; label: string }> = [
  { id: 'formal', label: 'Formal' },
  { id: 'warm', label: 'Warm' },
  { id: 'concise', label: 'Concise' },
];

export interface RegisterRule {
  id: string;
  triggers: string[];
  recommended: string;
  avoid: string;
  reason: string;
  tones: ToneOption[];
}

export const REGISTER_RULES: RegisterRule[] = [
  {
    id: 'urgent-fast',
    triggers: ['send fast', 'jaldi bhejo', 'asap', 'reply fast', 'jaldi'],
    recommended: 'at your earliest convenience (कृपया शीघ्र)',
    avoid: 'send fast / jaldi bhejo',
    reason: 'Direct urgency reads as demanding; polite time-framing preserves respect.',
    tones: ['formal', 'warm'],
  },
  {
    id: 'tell-me',
    triggers: ['tell me', 'batao', 'bata do'],
    recommended: 'kindly let me know (कृपया अवगत कराएं)',
    avoid: 'tell me / batao',
    reason: 'Replaces imperative command with a courteous request.',
    tones: ['formal', 'warm'],
  },
  {
    id: 'tu-bhai',
    triggers: ['bhai', 'yaar', 'dude', 'bro'],
    recommended: 'जी / colleague',
    avoid: 'bhai / yaar',
    reason: 'Casual kinship terms can feel overly informal in cross-regional professional emails.',
    tones: ['formal', 'concise'],
  },
  {
    id: 'pls-thx',
    triggers: ['pls', 'plz', 'thx', 'u ', 'ur '],
    recommended: 'please / thank you (कृपया / धन्यवाद)',
    avoid: 'pls / thx / SMS shorthand',
    reason: 'Full spellings signal care and professionalism.',
    tones: ['formal', 'warm', 'concise'],
  },
  {
    id: 'check-this',
    triggers: ['check this', 'dekh lo', 'dekho'],
    recommended: 'please review (कृपया समीक्षा करें)',
    avoid: 'check this / dekh lo',
    reason: 'Frames review collaboratively rather than casually.',
    tones: ['formal', 'warm'],
  },
  {
    id: 'sorry-mistake',
    triggers: ['my bad', 'sorry for late', 'late reply'],
    recommended: 'thank you for your patience; apologies for the delay (विलंब के लिए क्षमा)',
    avoid: 'my bad / sorry for late',
    reason: 'Acknowledges the recipient’s time gracefully.',
    tones: ['formal', 'warm'],
  },
];

export type IntentId = 'greeting' | 'followup' | 'request' | 'gratitude' | 'apology';

export interface IntentVariant {
  text: string;
  devanagari: string;
  romanized: string;
  useWord: string;
  avoidWord: string;
  note: string;
}

export interface IntentTemplate {
  id: IntentId;
  label: string;
  defaultDraft: string;
  variants: Record<RegionOption, IntentVariant>;
}

export const INTENT_TEMPLATES: IntentTemplate[] = [
  {
    id: 'greeting',
    label: 'Greeting',
    defaultDraft: 'hello bhai, hope u r good. pls check my message.',
    variants: {
      standard: {
        text: 'Namaskar. I hope this message finds you well. Kindly let me know a convenient time to connect.',
        devanagari: 'नमस्कार, आशा है आप सकुशल हैं।',
        romanized: 'Namaskār, āśā hai āp sakuśal hain.',
        useWord: 'नमस्कार / आप (Namaskar / Aap)',
        avoidWord: 'अरे / तुम (Are / Tum)',
        note: 'Universally respected formal opening across Hindi-speaking regions.',
      },
      up_bihar: {
        text: 'Saadar Namaskar. I hope everything is well at your end. Would appreciate your guidance on this.',
        devanagari: 'सादर नमस्कार, आशा है सब कुशल मंगल होगा।',
        romanized: 'Sādar namaskār, āśā hai sab kuśal mangal hogā.',
        useWord: 'सादर नमस्कार (Saadar Namaskar)',
        avoidWord: 'हाय / बोलो (Hi / Bolo)',
        note: 'Adding "सादर" (with respect) carries strong warmth and courtesy in UP & Bihar.',
      },
      maharashtra: {
        text: 'Namaskar ji. Hope your week is going smoothly. Sharing a brief update for your review.',
        devanagari: 'नमस्कार जी, आशा आहे सर्व ठीक आहे।',
        romanized: 'Namaskār jī, āśā hai sab ṭhīk hai.',
        useWord: 'नमस्कार जी (Namaskar ji)',
        avoidWord: 'अरे भाई (Are bhai)',
        note: 'Clear, respectful, and crisp—matches Maharashtra’s professional pace.',
      },
      gujarat: {
        text: 'Namaste ji. Hope you and your team are doing well. Looking forward to collaborating with you.',
        devanagari: 'नमस्ते जी, आशा है आपका दिन शुभ हो।',
        romanized: 'Namaste jī, āśā hai āpkā din śubh ho.',
        useWord: 'नमस्ते जी / शुभ (Namaste ji / Shubh)',
        avoidWord: 'जल्दी बोलिए (Jaldi boliye)',
        note: 'Warm goodwill opening resonates strongly in Gujarat business correspondence.',
      },
      south: {
        text: 'Warm regards. I hope you are doing well. I am writing to share a quick update for your review.',
        devanagari: 'सादर अभिवादन, आशा है आप स्वस्थ हैं।',
        romanized: 'Sādar abhivādan, āśā hai āp svasth hain.',
        useWord: 'Warm regards / -ji',
        avoidWord: 'Heavy colloquial Hindi idioms',
        note: 'Clean, respectful phrasing avoids regional idiom barriers when writing across South India.',
      },
      kashmir: {
        text: 'Aadaab / Saadar Namaskar. I hope you are in good health and spirits. Writing to connect with you.',
        devanagari: 'आदाब, आशा है आप स्वस्थ एवं प्रसन्न हैं।',
        romanized: 'Ādāb, āśā hai āp svasth evam prasann hain.',
        useWord: 'आदाब / सादर (Aadaab / Saadar)',
        avoidWord: 'Abrupt one-word openings',
        note: 'A gracious, unhurried salutation reflects Kashmiri hospitality and respect.',
      },
    },
  },
  {
    id: 'followup',
    label: 'Follow-Up',
    defaultDraft: 'pls reply fast, i am waiting since yesterday.',
    variants: {
      standard: {
        text: 'Gentle follow-up on my previous note. Kindly share your thoughts whenever convenient.',
        devanagari: 'कृपया अपनी सुविधानुसार इस विषय पर अवगत कराएं।',
        romanized: 'Kṛpayā apnī suvidhānusār is viṣay par avgat karāen.',
        useWord: 'सुविधानुसार (at your convenience)',
        avoidWord: 'जल्दी जवाब दो (reply fast)',
        note: 'Polite follow-up without sounding impatient.',
      },
      up_bihar: {
        text: 'Humble reminder regarding my earlier message. Whenever you have a moment, please do let me know.',
        devanagari: 'विनम्र निवेदन है कि कृपया समय मिलने पर सूचित करें।',
        romanized: 'Vinamra nivedan hai ki kṛpayā samay milne par sūcit karen.',
        useWord: 'विनम्र निवेदन (humble request)',
        avoidWord: 'कब तक होगा (by when?)',
        note: '"विनम्र निवेदन" softens reminders while keeping accountability clear.',
      },
      maharashtra: {
        text: 'Following up briefly on the item below. Please let me know your confirmation so we can proceed.',
        devanagari: 'कृपया पुढील कार्यवाहीसाठी आपली पुष्टी द्यावी।',
        romanized: 'Kṛpayā confirm karen tāki āge baḍh saken.',
        useWord: 'पुष्टी / कृपया (confirmation / please)',
        avoidWord: 'अभी बताओ (tell right now)',
        note: 'Action-oriented yet polite—ideal for Mumbai/Pune teams.',
      },
      gujarat: {
        text: 'Warm follow-up on our discussion. Kindly let us know your feedback so we can plan ahead smoothly.',
        devanagari: 'आपकी प्रतिक्रिया की प्रतीक्षा रहेगी, धन्यवाद।',
        romanized: 'Āpkī pratikriyā kī pratīkṣā rahegī, dhanyavād.',
        useWord: 'प्रतिक्रिया / आभार (feedback / gratitude)',
        avoidWord: 'आपने जवाब नहीं दिया (you didn’t reply)',
        note: 'Focuses on smooth next steps rather than blaming delay.',
      },
      south: {
        text: 'Checking in kindly on the message below. Please let me know if any additional details are needed.',
        devanagari: 'कृपया बताएं कि क्या किसी अतिरिक्त जानकारी की आवश्यकता है।',
        romanized: 'Kṛpayā batāen ki kyā kisī atirikt jānkārī kī āvaśyakatā hai.',
        useWord: 'Kindly / Please let me know',
        avoidWord: 'ASAP / Urgent reminder',
        note: 'Offers help instead of applying pressure—well received across South India.',
      },
      kashmir: {
        text: 'With warm regards, following up on my earlier note. I would be grateful for your reply at your convenience.',
        devanagari: 'सादर अनुस्मारक, कृपया सुविधानुसार उत्तर दें।',
        romanized: 'Sādar anusmārak, kṛpayā suvidhānusār uttar den.',
        useWord: 'आभारी रहूँगा (I would be grateful)',
        avoidWord: 'जल्दी भेजें (send quickly)',
        note: 'Gracious phrasing maintains warmth even on a second follow-up.',
      },
    },
  },
  {
    id: 'request',
    label: 'Request',
    defaultDraft: 'bhai send me that file asap, i need it now.',
    variants: {
      standard: {
        text: 'Could you please share the document when you get a chance? Thank you for your help.',
        devanagari: 'कृपया समय मिलने पर संबंधित दस्तावेज़ साझा करें।',
        romanized: 'Kṛpayā samay milne par sambandhit dastāvez sājhā karen.',
        useWord: 'साझा करें / कृपया (kindly share)',
        avoidWord: 'भेज दो (send it)',
        note: 'Standard courteous request suitable for all formal settings.',
      },
      up_bihar: {
        text: 'I would be very grateful if you could kindly share the document at your convenience.',
        devanagari: 'आपकी बड़ी कृपा होगी यदि आप यह दस्तावेज़ भेज सकें।',
        romanized: 'Āpkī baṛī kṛpā hogī yadi āp yah dastāvez bhej saken.',
        useWord: 'कृपा होगी (would be kind of you)',
        avoidWord: 'तुरंत भेजो (send immediately)',
        note: 'Traditional courteous phrasing valued by senior colleagues in UP & Bihar.',
      },
      maharashtra: {
        text: 'Requesting you to please share the file by today if possible. Appreciate your support.',
        devanagari: 'कृपया आज यह फ़ाइल साझा करने का कष्ट करें।',
        romanized: 'Kṛpayā āj yah file sājhā karen, ābhār.',
        useWord: 'अनुरोध / आभार (request / thanks)',
        avoidWord: 'मुझे अभी चाहिए (I want it now)',
        note: 'Combines clear timeline with respectful tone.',
      },
      gujarat: {
        text: 'Kindly requesting you to share the file at your convenience. Many thanks in advance.',
        devanagari: 'आपसे सादर अनुरोध है कि कृपया यह फ़ाइल साझा करें।',
        romanized: 'Āpse sādar anurodh hai ki kṛpayā yah file sājhā karen.',
        useWord: 'सादर अनुरोध (polite request)',
        avoidWord: 'दे दो (give it)',
        note: '"सादर अनुरोध" is warm, respectful, and cooperative.',
      },
      south: {
        text: 'Could you kindly share the document at your earliest convenience? Thank you very much.',
        devanagari: 'कृपया अपनी सुविधानुसार दस्तावेज़ साझा करने का कष्ट करें।',
        romanized: 'Kṛpayā apnī suvidhānusār dastāvez sājhā karen.',
        useWord: 'Could you kindly',
        avoidWord: 'Send me ASAP',
        note: 'Clear, polite English-rooted courtesy is universally appreciated.',
      },
      kashmir: {
        text: 'With warm regards, I kindly request you to share the document whenever convenient.',
        devanagari: 'सादर निवेदन है कि कृपया सुविधानुसार यह दस्तावेज़ भेजें।',
        romanized: 'Sādar nivedan hai ki kṛpayā suvidhānusār yah dastāvez bhejen.',
        useWord: 'सादर निवेदन (respectful request)',
        avoidWord: 'फौरन भेजो (send at once)',
        note: 'Gentle request framing preserves mutual respect.',
      },
    },
  },
  {
    id: 'gratitude',
    label: 'Gratitude',
    defaultDraft: 'thx yaar for helping me today.',
    variants: {
      standard: {
        text: 'Thank you sincerely for your time and support today. Much appreciated.',
        devanagari: 'आपके समय और सहयोग के लिए हृदय से धन्यवाद।',
        romanized: 'Āpke samay aur sahayog ke lie hṛday se dhanyavād.',
        useWord: 'हृदय से धन्यवाद (heartfelt thanks)',
        avoidWord: 'थैंक्स यार (thanks yaar)',
        note: 'Balanced gratitude appropriate for peers and leadership alike.',
      },
      up_bihar: {
        text: 'Many thanks for your kind support and guidance today. Truly grateful.',
        devanagari: 'आपके सहयोग के लिए अत्यंत आभारी हूँ।',
        romanized: 'Āpke sahayog ke lie atyant ābhārī hūn.',
        useWord: 'अत्यंत आभारी हूँ (deeply grateful)',
        avoidWord: 'थैंक्स भाई (thanks bhai)',
        note: '"आभारी" carries deeper warmth than casual "thanks".',
      },
      maharashtra: {
        text: 'Thank you very much for your prompt support today. Truly appreciate it.',
        devanagari: 'आपल्या सहकार्याबद्दल मनःपूर्वक आभार।',
        romanized: 'Āpke sahayog ke lie manḥpūrvak ābhār.',
        useWord: 'मनःपूर्वक आभार (sincere gratitude)',
        avoidWord: 'ओके थैंक्स (ok thanks)',
        note: 'Warm yet concise gratitude.',
      },
      gujarat: {
        text: 'Sincere thanks for your support and collaboration today. Wishing you a wonderful day ahead.',
        devanagari: 'आपके सहयोग के लिए बहुत-बहुत आभार।',
        romanized: 'Āpke sahayog ke lie bahut-bahut ābhār.',
        useWord: 'बहुत-बहुत आभार (many thanks)',
        avoidWord: 'चलता है / थैंक्स',
        note: 'Expressive appreciation strengthens ongoing partnerships.',
      },
      south: {
        text: 'Thank you very much for your support and time today. I truly appreciate it.',
        devanagari: 'आपके अमूल्य समय और सहायता के लिए धन्यवाद।',
        romanized: 'Āpke amūlya samay aur sahāyatā ke lie dhanyavād.',
        useWord: 'Thank you very much / Truly appreciate',
        avoidWord: 'Thx / Cheers bro',
        note: 'Sincere, straightforward appreciation without slang.',
      },
      kashmir: {
        text: 'Heartfelt gratitude for your kindness and support today. Warmest regards.',
        devanagari: 'आपकी सहायता और स्नेह के लिए हार्दिक धन्यवाद।',
        romanized: 'Āpkī sahāyatā aur sneh ke lie hārdik dhanyavād.',
        useWord: 'हार्दिक धन्यवाद (warmest thanks)',
        avoidWord: 'Dry one-word "Thx"',
        note: 'Matches the warmth of Kashmiri interpersonal courtesy.',
      },
    },
  },
  {
    id: 'apology',
    label: 'Apology',
    defaultDraft: 'my bad for late reply, was busy.',
    variants: {
      standard: {
        text: 'Thank you for your patience, and please accept my apologies for the delayed response.',
        devanagari: 'विलंब के लिए क्षमा प्रार्थी हूँ, आपके धैर्य के लिए धन्यवाद।',
        romanized: 'Vilamb ke lie kṣamā prārthī hūn, āpke dhairya ke lie dhanyavād.',
        useWord: 'विलंब के लिए क्षमा (apologies for delay)',
        avoidWord: 'सॉरी बिज़ी था (sorry, was busy)',
        note: 'Centres the recipient’s patience instead of making excuses.',
      },
      up_bihar: {
        text: 'Please forgive the delay in replying. I truly appreciate your patience.',
        devanagari: 'उत्तर देने में विलंब के लिए क्षमा चाहता हूँ।',
        romanized: 'Uttar dene men vilamb ke lie kṣamā cāhtā hūn.',
        useWord: 'क्षमा चाहता हूँ (please excuse)',
        avoidWord: 'मेरी गलती (my bad)',
        note: 'Respectful and accountable phrasing.',
      },
      maharashtra: {
        text: 'Apologies for the delay in getting back to you. Thank you for bearing with me.',
        devanagari: 'विलंबाबद्दल क्षमस्व, सहकार्याबद्दल धन्यवाद।',
        romanized: 'Vilamb ke lie kṣamasva, sahayog ke lie dhanyavād.',
        useWord: 'क्षमस्व / धन्यवाद',
        avoidWord: 'लेट हो गया (got late)',
        note: 'Direct, professional, and polite.',
      },
      gujarat: {
        text: 'Kindly excuse the delay in responding. Grateful for your patience and understanding.',
        devanagari: 'विलंब के लिए कृपया क्षमा करें, आपके धैर्य का आभार।',
        romanized: 'Vilamb ke lie kṛpayā kṣamā karen, āpke dhairya kā ābhār.',
        useWord: 'कृपया क्षमा करें (kindly excuse)',
        avoidWord: 'सॉरी यार (sorry yaar)',
        note: 'Warmly acknowledges the other person’s understanding.',
      },
      south: {
        text: 'Please accept my sincere apologies for the delayed response. Thank you for your patience.',
        devanagari: 'विलंबित उत्तर के लिए कृपया मेरी क्षमा स्वीकार करें।',
        romanized: 'Vilambit uttar ke lie kṛpayā merī kṣamā svīkār karen.',
        useWord: 'Sincere apologies / Thank you for your patience',
        avoidWord: 'My bad / Was busy',
        note: 'Formal, clear, and respectful.',
      },
      kashmir: {
        text: 'With warm regards, please forgive the delay in replying. Deeply grateful for your patience.',
        devanagari: 'सादर क्षमा सहित, आपके धैर्य के लिए अत्यंत आभारी हूँ।',
        romanized: 'Sādar kṣamā sahit, āpke dhairya ke lie atyant ābhārī hūn.',
        useWord: 'सादर क्षमा (respectful apology)',
        avoidWord: 'Excuse-heavy phrasing',
        note: 'Maintains poise and warmth.',
      },
    },
  },
];

export interface WordChoiceMatch {
  ruleId: string;
  trigger: string;
  useWord: string;
  avoidWord: string;
  reason: string;
}

export interface FormatAdaptResult {
  formattedText: string;
  matches: WordChoiceMatch[];
  regionMeta: RegionMeta;
  toneLabel: string;
}

/**
 * Deterministic Grammarly-style text polisher + Use-vs-Avoid register detector.
 * Runs 100% offline and exposes a clean interface ready for future 142k-word lexicon scaling.
 */
export function formatAndAdaptDraft(
  rawText: string,
  tone: ToneOption,
  region: RegionOption
): FormatAdaptResult {
  const regionMeta =
    REGION_OPTIONS.find((r) => r.id === region) ?? REGION_OPTIONS[0];
  const trimmed = rawText.replace(/\s+/g, ' ').trim();
  const lower = trimmed.toLowerCase();

  const matches: WordChoiceMatch[] = [];
  for (const rule of REGISTER_RULES) {
    if (!rule.tones.includes(tone)) continue;
    const matchedTrigger = rule.triggers.find((t) => lower.includes(t));
    if (matchedTrigger) {
      matches.push({
        ruleId: rule.id,
        trigger: matchedTrigger.trim(),
        useWord: rule.recommended,
        avoidWord: rule.avoid,
        reason: rule.reason,
      });
    }
  }

  let polished = trimmed
    .replace(/\bpls\b/gi, 'please')
    .replace(/\bplz\b/gi, 'please')
    .replace(/\bthx\b/gi, 'thank you')
    .replace(/\bu\b/gi, 'you')
    .replace(/\br\b/gi, 'are')
    .replace(/\bi\b/g, 'I')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/([,.!?])([^\s])/g, '$1 $2')
    .replace(/([.!?]\s+)([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());

  if (polished.length > 0) {
    polished = polished.charAt(0).toUpperCase() + polished.slice(1);
    if (!/[.!?]$/.test(polished)) {
      polished += '.';
    }
  }

  if (polished.length > 0 && tone === 'formal') {
    const salutation =
      region === 'kashmir'
        ? 'Aadaab / Saadar Namaskar,'
        : region === 'up_bihar'
        ? 'Saadar Namaskar,'
        : 'Namaskar,';
    const signOff =
      region === 'maharashtra' || region === 'gujarat'
        ? 'Warm regards & Aabhaar.'
        : 'Warm regards.';
    if (!/^(namaskar|namaste|aadaab|saadar|dear|hello)/i.test(polished)) {
      polished = `${salutation}\n\n${polished}\n\n${signOff}`;
    } else if (!/(regards|thank|aabhaar|dhanyavad)/i.test(polished)) {
      polished = `${polished}\n\n${signOff}`;
    }
  } else if (polished.length > 0 && tone === 'warm') {
    if (!/^(namaskar|namaste|aadaab|saadar|warm|hope)/i.test(polished)) {
      polished = `Namaste ji, ${polished.charAt(0).toLowerCase()}${polished.slice(1)}`;
    }
  }

  const toneLabel =
    tone === 'formal'
      ? 'Formal Register'
      : tone === 'warm'
      ? 'Warm & Respectful'
      : 'Concise & Clear';

  return {
    formattedText: polished,
    matches,
    regionMeta,
    toneLabel,
  };
}

export interface EntryRegisterGuide {
  formality: 'Formal' | 'Everyday' | 'Literary';
  useGuidance: string;
  avoidGuidance: string;
  regionalTip: string;
}

/**
 * Generates deterministic register ("Use vs Avoid") and regional usage guidance
 * for any entry in the 70-word dataset.
 */
export function getEntryRegisterGuide(entry: DictionaryEntry): EntryRegisterGuide {
  const posLower = entry.pos.toLowerCase();
  const primaryMeaning = entry.meanings[0] ?? 'meaning';

  if (
    entry.transliteration.includes('ā') ||
    entry.transliteration.includes('ṣ') ||
    entry.transliteration.includes('ś') ||
    posLower.includes('noun')
  ) {
    return {
      formality: 'Formal',
      useGuidance: `Use "${entry.headword}" (${entry.transliteration}) in respectful writing and clear explanations of "${primaryMeaning}".`,
      avoidGuidance: `Avoid casual slang or abrupt English loanwords when addressing elders or formal recipients.`,
      regionalTip: `Understood across Standard Hindi, UP/Bihar, and Maharashtra; pair with "कृपया / -जी" for courteous regional tone.`,
    };
  }

  if (posLower === 'verb') {
    return {
      formality: 'Everyday',
      useGuidance: `Use "${entry.headword}" with polite "आप / -इए" endings in requests ("${primaryMeaning}").`,
      avoidGuidance: `Avoid bare imperative forms ("करो / बोलो") in first-time or cross-regional messages.`,
      regionalTip: `In South & Western India, pairing the verb with "कृपया" keeps requests warm and unambiguous.`,
    };
  }

  return {
    formality: 'Literary',
    useGuidance: `Use "${entry.headword}" (${entry.transliteration}) to convey "${primaryMeaning}" with precision.`,
    avoidGuidance: `Avoid overusing heavy modifiers when a single crisp noun or verb communicates clearly.`,
    regionalTip: `Works cleanly across regional registers when paired with everyday sentence connectors.`,
  };
}
