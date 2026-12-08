import {
  INTENT_TEMPLATES,
  REGION_OPTIONS,
  formatAndAdaptDraft,
  getEntryRegisterGuide,
} from '../../src/engine/registerAdapter';
import { DictionaryEntry } from '../../src/types/dictionary';

describe('registerAdapter engine', () => {
  it('formats rough shorthand text and detects Use-vs-Avoid triggers', () => {
    const result = formatAndAdaptDraft(
      'pls send fast bhai',
      'formal',
      'up_bihar'
    );

    expect(result.formattedText).toContain('Saadar Namaskar');
    expect(result.formattedText).toContain('Please');
    expect(result.matches.some((m) => m.ruleId === 'urgent-fast')).toBe(true);
    expect(result.matches.some((m) => m.ruleId === 'tu-bhai')).toBe(true);
    expect(result.regionMeta.id).toBe('up_bihar');
  });

  it('adapts formal salutation for Kashmir vs Maharashtra', () => {
    const kashmir = formatAndAdaptDraft('please review this', 'formal', 'kashmir');
    const maharashtra = formatAndAdaptDraft('please review this', 'formal', 'maharashtra');

    expect(kashmir.formattedText).toContain('Aadaab / Saadar Namaskar');
    expect(maharashtra.formattedText).toContain('Warm regards & Aabhaar');
  });

  it('provides complete Devanagari, Romanized, and Use/Avoid variants for every intent and region', () => {
    for (const template of INTENT_TEMPLATES) {
      for (const region of REGION_OPTIONS) {
        const variant = template.variants[region.id];
        expect(variant.text.length).toBeGreaterThan(0);
        expect(variant.devanagari.length).toBeGreaterThan(0);
        expect(variant.romanized.length).toBeGreaterThan(0);
        expect(variant.useWord.length).toBeGreaterThan(0);
        expect(variant.avoidWord.length).toBeGreaterThan(0);
      }
    }
  });

  it('generates deterministic register guidance for dictionary entries', () => {
    const nounEntry: DictionaryEntry = {
      id: 11,
      headword: 'धर्म',
      transliteration: 'dharma',
      romanised: ['dharma'],
      pos: 'noun (m.)',
      meanings: ['duty'],
      example: 'धर्म का अर्थ कर्तव्य भी है।',
    };
    const verbEntry: DictionaryEntry = {
      id: 99,
      headword: 'करना',
      transliteration: 'karna',
      romanised: ['karna'],
      pos: 'verb',
      meanings: ['to do'],
      example: 'कार्य समय पर करना चाहिए।',
    };

    expect(getEntryRegisterGuide(nounEntry).formality).toBe('Formal');
    expect(getEntryRegisterGuide(verbEntry).formality).toBe('Everyday');
  });
});
