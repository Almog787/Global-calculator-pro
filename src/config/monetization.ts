import type { FocusClusterKey } from './seoFocus';

export interface ContextualCtaCopy {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  /** Internal path (e.g. "/contact", "/widgets") or real external partner URL */
  href: string;
  /** Set true ONLY when pointing to a real paid/affiliate partner link */
  isExternalPartner?: boolean;
  disclaimer?: string;
}

export interface MonetizationConfig {
  /** Keep false until AdSense approval & deliberate slot placement */
  adsenseEnabled: boolean;
  adsenseClient: string;
  /** Reserve fixed vertical height to prevent CLS when slots are enabled */
  reservedAdMinHeightPx: number;
  clusterCtas: {
    he: Record<'mortgageRealEstate' | 'salaryEquityTax' | 'businessVatCar', ContextualCtaCopy>;
    en: Record<'financeVat' | 'proDevTools', ContextualCtaCopy>;
  };
}

export const MONETIZATION_CONFIG: MonetizationConfig = {
  adsenseEnabled: false,
  adsenseClient: 'ca-pub-3359114283161345',
  reservedAdMinHeightPx: 250,
  clusterCtas: {
    he: {
      mortgageRealEstate: {
        eyebrow: 'המשך תכנון פיננסי',
        title: 'רוצים בדיקה מותאמת או שיתוף פעולה בתחום המשכנתאות?',
        description: 'המחשבון מספק סימולציה אינדיקטיבית בלבד. לשאלות מקצועיות, התאמת תרחיש או שיתוף פעולה עם יועצים, ניתן לפנות דרך עמוד יצירת הקשר.',
        ctaLabel: 'פנייה דרך עמוד יצירת הקשר',
        href: '/he/contact',
        disclaimer: 'התוצאות הן להערכה בלבד ואינן מחליפות ייעוץ משכנתאות או ייעוץ מס.',
      },
      salaryEquityTax: {
        eyebrow: 'הכנה לפגישת שכר או מס',
        title: 'צריכים להתאים את התחשיב או לשתף הערכה מפורטת?',
        description: 'ניתן לייצא את הפירוט לקובץ PDF/Excel או לפנות אלינו עם הצעות להרחבת נתוני המס והמדרגות לשנת 2026.',
        ctaLabel: 'יצירת קשר ומשוב מקצועי',
        href: '/he/contact',
        disclaimer: 'החישובים מבוססים על הנתונים שמוזנים ואינם מהווים ייעוץ מס או משפטי.',
      },
      businessVatCar: {
        eyebrow: 'כלי עזר לעסקים ופרילנסרים',
        title: 'מפעילים אתר פיננסי, בלוג או סוכנות?',
        description: 'ניתן להטמיע חלק מהמחשבונים שלנו באתר שלכם בחינם או לפנות אלינו בנושאי שיתופי פעולה ותוכן עסקי.',
        ctaLabel: 'לספריית הווידג׳טים להטמעה',
        href: '/he/widgets',
        disclaimer: 'מידע כללי בלבד — בדקו תמיד מול רואה חשבון או שמאי מוסמך.',
      },
    },
    en: {
      financeVat: {
        eyebrow: 'Embed & Partner Options',
        title: 'Want to embed this calculator or suggest a tax dataset?',
        description: 'Export your calculation cleanly or grab a lightweight free embed widget for your blog, store, or SaaS documentation.',
        ctaLabel: 'Browse free embeddable widgets',
        href: '/widgets',
        disclaimer: 'Estimates are for planning only and do not constitute tax, legal, or financial advice.',
      },
      proDevTools: {
        eyebrow: 'Free Client-Side Utilities',
        title: 'Share or embed focused utilities on your own site',
        description: 'All calculations run locally in your browser with zero tracking of your inputs. Explore our embeddable widget hub or send us tool requests.',
        ctaLabel: 'Open the widgets hub',
        href: '/widgets',
        disclaimer: 'Client-side computation — verify critical specs before production deployment.',
      },
    },
  },
};

export function getContextualCtaForCluster(
  cluster: FocusClusterKey,
  lang: string
): ContextualCtaCopy | null {
  if (lang === 'he' && cluster in MONETIZATION_CONFIG.clusterCtas.he) {
    return MONETIZATION_CONFIG.clusterCtas.he[
      cluster as keyof MonetizationConfig['clusterCtas']['he']
    ];
  }
  if (cluster in MONETIZATION_CONFIG.clusterCtas.en) {
    return MONETIZATION_CONFIG.clusterCtas.en[
      cluster as keyof MonetizationConfig['clusterCtas']['en']
    ];
  }
  // Fallback honest English copy for other non-Hebrew languages using Finance vs Pro/Dev clusters
  if (cluster === 'mortgageRealEstate' || cluster === 'salaryEquityTax' || cluster === 'businessVatCar') {
    return MONETIZATION_CONFIG.clusterCtas.en.financeVat;
  }
  return null;
}

export function getCtaLinkAttributes(cta: ContextualCtaCopy): {
  rel?: string;
  target?: string;
} {
  if (cta.isExternalPartner || /^https?:\/\//i.test(cta.href)) {
    return {
      rel: cta.isExternalPartner ? 'sponsored noopener noreferrer' : 'noopener noreferrer',
      target: '_blank',
    };
  }
  return {};
}
