export interface PaletteColor {
  hex: string;
  rgb: [number, number, number];
  hsl: [number, number, number];
  percentage: number;
  contrastWhite: number;
  contrastBlack: number;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function relativeLuminance(r: number, g: number, b: number): number {
  const lin = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(lum1: number, lum2: number): number {
  const light = Math.max(lum1, lum2);
  const dark = Math.min(lum1, lum2);
  return Number(((light + 0.05) / (dark + 0.05)).toFixed(2));
}

export function extractDominantPaletteKMeans(
  rgba: Uint8ClampedArray | number[],
  k: number = 5,
  maxSamples: number = 3000
): PaletteColor[] {
  const pixelCount = Math.floor(rgba.length / 4);
  if (pixelCount === 0) return [];

  const stride = Math.max(1, Math.floor(pixelCount / maxSamples));
  const samples: Array<[number, number, number]> = [];
  for (let i = 0; i < pixelCount; i += stride) {
    const idx = i * 4;
    const alpha = rgba[idx + 3];
    if (alpha < 128) continue;
    samples.push([rgba[idx], rgba[idx + 1], rgba[idx + 2]]);
  }

  if (samples.length === 0) return [];
  const safeK = Math.max(1, Math.min(k, samples.length));

  // Deterministic farthest-first / K-Means++ style seeding for stable reproducible palettes
  const centroids: Array<[number, number, number]> = [samples[0]];
  while (centroids.length < safeK) {
    let bestIdx = 0;
    let bestMinDist = -1;
    for (let i = 0; i < samples.length; i++) {
      const p = samples[i];
      let minD = Infinity;
      for (const c of centroids) {
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < minD) minD = d;
      }
      if (minD > bestMinDist) {
        bestMinDist = minD;
        bestIdx = i;
      }
    }
    centroids.push([...samples[bestIdx]]);
  }

  const assignments = new Int32Array(samples.length);
  for (let iter = 0; iter < 15; iter++) {
    let changed = false;
    for (let i = 0; i < samples.length; i++) {
      const p = samples[i];
      let bestC = 0;
      let bestD = Infinity;
      for (let c = 0; c < safeK; c++) {
        const ctr = centroids[c];
        const d = (p[0] - ctr[0]) ** 2 + (p[1] - ctr[1]) ** 2 + (p[2] - ctr[2]) ** 2;
        if (d < bestD) {
          bestD = d;
          bestC = c;
        }
      }
      if (assignments[i] !== bestC) {
        assignments[i] = bestC;
        changed = true;
      }
    }

    const sums = Array.from({ length: safeK }, () => [0, 0, 0, 0]);
    for (let i = 0; i < samples.length; i++) {
      const c = assignments[i];
      sums[c][0] += samples[i][0];
      sums[c][1] += samples[i][1];
      sums[c][2] += samples[i][2];
      sums[c][3] += 1;
    }
    for (let c = 0; c < safeK; c++) {
      if (sums[c][3] > 0) {
        centroids[c] = [
          sums[c][0] / sums[c][3],
          sums[c][1] / sums[c][3],
          sums[c][2] / sums[c][3],
        ];
      }
    }
    if (!changed) break;
  }

  const counts = new Array(safeK).fill(0);
  for (let i = 0; i < samples.length; i++) counts[assignments[i]]++;

  const palette: PaletteColor[] = centroids
    .map((ctr, idx) => {
      const r = Math.round(ctr[0]);
      const g = Math.round(ctr[1]);
      const b = Math.round(ctr[2]);
      const lum = relativeLuminance(r, g, b);
      return {
        hex: rgbToHex(r, g, b),
        rgb: [r, g, b] as [number, number, number],
        hsl: rgbToHsl(r, g, b),
        percentage: Number(((counts[idx] / samples.length) * 100).toFixed(1)),
        contrastWhite: contrastRatio(lum, 1),
        contrastBlack: contrastRatio(lum, 0),
      };
    })
    .filter((p) => p.percentage > 0)
    .sort((a, b) => b.percentage - a.percentage);

  return palette;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export interface NotePitchInfo {
  frequencyHz: number;
  noteName: string;
  octave: number;
  midi: number;
  targetHz: number;
  centsOff: number;
  inTune: boolean;
}

export function freqToNoteInfo(freqHz: number, a4Hz: number = 440): NotePitchInfo | null {
  if (!Number.isFinite(freqHz) || freqHz <= 20 || freqHz > 5000) return null;
  const midiFloat = 69 + 12 * Math.log2(freqHz / a4Hz);
  const midi = Math.round(midiFloat);
  const targetHz = a4Hz * Math.pow(2, (midi - 69) / 12);
  const centsOff = Math.round(1200 * Math.log2(freqHz / targetHz));
  const noteName = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return {
    frequencyHz: Number(freqHz.toFixed(2)),
    noteName,
    octave,
    midi,
    targetHz: Number(targetHz.toFixed(2)),
    centsOff,
    inTune: Math.abs(centsOff) <= 5,
  };
}

export function detectPitchAutocorrelation(buffer: Float32Array, sampleRate: number): number | null {
  const size = buffer.length;
  let rms = 0;
  for (let i = 0; i < size; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.01) return null;

  const minLag = Math.floor(sampleRate / 1200);
  const maxLag = Math.min(Math.floor(size / 2), Math.floor(sampleRate / 55));

  let bestLag = -1;
  let bestCorr = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    let norm1 = 0;
    let norm2 = 0;
    for (let i = 0; i < size - lag; i++) {
      corr += buffer[i] * buffer[i + lag];
      norm1 += buffer[i] * buffer[i];
      norm2 += buffer[i + lag] * buffer[i + lag];
    }
    const denom = Math.sqrt(norm1 * norm2);
    const normalized = denom > 0 ? corr / denom : 0;
    if (normalized > bestCorr) {
      bestCorr = normalized;
      bestLag = lag;
    }
  }

  if (bestCorr < 0.7 || bestLag <= 0) return null;
  return sampleRate / bestLag;
}
