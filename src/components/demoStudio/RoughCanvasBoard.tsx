import React, { useCallback, useEffect, useRef, useState } from 'react';
import rough from 'roughjs';
import {
  ArrowUpRight,
  Circle,
  Copy,
  Download,
  Eraser,
  Grid3X3,
  Minus,
  MousePointer2,
  Pencil,
  Redo2,
  Square,
  Trash2,
  Type,
  Undo2,
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyCenter,
  Sparkles,
  ImageDown,
} from 'lucide-react';
import type {
  BackgroundStyle,
  CanvasElement,
  CanvasTool,
  FillStyle,
} from '../../lib/demoStudio/types';
import {
  createId,
  FILL_PALETTE,
  STROKE_PALETTE,
} from '../../lib/demoStudio/types';
import {
  drawBackgroundOnCanvas,
  drawElementOnCanvas,
  exportCanvasToPng,
  exportCanvasToSvg,
} from '../../lib/demoStudio/exporters';

const BOARD_WIDTH = 1280;
const BOARD_HEIGHT = 720;

interface RoughCanvasBoardProps {
  elements: CanvasElement[];
  onChangeElements: (next: CanvasElement[], pushHistory?: boolean) => void;
  background: BackgroundStyle;
  onChangeBackground: (bg: BackgroundStyle) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onClearBoard: () => void;
  onLoadStarter: () => void;
  onCanvasReady?: (node: HTMLCanvasElement | null) => void;
  isHebrew: boolean;
  compactMode?: boolean;
}

function getElementBounds(el: CanvasElement) {
  if (el.type === 'freedraw' && el.points && el.points.length > 0) {
    const xs = el.points.map((p) => p.x);
    const ys = el.points.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    return { x: minX, y: minY, w: Math.max(12, maxX - minX), h: Math.max(12, maxY - minY) };
  }
  if (el.type === 'text') {
    const w = Math.max(80, (el.text?.length || 4) * ((el.fontSize || 18) * 0.58));
    const h = Math.max(26, (el.text?.split('\n').length || 1) * (el.fontSize || 18) * 1.35);
    return { x: el.x, y: el.y, w, h };
  }
  const minX = Math.min(el.x, el.x + el.width);
  const minY = Math.min(el.y, el.y + el.height);
  return {
    x: minX,
    y: minY,
    w: Math.max(10, Math.abs(el.width)),
    h: Math.max(10, Math.abs(el.height)),
  };
}

function hitTest(el: CanvasElement, px: number, py: number): boolean {
  const b = getElementBounds(el);
  const pad = 10;
  return px >= b.x - pad && px <= b.x + b.w + pad && py >= b.y - pad && py <= b.y + b.h + pad;
}

