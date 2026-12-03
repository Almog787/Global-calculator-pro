export interface Part1D {
  id: string;
  label: string;
  length: number;
  qty: number;
}

export interface CutBar1D {
  barIndex: number;
  stockLength: number;
  usedLength: number;
  wasteLength: number;
  segments: Array<{ id: string; label: string; length: number; start: number }>;
}

export interface Result1D {
  bars: CutBar1D[];
  totalStockLength: number;
  totalUsedLength: number;
  wastePercent: number;
  unplaced: Array<{ id: string; label: string; reason: string }>;
}

export function solve1DCuttingStock(
  stockLength: number,
  kerf: number,
  parts: Part1D[],
  trimMargin: number = 0
): Result1D {
  const usableStock = Math.max(0, stockLength - trimMargin * 2);
  const safeKerf = Math.max(0, kerf);
  const expanded: Array<{ id: string; label: string; length: number }> = [];
  const unplaced: Array<{ id: string; label: string; reason: string }> = [];

  for (const p of parts) {
    const qty = Math.max(0, Math.floor(p.qty));
    if (p.length <= 0 || qty <= 0) continue;
    if (p.length > usableStock) {
      for (let i = 0; i < qty; i++) {
        unplaced.push({ id: p.id, label: p.label, reason: 'exceeds_stock' });
      }
      continue;
    }
    for (let i = 0; i < qty; i++) {
      expanded.push({ id: p.id, label: p.label, length: p.length });
    }
  }

  // First-Fit Decreasing + Best-Fit tie-breaker
  expanded.sort((a, b) => b.length - a.length);

  const bars: CutBar1D[] = [];

  for (const item of expanded) {
    let bestIdx = -1;
    let bestRemainingAfter = Infinity;

    for (let bIdx = 0; bIdx < bars.length; bIdx++) {
      const bar = bars[bIdx];
      const neededKerf = bar.segments.length > 0 ? safeKerf : 0;
      const needed = item.length + neededKerf;
      const remaining = usableStock - bar.usedLength;
      if (needed <= remaining + 1e-9) {
        const remAfter = remaining - needed;
        if (remAfter < bestRemainingAfter) {
          bestRemainingAfter = remAfter;
          bestIdx = bIdx;
        }
      }
    }

    if (bestIdx === -1) {
      bars.push({
        barIndex: bars.length + 1,
        stockLength,
        usedLength: item.length,
        wasteLength: Math.max(0, stockLength - trimMargin - item.length),
        segments: [{ id: item.id, label: item.label, length: item.length, start: trimMargin }],
      });
    } else {
      const bar = bars[bestIdx];
      const start = trimMargin + bar.usedLength + safeKerf;
      bar.segments.push({ id: item.id, label: item.label, length: item.length, start });
      bar.usedLength += item.length + safeKerf;
      bar.wasteLength = Math.max(0, stockLength - bar.usedLength - trimMargin * 2);
    }
  }

  const totalStockLength = bars.length * stockLength;
  const totalPartsLength = bars.reduce(
    (sum, b) => sum + b.segments.reduce((s, seg) => s + seg.length, 0),
    0
  );
  const wastePercent =
    totalStockLength > 0
      ? Number((((totalStockLength - totalPartsLength) / totalStockLength) * 100).toFixed(2))
      : 0;

  return {
    bars,
    totalStockLength,
    totalUsedLength: totalPartsLength,
    wastePercent,
    unplaced,
  };
}

export interface Part2D {
  id: string;
  label: string;
  width: number;
  height: number;
  qty: number;
  canRotate: boolean;
}

export interface PlacedPart2D {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotated: boolean;
}

export interface Sheet2D {
  sheetIndex: number;
  width: number;
  height: number;
  placements: PlacedPart2D[];
  utilizationPercent: number;
}

export interface Result2D {
  sheets: Sheet2D[];
  totalArea: number;
  usedArea: number;
  wastePercent: number;
  edgeBandingLength: number;
  unplaced: Array<{ id: string; label: string; width: number; height: number }>;
}

