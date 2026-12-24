import { useState } from 'react';
import { Sun, Sunrise, Sunset, Moon, Compass, Camera } from 'lucide-react';
import { useI18n, type Language } from '../../contexts/i18n';
import { useUrlState } from '../../hooks/useUrlState';
import {
  PRESET_CITIES,
  computeSunMoonSnapshot,
  formatTimeInZone,
  getDefaultCityForLang,
  type MoonPhaseKey,
} from '../../lib/suncalcEngine';
import { exportTableReportToPdf } from '../../lib/export/pdfExport';
import ShareActions from '../../components/ShareActions';

const moonPhaseLabels: Record<Language, Record<MoonPhaseKey, string>> = {
  en: { new: 'New Moon', 'waxing-crescent': 'Waxing Crescent', 'first-quarter': 'First Quarter', 'waxing-gibbous': 'Waxing Gibbous', full: 'Full Moon', 'waning-gibbous': 'Waning Gibbous', 'last-quarter': 'Last Quarter', 'waning-crescent': 'Waning Crescent' },
  he: { new: 'מולד הלבנה', 'waxing-crescent': 'סהר גדל', 'first-quarter': 'רבע ראשון', 'waxing-gibbous': 'גיבון גדל', full: 'ירח מלא', 'waning-gibbous': 'גיבון קטן', 'last-quarter': 'רבע אחרון', 'waning-crescent': 'סהר קטן' },
  es: { new: 'Luna Nueva', 'waxing-crescent': 'Creciente', 'first-quarter': 'Cuarto Creciente', 'waxing-gibbous': 'Gibosa Creciente', full: 'Luna Llena', 'waning-gibbous': 'Gibosa Menguante', 'last-quarter': 'Cuarto Menguante', 'waning-crescent': 'Menguante' },
  fr: { new: 'Nouvelle Lune', 'waxing-crescent': 'Premier Croissant', 'first-quarter': 'Premier Quartier', 'waxing-gibbous': 'Gibbeuse Croissante', full: 'Pleine Lune', 'waning-gibbous': 'Gibbeuse Décroissante', 'last-quarter': 'Dernier Quartier', 'waning-crescent': 'Dernier Croissant' },
  ar: { new: 'محاق', 'waxing-crescent': 'هلال متزايد', 'first-quarter': 'تربيع أول', 'waxing-gibbous': 'أحدب متزايد', full: 'بدر', 'waning-gibbous': 'أحدب متناقص', 'last-quarter': 'تربيع أخير', 'waning-crescent': 'هلال متناقص' },
  ru: { new: 'Новолуние', 'waxing-crescent': 'Растущий серп', 'first-quarter': 'Первая четверть', 'waxing-gibbous': 'Растущая луна', full: 'Полнолуние', 'waning-gibbous': 'Убывающая луна', 'last-quarter': 'Последняя четверть', 'waning-crescent': 'Убывающий серп' },
};

