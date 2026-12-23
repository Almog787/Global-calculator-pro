import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  GitBranchPlus,
  LayoutGrid,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import type { MindMapNode } from '../../lib/demoStudio/types';
import { createId, STROKE_PALETTE } from '../../lib/demoStudio/types';
import {
  exportMindMapToSvg,
  getVisibleMindMapNodes,
} from '../../lib/demoStudio/exporters';

const MM_W = 1100;
const MM_H = 560;

interface MindMapEditorProps {
  nodes: MindMapNode[];
  onChangeNodes: (next: MindMapNode[]) => void;
  onConvertToCanvas: () => void;
  onLoadStarter: () => void;
  isHebrew: boolean;
  compactMode?: boolean;
}

export default function MindMapEditor({
  nodes,
  onChangeNodes,
  onConvertToCanvas,
  onLoadStarter,
  isHebrew,
  compactMode = false,
}: MindMapEditorProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id || 'mm_root');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const visibleNodes = useMemo(() => getVisibleMindMapNodes(nodes), [nodes]);
  const nodeById = useMemo(() => new Map(visibleNodes.map((n) => [n.id, n])), [visibleNodes]);

  const hasChildren = (id: string) => nodes.some((n) => n.parentId === id);

  const addChild = (parentId: string) => {
    const parent = nodes.find((n) => n.id === parentId);
    if (!parent) return;
    const siblingCount = nodes.filter((n) => n.parentId === parentId).length;
    const goRight = parent.x >= MM_W / 2 - 40;
    const nextNode: MindMapNode = {
      id: createId('mm'),
      parentId,
      text: isHebrew ? 'רעיון חדש' : 'New Idea',
      x: Math.max(90, Math.min(MM_W - 90, parent.x + (goRight ? 185 : -185))),
      y: Math.max(60, Math.min(MM_H - 60, parent.y + (siblingCount - 0.5) * 76)),
      color: STROKE_PALETTE[(nodes.length + 1) % STROKE_PALETTE.length],
    };
    onChangeNodes(
      nodes.map((n) => (n.id === parentId ? { ...n, collapsed: false } : n)).concat(nextNode),
    );
    setSelectedId(nextNode.id);
    setEditingId(nextNode.id);
  };

  const addSibling = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node || !node.parentId) {
      addChild(nodeId);
      return;
    }
    const nextNode: MindMapNode = {
      id: createId('mm'),
      parentId: node.parentId,
      text: isHebrew ? 'ענף אח' : 'Sibling Idea',
      x: node.x,
      y: Math.max(60, Math.min(MM_H - 60, node.y + 78)),
      color: node.color,
    };
    onChangeNodes([...nodes, nextNode]);
    setSelectedId(nextNode.id);
    setEditingId(nextNode.id);
  };

  const deleteSubtree = (nodeId: string) => {
    const target = nodes.find((n) => n.id === nodeId);
    if (!target || target.parentId === null) return;
    const toRemove = new Set<string>([nodeId]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const n of nodes) {
        if (n.parentId && toRemove.has(n.parentId) && !toRemove.has(n.id)) {
          toRemove.add(n.id);
          changed = true;
        }
      }
    }
    const remaining = nodes.filter((n) => !toRemove.has(n.id));
    onChangeNodes(remaining);
    setSelectedId(target.parentId);
  };

  const toggleCollapse = (nodeId: string) => {
    onChangeNodes(
      nodes.map((n) => (n.id === nodeId ? { ...n, collapsed: !n.collapsed } : n)),
    );
  };

  const autoLayout = () => {
    const root = nodes.find((n) => n.parentId === null);
    if (!root) return;
    const updated = new Map<string, MindMapNode>();
    nodes.forEach((n) => updated.set(n.id, { ...n }));
    const rootCopy = updated.get(root.id)!;
    rootCopy.x = MM_W / 2;
    rootCopy.y = MM_H / 2;

    const topChildren = nodes.filter((n) => n.parentId === root.id);
    const leftGroup = topChildren.filter((_, idx) => idx % 2 === 0);
    const rightGroup = topChildren.filter((_, idx) => idx % 2 === 1);

    const placeBranch = (parent: MindMapNode, side: -1 | 1, level: number, yCenter: number) => {
      const children = nodes.filter((n) => n.parentId === parent.id);
      if (children.length === 0) return;
      const spread = Math.max(76, 260 / Math.max(1, level + 0.5));
      children.forEach((child, idx) => {
        const y =
          children.length === 1
            ? yCenter
            : yCenter + (idx - (children.length - 1) / 2) * spread;
        const cNode = updated.get(child.id)!;
        cNode.x = Math.max(95, Math.min(MM_W - 95, parent.x + side * (level === 1 ? 250 : 195)));
        cNode.y = Math.max(55, Math.min(MM_H - 55, y));
        placeBranch(cNode, side, level + 1, cNode.y);
      });
    };

    leftGroup.forEach((child, idx) => {
      const y = MM_H / 2 + (idx - (leftGroup.length - 1) / 2) * 165;
      const c = updated.get(child.id)!;
      c.x = MM_W / 2 - 260;
      c.y = Math.max(70, Math.min(MM_H - 70, y));
      placeBranch(c, -1, 2, c.y);
    });
    rightGroup.forEach((child, idx) => {
      const y = MM_H / 2 + (idx - (rightGroup.length - 1) / 2) * 165;
      const c = updated.get(child.id)!;
      c.x = MM_W / 2 + 260;
      c.y = Math.max(70, Math.min(MM_H - 70, y));
      placeBranch(c, 1, 2, c.y);
    });

    onChangeNodes(Array.from(updated.values()));
  };

  const toSvgCoords = (e: React.PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * MM_W,
      y: ((e.clientY - rect.top) / rect.height) * MM_H,
    };
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (compactMode || editingId) return;
    if (e.key === 'Tab') {
      e.preventDefault();
      addChild(selectedId);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      addSibling(selectedId);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      deleteSubtree(selectedId);
    }
  };

  const selectedNode = nodes.find((n) => n.id === selectedId);

  return (
    <div
      className="flex flex-col gap-3 w-full outline-none"
      tabIndex={compactMode ? -1 : 0}
      onKeyDown={handleKeyDown}
    >
      {!compactMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl p-2.5 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => addChild(selectedId)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 cursor-pointer"
            >
              <GitBranchPlus className="w-3.5 h-3.5" />
              <span>{isHebrew ? 'צומת בן (Tab)' : 'Add Child (Tab)'}</span>
            </button>
            <button
              type="button"
              onClick={() => addSibling(selectedId)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isHebrew ? 'צומת אח (Enter)' : 'Sibling (Enter)'}</span>
            </button>
            <button
              type="button"
              onClick={autoLayout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isHebrew ? 'סידור אוטומטי' : 'Auto Layout'}</span>
            </button>
            {selectedNode && selectedNode.parentId !== null && (
              <button
                type="button"
                onClick={() => deleteSubtree(selectedNode.id)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isHebrew ? 'מחק ענף' : 'Delete'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedNode && (
              <div className="flex items-center gap-1">
                {STROKE_PALETTE.slice(0, 6).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      onChangeNodes(
                        nodes.map((n) => (n.id === selectedNode.id ? { ...n, color: c } : n)),
                      )
                    }
                    className={`w-4 h-4 rounded-full border cursor-pointer ${
                      selectedNode.color === c ? 'ring-2 ring-teal-600' : 'border-slate-300'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={onConvertToCanvas}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>{isHebrew ? 'המר ללוח' : 'To Canvas'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportMindMapToSvg(nodes, MM_W, MM_H)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>SVG</span>
            </button>
            <button
              type="button"
              onClick={onLoadStarter}
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </button>
          </div>
        </div>
      )}

      <div className="relative w-full aspect-[1100/560] rounded-2xl border border-slate-300 bg-[#fafaf9] overflow-hidden shadow-inner">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${MM_W} ${MM_H}`}
          className="w-full h-full block touch-none select-none"
          onPointerMove={(e) => {
            if (!dragState) return;
            const p = toSvgCoords(e);
            onChangeNodes(
              nodes.map((n) =>
                n.id === dragState.id
                  ? {
                      ...n,
                      x: Math.max(70, Math.min(MM_W - 70, p.x - dragState.offsetX)),
                      y: Math.max(40, Math.min(MM_H - 40, p.y - dragState.offsetY)),
                    }
                  : n,
              ),
            );
          }}
          onPointerUp={() => setDragState(null)}
          onPointerCancel={() => setDragState(null)}
        >
          {/* Dynamic Curved Connectors */}
          {visibleNodes
            .filter((n) => n.parentId && nodeById.has(n.parentId))
            .map((n) => {
              const p = nodeById.get(n.parentId!)!;
              const mx = (p.x + n.x) / 2;
              return (
                <path
                  key={`edge_${n.id}`}
                  d={`M ${p.x} ${p.y} C ${mx} ${p.y}, ${mx} ${n.y}, ${n.x} ${n.y}`}
                  fill="none"
                  stroke={n.color}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  opacity={0.78}
                />
              );
            })}

          {/* Nodes */}
          {visibleNodes.map((n) => {
            const w = Math.max(126, Math.min(240, n.text.length * 9.5 + 36));
            const h = n.parentId === null ? 52 : 42;
            const isSel = n.id === selectedId && !compactMode;
            const collapsible = hasChildren(n.id);
            return (
              <g
                key={n.id}
                transform={`translate(${n.x - w / 2}, ${n.y - h / 2})`}
                onPointerDown={(e) => {
                  if (compactMode) return;
                  e.stopPropagation();
                  setSelectedId(n.id);
                  const p = toSvgCoords(e);
                  setDragState({ id: n.id, offsetX: p.x - n.x, offsetY: p.y - n.y });
                }}
                onDoubleClick={(e) => {
                  if (compactMode) return;
                  e.stopPropagation();
                  setEditingId(n.id);
                }}
                className={compactMode ? '' : 'cursor-grab active:cursor-grabbing'}
              >
                <rect
                  width={w}
                  height={h}
                  rx={12}
                  fill="#ffffff"
                  stroke={isSel ? '#0f172a' : n.color}
                  strokeWidth={isSel ? 3.2 : n.parentId === null ? 3 : 2.2}
                />
                <text
                  x={w / 2}
                  y={h / 2 + 5}
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
                  fontSize={n.parentId === null ? 15 : 13}
                  fontWeight={700}
                  fill="#0f172a"
                >
                  {n.text}
                </text>
                {collapsible && !compactMode && (
                  <g
                    transform={`translate(${w - 14}, ${h / 2 - 9})`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      toggleCollapse(n.id);
                    }}
                    className="cursor-pointer"
                  >
                    <circle cx={9} cy={9} r={9} fill={n.color} />
                    <foreignObject x={1} y={1} width={16} height={16}>
                      <div className="w-full h-full flex items-center justify-center text-white">
                        {n.collapsed ? (
                          <ChevronRight className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </div>
                    </foreignObject>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Inline text editor */}
        {editingId && !compactMode && (() => {
          const n = nodes.find((item) => item.id === editingId);
          if (!n) return null;
          return (
            <div
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2 bg-white border-2 border-teal-600 rounded-xl shadow-xl p-1"
              style={{
                left: `${(n.x / MM_W) * 100}%`,
                top: `${(n.y / MM_H) * 100}%`,
              }}
            >
              <input
                autoFocus
                value={n.text}
                onChange={(e) =>
                  onChangeNodes(
                    nodes.map((item) =>
                      item.id === n.id ? { ...item, text: e.target.value } : item,
                    ),
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === 'Escape') setEditingId(null);
                }}
                onBlur={() => setEditingId(null)}
                className="px-2.5 py-1 text-sm font-bold text-slate-900 outline-none min-w-[160px] text-center"
              />
            </div>
          );
        })()}
      </div>
    </div>
  );
}
