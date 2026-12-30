import React, { useState } from 'react';
import { Link as LinkIcon, Check, Clock, ChevronDown, Code, Printer, Share2, FileSpreadsheet, FileDown, FileArchive } from 'lucide-react';
import { useI18n } from '../contexts/i18n';
import EmbedModal from './EmbedModal';
import { trackPdfExport, trackShareScenarioCopy } from '../lib/analytics';
import { buildCompressedShareUrl } from '../lib/urlCompression';

interface ShareActionsProps {
  onSaveHistory?: () => void;
  historyEntries?: Array<{ timestamp: number; state: any }>;
  onLoadHistory?: (index: number) => void;
  calculatorTitle?: string;
  calculatorPath?: string;
  shareMessage?: string;
  shareState?: unknown;
  onExportExcel?: () => void;
  onExportPdf?: () => void | Promise<void>;
  onExportZip?: () => void | Promise<void>;
}

export default function ShareActions({
  onSaveHistory,
  historyEntries = [],
  onLoadHistory,
  calculatorTitle,
  calculatorPath,
  shareMessage,
  shareState,
  onExportExcel,
  onExportPdf,
  onExportZip,
}: ShareActionsProps) {
  const { t, lang } = useI18n();
  const [copied, setCopied] = useState(false);
  const [isEmbedModalOpen, setIsEmbedModalOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const isRtl = t.dir === 'rtl';

  const getShareUrl = () => {
    const rawUrl = window.location.href;
    if (shareState === undefined || shareState === null) return rawUrl;
    return buildCompressedShareUrl(rawUrl, shareState);
  };

  const handleCopyLink = () => {
    const shareUrl = getShareUrl();
    navigator.clipboard.writeText(shareUrl);
    const calcKey = (calculatorPath || window.location.pathname).replace(/^\/(he|es|fr|ar|ru)(?=\/|$)/, '') || '/';
    trackShareScenarioCopy(calcKey, lang, shareUrl.includes('?'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const shareUrl = getShareUrl();
    const text = shareMessage
      ? `${shareMessage}\n\n${shareUrl}`
      : `${calculatorTitle || 'GlobalCalc Pro'}\n${shareUrl}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleTelegramShare = () => {
    const shareUrl = getShareUrl();
    const text = shareMessage
      ? `${shareMessage}`
      : `${calculatorTitle || 'GlobalCalc Pro'}`;
    const url = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleNativeShare = async () => {
    const shareUrl = getShareUrl();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: calculatorTitle || 'GlobalCalc Pro',
          text: shareMessage || calculatorTitle || 'GlobalCalc Pro',
          url: shareUrl,
        });
      } catch {
        // User dismissed share dialog
      }
    } else {
      handleCopyLink();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const hasHistory = historyEntries && historyEntries.length > 0;
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const labels = {
    en: { copyLink: 'Copy Link', shareNative: 'Share Result', whatsapp: 'WhatsApp', telegram: 'Telegram', print: 'Print', excel: 'Export to Excel', pdf: 'Download PDF', zip: 'Download ZIP Pack', embed: 'Embed Widget', saveResult: 'Save Result', history: 'Recent Calculations' },
    he: { copyLink: 'העתק קישור', shareNative: 'שתף תוצאה', whatsapp: 'WhatsApp', telegram: 'Telegram', print: 'הדפס', excel: 'ייצוא ל-Excel', pdf: 'הורד דוח PDF', zip: 'הורד חבילת ZIP', embed: 'הטמע באתר (Embed)', saveResult: 'שמור חישוב', history: 'היסטוריית חישובים' },
    es: { copyLink: 'Copiar Enlace', shareNative: 'Compartir', whatsapp: 'WhatsApp', telegram: 'Telegram', print: 'Imprimir', excel: 'Exportar a Excel', pdf: 'Descargar PDF', zip: 'Descargar ZIP', embed: 'Insertar Widget', saveResult: 'Guardar Resultado', history: 'Cálculos Recientes' },
    fr: { copyLink: 'Copier le Lien', shareNative: 'Partager', whatsapp: 'WhatsApp', telegram: 'Telegram', print: 'Imprimer', excel: 'Exporter vers Excel', pdf: 'Télécharger PDF', zip: 'Télécharger ZIP', embed: 'Intégrer le Widget', saveResult: 'Sauvegarder', history: 'Historique des Calculs' },
    ar: { copyLink: 'نسخ الرابط', shareNative: 'مشاركة', whatsapp: 'واتساب', telegram: 'تيليجرام', print: 'طباعة', excel: 'تصدير إلى Excel', pdf: 'تنزيل PDF', zip: 'تنزيل حزمة ZIP', embed: 'تضمين في موقعك', saveResult: 'حفظ الحساب', history: 'سجل الحسابات' },
    ru: { copyLink: 'Скопировать ссылку', shareNative: 'Поделиться', whatsapp: 'WhatsApp', telegram: 'Telegram', print: 'Печать', excel: 'Экспорт в Excel', pdf: 'Скачать PDF', zip: 'Скачать ZIP', embed: 'Встроить виджет', saveResult: 'Сохранить результат', history: 'История расчетов' },
  }[lang] || { copyLink: 'Copy Link', shareNative: 'Share Result', whatsapp: 'WhatsApp', telegram: 'Telegram', print: 'Print', excel: 'Export to Excel', pdf: 'Download PDF', zip: 'Download ZIP Pack', embed: 'Embed Widget', saveResult: 'Save Result', history: 'Recent Calculations' };

  return (
    <>
      <div className="mt-8 pt-6 border-t border-border-subtle flex flex-wrap items-center gap-2.5 justify-between sm:justify-start print:hidden">
        <div className="flex flex-wrap gap-2">
          {/* Native Share (if available on mobile/supported browser) */}
          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-xs sm:text-sm shadow-xs cursor-pointer"
              title={labels.shareNative}
            >
              <Share2 className="w-4 h-4 text-white" />
              <span>{labels.shareNative}</span>
            </button>
          )}

          {/* Copy Link */}
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center gap-2 px-3.5 py-2 bg-surface-container-low hover:bg-surface-container-high text-on-surface rounded-lg transition-colors font-medium text-xs sm:text-sm border border-border-subtle cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <LinkIcon className="w-4 h-4 text-on-surface-variant" />}
            <span>{labels.copyLink}</span>
          </button>

          {/* WhatsApp Share */}
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg transition-colors font-medium text-xs sm:text-sm border border-emerald-200 cursor-pointer"
            title={labels.whatsapp}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{labels.whatsapp}</span>
          </button>

          {/* Telegram Share */}
          <button
            type="button"
            onClick={handleTelegramShare}
            className="flex items-center gap-1.5 px-3 py-2 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-lg transition-colors font-medium text-xs sm:text-sm border border-sky-200 cursor-pointer"
            title={labels.telegram}
          >
            <span className="w-2 h-2 rounded-full bg-sky-500"></span>
            <span>{labels.telegram}</span>
          </button>

          {/* Excel Export */}
          {onExportExcel && (
            <button
              type="button"
              onClick={onExportExcel}
              className="flex items-center gap-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors font-medium text-xs sm:text-sm shadow-xs cursor-pointer"
              title={labels.excel}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-100" />
              <span>{labels.excel}</span>
            </button>
          )}

          {/* Branded PDF Report Export (lazy jsPDF-AutoTable) */}
          {onExportPdf && (
            <button
              type="button"
              onClick={() => {
                const calcKey = (calculatorPath || window.location.pathname).replace(/^\/(he|es|fr|ar|ru)(?=\/|$)/, '') || '/';
                trackPdfExport(calcKey, lang);
                void onExportPdf();
              }}
              className="flex items-center gap-2 px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-lg transition-colors font-medium text-xs sm:text-sm shadow-xs cursor-pointer"
              title={labels.pdf}
            >
              <FileDown className="w-4 h-4 text-rose-100" />
              <span>{labels.pdf}</span>
            </button>
          )}

          {/* Multi-file ZIP Report Bundle (JSZip) */}
          {onExportZip && (
            <button
              type="button"
              onClick={() => {
                void onExportZip();
              }}
              className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg transition-colors font-medium text-xs sm:text-sm shadow-xs cursor-pointer"
              title={labels.zip}
            >
              <FileArchive className="w-4 h-4 text-slate-200" />
              <span>{labels.zip}</span>
            </button>
          )}

          {/* Print / Save PDF */}
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 px-3.5 py-2 bg-surface-container-low hover:bg-surface-container-high text-on-surface rounded-lg transition-colors font-medium text-xs sm:text-sm border border-border-subtle cursor-pointer"
            title={labels.print}
          >
            <Printer className="w-4 h-4 text-on-surface-variant" />
            <span>{labels.print}</span>
          </button>

          {/* Embed Widget */}
          <button
            type="button"
            onClick={() => setIsEmbedModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 bg-surface-container-low hover:bg-blue-50 text-on-surface hover:text-blue-700 rounded-lg transition-colors font-medium text-xs sm:text-sm border border-border-subtle hover:border-blue-300 cursor-pointer"
          >
            <Code className="w-4 h-4 text-blue-600" />
            <span>{labels.embed}</span>
          </button>
        </div>

        {onSaveHistory && (
          <div className="relative">
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => {
                  onSaveHistory();
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary hover:opacity-90 rounded-lg transition-opacity font-medium text-xs sm:text-sm shadow-xs"
              >
                <Clock className="w-4 h-4" />
                <span>{labels.saveResult}</span>
              </button>
              {hasHistory && (
                <button
                  type="button"
                  onClick={() => setShowHistory(!showHistory)}
                  className="px-2 py-2 bg-surface-container-low hover:bg-surface-container-high border border-border-subtle text-on-surface rounded-lg transition-colors"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              )}
            </div>

            {showHistory && hasHistory && onLoadHistory && (
              <div className={`absolute top-full mt-2 w-64 bg-surface-container-lowest border border-border-subtle rounded-xl shadow-xl z-50 overflow-hidden ${isRtl ? 'right-0' : 'left-0'}`}>
                <div className="px-4 py-3 bg-surface-container-low border-b border-border-subtle">
                  <p className="font-bold text-sm text-on-surface">{labels.history}</p>
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {historyEntries.map((entry, idx) => (
                    <button
                      key={entry.timestamp}
                      type="button"
                      onClick={() => {
                        onLoadHistory(idx);
                        setShowHistory(false);
                      }}
                      className="w-full text-start px-4 py-3 border-b border-border-subtle/50 hover:bg-surface-container-low transition-colors text-sm text-on-surface-variant last:border-0"
                    >
                      {new Date(entry.timestamp).toLocaleString(lang === 'he' ? 'he-IL' : 'en-US', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <EmbedModal
        isOpen={isEmbedModalOpen}
        onClose={() => setIsEmbedModalOpen(false)}
        calculatorTitle={calculatorTitle}
        calculatorPath={calculatorPath}
      />
    </>
  );
}
