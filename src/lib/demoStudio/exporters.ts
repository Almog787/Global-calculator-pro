import rough from 'roughjs';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import type {
  BackgroundStyle,
  CanvasElement,
  DemoProjectFile,
  MindMapNode,
  ZoomKeyframe,
} from './types';
import { createId } from './types';

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function drawElementOnCanvas(
  rc: ReturnType<typeof rough.canvas>,
  ctx: CanvasRenderingContext2D,
  el: CanvasElement,
): void {
  const opts = {
    stroke: el.strokeColor,
    strokeWidth: el.strokeWidth,
    roughness: el.roughness,
    seed: el.seed,
    fill: el.fillStyle !== 'none' && el.fillColor !== 'transparent' ? el.fillColor : undefined,
    fillStyle: el.fillStyle === 'none' ? undefined : el.fillStyle,
    fillWeight: Math.max(1, el.strokeWidth * 0.65),
    hachureGap: 7,
  };

  if (el.type === 'rect') {
    rc.rectangle(el.x, el.y, el.width, el.height, opts);
  } else if (el.type === 'ellipse') {
    rc.ellipse(
      el.x + el.width / 2,
      el.y + el.height / 2,
      Math.max(4, Math.abs(el.width)),
      Math.max(4, Math.abs(el.height)),
      opts,
    );
  } else if (el.type === 'line') {
    rc.line(el.x, el.y, el.x + el.width, el.y + el.height, opts);
  } else if (el.type === 'arrow') {
    const x2 = el.x + el.width;
    const y2 = el.y + el.height;
    rc.line(el.x, el.y, x2, y2, opts);
    const angle = Math.atan2(y2 - el.y, x2 - el.x);
    const headLen = Math.max(12, el.strokeWidth * 5);
    const p1x = x2 - headLen * Math.cos(angle - Math.PI / 6);
    const p1y = y2 - headLen * Math.sin(angle - Math.PI / 6);
    const p2x = x2 - headLen * Math.cos(angle + Math.PI / 6);
    const p2y = y2 - headLen * Math.sin(angle + Math.PI / 6);
    rc.line(x2, y2, p1x, p1y, { ...opts, fill: undefined });
    rc.line(x2, y2, p2x, p2y, { ...opts, fill: undefined });
  } else if (el.type === 'freedraw' && el.points && el.points.length >= 2) {
    rc.linearPath(
      el.points.map((p) => [p.x, p.y] as [number, number]),
      { ...opts, fill: undefined, roughness: Math.max(0.4, el.roughness * 0.6) },
    );
  } else if (el.type === 'text' && el.text) {
    ctx.save();
    ctx.font = `600 ${el.fontSize || 18}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = el.strokeColor;
    ctx.textBaseline = 'top';
    const lines = el.text.split('\n');
    const lineHeight = (el.fontSize || 18) * 1.35;
    lines.forEach((line, idx) => {
      ctx.fillText(line, el.x, el.y + idx * lineHeight);
    });
    ctx.restore();
  }
}

export function drawBackgroundOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundStyle,
): void {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  if (bg === 'dots') {
    ctx.fillStyle = '#cbd5e1';
    for (let x = 24; x < width; x += 24) {
      for (let y = 24; y < height; y += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (bg === 'grid') {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 28) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += 28) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }
}

export function exportCanvasToSvg(
  elements: CanvasElement[],
  bg: BackgroundStyle,
  width = 1280,
  height = 720,
  includeWatermark = true,
): void {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bgRect.setAttribute('width', String(width));
  bgRect.setAttribute('height', String(height));
  bgRect.setAttribute('fill', '#ffffff');
  svg.appendChild(bgRect);

  if (bg === 'dots') {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const pattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
    pattern.setAttribute('id', 'dots-pattern');
    pattern.setAttribute('width', '24');
    pattern.setAttribute('height', '24');
    pattern.setAttribute('patternUnits', 'userSpaceOnUse');
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', '12');
    dot.setAttribute('cy', '12');
    dot.setAttribute('r', '1.2');
    dot.setAttribute('fill', '#cbd5e1');
    pattern.appendChild(dot);
    defs.appendChild(pattern);
    svg.appendChild(defs);
    const fill = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    fill.setAttribute('width', String(width));
    fill.setAttribute('height', String(height));
    fill.setAttribute('fill', 'url(#dots-pattern)');
    svg.appendChild(fill);
  } else if (bg === 'grid') {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const pattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
    pattern.setAttribute('id', 'grid-pattern');
    pattern.setAttribute('width', '28');
    pattern.setAttribute('height', '28');
    pattern.setAttribute('patternUnits', 'userSpaceOnUse');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M 28 0 L 0 0 0 28');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#e2e8f0');
    path.setAttribute('stroke-width', '1');
    pattern.appendChild(path);
    defs.appendChild(pattern);
    svg.appendChild(defs);
    const fill = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    fill.setAttribute('width', String(width));
    fill.setAttribute('height', String(height));
    fill.setAttribute('fill', 'url(#grid-pattern)');
    svg.appendChild(fill);
  }

  const rs = rough.svg(svg);
  for (const el of elements) {
    const opts = {
      stroke: el.strokeColor,
      strokeWidth: el.strokeWidth,
      roughness: el.roughness,
      seed: el.seed,
      fill: el.fillStyle !== 'none' && el.fillColor !== 'transparent' ? el.fillColor : undefined,
      fillStyle: el.fillStyle === 'none' ? undefined : el.fillStyle,
      fillWeight: Math.max(1, el.strokeWidth * 0.65),
      hachureGap: 7,
    };

    if (el.type === 'rect') {
      svg.appendChild(rs.rectangle(el.x, el.y, el.width, el.height, opts));
    } else if (el.type === 'ellipse') {
      svg.appendChild(
        rs.ellipse(
          el.x + el.width / 2,
          el.y + el.height / 2,
          Math.max(4, Math.abs(el.width)),
          Math.max(4, Math.abs(el.height)),
          opts,
        ),
      );
    } else if (el.type === 'line') {
      svg.appendChild(rs.line(el.x, el.y, el.x + el.width, el.y + el.height, opts));
    } else if (el.type === 'arrow') {
      const x2 = el.x + el.width;
      const y2 = el.y + el.height;
      svg.appendChild(rs.line(el.x, el.y, x2, y2, opts));
      const angle = Math.atan2(y2 - el.y, x2 - el.x);
      const headLen = Math.max(12, el.strokeWidth * 5);
      svg.appendChild(
        rs.line(
          x2,
          y2,
          x2 - headLen * Math.cos(angle - Math.PI / 6),
          y2 - headLen * Math.sin(angle - Math.PI / 6),
          { ...opts, fill: undefined },
        ),
      );
      svg.appendChild(
        rs.line(
          x2,
          y2,
          x2 - headLen * Math.cos(angle + Math.PI / 6),
          y2 - headLen * Math.sin(angle + Math.PI / 6),
          { ...opts, fill: undefined },
        ),
      );
    } else if (el.type === 'freedraw' && el.points && el.points.length >= 2) {
      svg.appendChild(
        rs.linearPath(
          el.points.map((p) => [p.x, p.y] as [number, number]),
          { ...opts, fill: undefined, roughness: Math.max(0.4, el.roughness * 0.6) },
        ),
      );
    } else if (el.type === 'text' && el.text) {
      const textEl = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      textEl.setAttribute('x', String(el.x));
      textEl.setAttribute('y', String(el.y + (el.fontSize || 18)));
      textEl.setAttribute('fill', el.strokeColor);
      textEl.setAttribute('font-size', String(el.fontSize || 18));
      textEl.setAttribute('font-weight', '600');
      textEl.setAttribute('font-family', 'Plus Jakarta Sans, system-ui, sans-serif');
      textEl.textContent = el.text;
      svg.appendChild(textEl);
    }
  }

  if (includeWatermark) {
    const wm = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    wm.setAttribute('x', String(width - 16));
    wm.setAttribute('y', String(height - 14));
    wm.setAttribute('text-anchor', 'end');
    wm.setAttribute('fill', '#64748b');
    wm.setAttribute('font-size', '12');
    wm.setAttribute('font-family', 'system-ui, sans-serif');
    wm.textContent = 'globalcalcpro.com · Demo Studio';
    svg.appendChild(wm);
  }

  const serializer = new XMLSerializer();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n${serializer.serializeToString(svg)}`;
  triggerDownload(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }), 'demo-canvas.svg');
}

