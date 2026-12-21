import {
  parseCardLetterParts,
  wrapParagraphLines,
  fitCardLayout,
  safeCardFileName,
  CARD_FONT_OPTIONS,
  getCardFontOption,
  getSavedCardFontId,
  setSavedCardFontId
} from './cardImage';

const monoMeasure = (fontSize, str) => str.length * (fontSize * 0.55);

test('parseCardLetterParts detects greeting, body paragraphs, and sign-off like -Darwin', () => {
  const letter = parseCardLetterParts(
    'Dear Tita,\n\nThank you for your kindness and for raising such a wonderful daughter.\n\n-Darwin'
  );
  expect(letter.greeting).toBe('Dear Tita,');
  expect(letter.paragraphs).toEqual(['Thank you for your kindness and for raising such a wonderful daughter.']);
  expect(letter.signOff).toBe('-Darwin');
  expect(letter.isLetter).toBe(true);
});

test('parseCardLetterParts extracts inline sign-offs and keeps single-paragraph quotes centered', () => {
  const quote = parseCardLetterParts('Thank you, Tita, for your kindness. -Darwin');
  expect(quote.greeting).toBe('');
  expect(quote.paragraphs).toEqual(['Thank you, Tita, for your kindness.']);
  expect(quote.signOff).toBe('-Darwin');
  expect(quote.isLetter).toBe(false);
});

test('fitCardLayout indents multi-paragraph body lines, right-aligns sign-off, and fits 1000+ char letters', () => {
  const letterLayout = fitCardLayout(
    monoMeasure,
    'Dear Adi,\n\nThank you for staying with me and making my days happier.\n\n-Darwin',
    990,
    510
  );
  expect(letterLayout.blocks[0].align).toBe('left'); // greeting
  expect(letterLayout.blocks[1].align).toBe('left'); // body
  expect(letterLayout.blocks[1].lines[0].indent).toBeGreaterThan(0); // first-line tab indent
  expect(letterLayout.blocks[2].align).toBe('right'); // -Darwin right-tabbed

  const longMessage = 'I love you so much! '.repeat(55).trim();
  const longLayout = fitCardLayout(monoMeasure, longMessage, 990, 510);
  expect(longLayout.totalHeight).toBeLessThanOrEqual(510);
});

test('wrapParagraphLines wraps long lines within maxWidth', () => {
  const lines = wrapParagraphLines(
    (s) => monoMeasure(30, s),
    'Thank you for always being there for me every single day.',
    300,
    40
  );
  expect(lines.length).toBeGreaterThan(2);
  expect(lines[0].indent).toBe(40);
  expect(lines[1].indent).toBe(0);
});

test('wrapParagraphLines prevents lonely single-word widows on the last line', () => {
  // Exact width where naive greedy wrap leaves only "respect." on the last line
  const measure = (s) => s.length * 10;
  const text = 'Please accept this simple gift as a token of respect.';
  const lines = wrapParagraphLines(measure, text, 260, 0);
  expect(lines.length).toBeGreaterThanOrEqual(2);
  const lastLineWords = lines[lines.length - 1].text.split(/\s+/).filter(Boolean);
  expect(lastLineWords.length).toBeGreaterThanOrEqual(2);
});

test('safeCardFileName produces clean cross-platform filenames', () => {
  expect(safeCardFileName('Ana / Maria ❤️')).toBe('Ana-Maria');
  expect(safeCardFileName('   ', 'fallback')).toBe('fallback');
});

test('card font preference helpers fall back cleanly and persist valid font IDs', () => {
  expect(CARD_FONT_OPTIONS.length).toBeGreaterThanOrEqual(6);
  expect(getCardFontOption('nonexistent-font').id).toBe('playfair');
  expect(setSavedCardFontId('great-vibes')).toBe('great-vibes');
  expect(getSavedCardFontId()).toBe('great-vibes');
  expect(setSavedCardFontId('invalid')).toBe('playfair');
  expect(getSavedCardFontId()).toBe('playfair');
});
