import type { CipherMode, CipherResult } from '../types';

export interface RailFenceParams {
  rails: number;
}

export function normalizeRailCount(rails: number): number {
  if (!Number.isFinite(rails)) return 3;
  return Math.min(8, Math.max(2, Math.trunc(rails)));
}

function buildRailPattern(length: number, rails: number): number[] {
  const pattern: number[] = new Array<number>(length);
  let rail = 0;
  let step = 1;

  for (let i = 0; i < length; i += 1) {
    pattern[i] = rail;
    if (rail === 0) {
      step = 1;
    } else if (rail === rails - 1) {
      step = -1;
    }
    rail += step;
  }

  return pattern;
}

export function runRailFence(
  input: string,
  mode: CipherMode,
  params: RailFenceParams,
): CipherResult {
  const chars = Array.from(input);
  if (chars.length === 0) return { output: '' };

  if (chars.length === 1) {
    return {
      output: input,
      notice: 'rail_fence_min_chars',
    };
  }

  const rails = normalizeRailCount(params.rails);
  const pattern = buildRailPattern(chars.length, rails);

  if (mode === 'encode') {
    const buckets: string[][] = Array.from({ length: rails }, () => []);
    for (let i = 0; i < chars.length; i += 1) {
      const targetRail = pattern[i] ?? 0;
      const bucket = buckets[targetRail];
      const ch = chars[i];
      if (bucket && ch !== undefined) {
        bucket.push(ch);
      }
    }
    return {
      output: buckets.map((bucket) => bucket.join('')).join(''),
    };
  }

  const counts = new Array<number>(rails).fill(0);
  for (let i = 0; i < pattern.length; i += 1) {
    const r = pattern[i] ?? 0;
    counts[r] = (counts[r] ?? 0) + 1;
  }

  const slices: string[][] = new Array<string[]>(rails);
  let cursor = 0;
  for (let r = 0; r < rails; r += 1) {
    const count = counts[r] ?? 0;
    slices[r] = chars.slice(cursor, cursor + count);
    cursor += count;
  }

  const pointers = new Array<number>(rails).fill(0);
  const decoded: string[] = new Array<string>(chars.length);

  for (let i = 0; i < chars.length; i += 1) {
    const r = pattern[i] ?? 0;
    const p = pointers[r] ?? 0;
    const slice = slices[r];
    decoded[i] = slice?.[p] ?? '';
    pointers[r] = p + 1;
  }

  return { output: decoded.join('') };
}
