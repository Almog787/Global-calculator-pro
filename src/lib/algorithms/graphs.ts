export interface RouteStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export interface OptimizedRouteResult {
  orderedStops: RouteStop[];
  baselineDistanceKm: number;
  optimizedDistanceKm: number;
  savedKm: number;
  savedPercent: number;
  legsKm: number[];
}

export function optimizeTspRoute(stops: RouteStop[], roundTrip: boolean = false): OptimizedRouteResult {
  if (stops.length <= 1) {
    return {
      orderedStops: stops,
      baselineDistanceKm: 0,
      optimizedDistanceKm: 0,
      savedKm: 0,
      savedPercent: 0,
      legsKm: [],
    };
  }

  const n = stops.length;
  const dist: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = haversineKm(stops[i], stops[j]);
      dist[i][j] = d;
      dist[j][i] = d;
    }
  }

  const routeDistance = (order: number[]) => {
    let total = 0;
    for (let i = 0; i < order.length - 1; i++) {
      total += dist[order[i]][order[i + 1]];
    }
    if (roundTrip && order.length > 1) {
      total += dist[order[order.length - 1]][order[0]];
    }
    return total;
  };

  const baselineOrder = Array.from({ length: n }, (_, i) => i);
  const baselineDistanceKm = routeDistance(baselineOrder);

  // Nearest-neighbor starting from index 0 (depot / start stop)
  const visited = new Set<number>([0]);
  const order = [0];
  while (order.length < n) {
    const curr = order[order.length - 1];
    let bestNext = -1;
    let bestD = Infinity;
    for (let j = 0; j < n; j++) {
      if (!visited.has(j) && dist[curr][j] < bestD) {
        bestD = dist[curr][j];
        bestNext = j;
      }
    }
    if (bestNext === -1) break;
    visited.add(bestNext);
    order.push(bestNext);
  }

  // 2-Opt Local Search improvement (keeps index 0 fixed as origin)
  let improved = true;
  let guards = 0;
  while (improved && guards < 200) {
    improved = false;
    guards++;
    for (let i = 1; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const candidate = [
          ...order.slice(0, i),
          ...order.slice(i, j + 1).reverse(),
          ...order.slice(j + 1),
        ];
        if (routeDistance(candidate) + 1e-6 < routeDistance(order)) {
          for (let k = 0; k < n; k++) order[k] = candidate[k];
          improved = true;
        }
      }
    }
  }

  const optimizedDistanceKm = routeDistance(order);
  const legsKm: number[] = [];
  for (let i = 0; i < order.length - 1; i++) {
    legsKm.push(Number(dist[order[i]][order[i + 1]].toFixed(2)));
  }
  if (roundTrip && order.length > 1) {
    legsKm.push(Number(dist[order[order.length - 1]][order[0]].toFixed(2)));
  }

  const savedKm = Math.max(0, baselineDistanceKm - optimizedDistanceKm);
  const savedPercent =
    baselineDistanceKm > 0 ? Number(((savedKm / baselineDistanceKm) * 100).toFixed(1)) : 0;

  return {
    orderedStops: order.map((idx) => stops[idx]),
    baselineDistanceKm: Number(baselineDistanceKm.toFixed(2)),
    optimizedDistanceKm: Number(optimizedDistanceKm.toFixed(2)),
    savedKm: Number(savedKm.toFixed(2)),
    savedPercent,
    legsKm,
  };
}

export interface TaskNodeInput {
  id: string;
  duration: number;
  dependencies: string[];
}

export interface ScheduledTaskNode {
  id: string;
  duration: number;
  level: number;
  earliestStart: number;
  earliestFinish: number;
  slack: number;
  isCritical: boolean;
  dependentsCount: number;
}

export interface TopoAnalysisResult {
  hasCycle: boolean;
  cycleNodes: string[];
  orderedIds: string[];
  levels: string[][];
  criticalPath: string[];
  totalDuration: number;
  nodes: ScheduledTaskNode[];
}

