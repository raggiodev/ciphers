import type { CipherMode, CipherResult } from '../types';

export interface VigenereParams {
  key: string;
}

export function sanitizePolyalphabeticKey(key: string): string {
  const cleaned = key
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
  return cleaned.length > 0 ? cleaned : 'A';
}

export function runVigenere(
  input: string,
  mode: CipherMode,
  params: VigenereParams,
): CipherResult {
  if (input.length === 0) return { output: '' };

  const key = sanitizePolyalphabeticKey(params.key);
  let keyIndex = 0;
  let out = '';

  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      const k = key.charCodeAt(keyIndex % key.length) - 65;
      keyIndex += 1;
      const x = code - 65;
      const y = mode === 'encode' ? (x + k) % 26 : (x - k + 26) % 26;
      out += String.fromCharCode(y + 65);
    } else if (code >= 97 && code <= 122) {
      const k = key.charCodeAt(keyIndex % key.length) - 65;
      keyIndex += 1;
      const x = code - 97;
      const y = mode === 'encode' ? (x + k) % 26 : (x - k + 26) % 26;
      out += String.fromCharCode(y + 97);
    } else if (code >= 48 && code <= 57) {
      const k = key.charCodeAt(keyIndex % key.length) - 65;
      keyIndex += 1;
      const d = code - 48;
      const k10 = k % 10;
      const y = mode === 'encode' ? (d + k10) % 10 : (d - k10 + 10) % 10;
      out += String.fromCharCode(y + 48);
    } else {
      out += input[i] ?? '';
    }
  }

  return { output: out };
}
