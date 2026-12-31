import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Routes, Route, Link, Navigate, useNavigate, useLocation, useParams } from 'react-router-dom';
const MortgageCalculator = lazy(() => import('./pages/calculators/MortgageCalculator'));
const CarTcoCalculator = lazy(() => import('./pages/calculators/CarTcoCalculator'));
const CompoundInterest = lazy(() => import('./pages/calculators/CompoundInterest'));
const PercentageFinder = lazy(() => import('./pages/calculators/PercentageFinder'));
const UnitConverter = lazy(() => import('./pages/calculators/UnitConverter'));
const BmiCalculator = lazy(() => import('./pages/calculators/BmiCalculator'));
const TipCalculator = lazy(() => import('./pages/calculators/TipCalculator'));
const SalaryCalculator = lazy(() => import('./pages/calculators/SalaryCalculator'));
const AgeCalculator = lazy(() => import('./pages/calculators/AgeCalculator'));
const AllCalculators = lazy(() => import('./pages/AllCalculators'));
const CalculatorWrapper = lazy(() => import('./pages/CalculatorWrapper'));
const ContactUs = lazy(() => import('./pages/ContactUs'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const SuggestFeature = lazy(() => import('./pages/SuggestFeature'));
const WidgetsHub = lazy(() => import('./pages/WidgetsHub'));
const NicheGuidePage = lazy(() => import('./pages/NicheGuidePage'));
const NotFound = lazy(() => import('./pages/NotFound'));

import { Language, useI18n } from './contexts/i18n';
import { useHistory } from './contexts/HistoryContext';
import HistoryDrawer from './components/HistoryDrawer';
import Footer from './components/Footer';
import SearchBar from './components/SearchBar';
import SkeletonLoader from './components/SkeletonLoader';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import ClickSpark from './components/ClickSpark';
import ContextualActionCard from './components/ContextualActionCard';
import { getCanonicalRedirect } from './utils/legacyRedirects';
import { getLangFromPath, localizePath, stripLangPrefix } from './lib/seo/routesMetadata';
import { trackPageView, trackLanguageChange } from './lib/analytics';

function App() {
  const { lang, setLang, t } = useI18n();
  const { toggleDrawer, recentCount } = useHistory();
  const navigate = useNavigate();
  const location = useLocation();

  const prevPath = useRef(location.pathname);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const currentPath = location.pathname;

    // 301-equivalent redirect for /en/*, legacy WordPress blog URLs, .html extensions, and trailing slashes
    const redirectPath = getCanonicalRedirect(currentPath, lang);
    if (redirectPath && redirectPath !== currentPath) {
      navigate(redirectPath + location.search, { replace: true });
      return;
    }

    // Keep i18n language synchronized with URL prefix (unprefixed routes always resolve to English)
    const pathLang = getLangFromPath(currentPath);
    if (pathLang !== lang) {
      setLang(pathLang);
    }

    // Scroll to relevant section logic
    const isCategoryView = currentPath.includes('/category/');
    const isAllView = currentPath === '/' || /^\/(?:he|es|fr|ar|ru)\/all$/.test(currentPath);
    const wasCategoryOrAll =
      prevPath.current === '/' ||
      prevPath.current.includes('/category/') ||
      /^\/(?:he|es|fr|ar|ru)\/all$/.test(prevPath.current);

    if (prevPath.current !== currentPath) {
      if ((isCategoryView || isAllView) && wasCategoryOrAll) {
        setTimeout(() => {
          const filterEl = document.getElementById('category-filters');
          if (filterEl) {
            const y = filterEl.getBoundingClientRect().top + window.scrollY - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
          }
        }, 10);
      } else if (isCategoryView && !wasCategoryOrAll) {
        setTimeout(() => {
          const filterEl = document.getElementById('category-filters');
          if (filterEl) {
            const y = filterEl.getBoundingClientRect().top + window.scrollY - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
          }
        }, 100);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    // Track Virtual Pageview in GA4 and GTM on route change
    trackPageView(currentPath + location.search, document.title, pathLang);

    prevPath.current = currentPath;
    setIsMobileMenuOpen(false);
  }, [location.pathname, location.search, lang, setLang, navigate]);

  const navLinks = [
    { id: 'finance', path: localizePath('/category/finance', lang), label: t.catFinance },
    { id: 'real-estate', path: localizePath('/category/real-estate', lang), label: t.catRealEstate },
    { id: 'health', path: localizePath('/category/health', lang), label: t.catHealth },
    { id: 'math', path: localizePath('/category/math', lang), label: t.catMath },
    { id: 'tech', path: localizePath('/category/tech', lang), label: t.catTech },
    { id: 'lifestyle', path: localizePath('/category/lifestyle', lang), label: t.catLifestyle },
    { id: 'all', path: localizePath('/all', lang), label: t.catAll },
  ];

  const historyLabels: Record<string, string> = {
    he: 'היסטוריית חישובים',
    en: 'Calculation History',
    es: 'Historial de Cálculos',
    fr: 'Historique des Calculs',
    ar: 'سجل الحسابات',
    ru: 'История расчетов',
  };
  const historyLabel = historyLabels[lang] || historyLabels.en;

  const searchParams = new URLSearchParams(location.search);
  const isEmbed = searchParams.get('embed') === 'true';
  const paramPrimary = searchParams.get('primary');
  const paramRadius = searchParams.get('radius');
  const paramTheme = searchParams.get('theme');

  useEffect(() => {
    if (isEmbed) {
      if (paramPrimary) {
        const hex = paramPrimary.startsWith('#') ? paramPrimary : `#${paramPrimary}`;
        document.documentElement.style.setProperty('--brand-primary', hex);
      }
      if (paramRadius) {
        document.documentElement.style.setProperty('--brand-radius', `${paramRadius}px`);
      }
      if (paramTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else if (paramTheme === 'light') {
        document.documentElement.classList.remove('dark');
      }
    }
    return () => {
      if (isEmbed) {
        document.documentElement.style.removeProperty('--brand-primary');
        document.documentElement.style.removeProperty('--brand-radius');
      }
    };
  }, [isEmbed, paramPrimary, paramRadius, paramTheme]);

  return (
    <ClickSpark sparkColor="rgba(0, 107, 91, 0.7)" sparkCount={7} sparkRadius={22} duration={350}>
      <div
        style={
          isEmbed && paramPrimary
            ? ({
                '--brand-primary': paramPrimary.startsWith('#') ? paramPrimary : `#${paramPrimary}`,
                '--brand-radius': paramRadius ? `${paramRadius}px` : undefined,
              } as React.CSSProperties)
            : undefined
        }
        className={`min-h-screen bg-surface-bg text-on-surface antialiased flex flex-col font-body-md ${t.dir === 'rtl' ? 'rtl' : 'ltr'} ${isEmbed ? 'is-embed-mode' : ''} ${paramTheme === 'dark' ? 'dark' : ''}`}
      >
        {/* TopNavBar */}
        {!isEmbed && (
          <nav className="bg-surface shadow-xs top-0 sticky z-50 border-b border-border-subtle">
            <div className="flex justify-between items-center gap-2 lg:gap-3 px-4 sm:px-margin-desktop py-3.5 w-full max-w-container-max mx-auto min-w-0">
              {/* Brand & Mobile Menu Toggle */}
              <div className="flex items-center gap-2.5 md:gap-3 shrink-0">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="md:hidden w-10 h-10 rounded-lg border border-border-subtle bg-surface-container-lowest flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                  aria-label="Toggle menu"
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true" translate="no">
                    {isMobileMenuOpen ? 'close' : 'menu'}
                  </span>
                </button>

                <Link
                  to={localizePath('/all', lang)}
                  className="font-headline-md text-headline-md font-bold text-primary hover:text-secondary transition-colors duration-200 cursor-pointer flex items-center whitespace-nowrap"
                >
                  <span>{t.title}</span>
                  <span className="text-secondary">.</span>
                </Link>
              </div>

              {/* Navigation Links (Desktop) */}
              <div className="hidden md:flex items-center gap-2.5 lg:gap-3.5 2xl:gap-5 min-w-0">
                {navLinks.map((link) => (
                  <Link
                    key={link.id}
                    to={link.path}
                    className="text-secondary hover:text-primary-container font-label-bold text-xs xl:text-[13px] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              {/* Trailing Action */}
              <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-2.5 shrink-0">
                {/* Search Bar */}
                <div className="hidden lg:block w-36 xl:w-44 2xl:w-56 shrink-0">
                  <SearchBar id="header-search-input-desktop" />
                </div>

                {/* PWA Install Action */}
                <PWAInstallButton />

                {/* Language Selector */}
                <select
                  value={lang}
                  onChange={(e) => {
                    const newLang = e.target.value as Language;
                    const stripped = stripLangPrefix(location.pathname);
                    const newPath = localizePath(stripped, newLang);
                    trackLanguageChange(lang, newLang);
                    setLang(newLang);
                    navigate(newPath + location.search);
                  }}
                  aria-label="Select Language"
                  className="bg-surface-container-lowest border border-border-subtle text-on-surface text-xs sm:text-sm rounded-lg px-2 py-2 max-w-[92px] cursor-pointer focus:outline-none focus:border-secondary transition-colors font-medium h-10 shrink-0"
                >
                  <option value="he">עברית</option>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                  <option value="ar">العربية</option>
                  <option value="ru">Русский</option>
                </select>

                {/* History Drawer Trigger (Desktop only) */}
                <button
                  type="button"
                  onClick={toggleDrawer}
                  aria-label={historyLabel}
                  title={historyLabel}
                  className="hidden lg:flex relative items-center justify-center w-10 h-10 rounded-lg border border-border-subtle bg-surface-container-lowest hover:bg-surface-container text-on-surface transition-all cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true" translate="no">history</span>
                  {recentCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-on-primary text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                      {recentCount > 9 ? '9+' : recentCount}
                    </span>
                  )}
                </button>

                {/* Suggest Button */}
                <Link
                  to={localizePath('/suggest', lang)}
                  aria-label={t.suggestionsTitle || 'Suggest a Feature'}
                  title={t.suggestionsTitle || 'Suggest a Feature'}
                  className="font-label-bold text-xs xl:text-[13px] bg-secondary text-on-secondary px-2.5 xl:px-3.5 py-2 rounded-lg hover:bg-on-secondary-container transition-all duration-200 active:scale-95 border border-[#005144] whitespace-nowrap hidden sm:flex items-center gap-1.5 h-10 shrink-0"
                >
                  <span className="material-symbols-outlined text-sm sm:text-base" aria-hidden="true" translate="no">add_circle</span>
                  <span className="hidden 2xl:inline">{t.suggestionsTitle || 'Suggest a Feature'}</span>
                  <span className="2xl:hidden">
                    {lang === 'he' ? 'הצעה' : lang === 'es' ? 'Sugerir' : lang === 'fr' ? 'Suggérer' : lang === 'ar' ? 'اقترح' : lang === 'ru' ? 'Идея' : 'Suggest'}
                  </span>
                </Link>
              </div>
            </div>

            {/* Mobile Search Bar */}
            <div className="lg:hidden px-4 pb-3 w-full max-w-container-max mx-auto flex items-center gap-2">
              <div className="flex-1">
                <SearchBar id="header-search-input-mobile" />
              </div>
              <button
                type="button"
                onClick={toggleDrawer}
                aria-label={historyLabel}
                className="relative flex items-center justify-center w-10 h-10 rounded-lg border border-border-subtle bg-surface-container-lowest hover:bg-surface-container text-on-surface transition-all cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true" translate="no">history</span>
                {recentCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-on-primary text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {recentCount > 9 ? '9+' : recentCount}
                  </span>
                )}
              </button>
            </div>

            {/* Mobile Dropdown Navigation */}
            {isMobileMenuOpen && (
              <div className="md:hidden border-t border-border-subtle bg-surface-container-lowest px-4 py-4 space-y-2 animate-fadeIn shadow-lg">
                <div className="grid grid-cols-1 gap-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.id}
                      to={link.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-container-low text-on-surface font-label-bold text-sm transition-colors"
                    >
                      <span>{link.label}</span>
                    </Link>
                  ))}
                  <Link
                    to={localizePath('/suggest', lang)}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-secondary text-on-secondary font-label-bold text-sm transition-colors mt-2"
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true" translate="no">add_circle</span>
                    <span>{t.suggestionsTitle || 'Suggest a Feature'}</span>
                  </Link>
                </div>
              </div>
            )}
          </nav>
        )}

        {/* Main Content */}
        <main id="main-content" className={`flex-grow w-full max-w-container-max mx-auto px-4 sm:px-margin-desktop py-6 sm:py-8 md:py-12 ${isEmbed ? 'pb-16' : ''}`}>
          <Suspense fallback={<SkeletonLoader />}>
            <Routes>
              {/* Default Unprefixed English Canonical Routes */}
              <Route path="/" element={<AllCalculators />} />
              <Route path="/all" element={<Navigate to="/" replace />} />
              <Route path="/category/:categoryId" element={<AllCalculators />} />
              <Route path="/mortgage-calculator" element={<MortgageCalculator />} />
              <Route path="/car-tco-calculator" element={<CarTcoCalculator />} />
              <Route path="/compound-interest" element={<CompoundInterest />} />
              <Route path="/percentage-finder" element={<PercentageFinder />} />
              <Route path="/unit-converter" element={<UnitConverter />} />
              <Route path="/bmi-calculator" element={<BmiCalculator />} />
              <Route path="/tip-calculator" element={<TipCalculator />} />
              <Route path="/salary-calculator" element={<SalaryCalculator />} />
              <Route path="/age-calculator" element={<AgeCalculator />} />
              <Route path="/calculators/:slug" element={<CalculatorWrapper />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/suggest" element={<SuggestFeature />} />
              <Route path="/widgets" element={<WidgetsHub />} />
              <Route path="/guides/:slug" element={<NicheGuidePage />} />

              {/* Legacy /en/* redirects to unprefixed English canonicals */}
              <Route path="/en" element={<Navigate to="/" replace />} />
              <Route path="/en/all" element={<Navigate to="/" replace />} />
              <Route path="/en/*" element={<EnRedirect />} />

              {/* Unprefixed legacy aliases */}
              <Route path="/percentage" element={<Navigate to="/percentage-finder" replace />} />
              <Route path="/percent" element={<Navigate to="/percentage-finder" replace />} />
              <Route path="/percentage-calculator" element={<Navigate to="/percentage-finder" replace />} />
              <Route path="/percent-finder" element={<Navigate to="/percentage-finder" replace />} />
              <Route path="/car-tco" element={<Navigate to="/car-tco-calculator" replace />} />
              <Route path="/tco-calculator" element={<Navigate to="/car-tco-calculator" replace />} />
              <Route path="/tco" element={<Navigate to="/car-tco-calculator" replace />} />
              <Route path="/retirement-planner" element={<Navigate to="/calculators/retirement-planner" replace />} />
              <Route path="/pension-calculator" element={<Navigate to="/calculators/retirement-planner" replace />} />
              <Route path="/pension" element={<Navigate to="/calculators/retirement-planner" replace />} />
              <Route path="/capital-gains-tax" element={<Navigate to="/calculators/capital-gains-tax" replace />} />
              <Route path="/capital-gains" element={<Navigate to="/calculators/capital-gains-tax" replace />} />
              <Route path="/car-finance-lease" element={<Navigate to="/calculators/car-finance-lease" replace />} />
              <Route path="/car-lease-vs-buy" element={<Navigate to="/calculators/car-finance-lease" replace />} />
              <Route path="/car-finance" element={<Navigate to="/calculators/car-finance-lease" replace />} />
              <Route path="/scientific-unit-engine" element={<Navigate to="/calculators/scientific-unit-engine" replace />} />
              <Route path="/scientific-units" element={<Navigate to="/calculators/scientific-unit-engine" replace />} />
              <Route path="/unit-engine" element={<Navigate to="/calculators/scientific-unit-engine" replace />} />
              <Route path="/pregnancy-calculator" element={<Navigate to="/calculators/pregnancy-calculator" replace />} />
              <Route path="/pregnancy" element={<Navigate to="/calculators/pregnancy-calculator" replace />} />
              <Route path="/due-date-calculator" element={<Navigate to="/calculators/pregnancy-calculator" replace />} />
              <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
              <Route path="/terms" element={<Navigate to="/terms-of-service" replace />} />
              <Route path="/about-us" element={<Navigate to="/about" replace />} />
              <Route path="/contact-us" element={<Navigate to="/contact" replace />} />

              {/* Non-Default Prefixed Languages (he, es, fr, ar, ru) */}
              <Route path="/he/*" element={<LocalizedRoutes />} />
              <Route path="/es/*" element={<LocalizedRoutes />} />
              <Route path="/fr/*" element={<LocalizedRoutes />} />
              <Route path="/ar/*" element={<LocalizedRoutes />} />
              <Route path="/ru/*" element={<LocalizedRoutes />} />

              {/* Root-level shorthand calculator slug resolution or 404 */}
              <Route path="/:slug" element={<SlugCanonicalOrNotFound />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          {!isEmbed && <ContextualActionCard calculatorPath={location.pathname} />}
        </main>

        {!isEmbed && <Footer />}
        <HistoryDrawer />
        <OfflineIndicator />

        {isEmbed && (
          <div className="fixed bottom-0 left-0 w-full bg-surface/95 backdrop-blur-xs border-t border-border-subtle py-2 px-4 flex items-center justify-between text-xs font-semibold z-50">
            <span className="text-on-surface-variant font-medium">GlobalCalc Pro</span>
            <a
              href={`https://globalcalcpro.com${location.pathname}`}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="text-secondary hover:underline flex items-center gap-1 font-bold"
            >
              <span>{lang === 'he' ? 'פתח במחשבון המלא' : lang === 'es' ? 'Calculadora completa' : lang === 'fr' ? 'Calculatrice complète' : lang === 'ar' ? 'الآلة الحاسبة الكاملة' : lang === 'ru' ? 'Открыть полный калькулятор' : 'Full Calculator'}</span>
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true" translate="no">open_in_new</span>
            </a>
          </div>
        )}
      </div>
    </ClickSpark>
  );
}

export default App;

function EnRedirect() {
  const location = useLocation();
  const target = getCanonicalRedirect(location.pathname, 'en') || stripLangPrefix(location.pathname);
  return <Navigate to={`${target}${location.search}`} replace />;
}

function LocalizedRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AllCalculators />} />
      <Route path="all" element={<AllCalculators />} />
      <Route path="category/:categoryId" element={<AllCalculators />} />
      <Route path="mortgage-calculator" element={<MortgageCalculator />} />
      <Route path="car-tco-calculator" element={<CarTcoCalculator />} />
      <Route path="car-tco" element={<Navigate to="../car-tco-calculator" replace />} />
      <Route path="tco-calculator" element={<Navigate to="../car-tco-calculator" replace />} />
      <Route path="tco" element={<Navigate to="../car-tco-calculator" replace />} />
      <Route path="compound-interest" element={<CompoundInterest />} />
      <Route path="percentage-finder" element={<PercentageFinder />} />

      {/* Aliases inside language prefix */}
      <Route path="percentage" element={<Navigate to="../percentage-finder" replace />} />
      <Route path="percent" element={<Navigate to="../percentage-finder" replace />} />
      <Route path="percentage-calculator" element={<Navigate to="../percentage-finder" replace />} />
      <Route path="percent-finder" element={<Navigate to="../percentage-finder" replace />} />

      <Route path="unit-converter" element={<UnitConverter />} />
      <Route path="bmi-calculator" element={<BmiCalculator />} />
      <Route path="tip-calculator" element={<TipCalculator />} />
      <Route path="salary-calculator" element={<SalaryCalculator />} />
      <Route path="age-calculator" element={<AgeCalculator />} />
      <Route path="calculators/:slug" element={<CalculatorWrapper />} />
      <Route path="contact" element={<ContactUs />} />
      <Route path="contact-us" element={<Navigate to="../contact" replace />} />
      <Route path="privacy-policy" element={<PrivacyPolicy />} />
      <Route path="privacy" element={<Navigate to="../privacy-policy" replace />} />
      <Route path="terms-of-service" element={<TermsOfService />} />
      <Route path="terms" element={<Navigate to="../terms-of-service" replace />} />
      <Route path="about" element={<AboutUs />} />
      <Route path="about-us" element={<Navigate to="../about" replace />} />
      <Route path="suggest" element={<SuggestFeature />} />
      <Route path="widgets" element={<WidgetsHub />} />
      <Route path="guides/:slug" element={<NicheGuidePage />} />
      <Route path=":slug" element={<SlugCanonicalOrNotFound isNested />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function SlugCanonicalOrNotFound({ isNested = false }: { isNested?: boolean }) {
  const { slug } = useParams<{ slug: string }>();
  const clean = slug ? slug.toLowerCase() : '';
  const knownDynamic = [
    'mortgage-affordability', 'refinance', 'auto-loan', 'rent-vs-buy', 'vat', 'margin',
    'freelance-net-income', 'break-even', 'cap-rate', 'roi', 'inflation', 'goal-savings',
    'credit-card-payoff', 'debt-snowball', 'severance-pay', 'currency-converter', 'bmr',
    'water-intake', 'sleep-calculator', 'bill-splitter', 'cooking-timer', 'date-difference',
    'download-time', 'fuel-split', 'peltier-cooling', 'stock-options-rsu',
    'purchase-appreciation-tax', 'employer-cost', 'z-score', 'linear-regression',
    'quadratic-equation', 'linear-system', 'base-converter', 'bitwise-calculator',
    'triangle-solver', 'circle-sector', 'matrix-calculator', 'complex-numbers',
    'pregnancy-calculator', 'retirement-planner', 'capital-gains-tax', 'car-finance-lease',
    'scientific-unit-engine', 'purchasing-power', 'household-budget',
    'material-cutting-optimizer', 'packing-3d-planner', 'print-label-layout',
    'list-deduplicator', 'text-diff-tool', 'textrank-summarizer',
    'multi-stop-route-planner', 'dependency-topo-planner', 'image-palette-extractor',
    'image-compressor-resizer', 'fft-instrument-tuner', 'shift-roster-scheduler',
    'puzzle-worksheet-generator', 'qr-poster-studio', 'tire-size-comparator',
    'air-fryer-converter', 'ac-btu-estimator',
    'sqlite-csv-explorer', 'data-recipe-studio', 'jwt-decoder', 'hash-encoding-lab',
    'demo-canvas-studio', 'sun-moon-calculator', 'investment-metrics', 'fitness-macros', 'color-contrast',
    'pdf-toolkit', 'phone-formatter', 'readability-analyzer', 'timezone-meeting-planner',
    'geo-area-distance', 'flight-distance-calculator', 'lunar-zodiac-calendar', 'image-ocr-reader',
  ];
  if (knownDynamic.includes(clean)) {
    return <Navigate to={isNested ? `../calculators/${clean}` : `/calculators/${clean}`} replace />;
  }
  return <NotFound />;
}
