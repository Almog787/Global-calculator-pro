import { useState } from 'react';
import {
  calculateAllFormulas,
  calculateBMI,
  calculateBodyFat,
  calculateCaloriesBurned,
  calculateIdealWeight,
  calculateMacros,
  calculateTDEE,
  getAvailableActivities,
  type ActivityLevel,
  type Gender,
  type MacroPreset,
} from '@finegym/fitness-calc';
import { Dumbbell, Flame, Activity } from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import { localizePath } from '../../lib/seo/routesMetadata';
import SEO from '../../components/SEO';
import Breadcrumbs from '../../components/Breadcrumbs';
import ShareActions from '../../components/ShareActions';
import RelatedCalculators from '../../components/RelatedCalculators';
import { exportTableReportToPdf } from '../../lib/export/pdfExport';

const ACTIVITIES = Object.entries(getAvailableActivities()).sort((a, b) => a[0].localeCompare(b[0]));

const dict = {
  en: {
    cat: 'Health',
    title: 'Fitness Macros, Body Fat (US Navy) & 1RM Calculator',
    subtitle: 'All-in-one TDEE, Keto/Balanced macros, body composition, 1RM strength (7 formulas), and MET calorie burn.',
    desc: 'Calculate daily macros (balanced, keto, high protein, zone), TDEE, US Navy body fat percentage, ideal weight, 7-formula 1RM strength max, and MET workout calories.',
    tabs: { macros: 'TDEE & Macros', bodyfat: 'Body Fat & Ideal Weight', strength: '1RM & Activity Burn' },
    gender: 'Gender', male: 'Male', female: 'Female',
    weight: 'Weight (kg)', height: 'Height (cm)', age: 'Age',
    activity: 'Activity Level', preset: 'Macro Diet Preset',
    waist: 'Waist (cm)', neck: 'Neck (cm)', hip: 'Hip (cm)',
    tdee: 'Daily Maintenance (TDEE)', bmi: 'BMI',
    maintenance: 'Maintenance', cutting: 'Cutting', bulking: 'Bulking',
    protein: 'Protein', carbs: 'Carbs', fat: 'Fat',
    bodyFatPct: 'Body Fat % (US Navy)', fatMass: 'Fat Mass', leanMass: 'Lean Body Mass',
    idealAvg: 'Ideal Weight (4-Formula Avg)',
    liftWeight: 'Lift Weight (kg)', reps: 'Repetitions',
    oneRmTitle: 'Estimated 1RM (7 Formulas)',
    burnTitle: 'Activity Calorie Burn (MET)',
    activityType: 'Activity', duration: 'Duration (min)', burned: 'Calories Burned',
  },
  he: {
    cat: 'בריאות',
    title: 'מחשבון מאקרו, קיטו, אחוזי שומן (US Navy) ו-1RM',
    subtitle: 'חישוב TDEE, חלוקת חלבון/פחמימה/שומן, אחוז שומן לפי היקפים, משקל מרבי לחזרה אחת (7 נוסחאות) ושריפת קלוריות.',
    desc: 'חשב TDEE, מאקרונוטריאנטים (מאוזן, קיטו, עתיר חלבון, Zone), אחוזי שומן בשיטת US Navy, משקל אידיאלי, 1RM לפי 7 נוסחאות וקלוריות לפי MET.',
    tabs: { macros: 'TDEE ומאקרו / קיטו', bodyfat: 'אחוזי שומן ומשקל אידיאלי', strength: 'כוח 1RM ושריפת קלוריות' },
    gender: 'מגדר', male: 'גבר', female: 'אישה',
    weight: 'משקל (ק"ג)', height: 'גובה (ס"מ)', age: 'גיל',
    activity: 'רמת פעילות', preset: 'תוכנית מאקרו',
    waist: 'היקף מותניים (ס"מ)', neck: 'היקף צוואר (ס"מ)', hip: 'היקף ירכיים (ס"מ)',
    tdee: 'צריכה יומית לשמירה (TDEE)', bmi: 'BMI',
    maintenance: 'שמירה', cutting: 'חיטוב', bulking: 'עלייה במסה',
    protein: 'חלבון', carbs: 'פחמימות', fat: 'שומן',
    bodyFatPct: 'אחוזי שומן (US Navy)', fatMass: 'מסת שומן', leanMass: 'מסת גוף רזה',
    idealAvg: 'משקל אידיאלי (ממוצע 4 נוסחאות)',
    liftWeight: 'משקל הרמה (ק"ג)', reps: 'חזרות',
    oneRmTitle: 'הערכת 1RM לפי 7 נוסחאות',
    burnTitle: 'שריפת קלוריות בפעילות (MET)',
    activityType: 'סוג פעילות', duration: 'משך (דקות)', burned: 'קלוריות שנשרפו',
  },
  es: {
    cat: 'Salud',
    title: 'Calculadora de Macros, Grasa Corporal (US Navy) y 1RM',
    subtitle: 'TDEE, dieta keto/equilibrada, porcentaje de grasa corporal, fuerza máxima 1RM y gasto calórico MET.',
    desc: 'Calcula macros diarios, TDEE, grasa corporal método US Navy, peso ideal, 1RM con 7 fórmulas y calorías quemadas por actividad.',
    tabs: { macros: 'TDEE y Macros', bodyfat: 'Grasa y Peso Ideal', strength: '1RM y Calorías MET' },
    gender: 'Género', male: 'Hombre', female: 'Mujer',
    weight: 'Peso (kg)', height: 'Altura (cm)', age: 'Edad',
    activity: 'Actividad', preset: 'Preset de macros',
    waist: 'Cintura (cm)', neck: 'Cuello (cm)', hip: 'Cadera (cm)',
    tdee: 'Mantenimiento Diario (TDEE)', bmi: 'IMC',
    maintenance: 'Mantenimiento', cutting: 'Definición', bulking: 'Volumen',
    protein: 'Proteína', carbs: 'Carbos', fat: 'Grasa',
    bodyFatPct: '% Grasa Corporal (US Navy)', fatMass: 'Masa grasa', leanMass: 'Masa magra',
    idealAvg: 'Peso ideal (promedio 4 fórmulas)',
    liftWeight: 'Peso levantado (kg)', reps: 'Repeticiones',
    oneRmTitle: '1RM estimado (7 fórmulas)',
    burnTitle: 'Quema calórica (MET)',
    activityType: 'Actividad', duration: 'Duración (min)', burned: 'Calorías quemadas',
  },
  fr: {
    cat: 'Santé',
    title: 'Calculateur Macros, Masse Grasse (US Navy) & 1RM',
    subtitle: 'TDEE, répartition keto/équilibrée, masse grasse US Navy, force 1RM (7 formules) et calories MET.',
    desc: 'Calculez vos macros, TDEE, taux de masse grasse US Navy, poids idéal, 1RM (7 formules) et calories brûlées.',
    tabs: { macros: 'TDEE & Macros', bodyfat: 'Masse grasse & Poids idéal', strength: '1RM & Calories MET' },
    gender: 'Sexe', male: 'Homme', female: 'Femme',
    weight: 'Poids (kg)', height: 'Taille (cm)', age: 'Âge',
    activity: 'Niveau d’activité', preset: 'Profil de macros',
    waist: 'Taille (cm)', neck: 'Cou (cm)', hip: 'Hanches (cm)',
    tdee: 'Maintien quotidien (TDEE)', bmi: 'IMC',
    maintenance: 'Maintien', cutting: 'Sèche', bulking: 'Prise de masse',
    protein: 'Protéines', carbs: 'Glucides', fat: 'Lipides',
    bodyFatPct: '% Masse Grasse (US Navy)', fatMass: 'Masse grasse', leanMass: 'Masse maigre',
    idealAvg: 'Poids idéal (moyenne 4 formules)',
    liftWeight: 'Charge (kg)', reps: 'Répétitions',
    oneRmTitle: '1RM estimé (7 formules)',
    burnTitle: 'Calories brûlées (MET)',
    activityType: 'Activité', duration: 'Durée (min)', burned: 'Calories brûlées',
  },
  ar: {
    cat: 'الصحة',
    title: 'حاسبة الماكروز ونسبة الدهون (US Navy) وأقصى تكرار 1RM',
    subtitle: 'احسب TDEE والماكروز (كيتو/متوازن) ونسبة دهون الجسم وأقصى وزن لتكرار واحد وحرق السعرات.',
    desc: 'حاسبة شاملة للسعرات اليومية TDEE والماكروز ونسبة الدهون بطريقة US Navy والوزن المثالي و1RM بـ7 معادلات وحرق السعرات.',
    tabs: { macros: 'TDEE والماكروز', bodyfat: 'الدهون والوزن المثالي', strength: '1RM وحرق السعرات' },
    gender: 'الجنس', male: 'ذكر', female: 'أنثى',
    weight: 'الوزن (كجم)', height: 'الطول (سم)', age: 'العمر',
    activity: 'مستوى النشاط', preset: 'خطة الماكروز',
    waist: 'الخصر (سم)', neck: 'الرقبة (سم)', hip: 'الأرداف (سم)',
    tdee: 'الاحتياج اليومي (TDEE)', bmi: 'مؤشر كتلة الجسم',
    maintenance: 'تثبيت', cutting: 'تنشيف', bulking: 'تضخيم',
    protein: 'بروتين', carbs: 'كربوهيدرات', fat: 'دهون',
    bodyFatPct: 'نسبة الدهون (US Navy)', fatMass: 'كتلة الدهون', leanMass: 'الكتلة العضلية',
    idealAvg: 'الوزن المثالي (متوسط 4 معادلات)',
    liftWeight: 'الوزن المرفوع (كجم)', reps: 'التكرارات',
    oneRmTitle: 'تقدير 1RM (7 معادلات)',
    burnTitle: 'حرق السعرات (MET)',
    activityType: 'النشاط', duration: 'المدة (دقيقة)', burned: 'السعرات المحروقة',
  },
  ru: {
    cat: 'Здоровье',
    title: 'Калькулятор макросов, процента жира (US Navy) и 1RM',
    subtitle: 'TDEE, кето/сбалансированные макросы, состав тела, силовой максимум 1RM (7 формул) и расход калорий MET.',
    desc: 'Рассчитайте дневные макросы, TDEE, процент жира по методу US Navy, идеальный вес, 1RM по 7 формулам и расход калорий по активности.',
    tabs: { macros: 'TDEE и макросы', bodyfat: 'Жир и идеальный вес', strength: '1RM и калории MET' },
    gender: 'Пол', male: 'Мужской', female: 'Женский',
    weight: 'Вес (кг)', height: 'Рост (см)', age: 'Возраст',
    activity: 'Активность', preset: 'Профиль макросов',
    waist: 'Талия (см)', neck: 'Шея (см)', hip: 'Бёдра (см)',
    tdee: 'Норма поддержания (TDEE)', bmi: 'ИМТ',
    maintenance: 'Поддержание', cutting: 'Сушка', bulking: 'Набор массы',
    protein: 'Белки', carbs: 'Углеводы', fat: 'Жиры',
    bodyFatPct: '% жира (US Navy)', fatMass: 'Жировая масса', leanMass: 'Сухая масса',
    idealAvg: 'Идеальный вес (среднее 4 формул)',
    liftWeight: 'Рабочий вес (кг)', reps: 'Повторения',
    oneRmTitle: 'Расчёт 1RM (7 формул)',
    burnTitle: 'Расход калорий (MET)',
    activityType: 'Активность', duration: 'Длительность (мин)', burned: 'Сожжено калорий',
  },
};

