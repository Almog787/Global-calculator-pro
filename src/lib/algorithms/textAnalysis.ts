export function normalizeForMatching(
  input: string,
  options: { caseSensitive?: boolean; stripDiacritics?: boolean } = {}
): string {
  let out = input.trim().replace(/\s+/g, ' ');
  if (options.stripDiacritics !== false) {
    // Strip Hebrew niqqud, Arabic diacritics, and Unicode combining marks
    out = out.normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7\u064B-\u065F]/g, '');
  }
  if (!options.caseSensitive) {
    out = out.toLowerCase();
  }
  return out;
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    prev = curr;
  }
  return prev[b.length];
}

export function normalizedSimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 100;
  const dist = levenshteinDistance(a, b);
  return Number((((maxLen - dist) / maxLen) * 100).toFixed(1));
}

export interface DuplicateCluster {
  canonical: string;
  items: Array<{ original: string; similarity: number; index: number }>;
}

export function findFuzzyDuplicates(
  lines: string[],
  thresholdPercent: number = 80
): {
  uniqueCount: number;
  clusters: DuplicateCluster[];
  cleanList: string[];
} {
  const nonEmpty = lines.map((s) => s.trim()).filter(Boolean);
  const normalized = nonEmpty.map((s) => normalizeForMatching(s));
  const visited = new Array(nonEmpty.length).fill(false);
  const clusters: DuplicateCluster[] = [];
  const cleanList: string[] = [];

  for (let i = 0; i < nonEmpty.length; i++) {
    if (visited[i]) continue;
    visited[i] = true;
    const group: DuplicateCluster['items'] = [
      { original: nonEmpty[i], similarity: 100, index: i },
    ];

    for (let j = i + 1; j < nonEmpty.length; j++) {
      if (visited[j]) continue;
      const sim = normalizedSimilarity(normalized[i], normalized[j]);
      if (sim >= thresholdPercent) {
        visited[j] = true;
        group.push({ original: nonEmpty[j], similarity: sim, index: j });
      }
    }

    cleanList.push(nonEmpty[i]);
    if (group.length > 1) {
      clusters.push({ canonical: nonEmpty[i], items: group });
    }
  }

  return {
    uniqueCount: cleanList.length,
    clusters,
    cleanList,
  };
}

export interface DiffLine {
  type: 'equal' | 'add' | 'remove';
  text: string;
  leftNumber?: number;
  rightNumber?: number;
}

export function computeLineDiff(
  leftText: string,
  rightText: string,
  options: { ignoreWhitespace?: boolean; ignoreCase?: boolean } = {}
): {
  lines: DiffLine[];
  added: number;
  removed: number;
  unchanged: number;
} {
  const leftRaw = leftText.split(/\r?\n/);
  const rightRaw = rightText.split(/\r?\n/);

  const norm = (s: string) => {
    let v = s;
    if (options.ignoreWhitespace) v = v.replace(/\s+/g, ' ').trim();
    if (options.ignoreCase) v = v.toLowerCase();
    return v;
  };

  const leftNorm = leftRaw.map(norm);
  const rightNorm = rightRaw.map(norm);
  const n = leftNorm.length;
  const m = rightNorm.length;

  // LCS dynamic programming table
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (leftNorm[i] === rightNorm[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  while (i < n && j < m) {
    if (leftNorm[i] === rightNorm[j]) {
      result.push({ type: 'equal', text: rightRaw[j], leftNumber: i + 1, rightNumber: j + 1 });
      unchanged++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'remove', text: leftRaw[i], leftNumber: i + 1 });
      removed++;
      i++;
    } else {
      result.push({ type: 'add', text: rightRaw[j], rightNumber: j + 1 });
      added++;
      j++;
    }
  }

  while (i < n) {
    result.push({ type: 'remove', text: leftRaw[i], leftNumber: i + 1 });
    removed++;
    i++;
  }
  while (j < m) {
    result.push({ type: 'add', text: rightRaw[j], rightNumber: j + 1 });
    added++;
    j++;
  }

  return { lines: result, added, removed, unchanged };
}