export function exportCanvasToPng(canvas: HTMLCanvasElement, filename = 'demo-canvas.png'): void {
  canvas.toBlob((blob) => {
    if (blob) triggerDownload(blob, filename);
  }, 'image/png');
}

export function getVisibleMindMapNodes(nodes: MindMapNode[]): MindMapNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return nodes.filter((node) => {
    let curr = node.parentId ? byId.get(node.parentId) : undefined;
    while (curr) {
      if (curr.collapsed) return false;
      curr = curr.parentId ? byId.get(curr.parentId) : undefined;
    }
    return true;
  });
}

export function exportMindMapToSvg(nodes: MindMapNode[], width = 1100, height = 560): void {
  const visible = getVisibleMindMapNodes(nodes);
  const byId = new Map(visible.map((n) => [n.id, n]));

  const edges = visible
    .filter((n) => n.parentId && byId.has(n.parentId))
    .map((n) => {
      const p = byId.get(n.parentId!)!;
      const mx = (p.x + n.x) / 2;
      return `<path d="M ${p.x} ${p.y} C ${mx} ${p.y}, ${mx} ${n.y}, ${n.x} ${n.y}" fill="none" stroke="${escapeXml(n.color)}" stroke-width="2.6" stroke-linecap="round" opacity="0.82"/>`;
    })
    .join('\n');

  const nodeShapes = visible
    .map((n) => {
      const w = Math.max(120, Math.min(240, n.text.length * 9.5 + 36));
      const h = n.parentId === null ? 50 : 40;
      return `<g transform="translate(${n.x - w / 2}, ${n.y - h / 2})">
        <rect width="${w}" height="${h}" rx="12" fill="#ffffff" stroke="${escapeXml(n.color)}" stroke-width="${n.parentId === null ? 3 : 2.2}"/>
        <text x="${w / 2}" y="${h / 2 + 5}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="${n.parentId === null ? 15 : 13}" font-weight="700" fill="#0f172a">${escapeXml(n.text)}</text>
      </g>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="#fafaf9"/>
  ${edges}
  ${nodeShapes}
  <text x="${width - 16}" y="${height - 12}" text-anchor="end" font-family="system-ui, sans-serif" font-size="11" fill="#64748b">globalcalcpro.com · Demo Studio</text>
</svg>`;
  triggerDownload(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }), 'demo-mindmap.svg');
}

