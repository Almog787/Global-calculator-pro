import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileText,
  GitFork,
  PenTool,
  ShieldCheck,
  Upload,
  Video,
} from 'lucide-react';
import { useI18n } from '../../contexts/i18n';
import type {
  BackgroundStyle,
  CanvasElement,
  MindMapNode,
} from '../../lib/demoStudio/types';
import {
  createStarterElements,
  createStarterMarkdown,
  createStarterMindMap,
} from '../../lib/demoStudio/types';
import {
  convertMindMapToCanvasElements,
  exportProjectJson,
  parseProjectJson,
} from '../../lib/demoStudio/exporters';
import RoughCanvasBoard from '../../components/demoStudio/RoughCanvasBoard';
import MindMapEditor from '../../components/demoStudio/MindMapEditor';
import MarkdownPresenter from '../../components/demoStudio/MarkdownPresenter';
import MultiSourceRecorder from '../../components/demoStudio/MultiSourceRecorder';

type StudioTab = 'canvas' | 'mindmap' | 'slides' | 'recorder';

const STORAGE_KEY = 'globalcalcpro_demo_canvas_studio_v1';

export default function DemoCanvasStudio() {
  const { lang } = useI18n();
  const isHebrew = lang === 'he';
  const boardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<StudioTab>('canvas');
  const [background, setBackground] = useState<BackgroundStyle>('dots');
  const [elements, setElements] = useState<CanvasElement[]>(() => createStarterElements(isHebrew));
  const [history, setHistory] = useState<CanvasElement[][]>([]);
  const [future, setFuture] = useState<CanvasElement[][]>([]);
  const [mindMapNodes, setMindMapNodes] = useState<MindMapNode[]>(() =>
    createStarterMindMap(isHebrew),
  );
  const [markdownDeck, setMarkdownDeck] = useState<string>(() => createStarterMarkdown(isHebrew));
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore saved local project
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = parseProjectJson(raw);
        setBackground(parsed.background);
        setElements(parsed.elements);
        setMindMapNodes(parsed.mindMapNodes);
        setMarkdownDeck(parsed.markdownDeck);
      }
    } catch {
      // Keep starter demo if storage is empty or corrupt
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save locally in browser
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 1,
          app: 'GlobalCalcPro-DemoCanvasStudio',
          exportedAt: new Date().toISOString(),
          background,
          elements,
          mindMapNodes,
          markdownDeck,
        }),
      );
    } catch {
      // Ignore quota errors gracefully
    }
  }, [background, elements, hydrated, markdownDeck, mindMapNodes]);

  const handleElementsChange = (next: CanvasElement[], pushHistory = false) => {
    if (pushHistory) {
      setHistory((prev) => [...prev.slice(-30), elements]);
      setFuture([]);
    }
    setElements(next);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [elements, ...f.slice(0, 30)]);
    setElements(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const [next, ...rest] = future;
    setFuture(rest);
    setHistory((h) => [...h.slice(-30), elements]);
    setElements(next);
  };

  const handleImportProject = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseProjectJson(text);
      setBackground(parsed.background);
      setElements(parsed.elements);
      setMindMapNodes(parsed.mindMapNodes);
      setMarkdownDeck(parsed.markdownDeck);
      setHistory([]);
      setFuture([]);
      setStatusNote(isHebrew ? 'הפרויקט נטען בהצלחה מהמחשב.' : 'Project loaded successfully.');
    } catch {
      setStatusNote(
        isHebrew ? 'קובץ הפרויקט אינו תקין.' : 'Invalid project JSON file.',
      );
    } finally {
      e.target.value = '';
      window.setTimeout(() => setStatusNote(null), 3000);
    }
  };

  const handleConvertMindMapToCanvas = () => {
    const converted = convertMindMapToCanvasElements(mindMapNodes);
    handleElementsChange(converted, true);
    setTab('canvas');
    setStatusNote(
      isHebrew ? 'מפת החשיבה הומרה ללוח ציור ידני.' : 'Mind map converted to editable Rough Canvas.',
    );
    window.setTimeout(() => setStatusNote(null), 3000);
  };

  const tabs: Array<{ id: StudioTab; icon: React.ReactNode; label: string }> = [
    { id: 'canvas', icon: <PenTool className="w-4 h-4" />, label: isHebrew ? 'לוח ציור' : 'Rough Canvas' },
    { id: 'mindmap', icon: <GitFork className="w-4 h-4" />, label: isHebrew ? 'מפת חשיבה' : 'Mind Map' },
    { id: 'slides', icon: <FileText className="w-4 h-4" />, label: isHebrew ? 'מצגת Markdown' : 'Markdown Slides' },
    { id: 'recorder', icon: <Video className="w-4 h-4" />, label: isHebrew ? 'הקלטה ו-Smart Zoom' : 'Smart Zoom Recorder' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Compact Canvas-First Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
            {isHebrew
              ? 'סטודיו לוח ציור, מצגות והקלטה עם Smart Zoom'
              : 'Demo Canvas Studio — Whiteboard, Slides & Smart Zoom'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {isHebrew
              ? 'תרשימים ידניים, מפות חשיבה, מצגות Markdown והקלטת עד 4 מקורות עם זום אוטומטי — 100% בדפדפן ללא שרת.'
              : 'Hand-drawn diagrams, mind maps, Markdown decks, and 4-source screen recording with Smart Zoom — 100% client-side.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isHebrew ? 'שמור מקומית בלבד' : '100% Local · No Server'}</span>
          </span>
          <button
            type="button"
            onClick={() =>
              exportProjectJson({
                version: 1,
                app: 'GlobalCalcPro-DemoCanvasStudio',
                exportedAt: new Date().toISOString(),
                background,
                elements,
                mindMapNodes,
                markdownDeck,
              })
            }
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isHebrew ? 'גיבוי JSON' : 'Backup JSON'}</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isHebrew ? 'שחזור' : 'Import'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportProject}
            className="hidden"
          />
        </div>
      </div>

      {statusNote && (
        <div className="px-4 py-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-semibold">
          {statusNote}
        </div>
      )}

      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
        {tabs.map((tItem) => (
          <button
            key={tItem.id}
            type="button"
            onClick={() => setTab(tItem.id)}
            className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              tab === tItem.id
                ? 'bg-white text-teal-800 shadow-sm border border-teal-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            {tItem.icon}
            <span>{tItem.label}</span>
          </button>
        ))}
      </div>

      {/* Keep canvas mounted subtly when recorder needs live capture */}
      <div className={tab === 'canvas' ? 'block' : 'hidden'}>
        <RoughCanvasBoard
          elements={elements}
          onChangeElements={handleElementsChange}
          background={background}
          onChangeBackground={setBackground}
          onUndo={handleUndo}
          onRedo={handleRedo}
          canUndo={history.length > 0}
          canRedo={future.length > 0}
          onClearBoard={() => handleElementsChange([], true)}
          onLoadStarter={() => handleElementsChange(createStarterElements(isHebrew), true)}
          onCanvasReady={(node) => {
            boardCanvasRef.current = node;
          }}
          isHebrew={isHebrew}
        />
      </div>

      {tab === 'mindmap' && (
        <MindMapEditor
          nodes={mindMapNodes}
          onChangeNodes={setMindMapNodes}
          onConvertToCanvas={handleConvertMindMapToCanvas}
          onLoadStarter={() => setMindMapNodes(createStarterMindMap(isHebrew))}
          isHebrew={isHebrew}
        />
      )}

      {tab === 'slides' && (
        <MarkdownPresenter
          markdown={markdownDeck}
          onChangeMarkdown={setMarkdownDeck}
          elements={elements}
          background={background}
          mindMapNodes={mindMapNodes}
          onLoadStarter={() => setMarkdownDeck(createStarterMarkdown(isHebrew))}
          isHebrew={isHebrew}
        />
      )}

      {tab === 'recorder' && (
        <MultiSourceRecorder boardCanvasRef={boardCanvasRef} isHebrew={isHebrew} />
      )}
    </div>
  );
}
