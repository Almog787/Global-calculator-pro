import area from '@turf/area';
import length from '@turf/length';
import distance from '@turf/distance';
import centroid from '@turf/centroid';
import bbox from '@turf/bbox';
import buffer from '@turf/buffer';
import { lineString, point, polygon } from '@turf/helpers';

export interface GeoCoord {
  lat: number;
  lng: number;
}

export interface PolygonAnalysis {
  valid: boolean;
  areaM2: number;
  areaDunam: number; // 1 dunam = 1,000 m²
  areaHectares: number;
  areaAcres: number;
  areaSqFt: number;
  areaKm2: number;
  perimeterMeters: number;
  perimeterKm: number;
  perimeterFeet: number;
  centroid: GeoCoord | null;
  bbox: [number, number, number, number] | null; // [minLng, minLat, maxLng, maxLat]
  geojson: string;
  bufferedGeojson: string | null;
  bufferAreaKm2: number | null;
  normalizedPoints: Array<{ x: number; y: number }>;
  edgeLengthsMeters: number[];
}

export function parseCoordLines(raw: string): GeoCoord[] {
  const coords: GeoCoord[] = [];
  const lines = raw.split(/\r?\n|;/).map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const parts = line.split(/[,\s]+/).map((p) => Number(p.trim()));
    if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      const [lat, lng] = parts;
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        coords.push({ lat, lng });
      }
    }
  }
  return coords;
}

export function analyzePolygonCoords(
  points: GeoCoord[],
  bufferMeters: number = 0
): PolygonAnalysis {
  if (points.length < 3) {
    return {
      valid: false,
      areaM2: 0,
      areaDunam: 0,
      areaHectares: 0,
      areaAcres: 0,
      areaSqFt: 0,
      areaKm2: 0,
      perimeterMeters: 0,
      perimeterKm: 0,
      perimeterFeet: 0,
      centroid: null,
      bbox: null,
      geojson: '',
      bufferedGeojson: null,
      bufferAreaKm2: null,
      normalizedPoints: [],
      edgeLengthsMeters: [],
    };
  }

  const ring: number[][] = points.map((p) => [p.lng, p.lat]);
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    ring.push([first[0], first[1]]);
  }

  const poly = polygon([ring]);
  const line = lineString(ring);

  const areaM2 = area(poly);
  const perimeterKm = length(line, { units: 'kilometers' });
  const perimeterMeters = perimeterKm * 1000;
  const center = centroid(poly);
  const bounds = bbox(poly) as [number, number, number, number];

  const edgeLengthsMeters: number[] = [];
  for (let i = 0; i < ring.length - 1; i++) {
    const dKm = distance(point(ring[i]), point(ring[i + 1]), { units: 'kilometers' });
    edgeLengthsMeters.push(Number((dKm * 1000).toFixed(1)));
  }

  let bufferedGeojson: string | null = null;
  let bufferAreaKm2: number | null = null;
  if (bufferMeters > 0) {
    try {
      const buf = buffer(poly, bufferMeters / 1000, { units: 'kilometers' });
      if (buf) {
        bufferedGeojson = JSON.stringify(buf, null, 2);
        bufferAreaKm2 = Number((area(buf) / 1_000_000).toFixed(4));
      }
    } catch {
      bufferedGeojson = null;
      bufferAreaKm2 = null;
    }
  }

  const [minLng, minLat, maxLng, maxLat] = bounds;
  const spanLng = Math.max(0.00001, maxLng - minLng);
  const spanLat = Math.max(0.00001, maxLat - minLat);
  const maxSpan = Math.max(spanLng, spanLat);
  const padX = (maxSpan - spanLng) / 2;
  const padY = (maxSpan - spanLat) / 2;

  const normalizedPoints = points.map((p) => ({
    x: Number((((p.lng - minLng + padX) / maxSpan) * 80 + 10).toFixed(2)),
    y: Number((90 - ((p.lat - minLat + padY) / maxSpan) * 80).toFixed(2)),
  }));

  return {
    valid: true,
    areaM2: Number(areaM2.toFixed(1)),
    areaDunam: Number((areaM2 / 1000).toFixed(3)),
    areaHectares: Number((areaM2 / 10_000).toFixed(4)),
    areaAcres: Number((areaM2 / 4046.8564224).toFixed(4)),
    areaSqFt: Number((areaM2 * 10.7639104).toFixed(1)),
    areaKm2: Number((areaM2 / 1_000_000).toFixed(5)),
    perimeterMeters: Number(perimeterMeters.toFixed(1)),
    perimeterKm: Number(perimeterKm.toFixed(4)),
    perimeterFeet: Number((perimeterMeters * 3.2808399).toFixed(1)),
    centroid: {
      lat: Number(center.geometry.coordinates[1].toFixed(6)),
      lng: Number(center.geometry.coordinates[0].toFixed(6)),
    },
    bbox: bounds,
    geojson: JSON.stringify(poly, null, 2),
    bufferedGeojson,
    bufferAreaKm2,
    normalizedPoints,
    edgeLengthsMeters,
  };
}

export function calculatePointDistance(a: GeoCoord, b: GeoCoord) {
  const km = distance(point([a.lng, a.lat]), point([b.lng, b.lat]), { units: 'kilometers' });
  return {
    km: Number(km.toFixed(2)),
    miles: Number((km * 0.621371192).toFixed(2)),
    nauticalMiles: Number((km * 0.539956803).toFixed(2)),
    meters: Math.round(km * 1000),
  };
}