export function convertMindMapToCanvasElements(nodes: MindMapNode[]): CanvasElement[] {
  const visible = getVisibleMindMapNodes(nodes);
  const byId = new Map(visible.map((n) => [n.id, n]));
  const result: CanvasElement[] = [];

  for (const n of visible) {
    if (n.parentId && byId.has(n.parentId)) {
      const p = byId.get(n.parentId)!;
      result.push({
        id: createId('mm_edge'),
        type: 'arrow',
        x: p.x,
        y: p.y,
        width: n.x - p.x,
        height: n.y - p.y,
        strokeColor: n.color,
        fillColor: 'transparent',
        fillStyle: 'none',
        strokeWidth: 2,
        roughness: 1.3,
        seed: Math.floor(Math.random() * 10000),
      });
    }
  }

  for (const n of visible) {
    const w = Math.max(130, Math.min(240, n.text.length * 9 + 34));
    const h = n.parentId === null ? 54 : 44;
    result.push({
      id: createId('mm_box'),
      type: 'rect',
      x: n.x - w / 2,
      y: n.y - h / 2,
      width: w,
      height: h,
      strokeColor: n.color,
      fillColor: '#ffffff',
      fillStyle: 'solid',
      strokeWidth: n.parentId === null ? 2.6 : 2,
      roughness: 1.4,
      seed: Math.floor(Math.random() * 10000),
    });
    result.push({
      id: createId('mm_txt'),
      type: 'text',
      x: n.x - w / 2 + 14,
      y: n.y - 9,
      width: w - 28,
      height: 24,
      text: n.text,
      fontSize: n.parentId === null ? 15 : 13,
      strokeColor: '#0f172a',
      fillColor: 'transparent',
      fillStyle: 'none',
      strokeWidth: 2,
      roughness: 1,
      seed: Math.floor(Math.random() * 10000),
    });
  }

  return result;
}

