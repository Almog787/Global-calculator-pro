import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import { generateSudoku, generateWordSearch } from '../../lib/algorithms/cspPuzzles';
import { trackCalculation } from '../../lib/analytics';
import { Grid3x3, Printer, RefreshCw, Eye, EyeOff } from 'lucide-react';

const dict = {
  en: {
    title: 'Printable Sudoku & Multilingual Word Search Generator',
    subtitle: 'Create Deterministic Sudoku Puzzles or Custom Word Search Worksheets in English, Hebrew, Arabic & Cyrillic',
    meta: 'Backtracking Sudoku Engine · Multilingual Grid Filler · Print-Ready Answer Key',
    modeSudoku: 'Sudoku (9×9)',
    modeWordSearch: 'Word Search Worksheet',
    difficulty: 'Difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    newPuzzle: 'Generate New Seed',
    showSolution: 'Show Answer Key',
    hideSolution: 'Hide Answer Key',
    printBtn: 'Print Worksheet / PDF',
    wordsInput: 'Words (one per line or comma-separated)',
    gridSize: 'Grid Size',
    presetHe: 'Hebrew Nature Words',
    presetEn: 'Math & Algorithms',
    findWords: 'Words to Find:',
  },
  he: {
    title: 'מחולל סודוקו ותפזורות מילים להדפסה (עברית / אנגלית / ערבית)',
    subtitle: 'יצירת לוחות סודוקו בכל רמת קושי או תפזורות מילים מותאמות אישית להדפסה ב-PDF עם דף תשובות',
    meta: 'אלגוריתם Backtracking · זיהוי שפת תפזורת אוטומטי · דף תשובות מובנה',
    modeSudoku: 'סודוקו (9×9)',
    modeWordSearch: 'תפזורת מילים',
    difficulty: 'רמת קושי',
    easy: 'קל',
    medium: 'בינוני',
    hard: 'קשה',
    newPuzzle: 'הגרל חידה חדשה',
    showSolution: 'הצג פתרון',
    hideSolution: 'הסתר פתרון',
    printBtn: 'הדפס דף עבודה / PDF',
    wordsInput: 'מילים לתפזורת (שורה לכל מילה או מופרדות בפסיק)',
    gridSize: 'גודל לוח',
    presetHe: 'מילות טבע בעברית',
    presetEn: 'מילות מדע באנגלית',
    findWords: 'מילים לאיתור בלוח:',
  },
  es: {
    title: 'Generador de Sudokus y Sopas de Letras para Imprimir',
    subtitle: 'Crea Sudokus verificados o sopas de letras multilingües listos para imprimir con soluciones',
    meta: 'Generador Backtracking · Sopa multilingüe · Modo impresión PDF',
    modeSudoku: 'Sudoku (9×9)',
    modeWordSearch: 'Sopa de Letras',
    difficulty: 'Dificultad',
    easy: 'Fácil',
    medium: 'Media',
    hard: 'Difícil',
    newPuzzle: 'Nuevo tablero',
    showSolution: 'Ver Solución',
    hideSolution: 'Ocultar Solución',
    printBtn: 'Imprimir / PDF',
    wordsInput: 'Palabras (separadas por coma o línea)',
    gridSize: 'Tamaño',
    presetHe: 'Hebreo',
    presetEn: 'Matemáticas',
    findWords: 'Palabras a encontrar:',
  },
  fr: {
    title: 'Générateur de Sudoku & Mots Mêlés Imprimables (PDF)',
    subtitle: 'Créez des grilles de Sudoku ou des mots mêlés multilingues avec corrigé activable',
    meta: 'Moteur Backtracking · Alphabet multilingue · Impression directe PDF',
    modeSudoku: 'Sudoku (9×9)',
    modeWordSearch: 'Mots Mêlés',
    difficulty: 'Difficulté',
    easy: 'Facile',
    medium: 'Moyen',
    hard: 'Difficile',
    newPuzzle: 'Nouvelle grille',
    showSolution: 'Afficher Corrigé',
    hideSolution: 'Masquer Corrigé',
    printBtn: 'Imprimer / PDF',
    wordsInput: 'Mots à placer',
    gridSize: 'Taille grille',
    presetHe: 'Mots Hébreu',
    presetEn: 'Mots Sciences',
    findWords: 'Mots à trouver :',
  },
  ar: {
    title: 'مولد ألغاز السودوكو والبحث عن الكلمات للطباعة',
    subtitle: 'إنشاء شبكات سودوكو وأوراق عمل للبحث عن الكلمات بالعربية أو الإنجليزية مع مفتاح الإجابة',
    meta: 'خوارزمية Backtracking · دعم العربية والعبرية واللاتينية · جاهز للطباعة PDF',
    modeSudoku: 'سودوكو (9×9)',
    modeWordSearch: 'شبكة الكلمات المتقاطعة',
    difficulty: 'الصعوبة',
    easy: 'سهل',
    medium: 'متوسط',
    hard: 'صعب',
    newPuzzle: 'توليد لغز جديد',
    showSolution: 'إظهار الحل',
    hideSolution: 'إخفاء الحل',
    printBtn: 'طباعة ورقة العمل / PDF',
    wordsInput: 'الكلمات المطلوبة (بفاصلة أو سطر جديد)',
    gridSize: 'حجم الشبكة',
    presetHe: 'نموذج عبري',
    presetEn: 'نموذج علوم',
    findWords: 'الكلمات المطلوب إيجادها:',
  },
  ru: {
    title: 'Генератор Судоку и филвордов для печати (PDF)',
    subtitle: 'Создание головоломок Судоку и мультиязычных филвордов на русском, английском и иврите с ответами',
    meta: 'Алгоритм Backtracking · Поддержка кириллицы и иврита · Печать в PDF',
    modeSudoku: 'Судоку (9×9)',
    modeWordSearch: 'Поиск слов (Филворд)',
    difficulty: 'Сложность',
    easy: 'Лёгкий',
    medium: 'Средний',
    hard: 'Сложный',
    newPuzzle: 'Сгенерировать новый',
    showSolution: 'Показать ответы',
    hideSolution: 'Скрыть ответы',
    printBtn: 'Печать / Сохранить PDF',
    wordsInput: 'Слова (через запятую или с новой строки)',
    gridSize: 'Размер сетки',
    presetHe: 'Слова (Иврит)',
    presetEn: 'Слова (Наука)',
    findWords: 'Слова для поиска:',
  },
};