interface FreeRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function solve2DSheetPacking(
  sheetWidth: number,
  sheetHeight: number,
  kerf: number,
  trimMargin: number,
  parts: Part2D[],
  guillotineRequired: boolean = true
): Result2D {
  const safeKerf = Math.max(0, kerf);
  const safeTrim = Math.max(0, trimMargin);
  const usableW = Math.max(0, sheetWidth - safeTrim * 2);
  const usableH = Math.max(0, sheetHeight - safeTrim * 2);

  const items: Array<{ id: string; label: string; w: number; h: number; canRotate: boolean }> = [];
  const unplaced: Array<{ id: string; label: string; width: number; height: number }> = [];

  for (const p of parts) {
    const qty = Math.max(0, Math.floor(p.qty));
    if (p.width <= 0 || p.height <= 0 || qty <= 0) continue;
    const fitsNormal = p.width <= usableW && p.height <= usableH;
    const fitsRot = p.canRotate && p.height <= usableW && p.width <= usableH;
    if (!fitsNormal && !fitsRot) {
      for (let i = 0; i < qty; i++) {
        unplaced.push({ id: p.id, label: p.label, width: p.width, height: p.height });
      }
      continue;
    }
    for (let i = 0; i < qty; i++) {
      items.push({ id: p.id, label: p.label, w: p.width, h: p.height, canRotate: p.canRotate });
    }
  }

  // Sort by max dimension then area descending (classic BSSF heuristic)
  items.sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h);

  const sheetStates: Array<{ freeRects: FreeRect[]; placements: PlacedPart2D[] }> = [];

  const createSheet = () => ({
    freeRects: [{ x: safeTrim, y: safeTrim, w: usableW, h: usableH }],
    placements: [] as PlacedPart2D[],
  });

  for (const item of items) {
    let bestSheetIdx = -1;
    let bestRectIdx = -1;
    let bestScore = Infinity;
    let bestW = item.w;
    let bestH = item.h;
    let bestRot = false;

    for (let sIdx = 0; sIdx < sheetStates.length; sIdx++) {
      const freeRects = sheetStates[sIdx].freeRects;
      for (let rIdx = 0; rIdx < freeRects.length; rIdx++) {
        const rect = freeRects[rIdx];
        const orientations: Array<{ w: number; h: number; rot: boolean }> = [
          { w: item.w, h: item.h, rot: false },
        ];
        if (item.canRotate && item.w !== item.h) {
          orientations.push({ w: item.h, h: item.w, rot: true });
        }

        for (const o of orientations) {
          if (o.w <= rect.w + 1e-9 && o.h <= rect.h + 1e-9) {
            const leftoverH = rect.h - o.h;
            const leftoverW = rect.w - o.w;
            const shortSide = Math.min(leftoverW, leftoverH);
            const longSide = Math.max(leftoverW, leftoverH);
            const score = shortSide * 100000 + longSide;
            if (score < bestScore) {
              bestScore = score;
              bestSheetIdx = sIdx;
              bestRectIdx = rIdx;
              bestW = o.w;
              bestH = o.h;
              bestRot = o.rot;
            }
          }
        }
      }
    }

    if (bestSheetIdx === -1) {
      const newSheet = createSheet();
      const rect = newSheet.freeRects[0];
      const useRot =
        !(item.w <= rect.w && item.h <= rect.h) &&
        item.canRotate &&
        item.h <= rect.w &&
        item.w <= rect.h;
      bestW = useRot ? item.h : item.w;
      bestH = useRot ? item.w : item.h;
      bestRot = useRot;
      bestSheetIdx = sheetStates.length;
      bestRectIdx = 0;
      sheetStates.push(newSheet);
    }

    const targetSheet = sheetStates[bestSheetIdx];
    const targetRect = targetSheet.freeRects[bestRectIdx];

    targetSheet.placements.push({
      id: item.id,
      label: item.label,
      x: Number(targetRect.x.toFixed(2)),
      y: Number(targetRect.y.toFixed(2)),
      width: bestW,
      height: bestH,
      rotated: bestRot,
    });

    // Guillotine split (Shorter Leftover Axis Split rule for high packing density)
    targetSheet.freeRects.splice(bestRectIdx, 1);
    const remW = targetRect.w - bestW - safeKerf;
    const remH = targetRect.h - bestH - safeKerf;

    if (guillotineRequired) {
      // Split horizontally vs vertically based on maximizing contiguous remaining rectangle
      if (remW * targetRect.h >= remH * targetRect.w) {
        if (remW > 0) {
          targetSheet.freeRects.push({
            x: targetRect.x + bestW + safeKerf,
            y: targetRect.y,
            w: remW,
            h: targetRect.h,
          });
        }
        if (remH > 0) {
          targetSheet.freeRects.push({
            x: targetRect.x,
            y: targetRect.y + bestH + safeKerf,
            w: bestW,
            h: remH,
          });
        }
      } else {
        if (remH > 0) {
          targetSheet.freeRects.push({
            x: targetRect.x,
            y: targetRect.y + bestH + safeKerf,
            w: targetRect.w,
            h: remH,
          });
        }
        if (remW > 0) {
          targetSheet.freeRects.push({
            x: targetRect.x + bestW + safeKerf,
            y: targetRect.y,
            w: remW,
            h: bestH,
          });
        }
      }
    } else {
      if (remW > 0) {
        targetSheet.freeRects.push({
          x: targetRect.x + bestW + safeKerf,
          y: targetRect.y,
          w: remW,
          h: targetRect.h,
        });
      }
      if (remH > 0) {
        targetSheet.freeRects.push({
          x: targetRect.x,
          y: targetRect.y + bestH + safeKerf,
          w: targetRect.w,
          h: remH,
        });
      }
    }
  }

  const singleArea = sheetWidth * sheetHeight;
  let usedArea = 0;
  let edgeBandingLength = 0;

  const sheets: Sheet2D[] = sheetStates.map((st, idx) => {
    const sheetUsed = st.placements.reduce((s, p) => {
      edgeBandingLength += 2 * (p.width + p.height);
      return s + p.width * p.height;
    }, 0);
    usedArea += sheetUsed;
    return {
      sheetIndex: idx + 1,
      width: sheetWidth,
      height: sheetHeight,
      placements: st.placements,
      utilizationPercent: singleArea > 0 ? Number(((sheetUsed / singleArea) * 100).toFixed(2)) : 0,
    };
  });

  const totalArea = sheets.length * singleArea;
  const wastePercent =
    totalArea > 0 ? Number((((totalArea - usedArea) / totalArea) * 100).toFixed(2)) : 0;

  return {
    sheets,
    totalArea,
    usedArea,
    wastePercent,
    edgeBandingLength,
    unplaced,
  };
}

