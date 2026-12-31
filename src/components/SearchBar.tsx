import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { searchCalculators, getCalculatorTitle, getCalculatorDescription, CalculatorMeta } from "../data/calculators";
import { useI18n } from "../contexts/i18n";
import { localizePath } from "../lib/seo/routesMetadata";
import DecryptedText from "./DecryptedText";

interface SearchBarProps {
  placeholder?: string;
  isHero?: boolean;
  onSelect?: () => void;
}

export default function SearchBar({ placeholder, isHero = false, onSelect }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<CalculatorMeta[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const navigate = useNavigate();
  const { t, lang } = useI18n();

  const trendingTagsMap: Record<string, Array<{ label: string; path: string }>> = {
    he: [
      { label: 'משכנתא', path: '/mortgage-calculator' },
      { label: 'מע"מ אירופה 27', path: '/calculators/vat' },
      { label: 'NPV / IRR / XIRR', path: '/calculators/investment-metrics' },
      { label: 'מאקרו ו-1RM', path: '/calculators/fitness-macros' },
      { label: 'ניגודיות WCAG', path: '/calculators/color-contrast' },
      { label: 'ברוטו לנטו', path: '/salary-calculator' },
    ],
    en: [
      { label: 'Mortgage', path: '/mortgage-calculator' },
      { label: 'EU VAT', path: '/calculators/vat' },
      { label: 'NPV / IRR / XIRR', path: '/calculators/investment-metrics' },
      { label: 'Macros & 1RM', path: '/calculators/fitness-macros' },
      { label: 'WCAG / OKLCH', path: '/calculators/color-contrast' },
      { label: 'Salary', path: '/salary-calculator' },
    ],
    es: [
      { label: 'Hipoteca', path: '/mortgage-calculator' },
      { label: 'IVA UE', path: '/calculators/vat' },
      { label: 'NPV / IRR / XIRR', path: '/calculators/investment-metrics' },
      { label: 'Macros y 1RM', path: '/calculators/fitness-macros' },
      { label: 'WCAG / OKLCH', path: '/calculators/color-contrast' },
      { label: 'Salario Neto', path: '/salary-calculator' },
    ],
    fr: [
      { label: 'Prêt Immobilier', path: '/mortgage-calculator' },
      { label: 'TVA UE', path: '/calculators/vat' },
      { label: 'NPV / IRR / XIRR', path: '/calculators/investment-metrics' },
      { label: 'Macros & 1RM', path: '/calculators/fitness-macros' },
      { label: 'WCAG / OKLCH', path: '/calculators/color-contrast' },
      { label: 'Salaire Brut/Net', path: '/salary-calculator' },
    ],
    ar: [
      { label: 'الرهن العقاري', path: '/mortgage-calculator' },
      { label: 'ضريبة أوروبا VAT', path: '/calculators/vat' },
      { label: 'NPV / IRR / XIRR', path: '/calculators/investment-metrics' },
      { label: 'الماكروز و 1RM', path: '/calculators/fitness-macros' },
      { label: 'WCAG / OKLCH', path: '/calculators/color-contrast' },
      { label: 'الراتب الصافي', path: '/salary-calculator' },
    ],
    ru: [
      { label: 'Ипотека', path: '/mortgage-calculator' },
      { label: 'НДС ЕС', path: '/calculators/vat' },
      { label: 'NPV / IRR / XIRR', path: '/calculators/investment-metrics' },
      { label: 'Макросы и 1RM', path: '/calculators/fitness-macros' },
      { label: 'WCAG / OKLCH', path: '/calculators/color-contrast' },
      { label: 'Зарплата Net', path: '/salary-calculator' },
    ],
  };

  const trendingTags = trendingTagsMap[lang] || trendingTagsMap.en;

  const placeholdersMap: Record<string, string> = {
    he: 'חיפוש מחשבון...',
    en: 'Search calculator...',
    es: 'Buscar calculadora...',
    fr: 'Rechercher une calculatrice...',
    ar: 'البحث عن آلة حاسبة...',
    ru: 'Поиск калькулятора...',
  };

  const popularSearchesMap: Record<string, string> = {
    he: 'חיפושים נפוצים:',
    en: 'Popular searches:',
    es: 'Búsquedas populares:',
    fr: 'Recherches fréquentes :',
    ar: 'عمليات البحث الشائعة:',
    ru: 'Популярные запросы:',
  };

  const noResultsMap: Record<string, string> = {
    he: 'לא נמצאו מחשבונים התואמים לחיפוש',
    en: 'No matching calculators found',
    es: 'No se encontraron calculadoras coincidentes',
    fr: 'Aucune calculatrice trouvée',
    ar: 'لم يتم العثور على حاسبات مطابقة',
    ru: 'Калькуляторы не найдены',
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if (isHero) return;
      const target = event.target as HTMLElement | null;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      } else if (!isTyping && event.key === '/') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleGlobalKey);
    return () => document.removeEventListener('keydown', handleGlobalKey);
  }, [isHero]);

  useEffect(() => {
    if (query.trim().length > 1) {
      setResults(searchCalculators(query, t, lang));
      setActiveIndex(-1);
      setIsOpen(true);
    } else {
      setResults([]);
      setActiveIndex(-1);
      setIsOpen(false);
    }
  }, [query, t, lang]);

  const handleSelect = (path: string) => {
    setQuery("");
    setActiveIndex(-1);
    setIsOpen(false);
    if (onSelect) onSelect();
    navigate(localizePath(path, lang));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (e.key === "ArrowDown" && isOpen && results.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
      return;
    }
    if (e.key === "ArrowUp" && isOpen && results.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
      return;
    }
    if (e.key === "Enter" && query.trim().length > 0) {
      e.preventDefault();
      if (isOpen && activeIndex >= 0 && results[activeIndex]) {
        handleSelect(results[activeIndex].path);
        return;
      }
      setIsOpen(false);
      if (onSelect) onSelect();
      navigate(`${localizePath('/all', lang)}?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const defaultPlaceholder = placeholder || (placeholdersMap[lang] || placeholdersMap.en);

  if (isHero) {
    return (
      <div className="relative w-full" ref={ref}>
        <div className="w-full relative input-focus-ring bg-surface-container-lowest rounded-2xl border border-border-subtle transition-all duration-300 shadow-md hover:shadow-lg focus-within:shadow-lg">
          <span className="material-symbols-outlined absolute right-4 rtl:right-4 rtl:left-auto left-auto ltr:left-4 ltr:right-auto top-1/2 -translate-y-1/2 text-secondary text-2xl pointer-events-none" aria-hidden="true" translate="no">
            search
          </span>
          <input
            ref={inputRef}
            id="hero-search-input"
            aria-label={defaultPlaceholder}
            type="search"
            autoComplete="off"
            className="w-full bg-transparent border-none py-4 pr-14 pl-14 rtl:pr-14 rtl:pl-4 ltr:pl-14 ltr:pr-4 text-base sm:text-lg text-on-surface placeholder:text-text-muted focus:outline-none focus:ring-0 rounded-2xl"
            placeholder={defaultPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (query.trim().length > 1) setIsOpen(true);
            }}
          />
        </div>

        {/* Quick Search Chips */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mt-3 text-xs sm:text-sm text-text-muted">
          <span className="font-medium text-on-surface-variant flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px] text-secondary" aria-hidden="true" translate="no">trending_up</span>
            <DecryptedText
              text={popularSearchesMap[lang] || popularSearchesMap.en}
              speed={30}
              animateOn="mount"
              className="font-medium"
            />
          </span>
          {trendingTags.map((tag) => (
            <button
              key={tag.path}
              onClick={() => handleSelect(tag.path)}
              className="px-2.5 py-1 rounded-full bg-surface-container-low hover:bg-secondary/10 hover:text-secondary border border-border-subtle/80 transition-all text-xs font-medium cursor-pointer"
            >
              {tag.label}
            </button>
          ))}
        </div>

        {isOpen && (
          <div className="absolute z-50 mt-2 w-full bg-surface-container-lowest rounded-xl shadow-xl border border-border-subtle overflow-hidden max-h-[350px] overflow-y-auto text-right rtl:text-right ltr:text-left">
            {results.length > 0 ? (
              <ul className="py-2 divide-y divide-border-subtle/50">
                {results.map((calc, idx) => (
                  <li key={calc.id}>
                    <button
                      onClick={() => handleSelect(calc.path)}
                      className={`w-full px-5 py-3 transition-colors cursor-pointer flex items-center justify-between group text-right rtl:text-right ltr:text-left ${idx === activeIndex ? 'bg-secondary/10' : 'hover:bg-surface-container-low'}`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-label-bold text-headline-md text-primary-container group-hover:text-secondary transition-colors truncate">
                            {getCalculatorTitle(calc, t, lang)}
                          </span>
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant shrink-0">
                            {calc.category}
                          </span>
                        </div>
                        <div className="font-body-md text-sm text-on-surface-variant truncate max-w-md mt-0.5">
                          {getCalculatorDescription(calc, t, lang)}
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-outline group-hover:text-secondary rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1 transition-transform" aria-hidden="true" translate="no">
                        {t.dir === 'rtl' ? 'arrow_back' : 'arrow_forward'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-5 py-4 font-body-md text-on-surface-variant text-center">
                {noResultsMap[lang] || noResultsMap.en}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full" ref={ref}>
      <div className="relative">
        <span className="absolute inset-y-0 right-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto flex items-center pointer-events-none text-outline">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true" translate="no">search</span>
        </span>
        <input
          ref={inputRef}
          id={inputId}
          aria-label={defaultPlaceholder}
          type="search"
          autoComplete="off"
          className="w-full pr-10 pl-10 rtl:pr-10 rtl:pl-14 ltr:pl-10 ltr:pr-14 py-2 bg-surface-container-lowest border border-border-subtle rounded-lg font-body-md text-sm text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-all h-10 placeholder:text-text-muted"
          placeholder={defaultPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.trim().length > 1) setIsOpen(true);
          }}
        />
        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-text-muted border border-border-subtle rounded absolute top-1/2 -translate-y-1/2 ltr:right-2.5 rtl:left-2.5 pointer-events-none">
          ⌘K
        </kbd>
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-surface-container-lowest rounded-xl shadow-lg border border-border-subtle overflow-hidden max-h-[300px] overflow-y-auto">
          {results.length > 0 ? (
            <ul className="py-1">
              {results.map((calc, idx) => (
                <li key={calc.id}>
                  <button
                    onClick={() => handleSelect(calc.path)}
                    className={`w-full text-left rtl:text-right px-4 py-2 outline-none flex flex-col gap-0.5 transition-colors cursor-pointer ${idx === activeIndex ? 'bg-secondary/10' : 'hover:bg-surface-container-low focus:bg-surface-container-low'}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-label-bold text-sm text-primary-container truncate">
                        {getCalculatorTitle(calc, t, lang)}
                      </span>
                      <span className="text-[10px] font-mono uppercase text-text-muted shrink-0">
                        {calc.category}
                      </span>
                    </span>
                    <span className="font-label-sm text-xs text-text-muted truncate">
                      {getCalculatorDescription(calc, t, lang)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-3 font-body-md text-xs text-text-muted text-center">
              {noResultsMap[lang] || noResultsMap.en}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
