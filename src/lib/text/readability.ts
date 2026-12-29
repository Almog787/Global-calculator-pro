import { syllable } from 'syllable';

export interface ReadabilityReport {
  words: number;
  sentences: number;
  paragraphs: number;
  characters: number;
  lettersAndDigits: number;
  syllables: number;
  polysyllables: number; // >= 3 syllables
  avgWordsPerSentence: number;
  avgSyllablesPerWord: number;
  fleschReadingEase: number;
  fleschKincaidGrade: number;
  gunningFog: number;
  smogIndex: number;
  colemanLiau: number;
  ari: number;
  consensusGrade: number;
  readingTimeSeconds: number;
  speakingTimeSeconds: number;
  longSentencesCount: number;
  topComplexWords: Array<{ word: string; syllables: number; count: number }>;
}

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

export function analyzeReadability(inputText: string): ReadabilityReport {
  const trimmed = inputText.trim();
  if (!trimmed) {
    return {
      words: 0,
      sentences: 0,
      paragraphs: 0,
      characters: 0,
      lettersAndDigits: 0,
      syllables: 0,
      polysyllables: 0,
      avgWordsPerSentence: 0,
      avgSyllablesPerWord: 0,
      fleschReadingEase: 0,
      fleschKincaidGrade: 0,
      gunningFog: 0,
      smogIndex: 0,
      colemanLiau: 0,
      ari: 0,
      consensusGrade: 0,
      readingTimeSeconds: 0,
      speakingTimeSeconds: 0,
      longSentencesCount: 0,
      topComplexWords: [],
    };
  }

  const paragraphs = trimmed
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  const rawSentences = trimmed
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => /\p{L}|\p{N}/u.test(s));

  const sentences = Math.max(1, rawSentences.length);

  const wordTokens = trimmed.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [];
  const words = wordTokens.length;

  if (words === 0) {
    return {
      words: 0,
      sentences,
      paragraphs,
      characters: trimmed.length,
      lettersAndDigits: 0,
      syllables: 0,
      polysyllables: 0,
      avgWordsPerSentence: 0,
      avgSyllablesPerWord: 0,
      fleschReadingEase: 0,
      fleschKincaidGrade: 0,
      gunningFog: 0,
      smogIndex: 0,
      colemanLiau: 0,
      ari: 0,
      consensusGrade: 0,
      readingTimeSeconds: 0,
      speakingTimeSeconds: 0,
      longSentencesCount: 0,
      topComplexWords: [],
    };
  }

  let totalSyllables = 0;
  let polysyllables = 0;
  let lettersAndDigits = 0;
  const complexMap = new Map<string, { syllables: number; count: number }>();

  for (const w of wordTokens) {
    const cleanAlpha = w.replace(/[^\p{L}\p{N}]/gu, '');
    lettersAndDigits += cleanAlpha.length;
    const syl = Math.max(1, syllable(w));
    totalSyllables += syl;
    if (syl >= 3) {
      polysyllables += 1;
      const lower = w.toLowerCase();
      const prev = complexMap.get(lower);
      if (prev) prev.count += 1;
      else complexMap.set(lower, { syllables: syl, count: 1 });
    }
  }

  let longSentencesCount = 0;
  for (const sent of rawSentences) {
    const sentWords = sent.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [];
    if (sentWords.length > 20) longSentencesCount += 1;
  }

  const avgWordsPerSentence = words / sentences;
  const avgSyllablesPerWord = totalSyllables / words;

  // 1. Flesch Reading Ease
  const fleschReadingEase = clamp(
    206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord,
    0,
    100
  );

  // 2. Flesch-Kincaid Grade Level
  const fleschKincaidGrade = Math.max(
    0,
    0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59
  );

  // 3. Gunning Fog Index
  const gunningFog = Math.max(
    0,
    0.4 * (avgWordsPerSentence + 100 * (polysyllables / words))
  );

  // 4. SMOG Index
  const smogIndex = Math.max(
    0,
    1.043 * Math.sqrt(polysyllables * (30 / sentences)) + 3.1291
  );

  // 5. Coleman-Liau Index
  const L = (lettersAndDigits / words) * 100;
  const S = (sentences / words) * 100;
  const colemanLiau = Math.max(0, 0.0588 * L - 0.296 * S - 15.8);

  // 6. Automated Readability Index (ARI)
  const ari = Math.max(
    0,
    4.71 * (lettersAndDigits / words) + 0.5 * avgWordsPerSentence - 21.43
  );

  const consensusGrade =
    (fleschKincaidGrade + gunningFog + smogIndex + colemanLiau + ari) / 5;

  const topComplexWords = [...complexMap.entries()]
    .map(([word, info]) => ({ word, syllables: info.syllables, count: info.count }))
    .sort((a, b) => b.syllables - a.syllables || b.count - a.count)
    .slice(0, 12);

  return {
    words,
    sentences,
    paragraphs: Math.max(1, paragraphs),
    characters: trimmed.length,
    lettersAndDigits,
    syllables: totalSyllables,
    polysyllables,
    avgWordsPerSentence: Number(avgWordsPerSentence.toFixed(1)),
    avgSyllablesPerWord: Number(avgSyllablesPerWord.toFixed(2)),
    fleschReadingEase: Number(fleschReadingEase.toFixed(1)),
    fleschKincaidGrade: Number(fleschKincaidGrade.toFixed(1)),
    gunningFog: Number(gunningFog.toFixed(1)),
    smogIndex: Number(smogIndex.toFixed(1)),
    colemanLiau: Number(colemanLiau.toFixed(1)),
    ari: Number(ari.toFixed(1)),
    consensusGrade: Number(consensusGrade.toFixed(1)),
    readingTimeSeconds: Math.max(1, Math.round((words / 220) * 60)),
    speakingTimeSeconds: Math.max(1, Math.round((words / 140) * 60)),
    longSentencesCount,
    topComplexWords,
  };
}