export interface Item3D {
  id: string;
  label: string;
  length: number; // X
  width: number;  // Y
  height: number; // Z (upright)
  weight: number;
  qty: number;
  fragileUprightOnly?: boolean;
}

export interface Placed3D {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  weight: number;
}

export interface Result3D {
  placed: Placed3D[];
  unplaced: Array<{ id: string; label: string; reason: string }>;
  volumeUtilizationPercent: number;
  totalVolumeUsed: number;
  containerVolume: number;
  totalWeight: number;
}

export function solve3DBinPacking(
  container: { length: number; width: number; height: number; maxWeight?: number },
  items: Item3D[]
): Result3D {
  const expanded: Item3D[] = [];
  for (const it of items) {
    const qty = Math.max(0, Math.floor(it.qty));
    if (it.length <= 0 || it.width <= 0 || it.height <= 0 || qty <= 0) continue;
    for (let i = 0; i < qty; i++) {
      expanded.push({ ...it, qty: 1 });
    }
  }

  // Sort by base area / volume descending for stable heavy-bottom packing
  expanded.sort(
    (a, b) => b.length * b.width * b.height - a.length * a.width * a.height || b.weight - a.weight
  );

  const placed: Placed3D[] = [];
  const unplaced: Array<{ id: string; label: string; reason: string }> = [];
  const extremePoints: Array<{ x: number; y: number; z: number }> = [{ x: 0, y: 0, z: 0 }];
  let currentWeight = 0;

  const overlaps = (
    a: { x: number; y: number; z: number; dx: number; dy: number; dz: number },
    b: Placed3D
  ) =>
    a.x < b.x + b.dx - 1e-9 &&
    a.x + a.dx > b.x + 1e-9 &&
    a.y < b.y + b.dy - 1e-9 &&
    a.y + a.dy > b.y + 1e-9 &&
    a.z < b.z + b.dz - 1e-9 &&
    a.z + a.dz > b.z + 1e-9;

  for (const item of expanded) {
    if (container.maxWeight && currentWeight + item.weight > container.maxWeight + 1e-9) {
      unplaced.push({ id: item.id, label: item.label, reason: 'weight_limit' });
      continue;
    }

    const perms: Array<[number, number, number]> = item.fragileUprightOnly
      ? [
          [item.length, item.width, item.height],
          [item.width, item.length, item.height],
        ]
      : [
          [item.length, item.width, item.height],
          [item.width, item.length, item.height],
          [item.length, item.height, item.width],
          [item.height, item.length, item.width],
          [item.width, item.height, item.length],
          [item.height, item.width, item.length],
        ];

    // Deduplicate identical permutations
    const uniquePerms: Array<[number, number, number]> = [];
    const seen = new Set<string>();
    for (const p of perms) {
      const k = p.join('x');
      if (!seen.has(k)) {
        seen.add(k);
        uniquePerms.push(p);
      }
    }

    // Sort extreme points: lowest Z first (bottom-up), then Y, then X
    extremePoints.sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);

    let chosen: { x: number; y: number; z: number; dx: number; dy: number; dz: number } | null = null;

    for (const pt of extremePoints) {
      for (const [dx, dy, dz] of uniquePerms) {
        if (
          pt.x + dx <= container.length + 1e-9 &&
          pt.y + dy <= container.width + 1e-9 &&
          pt.z + dz <= container.height + 1e-9
        ) {
          const candidate = { x: pt.x, y: pt.y, z: pt.z, dx, dy, dz };
          if (!placed.some((p) => overlaps(candidate, p))) {
            chosen = candidate;
            break;
          }
        }
      }
      if (chosen) break;
    }

    if (!chosen) {
      unplaced.push({ id: item.id, label: item.label, reason: 'no_space' });
      continue;
    }

    placed.push({
      id: item.id,
      label: item.label,
      ...chosen,
      weight: item.weight,
    });
    currentWeight += item.weight;

    extremePoints.push(
      { x: chosen.x + chosen.dx, y: chosen.y, z: chosen.z },
      { x: chosen.x, y: chosen.y + chosen.dy, z: chosen.z },
      { x: chosen.x, y: chosen.y, z: chosen.z + chosen.dz }
    );
  }

  const containerVolume = container.length * container.width * container.height;
  const totalVolumeUsed = placed.reduce((sum, p) => sum + p.dx * p.dy * p.dz, 0);
  const volumeUtilizationPercent =
    containerVolume > 0 ? Number(((totalVolumeUsed / containerVolume) * 100).toFixed(2)) : 0;

  return {
    placed,
    unplaced,
    volumeUtilizationPercent,
    totalVolumeUsed,
    containerVolume,
    totalWeight: Number(currentWeight.toFixed(2)),
  };
}

export interface LabelSpec {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
  qty: number;
}

export function solvePrintSheetLayout(
  pageWidthMm: number,
  pageHeightMm: number,
  marginMm: number,
  gapMm: number,
  labels: LabelSpec[],
  allowRotate: boolean = true
) {
  return solve2DSheetPacking(
    pageWidthMm,
    pageHeightMm,
    gapMm,
    marginMm,
    labels.map((l) => ({
      id: l.id,
      label: l.label,
      width: l.widthMm,
      height: l.heightMm,
      qty: l.qty,
      canRotate: allowRotate,
    })),
    true
  );
}