const ACTIVITY_OPTIONS: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active', 'extra_active'];
const PRESET_OPTIONS: MacroPreset[] = ['balanced', 'keto', 'high_protein', 'low_carb', 'high_carb', 'zone'];

export default function FitnessMacros() {
  const { lang } = useI18n();
  const t = dict[lang as keyof typeof dict] || dict.en;

  const [tab, setTab] = useState<'macros' | 'bodyfat' | 'strength'>('macros');
  const [gender, setGender] = useState<Gender>('male');
  const [weightKg, setWeightKg] = useState<number>(78);
  const [heightCm, setHeightCm] = useState<number>(178);
  const [age, setAge] = useState<number>(30);
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [preset, setPreset] = useState<MacroPreset>('balanced');
  const [waistCm, setWaistCm] = useState<number>(84);
  const [neckCm, setNeckCm] = useState<number>(38);
  const [hipCm, setHipCm] = useState<number>(96);
  const [liftWeight, setLiftWeight] = useState<number>(100);
  const [reps, setReps] = useState<number>(5);
  const [selectedActivity, setSelectedActivity] = useState<string>(ACTIVITIES[0]?.[0] || 'running');
  const [durationMin, setDurationMin] = useState<number>(45);

  const bmiRes = calculateBMI(Math.max(20, weightKg), Math.max(80, heightCm));
  const tdeeRes = calculateTDEE(Math.max(20, weightKg), Math.max(80, heightCm), Math.max(10, age), gender, activity);
  const macrosRes = calculateMacros(Math.max(20, weightKg), Math.max(80, heightCm), Math.max(10, age), gender, activity, preset);
  const idealRes = calculateIdealWeight(Math.max(80, heightCm), gender);
  const bodyFatRes = (() => {
    try {
      return calculateBodyFat(gender, Math.max(20, weightKg), {
        waistCm: Math.max(40, waistCm),
        neckCm: Math.max(20, neckCm),
        heightCm: Math.max(80, heightCm),
        hipCm: gender === 'female' ? Math.max(50, hipCm) : undefined,
      });
    } catch {
      return null;
    }
  })();

  const allOneRm = (() => {
    try {
      return calculateAllFormulas(Math.max(1, liftWeight), Math.max(1, Math.min(20, reps)));
    } catch {
      return null;
    }
  })();

  const burnRes = (() => {
    try {
      return calculateCaloriesBurned(Math.max(20, weightKg), Math.max(1, durationMin), selectedActivity);
    } catch {
      return null;
    }
  })();

  const handleExportPdf = async () => {
    await exportTableReportToPdf({
      filename: 'fitness-macros-report.pdf',
      title: 'Fitness Macros, Body Fat & 1RM Report',
      subtitle: 'Generated locally by GlobalCalc Pro',
      summaryRows: [
        { label: 'TDEE', value: `${Math.round(tdeeRes.tdee)} kcal/day` },
        { label: 'BMI', value: bmiRes.bmi.toFixed(1) },
        { label: 'Ideal Weight (Avg)', value: `${idealRes.average.toFixed(1)} kg` },
        { label: 'Body Fat %', value: bodyFatRes ? `${bodyFatRes.bodyFatPercentage.toFixed(1)}%` : 'N/A' },
      ],
      tableHead: ['Goal', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)'],
      tableRows: [
        ['Maintenance', Math.round(macrosRes.maintenance.calories), Math.round(macrosRes.maintenance.protein), Math.round(macrosRes.maintenance.carbs), Math.round(macrosRes.maintenance.fat)],
        ['Cutting', Math.round(macrosRes.cutting.calories), Math.round(macrosRes.cutting.protein), Math.round(macrosRes.cutting.carbs), Math.round(macrosRes.cutting.fat)],
        ['Bulking', Math.round(macrosRes.bulking.calories), Math.round(macrosRes.bulking.protein), Math.round(macrosRes.bulking.carbs), Math.round(macrosRes.bulking.fat)],
      ],
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <SEO
        title={t.title}
        description={t.desc}
        canonicalUrl={localizePath('/calculators/fitness-macros', lang)}
        applicationCategory="HealthApplication"
      />
      <Breadcrumbs
        items={[
          { label: t.cat, path: localizePath('/category/health', lang) },
          { label: t.title },
        ]}
      />

      <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-sm flex items-center gap-4">
        <div className="w-14 h-14 bg-rose-100 dark:bg-rose-900/30 rounded-2xl flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
          <Dumbbell className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">{t.title}</h1>
          <p className="text-on-surface-variant mt-1 text-sm sm:text-base">{t.subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 bg-surface-container-low p-1.5 rounded-2xl border border-border-subtle">
        {([
          { id: 'macros', icon: Flame, label: t.tabs.macros },
          { id: 'bodyfat', icon: Activity, label: t.tabs.bodyfat },
          { id: 'strength', icon: Dumbbell, label: t.tabs.strength },
        ] as const).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${active ? 'bg-rose-600 text-white shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'macros' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="grid grid-cols-2 gap-2">
              {(['male', 'female'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`py-2 rounded-xl text-sm font-bold ${gender === g ? 'bg-rose-600 text-white' : 'bg-surface-container-low border border-border-subtle text-on-surface-variant'}`}
                >
                  {g === 'male' ? t.male : t.female}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.weight}</label>
                <input type="number" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-sm font-bold text-on-surface" />
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.height}</label>
                <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-sm font-bold text-on-surface" />
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.age}</label>
                <input type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-sm font-bold text-on-surface" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.activity}</label>
              <select value={activity} onChange={(e) => setActivity(e.target.value as ActivityLevel)} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-sm font-medium text-on-surface">
                {ACTIVITY_OPTIONS.map((a) => (
                  <option key={a} value={a}>{a.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.preset}</label>
              <select value={preset} onChange={(e) => setPreset(e.target.value as MacroPreset)} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-sm font-medium text-on-surface">
                {PRESET_OPTIONS.map((p) => (
                  <option key={p} value={p}>{p.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl p-4">
                <div className="text-xs text-on-surface-variant">{t.tdee}</div>
                <div className="text-3xl font-bold font-mono text-rose-700 dark:text-rose-300">{Math.round(tdeeRes.tdee)} kcal</div>
              </div>
              <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
                <div className="text-xs text-on-surface-variant">{t.bmi}</div>
                <div className="text-3xl font-bold font-mono text-on-surface">{bmiRes.bmi.toFixed(1)}</div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {([
                { label: t.cutting, data: macrosRes.cutting },
                { label: t.maintenance, data: macrosRes.maintenance },
                { label: t.bulking, data: macrosRes.bulking },
              ] as const).map((g) => (
                <div key={g.label} className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 space-y-2">
                  <div className="font-bold text-on-surface text-sm">{g.label}</div>
                  <div className="text-xl font-bold font-mono text-rose-600 dark:text-rose-400">{Math.round(g.data.calories)} kcal</div>
                  <div className="text-xs space-y-1 text-on-surface-variant font-mono">
                    <div>{t.protein}: {Math.round(g.data.protein)}g</div>
                    <div>{t.carbs}: {Math.round(g.data.carbs)}g</div>
                    <div>{t.fat}: {Math.round(g.data.fat)}g</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'bodyfat' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.waist}</label>
              <input type="number" value={waistCm} onChange={(e) => setWaistCm(Number(e.target.value))} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3.5 py-2 text-base font-bold text-on-surface" />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.neck}</label>
              <input type="number" value={neckCm} onChange={(e) => setNeckCm(Number(e.target.value))} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3.5 py-2 text-base font-bold text-on-surface" />
            </div>
            {gender === 'female' && (
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.hip}</label>
                <input type="number" value={hipCm} onChange={(e) => setHipCm(Number(e.target.value))} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3.5 py-2 text-base font-bold text-on-surface" />
              </div>
            )}
          </div>
          <div className="space-y-3">
            {bodyFatRes && (
              <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl p-5">
                <div className="text-xs text-on-surface-variant">{t.bodyFatPct}</div>
                <div className="text-3xl font-bold font-mono text-rose-700 dark:text-rose-300 mt-1">{bodyFatRes.bodyFatPercentage.toFixed(1)}%</div>
                <div className="text-xs text-on-surface-variant mt-2 font-mono">
                  {t.fatMass}: {bodyFatRes.fatMass.toFixed(1)} kg · {t.leanMass}: {bodyFatRes.leanMass.toFixed(1)} kg
                </div>
              </div>
            )}
            <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-5 space-y-2">
              <div className="text-xs text-on-surface-variant">{t.idealAvg}</div>
              <div className="text-2xl font-bold font-mono text-on-surface">{idealRes.average.toFixed(1)} kg</div>
              <div className="grid grid-cols-2 gap-1.5 text-xs font-mono text-on-surface-variant">
                <div>Robinson: {idealRes.robinson.toFixed(1)} kg</div>
                <div>Miller: {idealRes.miller.toFixed(1)} kg</div>
                <div>Devine: {idealRes.devine.toFixed(1)} kg</div>
                <div>Hamwi: {idealRes.hamwi.toFixed(1)} kg</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'strength' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-on-surface">{t.oneRmTitle}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.liftWeight}</label>
                <input type="number" value={liftWeight} onChange={(e) => setLiftWeight(Number(e.target.value))} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-base font-bold text-on-surface" />
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.reps}</label>
                <input type="number" min="1" max="20" value={reps} onChange={(e) => setReps(Number(e.target.value))} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-base font-bold text-on-surface" />
              </div>
            </div>
            {allOneRm && (
              <div className="grid grid-cols-2 gap-2 pt-2">
                {Object.entries(allOneRm).map(([formula, val]) => (
                  <div key={formula} className="bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                    <span className="capitalize font-medium text-on-surface-variant">{formula}</span>
                    <span className="font-bold font-mono text-on-surface">{val.toFixed(1)} kg</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-surface-container-lowest border border-border-subtle rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-on-surface">{t.burnTitle}</h2>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.activityType}</label>
              <select value={selectedActivity} onChange={(e) => setSelectedActivity(e.target.value)} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-sm font-medium text-on-surface">
                {ACTIVITIES.map(([name, met]) => (
                  <option key={name} value={name}>{name.replace(/_/g, ' ')} ({met} MET)</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">{t.duration}</label>
              <input type="number" min="1" value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} className="w-full bg-surface-container-low border border-border-subtle rounded-xl px-3 py-2 text-base font-bold text-on-surface" />
            </div>
            {burnRes && (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4">
                <div className="text-xs text-on-surface-variant">{t.burned}</div>
                <div className="text-3xl font-bold font-mono text-amber-700 dark:text-amber-300 mt-1">{Math.round(burnRes.totalCalories)} kcal</div>
                <div className="text-xs text-on-surface-variant font-mono mt-1">{burnRes.caloriesPerMinute.toFixed(1)} kcal/min</div>
              </div>
            )}
          </div>
        </div>
      )}

      <ShareActions calculatorTitle={t.title} calculatorPath="/calculators/fitness-macros" onExportPdf={handleExportPdf} />
      <RelatedCalculators currentId="/calculators/fitness-macros" />
    </div>
  );
}
