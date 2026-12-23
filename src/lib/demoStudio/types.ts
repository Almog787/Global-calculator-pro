export type CanvasTool =
  | 'select'
  | 'rect'
  | 'ellipse'
  | 'arrow'
  | 'line'
  | 'freedraw'
  | 'text'
  | 'eraser';

export type BackgroundStyle = 'dots' | 'grid' | 'plain';

export type FillStyle = 'none' | 'hachure' | 'cross-hatch' | 'solid';

export interface CanvasPoint {
  x: number;
  y: number;
}

export interface CanvasElement {
  id: string;
  type: 'rect' | 'ellipse' | 'arrow' | 'line' | 'freedraw' | 'text';
  x: number;
  y: number;
  width: number;
  height: number;
  points?: CanvasPoint[];
  text?: string;
  fontSize?: number;
  strokeColor: string;
  fillColor: string;
  fillStyle: FillStyle;
  strokeWidth: number;
  roughness: number;
  seed: number;
}

export interface MindMapNode {
  id: string;
  parentId: string | null;
  text: string;
  x: number;
  y: number;
  color: string;
  collapsed?: boolean;
}

export type StageLayout = 'focus' | 'pip' | 'split' | 'grid';
export type PipPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
export type PipSize = 'sm' | 'md' | 'lg';
export type ZoomAnchorMode = 'cursor' | 'region';

export interface ZoomKeyframe {
  id: string;
  timeMs: number;
  durationMs: number;
  easeMs: number;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  scale: number; // 1.15..2.6
  enabled: boolean;
  anchorMode: ZoomAnchorMode;
  label: string;
}

export interface DemoProjectFile {
  version: 1;
  app: 'GlobalCalcPro-DemoCanvasStudio';
  exportedAt: string;
  background: BackgroundStyle;
  elements: CanvasElement[];
  mindMapNodes: MindMapNode[];
  markdownDeck: string;
}

export const STROKE_PALETTE = [
  '#0f172a',
  '#0f766e',
  '#2563eb',
  '#7c3aed',
  '#dc2626',
  '#ea580c',
  '#16a34a',
  '#475569',
];

export const FILL_PALETTE = [
  'transparent',
  '#ccfbf1',
  '#dbeafe',
  '#ede9fe',
  '#fee2e2',
  '#ffedd5',
  '#dcfce7',
  '#fef9c3',
];

