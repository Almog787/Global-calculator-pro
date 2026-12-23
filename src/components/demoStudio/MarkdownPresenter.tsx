import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Maximize2,
  Minimize2,
  Play,
  Sparkles,
} from 'lucide-react';
import { marked, type Token, type Tokens } from 'marked';
import type { BackgroundStyle, CanvasElement, MindMapNode } from '../../lib/demoStudio/types';
import RoughCanvasBoard from './RoughCanvasBoard';
import MindMapEditor from './MindMapEditor';

interface MarkdownPresenterProps {
  markdown: string;
  onChangeMarkdown: (next: string) => void;
  elements: CanvasElement[];
  background: BackgroundStyle;
  mindMapNodes: MindMapNode[];
  onLoadStarter: () => void;
  isHebrew: boolean;
}

const CODE_KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'import', 'export', 'from',
  'async', 'await', 'if', 'else', 'for', 'while', 'new', 'type', 'interface',
  'true', 'false', 'null', 'class', 'extends', 'def', 'print',
]);

function isSafeHref(url: string): boolean {
  const trimmed = (url || '').trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

function renderHighlightedCodeLine(line: string, lineIdx: number): React.ReactNode {
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokenRegex = /('[^']*'|"[^"]*"|`[^`]*`|\b[a-zA-Z_]\w*\b|\b\d+(?:\.\d+)?\b)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partKey = 0;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(codePart.slice(lastIndex, match.index));
    }
    const tok = match[0];
    if (tok.startsWith("'") || tok.startsWith('"') || tok.startsWith('`')) {
      nodes.push(
        <span key={partKey++} className="text-amber-300">
          {tok}
        </span>,
      );
    } else if (CODE_KEYWORDS.has(tok)) {
      nodes.push(
        <span key={partKey++} className="text-sky-300 font-semibold">
          {tok}
        </span>,
      );
    } else if (/^\d/.test(tok)) {
      nodes.push(
        <span key={partKey++} className="text-purple-300">
          {tok}
        </span>,
      );
    } else {
      nodes.push(tok);
    }
    lastIndex = match.index + tok.length;
  }
  if (lastIndex < codePart.length) {
    nodes.push(codePart.slice(lastIndex));
  }
  if (commentPart) {
    nodes.push(
      <span key="comment" className="text-emerald-400">
        {commentPart}
      </span>,
    );
  }

  return (
    <div key={lineIdx} className="min-h-[1.35em]">
      {nodes.length > 0 ? nodes : ' '}
    </div>
  );
}

function renderInlineTokens(tokens?: Token[], keyPrefix = 'in'): React.ReactNode[] {
  if (!tokens || tokens.length === 0) return [];
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'strong':
        return (
          <strong key={key} className="text-teal-300 font-bold">
            {renderInlineTokens((token as Tokens.Strong).tokens, key)}
          </strong>
        );
      case 'em':
        return (
          <em key={key} className="italic text-slate-100">
            {renderInlineTokens((token as Tokens.Em).tokens, key)}
          </em>
        );
      case 'del':
        return (
          <del key={key} className="line-through text-slate-400">
            {renderInlineTokens((token as Tokens.Del).tokens, key)}
          </del>
        );
      case 'codespan':
        return (
          <code
            key={key}
            className="px-1.5 py-0.5 rounded bg-slate-800 text-teal-200 font-mono text-[0.88em] border border-slate-700"
          >
            {(token as Tokens.Codespan).text}
          </code>
        );
      case 'link': {
        const linkTok = token as Tokens.Link;
        const safe = isSafeHref(linkTok.href);
        if (!safe) {
          return <span key={key}>{renderInlineTokens(linkTok.tokens, key)}</span>;
        }
        return (
          <a
            key={key}
            href={linkTok.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-300 underline decoration-teal-500/60 hover:text-teal-200"
          >
            {renderInlineTokens(linkTok.tokens, key)}
          </a>
        );
      }
      case 'br':
        return <br key={key} />;
      case 'escape':
      case 'text': {
        const textTok = token as Tokens.Text;
        if (textTok.tokens && textTok.tokens.length > 0) {
          return <React.Fragment key={key}>{renderInlineTokens(textTok.tokens, key)}</React.Fragment>;
        }
        return <React.Fragment key={key}>{textTok.text}</React.Fragment>;
      }
      default:
        return <React.Fragment key={key}>{'raw' in token ? String(token.raw) : ''}</React.Fragment>;
    }
  });
}

