/**
 * Google Analytics 4 (GA4) and Google Tag Manager (GTM) Event Tracking Helper
 * Provides unified, safe, and typed event dispatching across GlobalCalc Pro.
 */

declare global {
  interface Window {
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
  }
}

export const GA_MEASUREMENT_ID = 'G-VBS74DCCQ8';
export const GTM_ID = 'GTM-P88SNBVB';

/**
 * Safely push an event to GTM dataLayer and Google Analytics gtag
 */
export function trackEvent(eventName: string, params: Record<string, any> = {}): void {
  if (typeof window === 'undefined') return;

  // 1. Dispatch to GA4 via gtag if available
  if (typeof window.gtag === 'function') {
    try {
      window.gtag('event', eventName, params);
    } catch {
      // Ignore tracking errors
    }
  }

  // 2. Dispatch to GTM dataLayer
  if (Array.isArray(window.dataLayer)) {
    try {
      window.dataLayer.push({
        event: eventName,
        ...params,
        timestamp: new Date().toISOString()
      });
    } catch {
      // Ignore tracking errors
    }
  }
}

/**
 * Track SPA Virtual Pageviews on route changes
 */
export function trackPageView(pagePath: string, pageTitle?: string, language?: string): void {
  if (typeof window === 'undefined') return;

  const title = pageTitle || document.title;
  const location = window.location.href;

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_title: title,
      page_location: location,
      language: language || 'en'
    });
  }

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: 'virtual_page_view',
      page_path: pagePath,
      page_title: title,
      page_location: location,
      language: language || 'en'
    });
  }
}

/**
 * Track Calculator calculation event
 */
export function trackCalculation(
  calculatorName: string,
  params: Record<string, any> = {}
): void {
  trackEvent('calculate', {
    event_category: 'Calculator',
    calculator_name: calculatorName,
    ...params
  });
}

/**
 * Track Excel (.xlsx) schedule / summary export
 */
export function trackExcelExport(
  calculatorType: 'mortgage' | 'compound' | 'table' | string,
  language: string = 'he',
  details: Record<string, any> = {}
): void {
  trackEvent('export_excel', {
    event_category: 'Export',
    calculator_type: calculatorType,
    export_format: 'xlsx',
    language,
    ...details
  });
}

/**
 * Track Scenario Comparison (Plan A vs Plan B)
 */
export function trackScenarioComparison(
  calculatorType: 'mortgage' | 'compound' | string,
  details: Record<string, any> = {}
): void {
  trackEvent('compare_scenarios', {
    event_category: 'Comparison',
    calculator_type: calculatorType,
    ...details
  });
}

/**
 * Track PWA Installation prompt events
 */
export function trackPWAEvent(
  action: 'prompt_shown' | 'install_click' | 'install_accepted' | 'install_dismissed' | 'ios_guide_viewed',
  details: Record<string, any> = {}
): void {
  trackEvent('pwa_interaction', {
    event_category: 'PWA',
    pwa_action: action,
    ...details
  });
}

/**
 * Track Widget interactions & Embed code copy
 */
export function trackWidgetInteraction(
  action: 'copy_code' | 'change_theme' | 'change_size' | 'preview_device',
  widgetSlug: string,
  format?: string,
  theme?: string
): void {
  trackEvent('widget_interaction', {
    event_category: 'Widgets',
    widget_action: action,
    widget_slug: widgetSlug,
    code_format: format,
    theme
  });
}

/**
 * Track UI Language Switch
 */
export function trackLanguageChange(fromLang: string, toLang: string): void {
  trackEvent('language_change', {
    event_category: 'Localization',
    from_language: fromLang,
    to_language: toLang
  });
}

/**
 * Track user contact / feedback form submission
 */
export function trackFormSubmission(
  formName: 'contact' | 'suggest_feature' | string,
  success: boolean
): void {
  trackEvent('form_submission', {
    event_category: 'Engagement',
    form_name: formName,
    status: success ? 'success' : 'failure'
  });
}

/**
 * Track contextual CTA clicks on Tier 1 pages
 */
export function trackCtaClick(
  calculatorId: string,
  cluster: string,
  destinationHref: string,
  language: string = 'en',
  isExternalPartner: boolean = false
): void {
  trackEvent('cta_click', {
    event_category: 'Monetization',
    calculator_id: calculatorId,
    cluster,
    destination_href: destinationHref,
    is_external_partner: isExternalPartner,
    language
  });
}

/**
 * Track branded PDF report export
 */
export function trackPdfExport(
  calculatorId: string,
  language: string = 'en',
  details: Record<string, any> = {}
): void {
  trackEvent('export_pdf', {
    event_category: 'Export',
    calculator_id: calculatorId,
    export_format: 'pdf',
    language,
    ...details
  });
}

/**
 * Track copying embed code from EmbedModal or WidgetsHub
 */
export function trackWidgetCopyEmbed(
  widgetSlug: string,
  format: 'iframe' | 'react' | 'wordpress' | 'webcomponent' | string,
  language: string = 'en',
  includeBacklink: boolean = true
): void {
  trackEvent('widget_copy_embed', {
    event_category: 'Widgets',
    widget_slug: widgetSlug,
    code_format: format,
    include_backlink: includeBacklink,
    language
  });
}

/**
 * Track copying shareable scenario link
 */
export function trackShareScenarioCopy(
  calculatorId: string,
  language: string = 'en',
  hasQueryParams: boolean = false
): void {
  trackEvent('share_scenario_copy', {
    event_category: 'Share',
    calculator_id: calculatorId,
    has_query_params: hasQueryParams,
    language
  });
}
