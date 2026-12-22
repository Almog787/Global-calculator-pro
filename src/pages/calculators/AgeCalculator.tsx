import { useEffect, useState } from 'react';
import { useUrlState } from '../../hooks/useUrlState';
import { useRecordCalculation } from '../../hooks/useRecordCalculation';
import { useHistory } from '../../contexts/HistoryContext';
import SEO from '../../components/SEO';
import { useI18n } from '../../contexts/i18n';
import Breadcrumbs from '../../components/Breadcrumbs';
import RelatedCalculators from '../../components/RelatedCalculators';
import ShareActions from '../../components/ShareActions';
import FAQ from '../../components/FAQ';
import DisclaimerNotice from '../../components/DisclaimerNotice';
import CalculatorCapabilities from '../../components/CalculatorCapabilities';
import ExpertReviewBox from '../../components/ExpertReviewBox';
import CalculatorComparison from '../../components/CalculatorComparison';
import CalculatorBenchmarkCard from '../../components/CalculatorBenchmarkCard';

export default function AgeCalculator() {
  const { t, lang, guides } = useI18n();
  const { recordCalculation } = useHistory();
  const guide = guides['age'] || { guideTitle: 'Guide & Formulas', guideDesc: 'Comprehensive calculation breakdown and FAQs.', faq: [] };
  const defaultDob = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 30);
    return d.toISOString().split('T')[0];
  })();
  const [dob, setDob] = useUrlState<string>('dob', defaultDob);
  
  const [age, setAge] = useState({ years: 0, months: 0, days: 0 });

  useEffect(() => {
    if (!dob) return;

    const parts = dob.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
      setAge({ years: 0, months: 0, days: 0 });
      return;
    }
    const [bYear, bMonth, bDay] = parts;
    const birthDate = new Date(bYear, bMonth - 1, bDay);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (
      isNaN(birthDate.getTime()) ||
      birthDate.getFullYear() !== bYear ||
      birthDate.getMonth() !== bMonth - 1 ||
      birthDate.getDate() !== bDay ||
      birthDate > today
    ) {
      setAge({ years: 0, months: 0, days: 0 });
      return;
    }

    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
      months--;
      const daysInPrevMonth = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
      const clampedBirthDay = Math.min(birthDate.getDate(), daysInPrevMonth);
      days = daysInPrevMonth - clampedBirthDay + today.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    setAge({ years, months, days });
  }, [dob]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'calculate', {
          event_category: 'Age Calculator',
          dob
        });
      }
    }, 2000);
    return () => clearTimeout(handler);
  }, [dob]);

  const historyEntry = dob
    ? {
        calculatorId: 'age',
        title: {
          en: 'Age Calculator',
          he: 'מחשבון גיל',
          es: 'Calculadora de Edad',
          fr: 'Calculateur d\'Âge',
          ar: 'حاسبة العمر',
          ru: 'Калькулятор возраста',
        },
        summary: {
          en: `Date of birth: ${dob}`,
          he: `תאריך לידה: ${dob}`,
          es: `Fecha de nacimiento: ${dob}`,
          fr: `Date de naissance : ${dob}`,
          ar: `تاريخ الميلاد: ${dob}`,
          ru: `Дата рождения: ${dob}`,
        },
        result: {
          en: `${age.years}y ${age.months}m ${age.days}d`,
          he: `${age.years} שנים, ${age.months} חודשים, ${age.days} ימים`,
          es: `${age.years} años, ${age.months} meses, ${age.days} días`,
          fr: `${age.years} ans, ${age.months} mois, ${age.days} jours`,
          ar: `${age.years} سنة، ${age.months} شهر، ${age.days} يوم`,
          ru: `${age.years} г., ${age.months} мес., ${age.days} дн.`,
        },
        path: `/${lang}/age-calculator?dob=${encodeURIComponent(dob)}`,
        badge: `${age.years}Y`,
      }
    : null;

  useRecordCalculation(historyEntry);

  const handleSaveHistory = () => {
    if (historyEntry) recordCalculation(historyEntry);
  };

  return (
    <div className="w-full">
      <Breadcrumbs items={[{ label: t.catLifestyle || 'Lifestyle', path: `/${lang}/category/lifestyle` }, { label: t.ageTitle }]} />
      <div className="w-full h-full flex flex-col lg:flex-row gap-8 items-start relative">
      
      <SEO
        title={t.ageTitle}
        description={t.ageDesc}
        canonicalUrl={`/${lang}/age-calculator`}
        type="SoftwareApplication"
        applicationCategory="UtilitiesApplication"
      />
      
      {/* Input Form */}
      <div className="flex-1 w-full bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-stone-200 flex flex-col">
        <div className="mb-10">
          
        <h1 className="text-2xl md:text-3xl font-black text-stone-900 tracking-tight mb-3">{t.ageTitle}</h1>
        <p className="text-stone-500 font-medium text-[15px] leading-relaxed max-w-sm">{t.ageExplanation}</p>
      
        </div>
        <div className="flex-1 flex flex-col justify-between">
          <div className="space-y-8">
            
          <div className="group">
<label className="text-xs tracking-wider uppercase font-bold text-stone-500 mb-1 block group-focus-within:text-blue-600 transition-colors">{t.dateOfBirth}</label>
            <input type="date" value={dob} onChange={e => setDob(e.target.value)} className="w-full bg-transparent border-0 border-b-2 border-stone-200 px-0 py-2 text-3xl md:text-4xl font-bold text-stone-900 focus:ring-0 focus:border-blue-600 transition-colors" />
          </div>
        
          </div>
        </div>
      </div>
      
      {/* Sticky Results Dashboard */}
      <div className="w-full lg:w-[420px] shrink-0 lg:sticky lg:top-24 bg-stone-900 rounded-3xl p-8 shadow-2xl border border-stone-800 text-white flex flex-col">
          
          <div className="mb-6">
            <span className="text-xs tracking-wider uppercase font-bold text-stone-400 block mb-4">{t.exactAge}</span>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <div className="text-4xl md:text-5xl font-headline font-bold text-white tracking-tight mb-1" dir="ltr">{age.years}</div>
                <div className="text-sm font-medium text-stone-400 uppercase tracking-wider">{t.yearsOld}</div>
              </div>
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <div className="text-4xl md:text-5xl font-headline font-bold text-white tracking-tight mb-1" dir="ltr">{age.months}</div>
                <div className="text-sm font-medium text-stone-400 uppercase tracking-wider">{t.monthsOld}</div>
              </div>
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <div className="text-4xl md:text-5xl font-headline font-bold text-white tracking-tight mb-1" dir="ltr">{age.days}</div>
                <div className="text-sm font-medium text-stone-400 uppercase tracking-wider">{t.daysOld}</div>
              </div>
            </div>

            <div className="pt-4 mt-6 border-t border-white/10">
              <ShareActions
                calculatorTitle={t.ageTitle}
                calculatorPath="/age-calculator"
                onSaveHistory={handleSaveHistory}
              />
            </div>
          </div>
        
      </div>
    </div>

      {/* SEO EDUCATIONAL GUIDE & FORMULA BREAKDOWN */}
      <section className="w-full bg-white rounded-2xl p-6 sm:p-8 md:p-10 shadow-xs border border-stone-200 mt-8 mb-8 space-y-8">
        <div className="border-b border-stone-200 pb-6">
          <h2 className="text-2xl sm:text-3xl font-headline font-bold text-stone-900 tracking-tight mb-3">
            {guide.guideTitle}
          </h2>
          <p className="text-stone-600 leading-relaxed text-sm sm:text-base">
            {guide.guideDesc}
          </p>
        </div>

        {guide.formulaHeading && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-orange-100 text-orange-700 text-xs font-bold">1</span>
              {guide.formulaHeading}
            </h3>
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 font-mono text-xs sm:text-sm text-stone-800 space-y-2">
              {guide.formulaLines?.map((line: string, idx: number) => (
                <div key={idx}>{line}</div>
              ))}
            </div>
          </div>
        )}
      </section>

      <CalculatorBenchmarkCard guideKey="age" calcId="age" />

      <CalculatorCapabilities calcId="age" />

      <ExpertReviewBox category="lifestyle" className="max-w-4xl mx-auto mt-8" />

      <CalculatorComparison calcId="age" />

      {/* General Estimation Disclaimer */}
      <DisclaimerNotice type="general" className="mt-8 mb-6" />

      <FAQ items={guide.faq} />

      <RelatedCalculators currentId="age" />
    </div>
  );
}
