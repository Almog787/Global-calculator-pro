import DiffMatchPatch from 'diff-match-patch';

export type InlineDiffOp = -1 | 0 | 1;

export interface SemanticDiffResult {
  segments: Array<{ op: InlineDiffOp; text: string }>;
  addedChars: number;
  removedChars: number;
  unchangedChars: number;
  levenshtein: number;
  similarityPercent: number;
  unifiedPatch: string;
}

/**
 * Computes Google diff-match-patch inline character/semantic diff, similarity %,
 * and a standard patch string 100% locally in browser memory.
 */
export function computeSemanticDiff(
  originalText: string,
  modifiedText: string,
  options: { cleanupSemantic?: boolean; ignoreCase?: boolean } = {}
): SemanticDiffResult {
  const left = options.ignoreCase ? originalText.toLowerCase() : originalText;
  const right = options.ignoreCase ? modifiedText.toLowerCase() : modifiedText;

  const dmp = new DiffMatchPatch();
  dmp.Diff_Timeout = 1.5;

  const rawDiffs = dmp.diff_main(left, right);
  if (options.cleanupSemantic !== false) {
    dmp.diff_cleanupSemantic(rawDiffs);
  } else {
    dmp.diff_cleanupEfficiency(rawDiffs);
  }

  let addedChars = 0;
  let removedChars = 0;
  let unchangedChars = 0;

  const segments = rawDiffs.map(([op, text]) => {
    if (op === 1) addedChars += text.length;
    else if (op === -1) removedChars += text.length;
    else unchangedChars += text.length;
    return { op: op as InlineDiffOp, text };
  });

  const levenshtein = dmp.diff_levenshtein(rawDiffs);
  const maxLen = Math.max(left.length, right.length);
  const similarityPercent =
    maxLen === 0 ? 100 : Number(Math.max(0, ((maxLen - levenshtein) / maxLen) * 100).toFixed(1));

  const patches = dmp.patch_make(originalText, modifiedText);
  const unifiedPatch = dmp.patch_toText(patches);

  return {
    segments,
    addedChars,
    removedChars,
    unchangedChars,
    levenshtein,
    similarityPercent,
    unifiedPatch,
  };
}