const dict: Record<Language, {
  title: string;
  subtitle: string;
  cityLabel: string;
  dateLabel: string;
  latLabel: string;
  lngLabel: string;
  sunrise: string;
  sunset: string;
  solarNoon: string;
  dayLength: string;
  hours: string;
  goldenMorning: string;
  goldenEvening: string;
  dawn: string;
  dusk: string;
  solarTitle: string;
  altitude: string;
  azimuth: string;
  tiltAnnual: string;
  tiltWinter: string;
  tiltSummer: string;
  moonTitle: string;
  illumination: string;
  phase: string;
  moonRise: string;
  moonSet: string;
}> = {
  en: { title: 'Sun, Golden Hour & Moon Calculator', subtitle: 'Sunrise, sunset, photography golden hour, solar panel tilt angles & moon phases worldwide', cityLabel: 'Preset City', dateLabel: 'Date', latLabel: 'Latitude', lngLabel: 'Longitude', sunrise: 'Sunrise', sunset: 'Sunset', solarNoon: 'Solar Noon', dayLength: 'Daylight Duration', hours: 'hrs', goldenMorning: 'Morning Golden Hour Ends', goldenEvening: 'Evening Golden Hour Starts', dawn: 'Civil Dawn', dusk: 'Civil Dusk', solarTitle: 'Solar Angles & Panel Tilt', altitude: 'Noon Altitude', azimuth: 'Noon Azimuth', tiltAnnual: 'Annual Optimal Tilt', tiltWinter: 'Winter Tilt', tiltSummer: 'Summer Tilt', moonTitle: 'Moon Phase & Times', illumination: 'Illumination', phase: 'Phase', moonRise: 'Moonrise', moonSet: 'Moonset' },
  he: { title: 'מחשבון שעות אור, Golden Hour וירח', subtitle: 'זריחה, שקיעה, שעות זהב לצילום, זוויות לפאנלים סולאריים ומופעי ירח בכל מקום בעולם', cityLabel: 'עיר לדוגמה', dateLabel: 'תאריך', latLabel: 'קו רוחב (Lat)', lngLabel: 'קו אורך (Lng)', sunrise: 'זריחה', sunset: 'שקיעה', solarNoon: 'חצות יום שמשי', dayLength: 'אורך היום', hours: 'שעות', goldenMorning: 'סיום שעת הזהב (בוקר)', goldenEvening: 'תחילת שעת הזהב (ערב)', dawn: 'שחר אזרחי', dusk: 'דמדומים אזרחיים', solarTitle: 'זווית שמש והמלצה לפאנלים סולאריים', altitude: 'גובה השמש בצהריים', azimuth: 'אזימוט בצהריים', tiltAnnual: 'זווית שנתית מומלצת', tiltWinter: 'זווית לחורף', tiltSummer: 'זווית לקיץ', moonTitle: 'מופע הירח וזמני זריחה/שקיעה', illumination: 'אחוז הארה', phase: 'שלב', moonRise: 'זריחת ירח', moonSet: 'שקיעת ירח' },
  es: { title: 'Calculadora de Sol, Hora Dorada y Luna', subtitle: 'Amanecer, atardecer, hora dorada fotográfica, inclinación solar y fases lunares', cityLabel: 'Ciudad', dateLabel: 'Fecha', latLabel: 'Latitud', lngLabel: 'Longitud', sunrise: 'Amanecer', sunset: 'Atardecer', solarNoon: 'Mediodía Solar', dayLength: 'Duración del Día', hours: 'h', goldenMorning: 'Fin Hora Dorada (Mañana)', goldenEvening: 'Inicio Hora Dorada (Tarde)', dawn: 'Alba Civil', dusk: 'Crepúsculo Civil', solarTitle: 'Ángulo Solar e Inclinación de Paneles', altitude: 'Altitud Mediodía', azimuth: 'Azimut Mediodía', tiltAnnual: 'Inclinación Anual', tiltWinter: 'Invierno', tiltSummer: 'Verano', moonTitle: 'Fase Lunar y Horarios', illumination: 'Iluminación', phase: 'Fase', moonRise: 'Salida de la Luna', moonSet: 'Puesta de la Luna' },
  fr: { title: 'Calculateur Soleil, Heure Dorée & Lune', subtitle: 'Lever/coucher du soleil, heure dorée photo, inclinaison solaire et phases lunaires', cityLabel: 'Ville', dateLabel: 'Date', latLabel: 'Latitude', lngLabel: 'Longitude', sunrise: 'Lever du Soleil', sunset: 'Coucher du Soleil', solarNoon: 'Midi Solaire', dayLength: 'Durée du Jour', hours: 'h', goldenMorning: 'Fin Heure Dorée (Matin)', goldenEvening: 'Début Heure Dorée (Soir)', dawn: 'Aube Civile', dusk: 'Crépuscule Civil', solarTitle: 'Angles Solaires & Panneaux', altitude: 'Hauteur à Midi', azimuth: 'Azimut à Midi', tiltAnnual: 'Inclinaison Annuelle', tiltWinter: 'Hiver', tiltSummer: 'Été', moonTitle: 'Phase Lunaire & Horaires', illumination: 'Illumination', phase: 'Phase', moonRise: 'Lever de Lune', moonSet: 'Coucher de Lune' },
  ar: { title: 'حاسبة الشمس والساعة الذهبية والقمر', subtitle: 'الشروق والغروب والساعة الذهبية للتصوير وزوايا الألواح الشمسية وأطوار القمر', cityLabel: 'مدينة', dateLabel: 'التاريخ', latLabel: 'خط العرض', lngLabel: 'خط الطول', sunrise: 'الشروق', sunset: 'الغروب', solarNoon: 'الزوال الشمسي', dayLength: 'طول النهار', hours: 'ساعة', goldenMorning: 'نهاية الساعة الذهبية (صباحاً)', goldenEvening: 'بداية الساعة الذهبية (مساءً)', dawn: 'الفجر المدني', dusk: 'الغسق المدني', solarTitle: 'زوايا الشمس والألواح الشمسية', altitude: 'ارتفاع الشمس ظهراً', azimuth: 'السمت ظهراً', tiltAnnual: 'الميل السنوي الأمثل', tiltWinter: 'ميل الشتاء', tiltSummer: 'ميل الصيف', moonTitle: 'طور القمر وأوقاته', illumination: 'نسبة الإضاءة', phase: 'الطور', moonRise: 'شروق القمر', moonSet: 'غروب القمر' },
  ru: { title: 'Калькулятор солнца, золотого часа и луны', subtitle: 'Восход, закат, золотой час для фото, углы солнечных панелей и фазы луны', cityLabel: 'Город', dateLabel: 'Дата', latLabel: 'Широта', lngLabel: 'Долгота', sunrise: 'Восход', sunset: 'Закат', solarNoon: 'Солнечный полдень', dayLength: 'Длина дня', hours: 'ч', goldenMorning: 'Конец золотого часа (утро)', goldenEvening: 'Начало золотого часа (вечер)', dawn: 'Рассвет', dusk: 'Сумерки', solarTitle: 'Угол солнца и наклон панелей', altitude: 'Высота в полдень', azimuth: 'Азимут в полдень', tiltAnnual: 'Годовой угол', tiltWinter: 'Зима', tiltSummer: 'Лето', moonTitle: 'Фаза и время луны', illumination: 'Освещённость', phase: 'Фаза', moonRise: 'Восход луны', moonSet: 'Заход луны' },
};

