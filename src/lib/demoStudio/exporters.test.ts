import { describe, expect, it } from 'vitest';
import {
  computeSmartZoomTransform,
  convertMindMapToCanvasElements,
  getVisibleMindMapNodes,
  parseProjectJson,
  safeRenderMarkdown,
} from './exporters';
import {
  createStarterElements,
  createStarterMarkdown,
  createStarterMindMap,
  type DemoProjectFile,
  type ZoomKeyframe,
} from './types';

describe('demoStudio exporters', () => {
  it('returns neutral transform when no smart zoom keyframes are active', () => {
    const tf = computeSmartZoomTransform([], 2500);
    expect(tf.scale).toBeCloseTo(1, 4);
    expect(tf.x).toBeCloseTo(0.5, 4);
    expect(tf.y).toBeCloseTo(0.5, 4);
    expect(tf.activeKeyframeId).toBeNull();
  });

  it('interpolates smart zoom smoothly inside keyframe hold window', () => {
    const keyframes: ZoomKeyframe[] = [
      {
        id: 'z1',
        timeMs: 2000,
        durationMs: 2000,
        easeMs: 400,
        scale: 1.8,
        x: 0.7,
        y: 0.3,
        anchorMode: 'cursor',
        enabled: true,
        label: 'Focus',
      },
    ];
    const duringHold = computeSmartZoomTransform(keyframes, 3000);
    expect(duringHold.scale).toBeCloseTo(1.8, 3);
    expect(duringHold.x).toBeCloseTo(0.7, 3);
    expect(duringHold.y).toBeCloseTo(0.3, 3);
    expect(duringHold.activeKeyframeId).toBe('z1');

    const midEaseIn = computeSmartZoomTransform(keyframes, 2200);
    expect(midEaseIn.scale).toBeGreaterThan(1);
    expect(midEaseIn.scale).toBeLessThan(1.8);
  });

  it('filters collapsed mind map subtrees and converts visible nodes to rough canvas elements', () => {
    const nodes = createStarterMindMap(false);
    const root = nodes[0];
    const firstChild = nodes.find((n) => n.parentId === root.id)!;
    const withCollapsed = nodes.map((n) => (n.id === firstChild.id ? { ...n, collapsed: true } : n));
    const visible = getVisibleMindMapNodes(withCollapsed);
    expect(visible.length).toBeLessThanOrEqual(nodes.length);
    const elements = convertMindMapToCanvasElements(visible);
    expect(elements.some((el) => el.type === 'rect')).toBe(true);
    expect(elements.some((el) => el.type === 'arrow')).toBe(true);
  });

  it('round-trips project JSON and sanitizes unsafe markdown HTML', () => {
    const project: DemoProjectFile = {
      version: 1,
      app: 'GlobalCalcPro-DemoCanvasStudio',
      exportedAt: new Date().toISOString(),
      background: 'dots',
      elements: createStarterElements(false),
      mindMapNodes: createStarterMindMap(false),
      markdownDeck: createStarterMarkdown(false),
    };
    const parsed = parseProjectJson(JSON.stringify(project));
    expect(parsed.elements.length).toBeGreaterThan(0);
    expect(() => parseProjectJson('not-json')).toThrow();

    const html = safeRenderMarkdown('# Hello\n\n<script>alert(1)</script>\n\n```ts\nconst x = 1;\n```');
    expect(html).toContain('Hello');
    expect(html).not.toContain('<script>');
  });
});