export function createId(prefix = 'el'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function createStarterElements(isHebrew: boolean): CanvasElement[] {
  return [
    {
      id: 'starter_title',
      type: 'text',
      x: 80,
      y: 52,
      width: 420,
      height: 36,
      text: isHebrew
        ? 'ארכיטקטורת הדגמה — 100% צד לקוח'
        : 'Demo Architecture — 100% Client-Side',
      fontSize: 22,
      strokeColor: '#0f172a',
      fillColor: 'transparent',
      fillStyle: 'none',
      strokeWidth: 2,
      roughness: 1,
      seed: 11,
    },
    {
      id: 'starter_box_1',
      type: 'rect',
      x: 70,
      y: 120,
      width: 190,
      height: 110,
      strokeColor: '#0f766e',
      fillColor: '#ccfbf1',
      fillStyle: 'hachure',
      strokeWidth: 2.2,
      roughness: 1.6,
      seed: 21,
    },
    {
      id: 'starter_txt_1',
      type: 'text',
      x: 92,
      y: 158,
      width: 145,
      height: 32,
      text: isHebrew ? 'לוח + מפת חשיבה' : 'Canvas + Mind Map',
      fontSize: 16,
      strokeColor: '#0f172a',
      fillColor: 'transparent',
      fillStyle: 'none',
      strokeWidth: 2,
      roughness: 1,
      seed: 22,
    },
    {
      id: 'starter_arrow_1',
      type: 'arrow',
      x: 266,
      y: 175,
      width: 96,
      height: 0,
      strokeColor: '#2563eb',
      fillColor: 'transparent',
      fillStyle: 'none',
      strokeWidth: 2.5,
      roughness: 1.4,
      seed: 31,
    },
    {
      id: 'starter_box_2',
      type: 'ellipse',
      x: 370,
      y: 115,
      width: 195,
      height: 120,
      strokeColor: '#2563eb',
      fillColor: '#dbeafe',
      fillStyle: 'hachure',
      strokeWidth: 2.2,
      roughness: 1.5,
      seed: 41,
    },
    {
      id: 'starter_txt_2',
      type: 'text',
      x: 405,
      y: 158,
      width: 130,
      height: 32,
      text: isHebrew ? 'Smart Zoom חי' : 'Live Smart Zoom',
      fontSize: 16,
      strokeColor: '#0f172a',
      fillColor: 'transparent',
      fillStyle: 'none',
      strokeWidth: 2,
      roughness: 1,
      seed: 42,
    },
    {
      id: 'starter_arrow_2',
      type: 'arrow',
      x: 572,
      y: 175,
      width: 90,
      height: 0,
      strokeColor: '#7c3aed',
      fillColor: 'transparent',
      fillStyle: 'none',
      strokeWidth: 2.5,
      roughness: 1.4,
      seed: 51,
    },
    {
      id: 'starter_box_3',
      type: 'rect',
      x: 670,
      y: 120,
      width: 185,
      height: 110,
      strokeColor: '#7c3aed',
      fillColor: '#ede9fe',
      fillStyle: 'hachure',
      strokeWidth: 2.2,
      roughness: 1.6,
      seed: 61,
    },
    {
      id: 'starter_txt_3',
      type: 'text',
      x: 696,
      y: 158,
      width: 140,
      height: 32,
      text: isHebrew ? 'ייצוא SVG / WebM' : 'Export SVG / WebM',
      fontSize: 16,
      strokeColor: '#0f172a',
      fillColor: 'transparent',
      fillStyle: 'none',
      strokeWidth: 2,
      roughness: 1,
      seed: 62,
    },
    {
      id: 'starter_note',
      type: 'rect',
      x: 200,
      y: 290,
      width: 490,
      height: 82,
      strokeColor: '#ea580c',
      fillColor: '#fef9c3',
      fillStyle: 'solid',
      strokeWidth: 2,
      roughness: 1.5,
      seed: 71,
    },
    {
      id: 'starter_note_txt',
      type: 'text',
      x: 225,
      y: 318,
      width: 440,
      height: 32,
      text: isHebrew
        ? 'טיפ: שרטטו בחופשיות, עברו להקלטה או נקו בקליק'
        : 'Tip: Draw freely, record with Smart Zoom, or clear in 1 click',
      fontSize: 15,
      strokeColor: '#431407',
      fillColor: 'transparent',
      fillStyle: 'none',
      strokeWidth: 2,
      roughness: 1,
      seed: 72,
    },
  ];
}

export function createStarterMindMap(isHebrew: boolean): MindMapNode[] {
  return [
    {
      id: 'mm_root',
      parentId: null,
      text: isHebrew ? 'הדגמת מוצר מנצחת' : 'Winning Product Demo',
      x: 420,
      y: 220,
      color: '#0f766e',
    },
    {
      id: 'mm_1',
      parentId: 'mm_root',
      text: isHebrew ? 'לוח ציור ידני' : 'Rough Whiteboard',
      x: 160,
      y: 110,
      color: '#2563eb',
    },
    {
      id: 'mm_2',
      parentId: 'mm_root',
      text: isHebrew ? 'מצגת Markdown' : 'Markdown Slides',
      x: 160,
      y: 325,
      color: '#7c3aed',
    },
    {
      id: 'mm_3',
      parentId: 'mm_root',
      text: isHebrew ? 'Smart Zoom' : 'Smart Zoom',
      x: 690,
      y: 110,
      color: '#ea580c',
    },
    {
      id: 'mm_4',
      parentId: 'mm_root',
      text: isHebrew ? 'ייצוא מקומי בלבד' : '100% Local Export',
      x: 690,
      y: 325,
      color: '#16a34a',
    },
    {
      id: 'mm_3a',
      parentId: 'mm_3',
      text: isHebrew ? 'מעקב קליקים אוטומטי' : 'Auto click tracking',
      x: 840,
      y: 45,
      color: '#ea580c',
    },
    {
      id: 'mm_3b',
      parentId: 'mm_3',
      text: isHebrew ? 'עריכה לאחר ההקלטה' : 'Post-capture zoom edit',
      x: 840,
      y: 175,
      color: '#ea580c',
    },
  ];
}

export function createStarterMarkdown(isHebrew: boolean): string {
  if (isHebrew) {
    return `# ברוכים הבאים ל-Demo Studio
### לוח ציור, מצגות והקלטת הדגמות עם Smart Zoom

- **100% צד לקוח** — שום קובץ לא נשלח לשרת
- **אפס הרשמה** — פותחים, מציגים ומייצאים בדקות
- עברו בין שקפים עם חצי המקלדת ← →

---

## ארכיטקטורה חיה מהלוח
כך משלבים תרשים ידני ישירות בתוך המצגת:

[[canvas]]

---

## קוד נקי להדגמות מפתחים

\`\`\`ts
const camera = computeSmartZoom(keyframes, currentTimeMs);
ctx.scale(camera.scale, camera.scale);
// הקלטה חיה עד 4 מקורות עם מיקוד אוטומטי על קליקים
\`\`\`

> טיפ: הפעילו את **סמן הלייזר** במצב מסך מלא כדי למשוך תשומת לב בהקלטה.

---

## מפת חשיבה מובנית

[[mindmap]]

- לחצו **Tab** להוספת צומת בן
- לחצו **Enter** להוספת צומת אח`;
  }

  return `# Welcome to Demo Studio
### Rough Canvas, Markdown Slides & Smart Zoom Recording

- **100% Client-Side** — zero uploads, zero servers, total privacy
- **Zero Friction** — sketch, present, record, and export in minutes
- Navigate slides smoothly with ← / → arrow keys

---

## Live Architecture from Your Canvas
Embed your hand-drawn diagram directly inside any slide:

[[canvas]]

---

## Clean Code Blocks for Product Demos

\`\`\`ts
const camera = computeSmartZoom(keyframes, currentTimeMs);
ctx.scale(camera.scale, camera.scale);
// Record up to 4 sources with automatic click-triggered zoom
\`\`\`

> Tip: Toggle the **Laser Pointer** in presenter mode while recording your walkthrough.

---

## Built-in Mind Map Embed

[[mindmap]]

- Press **Tab** to add a child node
- Press **Enter** to add a sibling node`;
}
