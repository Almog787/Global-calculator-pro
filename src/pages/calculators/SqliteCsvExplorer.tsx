import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  Loader2,
  Play,
  RotateCcw,
  ShieldCheck,
  Table2,
  Trash2,
  Upload,
} from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import { dynamicTranslations } from '../../data/calculators';
import { localizePath } from '../../lib/seo/routesMetadata';
import { sanitizeExcelCell } from '../../lib/export/excelExport';
import { jsonArrayToTable, parseCsvToTable, quoteIdent, sanitizeIdentifier } from '../../lib/dataLab/csvParser';
import {
  buildDatasetteLiteUrl,
  SAMPLE_DATASETS,
  type DatasetteSourceKind,
} from '../../lib/dataLab/sampleDatasets';
import { SqliteWorkerClient, type QueryResultPayload } from '../../lib/dataLab/sqliteClient';
import type { TableSchemaInfo } from '../../lib/dataLab/sqliteWorker';

const PAGE_SIZE = 50;

const copyByLang: Record<
  string,
  {
    subtitle: string;
    privacyNote: string;
    uploadTitle: string;
    uploadHint: string;
    chooseFile: string;
    samplesLabel: string;
    tablesHeading: string;
    noTables: string;
    sqlHeading: string;
    runSql: string;
    running: string;
    shortcutHint: string;
    resetDb: string;
    exportDb: string;
    exportCsv: string;
    exportExcel: string;
    exportJson: string;
    rowsLabel: string;
    colsLabel: string;
    emptyResult: string;
    loadingEngine: string;
    bridgeTitle: string;
    bridgeDesc: string;
    bridgeOpen: string;
    bridgeWarning: string;
    attribution: string;
    toRecipeLink: string;
    modifiedRows: string;
  }
