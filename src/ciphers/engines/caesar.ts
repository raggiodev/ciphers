import type { CipherMode, CipherResult } from '../types';

export interface CaesarParams {
  shift: number;
}

export function normalizeCaesarShift(shift: number): number {
  if (!Number.isFinite(shift)) return 3;
  const rounded = Math.trunc(shift);
  return Math.min(25, Math.max(1, rounded));
}

export function runCaesar(
  input: string,
  mode: CipherMode,
  params: CaesarParams,
): CipherResult {
  if (input.length === 0) return { output: '' };

  const shift = normalizeCaesarShift(params.shift);
  const deltaLetter = mode === 'encode' ? shift : 26 - (shift % 26);
  const deltaDigit = mode === 'encode' ? shift % 10 : (10 - (shift % 10)) % 10;

  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      out += String.fromCharCode(((code - 65 + deltaLetter) % 26) + 65);
    } else if (code >= 97 && code <= 122) {
      out += String.fromCharCode(((code - 97 + deltaLetter) % 26) + 97);
    } else if (code >= 48 && code <= 57) {
      out += String.fromCharCode(((code - 48 + deltaDigit) % 10) + 48);
    } else {
      out += input[i] ?? '';
    }
  }

  return { output: out };
}