function renderBlockTokens(tokens: Token[], keyPrefix = 'blk'): React.ReactNode[] {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'heading': {
        const h = token as Tokens.Heading;
        const content = renderInlineTokens(h.tokens, key);
        if (h.depth === 1) {
          return (
            <h2 key={key} className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {content}
            </h2>
          );
        }
        if (h.depth === 2) {
          return (
            <h3 key={key} className="text-2xl font-bold text-white tracking-tight">
              {content}
            </h3>
          );
        }
        return (
          <h4 key={key} className="text-lg font-bold text-teal-200">
            {content}
          </h4>
        );
      }
      case 'paragraph': {
        const p = token as Tokens.Paragraph;
        return (
          <p key={key} className="text-base md:text-lg text-slate-200 leading-relaxed">
            {renderInlineTokens(p.tokens, key)}
          </p>
        );
      }
      case 'list': {
        const list = token as Tokens.List;
        const ListTag = list.ordered ? 'ol' : 'ul';
        return (
          <ListTag
            key={key}
            className={`space-y-2 ps-6 text-slate-200 text-base leading-relaxed ${
              list.ordered ? 'list-decimal' : 'list-disc'
            }`}
          >
            {list.items.map((item, itemIdx) => (
              <li key={`${key}-li-${itemIdx}`}>
                {item.tokens ? renderInlineTokens(item.tokens, `${key}-li-${itemIdx}`) : item.text}
              </li>
            ))}
          </ListTag>
        );
      }
      case 'blockquote': {
        const bq = token as Tokens.Blockquote;
        return (
          <blockquote
            key={key}
            className="border-s-4 border-teal-400 bg-teal-950/50 text-teal-100 px-4 py-3 rounded-e-xl space-y-2"
          >
            {renderBlockTokens(bq.tokens, key)}
          </blockquote>
        );
      }
      case 'code': {
        const code = token as Tokens.Code;
        const lines = code.text.split('\n');
        return (
          <pre
            key={key}
            dir="ltr"
            className="bg-slate-950 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed border border-slate-800 font-mono text-left"
          >
            <code>{lines.map((line, lIdx) => renderHighlightedCodeLine(line, lIdx))}</code>
          </pre>
        );
      }
      case 'table': {
        const tbl = token as Tokens.Table;
        return (
          <div key={key} className="overflow-x-auto rounded-xl border border-slate-700">
            <table className="w-full text-sm text-start border-collapse">
              <thead className="bg-slate-800/90 text-teal-200">
                <tr>
                  {tbl.header.map((cell, cIdx) => (
                    <th key={`${key}-h-${cIdx}`} className="px-3 py-2 font-semibold border-b border-slate-700 text-start">
                      {renderInlineTokens(cell.tokens, `${key}-h-${cIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {tbl.rows.map((row, rIdx) => (
                  <tr key={`${key}-r-${rIdx}`} className="bg-slate-900/50">
                    {row.map((cell, cIdx) => (
                      <td key={`${key}-r-${rIdx}-c-${cIdx}`} className="px-3 py-2 text-slate-200">
                        {renderInlineTokens(cell.tokens, `${key}-r-${rIdx}-c-${cIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      case 'hr':
        return <hr key={key} className="border-slate-700 my-2" />;
      case 'space':
        return null;
      default:
        return null;
    }
  });
}

function SafeMarkdownBlock({ content }: { content: string }) {
  const tokens = useMemo(() => {
    return marked.lexer(content, { gfm: true, breaks: true });
  }, [content]);

  return <div className="space-y-4">{renderBlockTokens(tokens)}</div>;
}

export default function MarkdownPresenter({
  markdown,
  onChangeMarkdown,
  elements,
  background,
  mindMapNodes,
  onLoadStarter,
  isHebrew,
}: MarkdownPresenterProps) {
  const slides = useMemo(() => {
    const parts = markdown.split(/\n---\s*\n/).map((s) => s.trim()).filter(Boolean);
    return parts.length > 0 ? parts : ['# Empty Slide'];
  }, [markdown]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPresenting, setIsPresenting] = useState(false);
  const [laserEnabled, setLaserEnabled] = useState(true);
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const safeIdx = Math.min(currentIdx, slides.length - 1);
  const activeSlideRaw = slides[safeIdx] || '';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      const forwardKey = isHebrew ? 'ArrowLeft' : 'ArrowRight';
      const backKey = isHebrew ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === forwardKey || e.key === ' ') {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(slides.length - 1, i + 1));
      } else if (e.key === backKey) {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Escape' && isPresenting) {
        setIsPresenting(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isPresenting, isHebrew, slides.length]);

  const toggleFullscreen = async () => {
    if (!isPresenting) {
      setIsPresenting(true);
      try {
        await stageRef.current?.requestFullscreen?.();
      } catch {
        // Fallback modal overlay works even if fullscreen API is blocked
      }
    } else {
      setIsPresenting(false);
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
      } catch {
        // ignore
      }
    }
  };

  // Split slide into markdown segments and embedded [[canvas]] / [[mindmap]] blocks
  const segments = useMemo(() => {
    return activeSlideRaw.split(/(\[\[(?:canvas|mindmap)\]\])/g).filter(Boolean);
  }, [activeSlideRaw]);

  const slideStage = (
    <div
      ref={stageRef}
      onMouseMove={(e) => {
        if (!laserEnabled) return;
        const rect = e.currentTarget.getBoundingClientRect();
        setLaserPos({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        });
      }}
      onMouseLeave={() => setLaserPos(null)}
      className={`relative flex flex-col justify-between bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-white rounded-2xl border border-slate-700 overflow-hidden shadow-xl ${
        isPresenting ? 'fixed inset-0 z-50 rounded-none p-10 md:p-16' : 'min-h-[420px] p-6 md:p-8'
      }`}
    >
      {/* Top Progress */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-4">
        <span className="font-mono font-semibold">
          {safeIdx + 1} / {slides.length}
        </span>
        <div className="flex-1 mx-4 h-1 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-teal-400 transition-all duration-300"
            style={{ width: `${((safeIdx + 1) / slides.length) * 100}%` }}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLaserEnabled((v) => !v)}
            title={isHebrew ? 'סמן לייזר' : 'Laser Pointer'}
            className={`p-1.5 rounded-lg border cursor-pointer ${
              laserEnabled
                ? 'border-rose-400 bg-rose-500/20 text-rose-300'
                : 'border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isHebrew ? 'מסך מלא' : 'Toggle Fullscreen'}
            className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            {isPresenting ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Rendered Slide Content */}
      <div className="flex-1 flex flex-col justify-center gap-4 overflow-y-auto max-w-4xl mx-auto w-full">
        {segments.map((seg, idx) => {
          if (seg === '[[canvas]]') {
            return (
              <div key={idx} className="w-full max-w-2xl mx-auto my-2">
                <RoughCanvasBoard
                  elements={elements}
                  onChangeElements={() => {}}
                  background={background}
                  onChangeBackground={() => {}}
                  onUndo={() => {}}
                  onRedo={() => {}}
                  canUndo={false}
                  canRedo={false}
                  onClearBoard={() => {}}
                  onLoadStarter={() => {}}
                  isHebrew={isHebrew}
                  compactMode
                />
              </div>
            );
          }
          if (seg === '[[mindmap]]') {
            return (
              <div key={idx} className="w-full max-w-2xl mx-auto my-2">
                <MindMapEditor
                  nodes={mindMapNodes}
                  onChangeNodes={() => {}}
                  onConvertToCanvas={() => {}}
                  onLoadStarter={() => {}}
                  isHebrew={isHebrew}
                  compactMode
                />
              </div>
            );
          }
          return <SafeMarkdownBlock key={idx} content={seg} />;
        })}
      </div>

      {/* Slide Controls */}
      <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-800/80 text-xs text-slate-400">
        <span className="font-medium">GlobalCalc Pro · Demo Studio</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white disabled:opacity-35 cursor-pointer"
          >
            {isHebrew ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            <span>{isHebrew ? 'הקודם' : 'Prev'}</span>
          </button>
          <button
            type="button"
            disabled={safeIdx >= slides.length - 1}
            onClick={() => setCurrentIdx((i) => Math.min(slides.length - 1, i + 1))}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white disabled:opacity-35 cursor-pointer"
          >
            <span>{isHebrew ? 'הבא' : 'Next'}</span>
            {isHebrew ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Laser Spotlight */}
      {laserEnabled && laserPos && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-rose-500/80 ring-4 ring-rose-400/40 shadow-[0_0_24px_8px_rgba(244,63,94,0.55)]"
          style={{ left: `${laserPos.x}%`, top: `${laserPos.y}%` }}
        />
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl p-2.5 shadow-sm">
        <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
          <span>
            {isHebrew
              ? 'הפרידו שקפים עם --- | שלבו [[canvas]] או [[mindmap]]'
              : 'Separate slides with --- | Embed [[canvas]] or [[mindmap]]'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLoadStarter}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{isHebrew ? 'תבנית דוגמה' : 'Starter Deck'}</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isHebrew ? 'מצב הצגה' : 'Present'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 flex flex-col">
          <textarea
            value={markdown}
            onChange={(e) => onChangeMarkdown(e.target.value)}
            spellCheck={false}
            className="flex-1 min-h-[420px] w-full rounded-2xl border border-slate-300 bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm p-4 leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-600 resize-y"
          />
        </div>
        <div className="lg:col-span-7 flex flex-col">{slideStage}</div>
      </div>
    </div>
  );
}