export default function RoughCanvasBoard({
  elements,
  onChangeElements,
  background,
  onChangeBackground,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onClearBoard,
  onLoadStarter,
  onCanvasReady,
  isHebrew,
  compactMode = false,
}: RoughCanvasBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<CanvasTool>('rect');
  const [strokeColor, setStrokeColor] = useState('#0f766e');
  const [fillColor, setFillColor] = useState('#ccfbf1');
  const [fillStyle, setFillStyle] = useState<FillStyle>('hachure');
  const [strokeWidth, setStrokeWidth] = useState(2.2);
  const [roughness, setRoughness] = useState(1.5);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [includeWatermark, setIncludeWatermark] = useState(true);

  const [draftElement, setDraftElement] = useState<CanvasElement | null>(null);
  const [textEditor, setTextEditor] = useState<{
    x: number;
    y: number;
    value: string;
    editingId?: string;
  } | null>(null);

  const interactionRef = useRef<{
    mode: 'none' | 'draw' | 'move' | 'resize';
    startX: number;
    startY: number;
    origEl?: CanvasElement;
    moved?: boolean;
  }>({ mode: 'none', startX: 0, startY: 0 });

  const setRefs = useCallback(
    (node: HTMLCanvasElement | null) => {
      canvasRef.current = node;
      onCanvasReady?.(node);
    },
    [onCanvasReady],
  );

  // Render scene on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawBackgroundOnCanvas(ctx, BOARD_WIDTH, BOARD_HEIGHT, background);
    const rc = rough.canvas(canvas);

    for (const el of elements) {
      drawElementOnCanvas(rc, ctx, el);
    }
    if (draftElement) {
      drawElementOnCanvas(rc, ctx, draftElement);
    }

    if (selectedId && !compactMode) {
      const sel = elements.find((e) => e.id === selectedId);
      if (sel) {
        const b = getElementBounds(sel);
        ctx.save();
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12);
        ctx.setLineDash([]);
        if (sel.type === 'rect' || sel.type === 'ellipse') {
          ctx.fillStyle = '#2563eb';
          ctx.fillRect(b.x + b.w + 1, b.y + b.h + 1, 10, 10);
        }
        ctx.restore();
      }
    }
  }, [elements, draftElement, background, selectedId, compactMode]);

  // Keyboard shortcuts
  useEffect(() => {
    if (compactMode) return;
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) onRedo();
        else onUndo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        const found = elements.find((el) => el.id === selectedId);
        if (found) {
          const clone: CanvasElement = {
            ...found,
            id: createId('el'),
            x: found.x + 24,
            y: found.y + 24,
            points: found.points?.map((p) => ({ x: p.x + 24, y: p.y + 24 })),
            seed: Math.floor(Math.random() * 10000),
          };
          onChangeElements([...elements, clone], true);
          setSelectedId(clone.id);
        }
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        onChangeElements(
          elements.filter((el) => el.id !== selectedId),
          true,
        );
        setSelectedId(null);
        return;
      }

      const keyMap: Record<string, CanvasTool> = {
        v: 'select',
        r: 'rect',
        o: 'ellipse',
        a: 'arrow',
        l: 'line',
        p: 'freedraw',
        t: 'text',
        e: 'eraser',
      };
      const mapped = keyMap[e.key.toLowerCase()];
      if (mapped && !mod) {
        setTool(mapped);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [compactMode, elements, onChangeElements, onRedo, onUndo, selectedId]);

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * BOARD_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * BOARD_HEIGHT,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (compactMode || textEditor) return;
    const { x, y } = toCanvasCoords(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    if (tool === 'eraser') {
      const hit = [...elements].reverse().find((el) => hitTest(el, x, y));
      if (hit) {
        onChangeElements(
          elements.filter((el) => el.id !== hit.id),
          true,
        );
        if (selectedId === hit.id) setSelectedId(null);
      }
      return;
    }

    if (tool === 'text') {
      const hitText = [...elements].reverse().find((el) => el.type === 'text' && hitTest(el, x, y));
      if (hitText) {
        setTextEditor({ x: hitText.x, y: hitText.y, value: hitText.text || '', editingId: hitText.id });
      } else {
        setTextEditor({ x, y, value: '' });
      }
      return;
    }

    if (tool === 'select') {
      if (selectedId) {
        const sel = elements.find((el) => el.id === selectedId);
        if (sel && (sel.type === 'rect' || sel.type === 'ellipse')) {
          const b = getElementBounds(sel);
          if (Math.abs(x - (b.x + b.w + 6)) < 16 && Math.abs(y - (b.y + b.h + 6)) < 16) {
            interactionRef.current = { mode: 'resize', startX: x, startY: y, origEl: { ...sel } };
            return;
          }
        }
      }
      const hit = [...elements].reverse().find((el) => hitTest(el, x, y));
      if (hit) {
        setSelectedId(hit.id);
        interactionRef.current = {
          mode: 'move',
          startX: x,
          startY: y,
          origEl: {
            ...hit,
            points: hit.points ? hit.points.map((p) => ({ ...p })) : undefined,
          },
          moved: false,
        };
      } else {
        setSelectedId(null);
      }
      return;
    }

    const base: CanvasElement = {
      id: createId('el'),
      type: tool,
      x,
      y,
      width: 0,
      height: 0,
      points: tool === 'freedraw' ? [{ x, y }] : undefined,
      strokeColor,
      fillColor,
      fillStyle: tool === 'rect' || tool === 'ellipse' ? fillStyle : 'none',
      strokeWidth,
      roughness,
      seed: Math.floor(Math.random() * 10000),
    };
    setSelectedId(null);
    setDraftElement(base);
    interactionRef.current = { mode: 'draw', startX: x, startY: y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const state = interactionRef.current;
    if (state.mode === 'none') return;
    const { x, y } = toCanvasCoords(e);

    if (state.mode === 'draw' && draftElement) {
      if (draftElement.type === 'freedraw') {
        setDraftElement({
          ...draftElement,
          points: [...(draftElement.points || []), { x, y }],
        });
      } else {
        setDraftElement({
          ...draftElement,
          width: x - state.startX,
          height: y - state.startY,
        });
      }
      return;
    }

    if (state.mode === 'move' && state.origEl) {
      const dx = x - state.startX;
      const dy = y - state.startY;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) state.moved = true;
      const orig = state.origEl;
      onChangeElements(
        elements.map((el) => {
          if (el.id !== orig.id) return el;
          if (el.type === 'freedraw' && orig.points) {
            return { ...el, points: orig.points.map((p) => ({ x: p.x + dx, y: p.y + dy })) };
          }
          return { ...el, x: orig.x + dx, y: orig.y + dy };
        }),
        false,
      );
      return;
    }

    if (state.mode === 'resize' && state.origEl) {
      const dx = x - state.startX;
      const dy = y - state.startY;
      const orig = state.origEl;
      onChangeElements(
        elements.map((el) =>
          el.id === orig.id
            ? {
                ...el,
                width: Math.max(24, orig.width + dx),
                height: Math.max(24, orig.height + dy),
              }
            : el,
        ),
        false,
      );
    }
  };

  const handlePointerUp = () => {
    const state = interactionRef.current;
    if (state.mode === 'draw' && draftElement) {
      const isTiny =
        draftElement.type === 'freedraw'
          ? (draftElement.points?.length || 0) < 2
          : Math.hypot(draftElement.width, draftElement.height) < 8;
      if (!isTiny) {
        onChangeElements([...elements, draftElement], true);
        setSelectedId(draftElement.id);
      }
      setDraftElement(null);
    } else if ((state.mode === 'move' && state.moved) || state.mode === 'resize') {
      onChangeElements(elements, true);
    }
    interactionRef.current = { mode: 'none', startX: 0, startY: 0 };
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (compactMode) return;
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * BOARD_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * BOARD_HEIGHT;
    const hitText = [...elements].reverse().find((el) => el.type === 'text' && hitTest(el, x, y));
    if (hitText) {
      setTextEditor({ x: hitText.x, y: hitText.y, value: hitText.text || '', editingId: hitText.id });
    }
  };

  const commitText = () => {
    if (!textEditor) return;
    const trimmed = textEditor.value.trim();
    if (textEditor.editingId) {
      if (!trimmed) {
        onChangeElements(
          elements.filter((el) => el.id !== textEditor.editingId),
          true,
        );
      } else {
        onChangeElements(
          elements.map((el) => (el.id === textEditor.editingId ? { ...el, text: trimmed } : el)),
          true,
        );
      }
    } else if (trimmed) {
      const next: CanvasElement = {
        id: createId('txt'),
        type: 'text',
        x: textEditor.x,
        y: textEditor.y,
        width: Math.max(100, trimmed.length * 10),
        height: 28,
        text: trimmed,
        fontSize: 18,
        strokeColor,
        fillColor: 'transparent',
        fillStyle: 'none',
        strokeWidth: 2,
        roughness: 1,
        seed: Math.floor(Math.random() * 10000),
      };
      onChangeElements([...elements, next], true);
      setSelectedId(next.id);
    }
    setTextEditor(null);
  };

  const duplicateSelected = () => {
    if (!selectedId) return;
    const found = elements.find((el) => el.id === selectedId);
    if (!found) return;
    const clone: CanvasElement = {
      ...found,
      id: createId('el'),
      x: found.x + 28,
      y: found.y + 28,
      points: found.points?.map((p) => ({ x: p.x + 28, y: p.y + 28 })),
      seed: Math.floor(Math.random() * 10000),
    };
    onChangeElements([...elements, clone], true);
    setSelectedId(clone.id);
  };

  const alignSelected = (axis: 'h' | 'v') => {
    if (!selectedId) return;
    const found = elements.find((el) => el.id === selectedId);
    if (!found) return;
    const b = getElementBounds(found);
    onChangeElements(
      elements.map((el) => {
        if (el.id !== selectedId) return el;
        if (axis === 'h') return { ...el, x: (BOARD_WIDTH - b.w) / 2 };
        return { ...el, y: (BOARD_HEIGHT - b.h) / 2 };
      }),
      true,
    );
  };

  const toolItems: Array<{ id: CanvasTool; icon: React.ReactNode; label: string; key: string }> = [
    { id: 'select', icon: <MousePointer2 className="w-4 h-4" />, label: isHebrew ? 'בחירה' : 'Select', key: 'V' },
    { id: 'rect', icon: <Square className="w-4 h-4" />, label: isHebrew ? 'מלבן' : 'Rect', key: 'R' },
    { id: 'ellipse', icon: <Circle className="w-4 h-4" />, label: isHebrew ? 'אליפסה' : 'Ellipse', key: 'O' },
    { id: 'arrow', icon: <ArrowUpRight className="w-4 h-4" />, label: isHebrew ? 'חץ' : 'Arrow', key: 'A' },
    { id: 'line', icon: <Minus className="w-4 h-4" />, label: isHebrew ? 'קו' : 'Line', key: 'L' },
    { id: 'freedraw', icon: <Pencil className="w-4 h-4" />, label: isHebrew ? 'חופשי' : 'Draw', key: 'P' },
    { id: 'text', icon: <Type className="w-4 h-4" />, label: isHebrew ? 'טקסט' : 'Text', key: 'T' },
    { id: 'eraser', icon: <Eraser className="w-4 h-4" />, label: isHebrew ? 'מחק' : 'Eraser', key: 'E' },
  ];

  return (
    <div className="flex flex-col gap-3 w-full">
      {!compactMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl p-2.5 shadow-sm">
          {/* Tools */}
          <div className="flex flex-wrap items-center gap-1">
            {toolItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                title={`${item.label} (${item.key})`}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  tool === item.id
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span className="hidden xl:inline">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Undo / Redo / Selection / Clear */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Shift+Z)"
              className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            {selectedId && (
              <>
                <button
                  type="button"
                  onClick={duplicateSelected}
                  title={isHebrew ? 'שכפול (Ctrl+D)' : 'Duplicate (Ctrl+D)'}
                  className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => alignSelected('h')}
                  title={isHebrew ? 'מרכוז אופקי' : 'Center Horizontally'}
                  className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <AlignHorizontalJustifyCenter className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => alignSelected('v')}
                  title={isHebrew ? 'מרכוז אנכי' : 'Center Vertically'}
                  className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <AlignVerticalJustifyCenter className="w-4 h-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onLoadStarter}
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{isHebrew ? 'דוגמה' : 'Demo'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedId(null);
                onClearBoard();
              }}
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isHebrew ? 'נקה' : 'Clear'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Style & Export Strip */}
      {!compactMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Stroke Color */}
            <div className="flex items-center gap-1">
              <span className="font-semibold text-slate-600">{isHebrew ? 'קו:' : 'Stroke:'}</span>
              {STROKE_PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setStrokeColor(c)}
                  aria-label={`Stroke ${c}`}
                  className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                    strokeColor === c ? 'ring-2 ring-teal-600 scale-110' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            {/* Fill Color */}
            <div className="flex items-center gap-1">
              <span className="font-semibold text-slate-600">{isHebrew ? 'מילוי:' : 'Fill:'}</span>
              {FILL_PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFillColor(c)}
                  aria-label={`Fill ${c}`}
                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                    fillColor === c ? 'ring-2 ring-teal-600 scale-110' : 'border-slate-300'
                  }`}
                  style={{
                    backgroundColor: c === 'transparent' ? '#ffffff' : c,
                    backgroundImage:
                      c === 'transparent'
                        ? 'linear-gradient(45deg, transparent 45%, #ef4444 45%, #ef4444 55%, transparent 55%)'
                        : undefined,
                  }}
                />
              ))}
            </div>

            {/* Roughness */}
            <label className="flex items-center gap-1.5 font-semibold text-slate-600">
              <span>{isHebrew ? 'רעד:' : 'Rough:'}</span>
              <input
                type="range"
                min={0}
                max={3.5}
                step={0.1}
                value={roughness}
                onChange={(e) => setRoughness(parseFloat(e.target.value))}
                className="w-16 accent-teal-700"
              />
              <span className="w-6 text-slate-800">{roughness.toFixed(1)}</span>
            </label>

            {/* Stroke Width */}
            <label className="flex items-center gap-1.5 font-semibold text-slate-600">
              <span>{isHebrew ? 'עובי:' : 'Width:'}</span>
              <input
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
                className="w-14 accent-teal-700"
              />
            </label>

            {/* Fill Style */}
            <select
              value={fillStyle}
              onChange={(e) => setFillStyle(e.target.value as FillStyle)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700"
            >
              <option value="none">{isHebrew ? 'ללא מילוי' : 'No fill'}</option>
              <option value="hachure">{isHebrew ? 'קווים' : 'Hachure'}</option>
              <option value="cross-hatch">{isHebrew ? 'שתי וערב' : 'Cross-hatch'}</option>
              <option value="solid">{isHebrew ? 'אחיד' : 'Solid'}</option>
            </select>

            {/* Background */}
            <div className="flex items-center gap-1 border-s border-slate-300 ps-2">
              <Grid3X3 className="w-3.5 h-3.5 text-slate-500" />
              {(['dots', 'grid', 'plain'] as BackgroundStyle[]).map((bgOpt) => (
                <button
                  key={bgOpt}
                  type="button"
                  onClick={() => onChangeBackground(bgOpt)}
                  className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                    background === bgOpt ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {bgOpt === 'dots'
                    ? isHebrew
                      ? 'נקודות'
                      : 'Dots'
                    : bgOpt === 'grid'
                      ? isHebrew
                        ? 'רשת'
                        : 'Grid'
                      : isHebrew
                        ? 'חלק'
                        : 'Plain'}
                </button>
              ))}
            </div>
          </div>

          {/* Export */}
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={includeWatermark}
                onChange={(e) => setIncludeWatermark(e.target.checked)}
                className="accent-teal-700"
              />
              <span>{isHebrew ? 'ייחוס' : 'Badge'}</span>
            </label>
            <button
              type="button"
              onClick={() =>
                exportCanvasToSvg(elements, background, BOARD_WIDTH, BOARD_HEIGHT, includeWatermark)
              }
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>SVG</span>
            </button>
            <button
              type="button"
              onClick={() => canvasRef.current && exportCanvasToPng(canvasRef.current)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white font-semibold hover:bg-slate-900 cursor-pointer"
            >
              <ImageDown className="w-3.5 h-3.5" />
              <span>PNG</span>
            </button>
          </div>
        </div>
      )}

      {/* Interactive Canvas Surface */}
      <div className="relative w-full aspect-[16/9] rounded-2xl border border-slate-300 bg-white overflow-hidden shadow-inner">
        <canvas
          ref={setRefs}
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={handleDoubleClick}
          className={`w-full h-full block touch-none ${
            compactMode
              ? 'pointer-events-none'
              : tool === 'select'
                ? 'cursor-default'
                : tool === 'text'
                  ? 'cursor-text'
                  : 'cursor-crosshair'
          }`}
        />

        {textEditor && (
          <div
            className="absolute z-20 flex items-center gap-1 bg-white border-2 border-teal-600 rounded-lg p-1 shadow-lg"
            style={{
              left: `${(textEditor.x / BOARD_WIDTH) * 100}%`,
              top: `${(textEditor.y / BOARD_HEIGHT) * 100}%`,
            }}
          >
            <input
              autoFocus
              value={textEditor.value}
              onChange={(e) => setTextEditor({ ...textEditor, value: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitText();
                if (e.key === 'Escape') setTextEditor(null);
              }}
              onBlur={commitText}
              placeholder={isHebrew ? 'הקלד טקסט...' : 'Type text...'}
              className="text-sm font-semibold px-2 py-1 outline-none min-w-[160px] text-slate-900"
            />
          </div>
        )}
      </div>
    </div>
  );
}