export function analyzeDependenciesTopo(tasks: TaskNodeInput[]): TopoAnalysisResult {
  const cleanTasks = tasks
    .map((t) => ({
      id: t.id.trim(),
      duration: Math.max(0, Number(t.duration) || 1),
      dependencies: t.dependencies.map((d) => d.trim()).filter(Boolean),
    }))
    .filter((t) => t.id.length > 0);

  const taskMap = new Map(cleanTasks.map((t) => [t.id, t]));
  const adj = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const t of cleanTasks) {
    adj.set(t.id, []);
    inDegree.set(t.id, 0);
  }

  for (const t of cleanTasks) {
    const uniqueDeps = Array.from(new Set(t.dependencies)).filter((d) => taskMap.has(d) && d !== t.id);
    t.dependencies = uniqueDeps;
    for (const dep of uniqueDeps) {
      adj.get(dep)!.push(t.id);
      inDegree.set(t.id, (inDegree.get(t.id) || 0) + 1);
    }
  }

  // Kahn's Topological Sort by wave/level
  const orderedIds: string[] = [];
  const levels: string[][] = [];
  const nodeLevel = new Map<string, number>();
  let queue = cleanTasks.filter((t) => (inDegree.get(t.id) || 0) === 0).map((t) => t.id);
  let levelIdx = 0;

  while (queue.length > 0) {
    levels.push(queue);
    const nextQueue: string[] = [];
    for (const u of queue) {
      orderedIds.push(u);
      nodeLevel.set(u, levelIdx);
      for (const v of adj.get(u) || []) {
        const deg = (inDegree.get(v) || 0) - 1;
        inDegree.set(v, deg);
        if (deg === 0) {
          nextQueue.push(v);
        }
      }
    }
    queue = nextQueue;
    levelIdx++;
  }

  if (orderedIds.length < cleanTasks.length) {
    const visitedSet = new Set(orderedIds);
    const cycleNodes = cleanTasks.filter((t) => !visitedSet.has(t.id)).map((t) => t.id);
    return {
      hasCycle: true,
      cycleNodes,
      orderedIds,
      levels,
      criticalPath: [],
      totalDuration: 0,
      nodes: [],
    };
  }

  // Forward pass (Earliest Start / Finish)
  const es = new Map<string, number>();
  const ef = new Map<string, number>();
  for (const id of orderedIds) {
    const t = taskMap.get(id)!;
    const start = t.dependencies.reduce((maxF, d) => Math.max(maxF, ef.get(d) || 0), 0);
    es.set(id, start);
    ef.set(id, start + t.duration);
  }

  const totalDuration = orderedIds.reduce((m, id) => Math.max(m, ef.get(id) || 0), 0);

  // Backward pass (Latest Start / Finish -> Slack)
  const lf = new Map<string, number>();
  const ls = new Map<string, number>();
  for (const id of [...orderedIds].reverse()) {
    const t = taskMap.get(id)!;
    const succs = adj.get(id) || [];
    const finish =
      succs.length === 0 ? totalDuration : succs.reduce((minS, s) => Math.min(minS, ls.get(s) ?? totalDuration), totalDuration);
    lf.set(id, finish);
    ls.set(id, finish - t.duration);
  }

  const nodes: ScheduledTaskNode[] = orderedIds.map((id) => {
    const t = taskMap.get(id)!;
    const earliestStart = es.get(id) || 0;
    const earliestFinish = ef.get(id) || 0;
    const slack = Number(((ls.get(id) || 0) - earliestStart).toFixed(4));
    return {
      id,
      duration: t.duration,
      level: nodeLevel.get(id) || 0,
      earliestStart,
      earliestFinish,
      slack,
      isCritical: Math.abs(slack) < 1e-6,
      dependentsCount: (adj.get(id) || []).length,
    };
  });

  const criticalPath = nodes.filter((n) => n.isCritical).map((n) => n.id);

  return {
    hasCycle: false,
    cycleNodes: [],
    orderedIds,
    levels,
    criticalPath,
    totalDuration,
    nodes,
  };
}