> = {
  en: {
    subtitle: 'Drop CSV, Excel, JSON, or SQLite files to run fast SQL queries locally in WebAssembly.',
    privacyNote: '100% browser execution · Zero server uploads · Offline PWA ready',
    uploadTitle: 'Drop a CSV, Excel (.xlsx), JSON, or SQLite (.db) file here',
    uploadHint: 'Supports UTF-8/BOM, Hebrew/Arabic headers, auto delimiter detection, and multi-table JOINs.',
    chooseFile: 'Choose File',
    samplesLabel: 'Instant sample datasets',
    tablesHeading: 'Loaded Tables',
    noTables: 'No tables yet. Upload a file or load a sample dataset.',
    sqlHeading: 'SQL Query Editor',
    runSql: 'Run Query',
    running: 'Running…',
    shortcutHint: 'Ctrl / ⌘ + Enter',
    resetDb: 'Reset DB',
    exportDb: 'Download .db',
    exportCsv: 'Export CSV',
    exportExcel: 'Export Excel',
    exportJson: 'Export JSON',
    rowsLabel: 'rows',
    colsLabel: 'columns',
    emptyResult: 'Run a SQL query to inspect results here.',
    loadingEngine: 'Loading SQLite WebAssembly engine (~670 KB)…',
    bridgeTitle: 'Open Public Dataset in Datasette Lite',
    bridgeDesc: 'Need full Python/Datasette faceted UI or Parquet support? Launch a public CORS-enabled file URL in Datasette Lite (privacy flag analytics=off included).',
    bridgeOpen: 'Open in Datasette Lite',
    bridgeWarning: 'Note: Datasette Lite downloads Pyodide (tens of MB) in a new tab. Only use public HTTPS URLs — private local files stay in this browser.',
    attribution: 'Powered locally by sql.js (MIT) & Papa Parse (MIT). Optional external bridge to simonw/datasette-lite (Apache-2.0).',
    toRecipeLink: 'Clean / Transform Data in Recipe Studio',
    modifiedRows: 'Rows modified',
  },
  he: {
    subtitle: 'גררו קובצי CSV, Excel, JSON או SQLite והריצו שאילתות SQL מהירות מקומית בדפדפן (WebAssembly).',
    privacyNote: 'הרצה מקומית 100% בדפדפן · ללא העלאה לשרת · עובד אופליין ב-PWA',
    uploadTitle: 'גררו לכאן קובץ CSV, Excel (.xlsx), JSON או SQLite (.db)',
    uploadHint: 'תמיכה מלאה בעברית ו־UTF-8/BOM, זיהוי מפריד אוטומטי ו־JOIN בין מספר טבלאות.',
    chooseFile: 'בחר קובץ',
    samplesLabel: 'מאגרי דוגמה לטעינה מיידית',
    tablesHeading: 'טבלאות טעונות',
    noTables: 'אין טבלאות עדיין. העלו קובץ או טענו מאגר דוגמה.',
    sqlHeading: 'עורך שאילתות SQL',
    runSql: 'הרץ שאילתה',
    running: 'מריץ…',
    shortcutHint: 'Ctrl / ⌘ + Enter',
    resetDb: 'אפס מאגר',
    exportDb: 'הורד .db',
    exportCsv: 'ייצוא CSV',
    exportExcel: 'ייצוא Excel',
    exportJson: 'ייצוא JSON',
    rowsLabel: 'שורות',
    colsLabel: 'עמודות',
    emptyResult: 'הריצו שאילתת SQL כדי לראות תוצאות כאן.',
    loadingEngine: 'טוען מנוע SQLite WebAssembly (~670 KB)…',
    bridgeTitle: 'גשר לפתיחת מאגר ציבורי ב־Datasette Lite',
    bridgeDesc: 'רוצים ממשק Datasette/Python מלא או תמיכה בקובצי Parquet? פתחו קובץ ציבורי תומך CORS ישירות ב־Datasette Lite (כולל דגל פרטיות analytics=off).',
    bridgeOpen: 'פתח ב־Datasette Lite',
    bridgeWarning: 'שימו לב: Datasette Lite טוען סביבת Pyodide מלאה (עשרות MB) בלשונית חדשה. השתמשו רק בקישורי HTTPS ציבוריים.',
    attribution: 'מופעל מקומית באמצעות sql.js (MIT) ו־Papa Parse (MIT). גשר חיצוני אופציונלי ל־simonw/datasette-lite (Apache-2.0).',
    toRecipeLink: 'ניקוי והמרת נתונים בסטודיו המתכונים',
    modifiedRows: 'שורות ששונו',
  },
  es: {
    subtitle: 'Suelta archivos CSV, Excel, JSON o SQLite y ejecuta consultas SQL localmente con WebAssembly.',
    privacyNote: '100% en el navegador · Cero subidas al servidor · PWA offline',
    uploadTitle: 'Arrastra un archivo CSV, Excel (.xlsx), JSON o SQLite (.db)',
    uploadHint: 'Compatible con UTF-8/BOM, detección automática de delimitador y JOINs entre tablas.',
    chooseFile: 'Elegir archivo',
    samplesLabel: 'Conjuntos de ejemplo rápidos',
    tablesHeading: 'Tablas cargadas',
    noTables: 'Aún no hay tablas. Sube un archivo o carga un ejemplo.',
    sqlHeading: 'Editor de consultas SQL',
    runSql: 'Ejecutar',
    running: 'Ejecutando…',
    shortcutHint: 'Ctrl / ⌘ + Enter',
    resetDb: 'Reiniciar BD',
    exportDb: 'Descargar .db',
    exportCsv: 'Exportar CSV',
    exportExcel: 'Exportar Excel',
    exportJson: 'Exportar JSON',
    rowsLabel: 'filas',
    colsLabel: 'columnas',
    emptyResult: 'Ejecuta una consulta SQL para ver los resultados.',
    loadingEngine: 'Cargando motor SQLite WebAssembly (~670 KB)…',
    bridgeTitle: 'Abrir datos públicos en Datasette Lite',
    bridgeDesc: '¿Necesitas interfaz Python/Datasette completa o soporte Parquet? Abre una URL pública CORS con analytics=off.',
    bridgeOpen: 'Abrir en Datasette Lite',
    bridgeWarning: 'Datasette Lite descarga Pyodide (decenas de MB) en una nueva pestaña. Usa solo URLs HTTPS públicas.',
    attribution: 'Motor local: sql.js (MIT) y Papa Parse (MIT). Puente opcional a simonw/datasette-lite (Apache-2.0).',
    toRecipeLink: 'Transformar datos en Recipe Studio',
    modifiedRows: 'Filas modificadas',
  },
  fr: {
    subtitle: 'Déposez des fichiers CSV, Excel, JSON ou SQLite et exécutez vos requêtes SQL en local via WebAssembly.',
    privacyNote: '100% navigateur · Zéro envoi serveur · PWA hors-ligne',
    uploadTitle: 'Déposez un fichier CSV, Excel (.xlsx), JSON ou SQLite (.db)',
    uploadHint: 'Support UTF-8/BOM, détection automatique du séparateur et jointures SQL.',
    chooseFile: 'Choisir un fichier',
    samplesLabel: 'Jeux de données de démonstration',
    tablesHeading: 'Tables chargées',
    noTables: 'Aucune table pour l’instant. Importez un fichier ou un exemple.',
    sqlHeading: 'Éditeur SQL',
    runSql: 'Exécuter',
    running: 'Exécution…',
    shortcutHint: 'Ctrl / ⌘ + Enter',
    resetDb: 'Réinitialiser',
    exportDb: 'Télécharger .db',
    exportCsv: 'Exporter CSV',
    exportExcel: 'Exporter Excel',
    exportJson: 'Exporter JSON',
    rowsLabel: 'lignes',
    colsLabel: 'colonnes',
    emptyResult: 'Exécutez une requête SQL pour afficher les résultats.',
    loadingEngine: 'Chargement du moteur SQLite WebAssembly (~670 Ko)…',
    bridgeTitle: 'Ouvrir un jeu public dans Datasette Lite',
    bridgeDesc: 'Besoin de l’interface Python/Datasette complète ou du format Parquet ? Ouvrez une URL publique CORS avec analytics=off.',
    bridgeOpen: 'Ouvrir dans Datasette Lite',
    bridgeWarning: 'Datasette Lite télécharge Pyodide (dizaines de Mo). Utilisez uniquement des URL HTTPS publiques.',
    attribution: 'Moteur local : sql.js (MIT) & Papa Parse (MIT). Passerelle optionnelle vers simonw/datasette-lite (Apache-2.0).',
    toRecipeLink: 'Transformer les données dans Recipe Studio',
    modifiedRows: 'Lignes modifiées',
  },
  ar: {
    subtitle: 'اسحب ملفات CSV أو Excel أو JSON أو SQLite ونفّذ استعلامات SQL محلياً عبر WebAssembly.',
    privacyNote: '100% داخل المتصفح · بدون رفع للخادم · يدعم العمل دون إنترنت',
    uploadTitle: 'اسحب ملف CSV أو Excel (.xlsx) أو JSON أو SQLite (.db) هنا',
    uploadHint: 'يدعم العربية وUTF-8/BOM واكتشاف الفاصل تلقائياً والربط بين الجداول JOIN.',
    chooseFile: 'اختر ملفاً',
    samplesLabel: 'بيانات تجريبية سريعة',
    tablesHeading: 'الجداول المحمّلة',
    noTables: 'لا توجد جداول بعد. ارفع ملفاً أو حمّل مثالاً.',
    sqlHeading: 'محرر استعلامات SQL',
    runSql: 'تشغيل الاستعلام',
    running: 'جارٍ التنفيذ…',
    shortcutHint: 'Ctrl / ⌘ + Enter',
    resetDb: 'إعادة ضبط',
    exportDb: 'تنزيل .db',
    exportCsv: 'تصدير CSV',
    exportExcel: 'تصدير Excel',
    exportJson: 'تصدير JSON',
    rowsLabel: 'صف',
    colsLabel: 'أعمدة',
    emptyResult: 'شغّل استعلام SQL لعرض النتائج هنا.',
    loadingEngine: 'جارٍ تحميل محرك SQLite WebAssembly (~670 KB)…',
    bridgeTitle: 'فتح بيانات عامة في Datasette Lite',
    bridgeDesc: 'هل تحتاج واجهة Python/Datasette الكاملة أو ملفات Parquet؟ افتح رابطاً عاماً يدعم CORS مع analytics=off.',
    bridgeOpen: 'فتح في Datasette Lite',
    bridgeWarning: 'يقوم Datasette Lite بتحميل Pyodide (عشرات الميجابايت). استخدم روابط HTTPS عامة فقط.',
    attribution: 'يعمل محلياً عبر sql.js (MIT) وPapa Parse (MIT). جسر اختياري إلى simonw/datasette-lite (Apache-2.0).',
    toRecipeLink: 'تنظيف وتحويل البيانات في استودיו الوصفات',
    modifiedRows: 'الصفوف المعدّلة',
  },
  ru: {
    subtitle: 'Перетащите CSV, Excel, JSON или SQLite и выполняйте SQL-запросы локально через WebAssembly.',
    privacyNote: '100% в браузере · Без загрузки на сервер · Офлайн PWA',
    uploadTitle: 'Перетащите файл CSV, Excel (.xlsx), JSON или SQLite (.db)',
    uploadHint: 'Поддержка UTF-8/BOM, кириллицы, авто-определение разделителя и JOIN.',
    chooseFile: 'Выбрать файл',
    samplesLabel: 'Готовые примеры данных',
    tablesHeading: 'Загруженные таблицы',
    noTables: 'Таблиц пока нет. Загрузите файл или выберите пример.',
    sqlHeading: 'Редактор SQL',
    runSql: 'Выполнить',
    running: 'Выполняется…',
    shortcutHint: 'Ctrl / ⌘ + Enter',
    resetDb: 'Сбросить БД',
    exportDb: 'Скачать .db',
    exportCsv: 'Экспорт CSV',
    exportExcel: 'Экспорт Excel',
    exportJson: 'Экспорт JSON',
    rowsLabel: 'строк',
    colsLabel: 'колонок',
    emptyResult: 'Выполните SQL-запрос, чтобы увидеть результаты.',
    loadingEngine: 'Загрузка SQLite WebAssembly (~670 КБ)…',
    bridgeTitle: 'Открыть публичный файл в Datasette Lite',
    bridgeDesc: 'Нужен полный интерфейс Python/Datasette или поддержка Parquet? Откройте публичный CORS-URL с analytics=off.',
    bridgeOpen: 'Открыть в Datasette Lite',
    bridgeWarning: 'Datasette Lite загружает Pyodide (десятки МБ). Используйте только публичные HTTPS-ссылки.',
    attribution: 'Локальный движок: sql.js (MIT) и Papa Parse (MIT). Внешний мост к simonw/datasette-lite (Apache-2.0).',
    toRecipeLink: 'Очистить данные в Recipe Studio',
    modifiedRows: 'Изменено строк',
  },
};

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatCellValue(v: string | number | Uint8Array | null): string {
  if (v === null || v === undefined) return 'NULL';
  if (v instanceof Uint8Array) return `[BLOB ${v.byteLength}B]`;
  return String(v);
}