export function exportProjectJson(project: DemoProjectFile): void {
  const json = JSON.stringify(project, null, 2);
  triggerDownload(
    new Blob([json], { type: 'application/json;charset=utf-8' }),
    `demo-studio-project-${new Date().toISOString().slice(0, 10)}.json`,
  );
}

export function parseProjectJson(raw: string): DemoProjectFile {
  const parsed = JSON.parse(raw) as Partial<DemoProjectFile>;
  if (
    !parsed ||
    !Array.isArray(parsed.elements) ||
    !Array.isArray(parsed.mindMapNodes) ||
    typeof parsed.markdownDeck !== 'string'
  ) {
    throw new Error('Invalid project file format');
  }
  return {
    version: 1,
    app: 'GlobalCalcPro-DemoCanvasStudio',
    exportedAt: parsed.exportedAt || new Date().toISOString(),
    background: parsed.background === 'grid' || parsed.background === 'plain' ? parsed.background : 'dots',
    elements: parsed.elements,
    mindMapNodes: parsed.mindMapNodes,
    markdownDeck: parsed.markdownDeck,
  };
}

function highlightCodeTokens(code: string): string {
  const escaped = escapeHtml(code);
  return escaped
    .replace(/(\/\/.*$)/gm, '<span class="text-emerald-400">$1</span>')
    .replace(/(&#39;[^&#]*&#39;|"[^"]*"|`[^`]*`)/g, '<span class="text-amber-300">$1</span>')
    .replace(
      /\b(const|let|var|function|return|import|export|from|async|await|if|else|for|while|new|type|interface|true|false|null)\b/g,
      '<span class="text-sky-300 font-semibold">$1</span>',
    )
    .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="text-purple-300">$1</span>');
}

export function safeRenderMarkdown(markdown: string): string {
  const renderer = new marked.Renderer();
  renderer.code = ({ text }) =>
    `<pre class="bg-slate-950 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed border border-slate-800"><code>${highlightCodeTokens(text)}</code></pre>`;
  renderer.html = () => '';
  const rawHtml = marked.parse(markdown, { renderer, gfm: true, breaks: true }) as string;
  if (typeof DOMPurify?.sanitize === 'function') {
    return DOMPurify.sanitize(rawHtml, {
      USE_PROFILES: { html: true },
      ADD_ATTR: ['class'],
    });
  }
  return rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '');
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export interface CameraState {
  scale: number;
  x: number; // normalized 0..1 focal point
  y: number;
  activeKeyframeId: string | null;
}

export function computeSmartZoomTransform(
  keyframes: ZoomKeyframe[],
  currentTimeMs: number,
): CameraState {
  const active = keyframes
    .filter((k) => k.enabled)
    .sort((a, b) => a.timeMs - b.timeMs);

  let best: CameraState = { scale: 1, x: 0.5, y: 0.5, activeKeyframeId: null };

  for (const kf of active) {
    const start = kf.timeMs;
    const easeInEnd = start + kf.easeMs;
    const holdEnd = start + kf.durationMs;
    const outEnd = holdEnd + kf.easeMs;

    if (currentTimeMs < start || currentTimeMs > outEnd) continue;

    let factor = 1;
    if (currentTimeMs < easeInEnd && kf.easeMs > 0) {
      factor = easeInOutCubic((currentTimeMs - start) / kf.easeMs);
    } else if (currentTimeMs > holdEnd && kf.easeMs > 0) {
      factor = easeInOutCubic(1 - (currentTimeMs - holdEnd) / kf.easeMs);
    }

    const scale = 1 + (kf.scale - 1) * factor;
    if (scale >= best.scale) {
      best = {
        scale,
        x: 0.5 + (kf.x - 0.5) * factor,
        y: 0.5 + (kf.y - 0.5) * factor,
        activeKeyframeId: kf.id,
      };
    }
  }

  return best;
}

export function pickSupportedVideoMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  return candidates.find((c) => MediaRecorder.isTypeSupported(c)) || '';
}