const STOP_WORDS = new Set([
  // English
  'the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'in', 'to', 'of', 'for', 'with', 'as', 'by', 'that', 'this', 'it', 'from', 'or', 'are', 'was', 'be', 'has', 'have', 'had', 'not', 'but', 'can', 'will', 'all', 'we', 'you', 'they',
  // Hebrew
  'של', 'את', 'על', 'עם', 'כי', 'אם', 'לא', 'כן', 'זה', 'זו', 'אלה', 'אל', 'מן', 'גם', 'רק', 'אבל', 'או', 'הוא', 'היא', 'הם', 'הן', 'אני', 'אנחנו', 'כל', 'כך', 'בין', 'אשר', 'לפי', 'כדי', 'יותר', 'מאוד', 'היה', 'להיות',
  // Arabic
  'في', 'من', 'على', 'إلى', 'عن', 'مع', 'هذا', 'هذه', 'التي', 'الذي', 'أن', 'إن', 'كان', 'لا', 'ما', 'أو', 'ثم', 'كما', 'كل',
  // Spanish / French / Russian core stop words
  'el', 'la', 'los', 'las', 'de', 'del', 'en', 'y', 'que', 'por', 'para', 'con', 'un', 'una',
  'le', 'les', 'des', 'du', 'et', 'est', 'dans', 'pour', 'par', 'sur', 'avec', 'une',
  'и', 'в', 'на', 'с', 'по', 'к', 'не', 'что', 'это', 'как', 'для', 'от', 'из', 'за',
]);

export interface SummarizedSentence {
  index: number;
  text: string;
  score: number;
}

export function summarizeTextRank(
  text: string,
  topSentences: number = 3
): {
  sentences: SummarizedSentence[];
  allSentenceCount: number;
  keywords: Array<{ word: string; weight: number }>;
  compressionPercent: number;
} {
  const rawSentences = text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?؟])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);

  if (rawSentences.length === 0) {
    return { sentences: [], allSentenceCount: 0, keywords: [], compressionPercent: 0 };
  }

  const tokenize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  const docTokens = rawSentences.map(tokenize);
  const df = new Map<string, number>();
  const tfGlobal = new Map<string, number>();

  for (const tokens of docTokens) {
    const unique = new Set(tokens);
    for (const w of unique) {
      df.set(w, (df.get(w) || 0) + 1);
    }
    for (const w of tokens) {
      tfGlobal.set(w, (tfGlobal.get(w) || 0) + 1);
    }
  }

  const nDocs = rawSentences.length;
  const tfidfVectors = docTokens.map((tokens) => {
    const vec = new Map<string, number>();
    if (tokens.length === 0) return vec;
    const counts = new Map<string, number>();
    for (const w of tokens) counts.set(w, (counts.get(w) || 0) + 1);
    for (const [w, cnt] of counts.entries()) {
      const tf = cnt / tokens.length;
      const idf = Math.log(1 + nDocs / (1 + (df.get(w) || 1)));
      vec.set(w, tf * idf);
    }
    return vec;
  });

  const cosineSim = (a: Map<string, number>, b: Map<string, number>) => {
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (const [k, v] of a.entries()) {
      normA += v * v;
      if (b.has(k)) dot += v * (b.get(k) || 0);
    }
    for (const v of b.values()) normB += v * v;
    if (normA === 0 || normB === 0) return 0;
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
  };

  // TextRank / PageRank power iteration over sentence similarity graph
  const simMatrix: number[][] = Array.from({ length: nDocs }, () => new Array(nDocs).fill(0));
  for (let i = 0; i < nDocs; i++) {
    for (let j = i + 1; j < nDocs; j++) {
      const sim = cosineSim(tfidfVectors[i], tfidfVectors[j]);
      simMatrix[i][j] = sim;
      simMatrix[j][i] = sim;
    }
  }

  let scores = new Array(nDocs).fill(1 / nDocs);
  const damping = 0.85;
  for (let iter = 0; iter < 25; iter++) {
    const next = new Array(nDocs).fill((1 - damping) / nDocs);
    for (let i = 0; i < nDocs; i++) {
      const outSum = simMatrix[i].reduce((s, v) => s + v, 0);
      if (outSum === 0) continue;
      for (let j = 0; j < nDocs; j++) {
        if (simMatrix[i][j] > 0) {
          next[j] += damping * scores[i] * (simMatrix[i][j] / outSum);
        }
      }
    }
    scores = next;
  }

  // Slight position boost for opening thesis sentence + length normalization
  const scored: SummarizedSentence[] = rawSentences.map((s, idx) => ({
    index: idx,
    text: s,
    score: Number((scores[idx] * (idx === 0 ? 1.12 : 1)).toFixed(4)),
  }));

  const count = Math.max(1, Math.min(topSentences, scored.length));
  const selected = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .sort((a, b) => a.index - b.index);

  const keywords = [...tfGlobal.entries()]
    .map(([word, cnt]) => ({
      word,
      weight: Number((cnt * Math.log(1 + nDocs / (1 + (df.get(word) || 1)))).toFixed(2)),
    }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 8);

  const summaryChars = selected.reduce((sum, s) => sum + s.text.length, 0);
  const totalChars = text.trim().length || 1;
  const compressionPercent = Math.max(0, Math.round((1 - summaryChars / totalChars) * 100));

  return {
    sentences: selected,
    allSentenceCount: nDocs,
    keywords,
    compressionPercent,
  };
}