export default function SqliteCsvExplorer() {
  const { lang, t } = useI18n();
  const isRtl = t.dir === 'rtl';
  const ui = copyByLang[lang] || copyByLang.en;

  const clientRef = useRef<SqliteWorkerClient | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [engineReady, setEngineReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [tables, setTables] = useState<TableSchemaInfo[]>([]);
  const [sqlText, setSqlText] = useState(SAMPLE_DATASETS[0].defaultQuery);
  const [queryResult, setQueryResult] = useState<QueryResultPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [csvWarnings, setCsvWarnings] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // Datasette Lite Bridge state
  const [bridgeUrl, setBridgeUrl] = useState('');
  const [bridgeKind, setBridgeKind] = useState<DatasetteSourceKind>('csv');

  const computedBridgeLink = useMemo(
    () => buildDatasetteLiteUrl(bridgeUrl, bridgeKind),
    [bridgeUrl, bridgeKind]
  );

  const runQuery = useCallback(async (sqlToRun: string) => {
    const client = clientRef.current;
    if (!client || !sqlToRun.trim()) return;
    setBusy(true);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await client.query(sqlToRun);
      setQueryResult(res);
      setTables(res.tables);
      setPage(0);
      setSortCol(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }, []);

  const loadSample = useCallback(async (sampleId: string) => {
    const client = clientRef.current;
    const ds = SAMPLE_DATASETS.find((s) => s.id === sampleId);
    if (!client || !ds) return;
    setBusy(true);
    setError(null);
    setStatusMessage(null);
    try {
      const parsed = parseCsvToTable(ds.csv);
      const nextTables = await client.importTable({
        tableName: ds.tableName,
        columns: parsed.columns,
        types: parsed.types,
        rows: parsed.rows,
        replace: true,
      });
      setTables(nextTables);
      setSqlText(ds.defaultQuery);
      const res = await client.query(ds.defaultQuery);
      setQueryResult(res);
      setPage(0);
      setSortCol(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const client = new SqliteWorkerClient();
    clientRef.current = client;
    let active = true;

    (async () => {
      try {
        await client.init();
        if (!active) return;
        setEngineReady(true);
        // Load default retail sales sample so user sees live SQLite results immediately
        const ds = SAMPLE_DATASETS[0];
        const parsed = parseCsvToTable(ds.csv);
        const nextTables = await client.importTable({
          tableName: ds.tableName,
          columns: parsed.columns,
          types: parsed.types,
          rows: parsed.rows,
          replace: true,
        });
        if (!active) return;
        setTables(nextTables);
        const res = await client.query(ds.defaultQuery);
        if (!active) return;
        setQueryResult(res);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : String(err));
      }
    })();

    return () => {
      active = false;
      client.terminate();
      clientRef.current = null;
    };
  }, []);

  const handleImportFile = useCallback(async (file: File) => {
    const client = clientRef.current;
    if (!client) return;
    setBusy(true);
    setError(null);
    setCsvWarnings([]);
    setStatusMessage(null);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const baseName = sanitizeIdentifier(file.name.replace(/\.[^.]+$/, ''), 'uploaded_table');

      if (ext === 'db' || ext === 'sqlite' || ext === 'sqlite3') {
        const buffer = await file.arrayBuffer();
        const nextTables = await client.loadSqlite(buffer);
        setTables(nextTables);
        if (nextTables.length > 0) {
          const defaultSql = `SELECT * FROM ${quoteIdent(nextTables[0].name)} LIMIT 50;`;
          setSqlText(defaultSql);
          const res = await client.query(defaultSql);
          setQueryResult(res);
          setPage(0);
          setSortCol(null);
        } else {
          setQueryResult(null);
        }
        setStatusMessage(`Loaded ${file.name} (${nextTables.length} tables)`);
        return;
      }

      if (ext === 'xlsx' || ext === 'xls') {
        const buffer = await file.arrayBuffer();
        const wb = XLSX.read(buffer, { type: 'array' });
        const sheetName = wb.SheetNames[0];
        const sheet = wb.Sheets[sheetName];
        const rowsObj = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: null });
        const parsed = jsonArrayToTable(rowsObj);
        if (parsed.columns.length === 0) throw new Error('No tabular data found in the first worksheet.');
        const nextTables = await client.importTable({
          tableName: baseName,
          columns: parsed.columns,
          types: parsed.types,
          rows: parsed.rows,
          replace: true,
        });
        setTables(nextTables);
        const defaultSql = `SELECT * FROM ${quoteIdent(baseName)} LIMIT 50;`;
        setSqlText(defaultSql);
        const res = await client.query(defaultSql);
        setQueryResult(res);
        setPage(0);
        setSortCol(null);
        setStatusMessage(`Imported ${parsed.rows.length} rows into "${baseName}"`);
        return;
      }

      if (ext === 'json') {
        const text = await file.text();
        const data = JSON.parse(text);
        const arr = Array.isArray(data) ? data : [data];
        const parsed = jsonArrayToTable(arr as Record<string, unknown>[]);
        if (parsed.columns.length === 0) throw new Error('JSON file does not contain tabular objects.');
        const nextTables = await client.importTable({
          tableName: baseName,
          columns: parsed.columns,
          types: parsed.types,
          rows: parsed.rows,
          replace: true,
        });
        setTables(nextTables);
        const defaultSql = `SELECT * FROM ${quoteIdent(baseName)} LIMIT 50;`;
        setSqlText(defaultSql);
        const res = await client.query(defaultSql);
        setQueryResult(res);
        setPage(0);
        setSortCol(null);
        setStatusMessage(`Imported ${parsed.rows.length} rows into "${baseName}"`);
        return;
      }

      const text = await file.text();
      const parsed = parseCsvToTable(text, ext === 'tsv' ? '\t' : undefined);
      if (parsed.warnings && parsed.warnings.length > 0) {
        setCsvWarnings(parsed.warnings);
      }
      if (parsed.columns.length === 0) throw new Error('No columns or rows detected in CSV file.');
      const nextTables = await client.importTable({
        tableName: baseName,
        columns: parsed.columns,
        types: parsed.types,
        rows: parsed.rows,
        replace: true,
      });
      setTables(nextTables);
      const defaultSql = `SELECT * FROM ${quoteIdent(baseName)} LIMIT 50;`;
      setSqlText(defaultSql);
      const res = await client.query(defaultSql);
      setQueryResult(res);
      setPage(0);
      setSortCol(null);
      setStatusMessage(`Imported ${parsed.rows.length} rows into "${baseName}" (delim: ${parsed.delimiter === '\t' ? 'TAB' : parsed.delimiter})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }, []);

  const handleDropTable = async (tableName: string) => {
    const client = clientRef.current;
    if (!client) return;
    setBusy(true);
    try {
      const next = await client.dropTable(tableName);
      setTables(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    const client = clientRef.current;
    if (!client) return;
    setBusy(true);
    setError(null);
    setStatusMessage(null);
    try {
      const next = await client.reset();
      setTables(next);
      setQueryResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = () => {
    if (!queryResult || queryResult.columns.length === 0) return;
    const escape = (val: string | number | Uint8Array | null) => {
      const safe = sanitizeExcelCell(formatCellValue(val));
      const str = String(safe);
      return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };
    const header = queryResult.columns.map((c) => escape(c)).join(',');
    const body = queryResult.values.map((r) => r.map((v) => escape(v)).join(','));
    const csvContent = `\uFEFF${[header, ...body].join('\n')}`;
    downloadBlob(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }), 'query-results.csv');
  };

  const handleExportExcel = () => {
    if (!queryResult || queryResult.columns.length === 0) return;
    const safeRows = [
      queryResult.columns.map((c) => sanitizeExcelCell(c)),
      ...queryResult.values.map((r) => r.map((v) => (typeof v === 'number' ? v : sanitizeExcelCell(formatCellValue(v))))),
    ];
    const ws = XLSX.utils.aoa_to_sheet(safeRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Results');
    XLSX.writeFile(wb, 'query-results.xlsx');
  };

  const handleExportJson = () => {
    if (!queryResult || queryResult.columns.length === 0) return;
    const out = queryResult.values.map((row) => {
      const obj: Record<string, string | number | null> = {};
      queryResult.columns.forEach((col, i) => {
        const val = row[i];
        obj[col] = val instanceof Uint8Array ? `[BLOB ${val.byteLength}B]` : val;
      });
      return obj;
    });
    downloadBlob(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }), 'query-results.json');
  };

  const handleExportDb = async () => {
    const client = clientRef.current;
    if (!client) return;
    try {
      const bytes = await client.exportDb();
      downloadBlob(new Blob([bytes as unknown as BlobPart], { type: 'application/x-sqlite3' }), 'workspace.sqlite');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const sortedRows = useMemo(() => {
    if (!queryResult) return [];
    if (sortCol === null) return queryResult.values;
    const copy = [...queryResult.values];
    copy.sort((a, b) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      if (av === bv) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [queryResult, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));
  const pagedRows = sortedRows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Compact Header Metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight flex items-center gap-2.5">
            <Database className="w-6 h-6 text-secondary shrink-0" />
            <span>{dynamicTranslations['sqlite-csv-explorer']?.[lang]?.title || dynamicTranslations['sqlite-csv-explorer']?.en?.title}</span>
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant">{ui.subtitle}</p>
          <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{ui.privacyNote}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={localizePath('/calculators/data-recipe-studio', lang)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary hover:underline whitespace-nowrap"
          >
            <span>{ui.toRecipeLink}</span>
            {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
          </Link>
        </div>
      </div>

      {/* Drop Zone & Quick Sample Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleImportFile(file);
          }}
          className={`lg:col-span-7 rounded-2xl border-2 border-dashed p-5 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            dragActive
              ? 'border-secondary bg-secondary/5'
              : 'border-border-subtle bg-surface-container-lowest'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-on-surface">{ui.uploadTitle}</div>
              <p className="text-xs text-text-muted mt-0.5">{ui.uploadHint}</p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt,.json,.xlsx,.xls,.db,.sqlite,.sqlite3"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleImportFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            disabled={!engineReady || busy}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-on-secondary text-xs font-bold hover:bg-on-secondary-container transition-colors cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
          >
            <FolderOpen className="w-4 h-4" />
            <span>{ui.chooseFile}</span>
          </button>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 flex flex-col justify-between gap-3">
          <div className="text-xs font-bold uppercase tracking-wider text-text-muted">
            {ui.samplesLabel}
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_DATASETS.map((ds) => (
              <button
                key={ds.id}
                type="button"
                disabled={!engineReady || busy}
                onClick={() => void loadSample(ds.id)}
                className="px-3 py-1.5 rounded-lg border border-border-subtle bg-surface text-xs font-semibold text-on-surface hover:border-secondary hover:text-secondary transition-colors cursor-pointer disabled:opacity-50"
              >
                {ds.label[lang] || ds.label.en}
              </button>
            ))}
          </div>
          {!engineReady && !error && (
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-secondary" />
              <span>{ui.loadingEngine}</span>
            </div>
          )}
          {statusMessage && (
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {statusMessage}
            </div>
          )}
        </div>
      </div>

      {/* Main Workspace: Schema Sidebar + SQL Editor & Data Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Tables Sidebar */}
        <aside className="lg:col-span-3 rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-subtle">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-on-surface flex items-center gap-1.5">
              <Database className="w-4 h-4 text-secondary" />
              <span>{ui.tablesHeading}</span>
            </h2>
            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={busy || tables.length === 0}
              className="text-xs text-text-muted hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-40 flex items-center gap-1"
              title={ui.resetDb}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {tables.length === 0 ? (
            <p className="text-xs text-text-muted leading-relaxed py-3">{ui.noTables}</p>
          ) : (
            <div className="space-y-3">
              {tables.map((tbl) => (
                <div key={tbl.name} className="rounded-xl border border-border-subtle bg-surface p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const q = `SELECT * FROM ${quoteIdent(tbl.name)} LIMIT 50;`;
                        setSqlText(q);
                        void runQuery(q);
                      }}
                      className="flex items-center gap-1.5 text-xs font-bold text-primary-container hover:text-secondary transition-colors truncate cursor-pointer"
                    >
                      <Table2 className="w-3.5 h-3.5 shrink-0" />
                      <span dir="ltr" className="truncate font-mono-num">{tbl.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDropTable(tbl.name)}
                      className="text-text-muted hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                      aria-label={`Drop ${tbl.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-text-muted font-mono-num">
                    {tbl.rowCount.toLocaleString()} {ui.rowsLabel} · {tbl.columns.length} {ui.colsLabel}
                  </div>
                  <ul className="space-y-1 pt-1 border-t border-border-subtle/60" dir="ltr">
                    {tbl.columns.map((col) => (
                      <li key={col.name} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono-num text-on-surface truncate">{col.name}</span>
                        <span className="font-mono-num text-text-muted shrink-0">{col.type}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {tables.length > 0 && (
            <button
              type="button"
              onClick={() => void handleExportDb()}
              className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-border-subtle bg-surface text-xs font-bold text-on-surface hover:border-secondary hover:text-secondary transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{ui.exportDb}</span>
            </button>
          )}
        </aside>

        {/* SQL Editor + Result Table */}
        <div className="lg:col-span-9 space-y-4 min-w-0">
          <div className="rounded-2xl border border-border-subtle bg-surface-container-lowest p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-on-surface">
                {ui.sqlHeading}
              </h2>
              <span className="text-[11px] text-text-muted font-mono-num">{ui.shortcutHint}</span>
            </div>

            <textarea
              dir="ltr"
              spellCheck={false}
              value={sqlText}
              onChange={(e) => setSqlText(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  void runQuery(sqlText);
                }
              }}
              rows={5}
              className="w-full rounded-xl border border-border-subtle bg-surface p-3 font-mono-num text-xs sm:text-sm text-on-surface focus:outline-none focus:border-secondary resize-y leading-relaxed"
              placeholder="SELECT * FROM sales LIMIT 50;"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {SAMPLE_DATASETS[0].quickQueries.map((qq) => (
                  <button
                    key={qq.label}
                    type="button"
                    disabled={tables.length === 0 || busy}
                    onClick={() => {
                      const targetTbl = tables[0]?.name || 'sales';
                      const q = qq.sql.replace(/\bsales\b/g, quoteIdent(targetTbl));
                      setSqlText(q);
                      void runQuery(q);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-border-subtle bg-surface text-[11px] font-semibold text-on-surface-variant hover:text-secondary hover:border-secondary transition-colors cursor-pointer disabled:opacity-40"
                  >
                    {qq.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!engineReady || busy || !sqlText.trim()}
                onClick={() => void runQuery(sqlText)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-secondary text-on-secondary text-xs sm:text-sm font-bold hover:bg-on-secondary-container transition-colors cursor-pointer disabled:opacity-50"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>{busy ? ui.running : ui.runSql}</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span dir="ltr" className="font-mono-num break-words">{error}</span>
            </div>
          )}

          {csvWarnings.length > 0 && (
            <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <ul className="space-y-0.5 font-mono-num" dir="ltr">
                {csvWarnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Results Grid */}
          <div className="rounded-2xl border border-border-subtle bg-surface-container-lowest overflow-hidden">
            <div className="px-4 py-3 border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-text-muted font-mono-num">
                {queryResult
                  ? queryResult.columns.length > 0
                    ? `${queryResult.values.length.toLocaleString()} ${ui.rowsLabel} · ${queryResult.columns.length} ${ui.colsLabel} · ${queryResult.durationMs} ms`
                    : `${ui.modifiedRows}: ${queryResult.rowsModified} · ${queryResult.durationMs} ms`
                  : ui.emptyResult}
              </div>
              {queryResult && queryResult.columns.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border-subtle bg-surface text-[11px] font-bold text-on-surface hover:border-secondary hover:text-secondary cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>{ui.exportCsv}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border-subtle bg-surface text-[11px] font-bold text-on-surface hover:border-emerald-600 hover:text-emerald-700 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3 h-3" />
                    <span>{ui.exportExcel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border-subtle bg-surface text-[11px] font-bold text-on-surface hover:border-secondary hover:text-secondary cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>{ui.exportJson}</span>
                  </button>
                </div>
              )}
            </div>

            {queryResult && queryResult.columns.length > 0 && (
              <>
                <div className="overflow-x-auto" dir="ltr">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low border-b border-border-subtle">
                        {queryResult.columns.map((col, colIdx) => (
                          <th
                            key={col}
                            scope="col"
                            className="px-3 py-2.5 font-bold text-on-surface whitespace-nowrap cursor-pointer hover:text-secondary select-none"
                            onClick={() => {
                              if (sortCol === colIdx) {
                                setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                              } else {
                                setSortCol(colIdx);
                                setSortDir('asc');
                              }
                            }}
                          >
                            <span className="font-mono-num">{col}</span>
                            {sortCol === colIdx ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle/70">
                      {pagedRows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-surface-container-low/50 transition-colors">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3 py-2 whitespace-nowrap font-mono-num ${
                                cell === null
                                  ? 'text-text-muted italic'
                                  : typeof cell === 'number'
                                    ? 'text-right text-primary-container font-semibold'
                                    : 'text-on-surface'
                              }`}
                            >
                              {formatCellValue(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="px-4 py-2.5 border-t border-border-subtle flex items-center justify-between text-xs text-text-muted font-mono-num">
                    <span>
                      {page + 1} / {totalPages}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={page === 0}
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        className="p-1.5 rounded-lg border border-border-subtle hover:border-secondary disabled:opacity-40 cursor-pointer"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={page + 1 >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                        className="p-1.5 rounded-lg border border-border-subtle hover:border-secondary disabled:opacity-40 cursor-pointer"
                        aria-label="Next page"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Optional External Datasette Lite Bridge */}
      <section className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/15 p-5 space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-sm sm:text-base font-extrabold text-primary-container flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-amber-600" />
              <span>{ui.bridgeTitle}</span>
            </h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">{ui.bridgeDesc}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={bridgeKind}
            onChange={(e) => setBridgeKind(e.target.value as DatasetteSourceKind)}
            aria-label="Source format"
            className="rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs font-bold text-on-surface focus:outline-none focus:border-secondary"
          >
            <option value="csv">CSV URL</option>
            <option value="url">SQLite .db URL</option>
            <option value="json">JSON URL</option>
            <option value="parquet">Parquet URL</option>
            <option value="sql">SQL Script URL</option>
          </select>
          <input
            dir="ltr"
            type="url"
            value={bridgeUrl}
            onChange={(e) => setBridgeUrl(e.target.value)}
            placeholder="https://raw.githubusercontent.com/.../data.csv"
            className="flex-1 rounded-xl border border-border-subtle bg-surface px-3 py-2 font-mono-num text-xs text-on-surface focus:outline-none focus:border-secondary"
          />
          {computedBridgeLink ? (
            <a
              href={computedBridgeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 transition-colors whitespace-nowrap"
            >
              <span>{ui.bridgeOpen}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container text-text-muted text-xs font-bold whitespace-nowrap opacity-60">
              <span>{ui.bridgeOpen}</span>
            </span>
          )}
        </div>
        <p className="text-[11px] text-amber-900/80 dark:text-amber-200/80">{ui.bridgeWarning}</p>
      </section>

      {/* Open-Source Apache-2.0 Attribution */}
      <p className="text-[11px] text-text-muted pt-1">{ui.attribution}</p>
    </div>
  );
}