export default function SunMoonCalculator() {
  const { lang } = useI18n();
  const t = dict[lang] || dict.en;
  const phases = moonPhaseLabels[lang] || moonPhaseLabels.en;
  const defaultCity = getDefaultCityForLang(lang);
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);

  const [cityId, setCityId] = useUrlState<string>('city', defaultCity.id);
  const [date, setDate] = useUrlState<string>('date', todayIso);
  const [lat, setLat] = useUrlState<number>('lat', defaultCity.lat);
  const [lng, setLng] = useUrlState<number>('lng', defaultCity.lng);

  const selectedCity = PRESET_CITIES.find((c) => c.id === cityId) || defaultCity;
  const activeTz = selectedCity.lat === lat && selectedCity.lng === lng ? selectedCity.timezone : 'UTC';
  const locale = lang === 'he' ? 'he-IL' : lang === 'es' ? 'es-ES' : lang === 'fr' ? 'fr-FR' : lang === 'ar' ? 'ar-SA' : lang === 'ru' ? 'ru-RU' : 'en-US';
  const snap = computeSunMoonSnapshot(date, lat, lng);

  const handleCitySelect = (nextId: string) => {
    const found = PRESET_CITIES.find((c) => c.id === nextId);
    if (!found) return;
    setCityId(found.id);
    setLat(found.lat);
    setLng(found.lng);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Sun className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">{t.title}</h1>
            <p className="text-sm text-stone-500 mt-0.5">{t.subtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">{t.cityLabel}</label>
            <select
              value={cityId}
              onChange={(e) => handleCitySelect(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm font-semibold text-stone-900 cursor-pointer"
            >
              {PRESET_CITIES.map((city) => (
                <option key={city.id} value={city.id}>{city.labels[lang] || city.labels.en}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">{t.dateLabel}</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm font-semibold text-stone-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">{t.latLabel}</label>
            <input
              type="number"
              step="0.0001"
              value={lat}
              onChange={(e) => setLat(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm font-mono font-bold text-stone-900"
              dir="ltr"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">{t.lngLabel}</label>
            <input
              type="number"
              step="0.0001"
              value={lng}
              onChange={(e) => setLng(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm font-mono font-bold text-stone-900"
              dir="ltr"
            />
          </div>
        </div>

        {/* Core Daylight Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800"><Sunrise className="w-4 h-4" />{t.sunrise}</div>
            <div className="text-2xl font-black text-stone-900 mt-1 font-mono" dir="ltr">{formatTimeInZone(snap.sunrise, activeTz, locale)}</div>
          </div>
          <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-orange-800"><Sunset className="w-4 h-4" />{t.sunset}</div>
            <div className="text-2xl font-black text-stone-900 mt-1 font-mono" dir="ltr">{formatTimeInZone(snap.sunset, activeTz, locale)}</div>
          </div>
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
            <div className="text-xs font-bold text-sky-800">{t.solarNoon}</div>
            <div className="text-2xl font-black text-stone-900 mt-1 font-mono" dir="ltr">{formatTimeInZone(snap.solarNoon, activeTz, locale)}</div>
          </div>
          <div className="rounded-2xl bg-stone-900 text-white p-4">
            <div className="text-xs font-bold text-stone-300">{t.dayLength}</div>
            <div className="text-2xl font-black mt-1 font-mono" dir="ltr">{snap.dayLengthHours} <span className="text-sm font-normal text-stone-300">{t.hours}</span></div>
          </div>
        </div>

        {/* Photography Golden Hour & Twilight */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-3">
            <div className="text-[11px] font-bold text-stone-500 flex items-center gap-1"><Camera className="w-3.5 h-3.5" />{t.dawn}</div>
            <div className="text-lg font-mono font-bold text-stone-900 mt-0.5" dir="ltr">{formatTimeInZone(snap.dawn, activeTz, locale)}</div>
          </div>
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-3">
            <div className="text-[11px] font-bold text-amber-700">{t.goldenMorning}</div>
            <div className="text-lg font-mono font-bold text-stone-900 mt-0.5" dir="ltr">{formatTimeInZone(snap.goldenHourEnd, activeTz, locale)}</div>
          </div>
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-3">
            <div className="text-[11px] font-bold text-orange-700">{t.goldenEvening}</div>
            <div className="text-lg font-mono font-bold text-stone-900 mt-0.5" dir="ltr">{formatTimeInZone(snap.goldenHourStart, activeTz, locale)}</div>
          </div>
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-3">
            <div className="text-[11px] font-bold text-stone-500">{t.dusk}</div>
            <div className="text-lg font-mono font-bold text-stone-900 mt-0.5" dir="ltr">{formatTimeInZone(snap.dusk, activeTz, locale)}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-emerald-900 flex items-center gap-2"><Compass className="w-4 h-4" />{t.solarTitle}</h2>
            <div className="flex justify-between text-sm"><span className="text-stone-600">{t.altitude}</span><strong className="font-mono" dir="ltr">{snap.sunAltitudeDeg}°</strong></div>
            <div className="flex justify-between text-sm"><span className="text-stone-600">{t.azimuth}</span><strong className="font-mono" dir="ltr">{snap.sunAzimuthDeg}°</strong></div>
            <div className="flex justify-between text-sm"><span className="text-stone-600">{t.tiltAnnual}</span><strong className="font-mono" dir="ltr">{snap.solarPanelTiltAnnual}°</strong></div>
            <div className="flex justify-between text-sm"><span className="text-stone-600">{t.tiltWinter}</span><strong className="font-mono" dir="ltr">{snap.solarPanelTiltWinter}°</strong></div>
            <div className="flex justify-between text-sm"><span className="text-stone-600">{t.tiltSummer}</span><strong className="font-mono" dir="ltr">{snap.solarPanelTiltSummer}°</strong></div>
          </div>

          <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-indigo-900 flex items-center gap-2"><Moon className="w-4 h-4" />{t.moonTitle}</h2>
            <div className="flex justify-between text-sm"><span className="text-stone-600">{t.phase}</span><strong>{phases[snap.moonPhaseKey]}</strong></div>
            <div className="flex justify-between text-sm"><span className="text-stone-600">{t.illumination}</span><strong className="font-mono" dir="ltr">{snap.moonIlluminationPct}%</strong></div>
            <div className="flex justify-between text-sm"><span className="text-stone-600">{t.moonRise}</span><strong className="font-mono" dir="ltr">{formatTimeInZone(snap.moonRise, activeTz, locale)}</strong></div>
            <div className="flex justify-between text-sm"><span className="text-stone-600">{t.moonSet}</span><strong className="font-mono" dir="ltr">{formatTimeInZone(snap.moonSet, activeTz, locale)}</strong></div>
          </div>
        </div>

        <ShareActions
          calculatorTitle={t.title}
          calculatorPath="/calculators/sun-moon-calculator"
          onExportPdf={() =>
            exportTableReportToPdf({
              filename: `sun-moon-${date}`,
              title: 'Sun, Golden Hour & Moon Report',
              subtitle: `Coordinates: ${lat}, ${lng} | Date: ${date} | Timezone: ${activeTz}`,
              tableHead: ['Metric', 'Value'],
              tableRows: [
                ['Sunrise', formatTimeInZone(snap.sunrise, activeTz, 'en-US')],
                ['Sunset', formatTimeInZone(snap.sunset, activeTz, 'en-US')],
                ['Solar Noon', formatTimeInZone(snap.solarNoon, activeTz, 'en-US')],
                ['Daylight Duration', `${snap.dayLengthHours} hrs`],
                ['Morning Golden Hour End', formatTimeInZone(snap.goldenHourEnd, activeTz, 'en-US')],
                ['Evening Golden Hour Start', formatTimeInZone(snap.goldenHourStart, activeTz, 'en-US')],
                ['Noon Altitude / Azimuth', `${snap.sunAltitudeDeg} deg / ${snap.sunAzimuthDeg} deg`],
                ['Annual / Winter / Summer Panel Tilt', `${snap.solarPanelTiltAnnual} / ${snap.solarPanelTiltWinter} / ${snap.solarPanelTiltSummer} deg`],
                ['Moon Illumination', `${snap.moonIlluminationPct}%`],
                ['Moonrise / Moonset', `${formatTimeInZone(snap.moonRise, activeTz, 'en-US')} / ${formatTimeInZone(snap.moonSet, activeTz, 'en-US')}`],
              ],
              footerUrl: 'https://globalcalcpro.com/calculators/sun-moon-calculator',
            })
          }
        />
      </div>
    </div>
  );
}
