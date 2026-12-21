import type { CipherMode, CipherResult } from '../types';

export const AFFINE_VALID_A = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25] as const;

export type AffineA = (typeof AFFINE_VALID_A)[number];

export interface AffineParams {
  a: number;
  b: number;
}

const MOD26_INVERSE: Record<number, number> = {
  1: 1,
  3: 9,
  5: 21,
  7: 15,
  9: 3,
  11: 19,
  15: 7,
  17: 23,
  19: 11,
  21: 5,
  23: 17,
  25: 25,
};

const MOD10_INVERSE: Record<number, number> = {
  1: 1,
  3: 7,
  7: 3,
  9: 9,
};

export function normalizeAffineA(a: number): AffineA {
  const found = AFFINE_VALID_A.find((val) => val === a);
  return found ?? 7;
}

export function normalizeAffineB(b: number): number {
  if (!Number.isFinite(b)) return 8;
  return Math.min(25, Math.max(0, Math.trunc(b)));
}

export function deriveMod10Multiplier(a: AffineA): 1 | 3 | 7 | 9 {
  const rem = a % 10;
  if (rem === 1 || rem === 3 || rem === 7 || rem === 9) {
    return rem;
  }
  return 3;
}

export function runAffine(
  input: string,
  mode: CipherMode,
  params: AffineParams,
): CipherResult {
  if (input.length === 0) return { output: '' };

  const a = normalizeAffineA(params.a);
  const b = normalizeAffineB(params.b);
  const aInv26 = MOD26_INVERSE[a] ?? 15;
  const a10 = deriveMod10Multiplier(a);
  const aInv10 = MOD10_INVERSE[a10] ?? 3;
  const b10 = b % 10;

  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      const x = code - 65;
      const y =
        mode === 'encode'
          ? (a * x + b) % 26
          : (aInv26 * ((x - b + 26) % 26)) % 26;
      out += String.fromCharCode(y + 65);
    } else if (code >= 97 && code <= 122) {
      const x = code - 97;
      const y =
        mode === 'encode'
          ? (a * x + b) % 26
          : (aInv26 * ((x - b + 26) % 26)) % 26;
      out += String.fromCharCode(y + 97);
    } else if (code >= 48 && code <= 57) {
      const d = code - 48;
      const y =
        mode === 'encode'
          ? (a10 * d + b) % 10
          : (aInv10 * ((d - b10 + 10) % 10)) % 10;
      out += String.fromCharCode(y + 48);
    } else {
      out += input[i] ?? '';
    }
  }

  return { output: out };
}