export default function PuzzleWorksheetGenerator() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [mode, setMode] = useUrlState<'sudoku' | 'wordsearch'>('mode', 'sudoku');
  const [difficulty, setDifficulty] = useUrlState<'easy' | 'medium' | 'hard'>('difficulty', 'medium');
  const [seed, setSeed] = useUrlState('seed', 2026);
  const [showKey, setShowKey] = useState(false);

  const [wordsRaw, setWordsRaw] = useState(
    lang === 'he'
      ? 'אלגוריתם, מטריצה, גרף, משוואה, היגיון, תכנות'
      : 'ALGORITHM, MATRIX, GRAPH, VECTOR, LOGIC, CIPHER'
  );
  const [gridSize, setGridSize] = useUrlState('gridSize', 11);

  const sudoku = useMemo(() => generateSudoku(difficulty, seed), [difficulty, seed]);

  const wordList = useMemo(
    () => wordsRaw.split(/[\n,]+/).map((w) => w.trim()).filter(Boolean),
    [wordsRaw]
  );

  const wordSearch = useMemo(
    () => generateWordSearch(wordList, gridSize, seed),
    [wordList, gridSize, seed]
  );

  const highlightedWordCells = useMemo(() => {
    const set = new Set<string>();
    for (const pw of wordSearch.placedWords) {
      for (let k = 0; k < pw.word.length; k++) {
        set.add(`${pw.row + pw.dr * k}-${pw.col + pw.dc * k}`);
      }
    }
    return set;
  }, [wordSearch]);

  const handlePrint = () => {
    trackCalculation('puzzle-worksheet-generator', { mode, difficulty });
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0">
              <Grid3x3 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
                {c.title}
              </h1>
              <p className="text-sm text-on-surface-variant">{c.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>{c.printBtn}</span>
          </button>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-surface-container-low p-1 border border-border-subtle">
            <button
              type="button"
              onClick={() => setMode('sudoku')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
                mode === 'sudoku' ? 'bg-purple-600 text-white' : 'text-on-surface-variant'
              }`}
            >
              {c.modeSudoku}
            </button>
            <button
              type="button"
              onClick={() => setMode('wordsearch')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
                mode === 'wordsearch' ? 'bg-purple-600 text-white' : 'text-on-surface-variant'
              }`}
            >
              {c.modeWordSearch}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSeed((s) => s + 13)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{c.newPuzzle}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-purple-600 hover:bg-surface-container-low"
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showKey ? c.hideSolution : c.showSolution}</span>
            </button>
          </div>
        </div>

        {mode === 'sudoku' ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-on-surface-variant">{c.difficulty}:</span>
            {(['easy', 'medium', 'hard'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                  difficulty === lvl
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'border-border-subtle text-on-surface'
                }`}
              >
                {c[lvl]}
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
            <label className="sm:col-span-2 space-y-1 text-xs font-semibold text-on-surface-variant">
              <span>{c.wordsInput}</span>
              <textarea
                rows={2}
                value={wordsRaw}
                dir="auto"
                onChange={(e) => setWordsRaw(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border-subtle bg-surface-container-low text-sm text-on-surface"
              />
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setWordsRaw('אלגוריתם, מטריצה, גרף, משוואה, היגיון, תכנות')}
                  className="px-2.5 py-1 rounded-lg border border-border-subtle text-[11px] font-semibold text-on-surface"
                >
                  {c.presetHe}
                </button>
                <button
                  type="button"
                  onClick={() => setWordsRaw('ALGORITHM, MATRIX, GRAPH, VECTOR, LOGIC, CIPHER')}
                  className="px-2.5 py-1 rounded-lg border border-border-subtle text-[11px] font-semibold text-on-surface"
                >
                  {c.presetEn}
                </button>
              </div>
            </label>
            <label className="space-y-1 text-xs font-semibold text-on-surface-variant">
              <span>
                {c.gridSize}: <span className="font-mono text-purple-600">{gridSize}×{gridSize}</span>
              </span>
              <input
                type="range"
                min={8}
                max={15}
                value={gridSize}
                onChange={(e) => setGridSize(Number(e.target.value))}
                className="w-full accent-purple-600 mt-2"
              />
            </label>
          </div>
        )}
      </div>

      {/* Worksheet Board */}
      <section className="bg-white dark:bg-slate-900 border border-border-subtle rounded-2xl p-6 flex flex-col items-center space-y-5">
        {mode === 'sudoku' ? (
          <div className="grid grid-cols-9 border-2 border-slate-800 dark:border-slate-300" dir="ltr">
            {sudoku.puzzle.map((row, rIdx) =>
              row.map((val, cIdx) => {
                const solVal = sudoku.solution[rIdx][cIdx];
                const isClue = val !== 0;
                const display = isClue ? val : showKey ? solVal : '';
                const borderR = (cIdx + 1) % 3 === 0 && cIdx < 8 ? 'border-r-2 border-r-slate-800 dark:border-r-slate-300' : 'border-r border-r-slate-300 dark:border-r-slate-700';
                const borderB = (rIdx + 1) % 3 === 0 && rIdx < 8 ? 'border-b-2 border-b-slate-800 dark:border-b-slate-300' : 'border-b border-b-slate-300 dark:border-b-slate-700';
                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className={`w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center font-mono text-base sm:text-lg ${borderR} ${borderB} ${
                      isClue
                        ? 'font-extrabold text-slate-900 dark:text-white bg-slate-100/70 dark:bg-slate-800/60'
                        : 'font-semibold text-purple-600 dark:text-purple-400'
                    }`}
                  >
                    {display}
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="space-y-4 w-full flex flex-col items-center">
            <div
              className="grid gap-1 p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
              dir="ltr"
            >
              {wordSearch.grid.map((row, r) =>
                row.map((ch, col) => {
                  const active = showKey && highlightedWordCells.has(`${r}-${col}`);
                  return (
                    <div
                      key={`${r}-${col}`}
                      className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded font-mono font-bold text-sm sm:text-base ${
                        active
                          ? 'bg-purple-600 text-white'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {ch}
                    </div>
                  );
                })
              )}
            </div>
            <div className="w-full max-w-lg text-center space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                {c.findWords}
              </div>
              <div className="flex flex-wrap justify-center gap-3 text-sm font-mono font-semibold text-on-surface">
                {wordSearch.placedWords.map((w) => (
                  <span key={w.word}>{w.word}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
