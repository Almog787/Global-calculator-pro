import { useEffect, useRef } from 'react';
import katex from 'katex';

export interface FormulaBlockProps {
  tex?: string | null;
  fallbackText?: string;
  displayMode?: boolean;
  className?: string;
  theme?: 'dark' | 'light';
}

export default function FormulaBlock({
  tex,
  fallbackText,
  displayMode = true,
  className = '',
  theme = 'dark',
}: FormulaBlockProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const source = (tex || '').trim();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !source) return;
    try {
      katex.render(source, el, {
        displayMode,
        throwOnError: false,
        trust: false,
        strict: 'ignore',
        output: 'htmlAndMathml',
      });
    } catch {
      el.textContent = fallbackText || source;
    }
  }, [source, displayMode, fallbackText]);

  const themeClasses =
    theme === 'dark'
      ? 'bg-stone-900 text-emerald-300 border-stone-800 shadow-inner'
      : 'bg-stone-50 text-stone-900 border-stone-200';

  if (!source && !fallbackText) return null;

  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 overflow-x-auto text-center ${themeClasses} ${className}`}
      dir="ltr"
      aria-label={fallbackText || source || 'Mathematical formula'}
    >
      <div
        ref={containerRef}
        className={source ? 'text-base sm:text-lg leading-relaxed' : 'font-mono text-sm sm:text-base tracking-wide'}
      >
        {fallbackText || source}
      </div>
    </div>
  );
}
