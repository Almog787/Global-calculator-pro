import { Lunar, Solar } from 'lunar-typescript';

export interface LunarConversionResult {
  gregorianIso: string;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
  lunarDisplay: string;
  yearGanZhi: string;
  monthGanZhi: string;
  dayGanZhi: string;
  zodiacCn: string;
  zodiacKey: ZodiacKey;
  elementKey: ElementKey;
  yinYang: 'yin' | 'yang';
  yearNaYin: string;
  prevSolarTerm: { nameCn: string; nameEn: string; date: string };
  nextSolarTerm: { nameCn: string; nameEn: string; date: string };
  festivals: string[];
  upcomingZodiacYears: number[];
  julianDay: number;
}

export type ZodiacKey =
  | 'rat'
  | 'ox'
  | 'tiger'
  | 'rabbit'
  | 'dragon'
  | 'snake'
  | 'horse'
  | 'goat'
  | 'monkey'
  | 'rooster'
  | 'dog'
  | 'pig';

export type ElementKey = 'wood' | 'fire' | 'earth' | 'metal' | 'water';

const ZODIAC_MAP: Record<string, ZodiacKey> = {
  鼠: 'rat',
  牛: 'ox',
  虎: 'tiger',
  兔: 'rabbit',
  龙: 'dragon',
  蛇: 'snake',
  马: 'horse',
  羊: 'goat',
  猴: 'monkey',
  鸡: 'rooster',
  狗: 'dog',
  猪: 'pig',
};

const STEM_META: Record<string, { element: ElementKey; yinYang: 'yin' | 'yang' }> = {
  甲: { element: 'wood', yinYang: 'yang' },
  乙: { element: 'wood', yinYang: 'yin' },
  丙: { element: 'fire', yinYang: 'yang' },
  丁: { element: 'fire', yinYang: 'yin' },
  戊: { element: 'earth', yinYang: 'yang' },
  己: { element: 'earth', yinYang: 'yin' },
  庚: { element: 'metal', yinYang: 'yang' },
  辛: { element: 'metal', yinYang: 'yin' },
  壬: { element: 'water', yinYang: 'yang' },
  癸: { element: 'water', yinYang: 'yin' },
};

const JIEQI_EN: Record<string, string> = {
  立春: 'Start of Spring (Lichun)',
  雨水: 'Rain Water (Yushui)',
  惊蛰: 'Awakening of Insects (Jingzhe)',
  春分: 'Spring Equinox (Chunfen)',
  清明: 'Pure Brightness (Qingming)',
  谷雨: 'Grain Rain (Guyu)',
  立夏: 'Start of Summer (Lixia)',
  小满: 'Grain Buds (Xiaoman)',
  芒种: 'Grain in Ear (Mangzhong)',
  夏至: 'Summer Solstice (Xiazhi)',
  小暑: 'Minor Heat (Xiaoshu)',
  大暑: 'Major Heat (Dashu)',
  立秋: 'Start of Autumn (Liqiu)',
  处暑: 'End of Heat (Chushu)',
  白露: 'White Dew (Bailu)',
  秋分: 'Autumn Equinox (Qiufen)',
  寒露: 'Cold Dew (Hanlu)',
  霜降: 'Frost Descent (Shuangjiang)',
  立冬: 'Start of Winter (Lidong)',
  小雪: 'Minor Snow (Xiaoxue)',
  大雪: 'Major Snow (Daxue)',
  冬至: 'Winter Solstice (Dongzhi)',
  小寒: 'Minor Cold (Xiaohan)',
  大寒: 'Major Cold (Dahan)',
};

export function convertGregorianToLunar(isoDate: string): LunarConversionResult | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1901 || year > 2099 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  try {
    const solar = Solar.fromYmd(year, month, day);
    const lunar = solar.getLunar();
    const eight = lunar.getEightChar();

    const yearGanZhi = lunar.getYearInGanZhi();
    const stemChar = yearGanZhi.charAt(0);
    const stemInfo = STEM_META[stemChar] || { element: 'earth', yinYang: 'yang' };
    const zodiacCn = lunar.getYearShengXiao();
    const zodiacKey = ZODIAC_MAP[zodiacCn] || 'horse';

    const prevJq = lunar.getPrevJieQi(true);
    const nextJq = lunar.getNextJieQi(true);
    const rawMonth = lunar.getMonth();
    const isLeapMonth = rawMonth < 0;
    const absMonth = Math.abs(rawMonth);
    const lunarYear = lunar.getYear();
    const lunarDay = lunar.getDay();

    const upcomingZodiacYears: number[] = [];
    for (let offset = -12; offset <= 36; offset += 12) {
      const candidate = lunarYear + offset;
      if (candidate >= 1901 && candidate <= 2099) {
        upcomingZodiacYears.push(candidate);
      }
    }

    return {
      gregorianIso: solar.toYmd(),
      lunarYear,
      lunarMonth: absMonth,
      lunarDay,
      isLeapMonth,
      lunarDisplay: `${lunarYear}-${String(absMonth).padStart(2, '0')}-${String(lunarDay).padStart(2, '0')}${
        isLeapMonth ? ' (Leap)' : ''
      }`,
      yearGanZhi,
      monthGanZhi: eight.getMonth(),
      dayGanZhi: eight.getDay(),
      zodiacCn,
      zodiacKey,
      elementKey: stemInfo.element,
      yinYang: stemInfo.yinYang,
      yearNaYin: lunar.getYearNaYin(),
      prevSolarTerm: {
        nameCn: prevJq.getName(),
        nameEn: JIEQI_EN[prevJq.getName()] || prevJq.getName(),
        date: prevJq.getSolar().toYmd(),
      },
      nextSolarTerm: {
        nameCn: nextJq.getName(),
        nameEn: JIEQI_EN[nextJq.getName()] || nextJq.getName(),
        date: nextJq.getSolar().toYmd(),
      },
      festivals: lunar.getFestivals(),
      upcomingZodiacYears,
      julianDay: Number(solar.getJulianDay().toFixed(1)),
    };
  } catch {
    return null;
  }
}

export function convertLunarToGregorian(
  lunarYear: number,
  lunarMonth: number,
  lunarDay: number,
  isLeapMonth: boolean = false
): LunarConversionResult | null {
  if (
    lunarYear < 1901 ||
    lunarYear > 2099 ||
    lunarMonth < 1 ||
    lunarMonth > 12 ||
    lunarDay < 1 ||
    lunarDay > 30
  ) {
    return null;
  }
  try {
    const signedMonth = isLeapMonth ? -lunarMonth : lunarMonth;
    const lunar = Lunar.fromYmd(lunarYear, signedMonth, lunarDay);
    const solar = lunar.getSolar();
    return convertGregorianToLunar(solar.toYmd());
  } catch {
    return null;
  }
}
