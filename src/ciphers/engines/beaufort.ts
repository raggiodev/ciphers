import type { CipherMode, CipherResult } from '../types';
import { sanitizePolyalphabeticKey } from './vigenere';

export interface BeaufortParams {
  key: string;
}

export function runBeaufort(
  input: string,
  _mode: CipherMode,
  params: BeaufortParams,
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
      out += String.fromCharCode(((k - x + 26) % 26) + 65);
    } else if (code >= 97 && code <= 122) {
      const k = key.charCodeAt(keyIndex % key.length) - 65;
      keyIndex += 1;
      const x = code - 97;
      out += String.fromCharCode(((k - x + 26) % 26) + 97);
    } else if (code >= 48 && code <= 57) {
      const k = key.charCodeAt(keyIndex % key.length) - 65;
      keyIndex += 1;
      const d = code - 48;
      out += String.fromCharCode(((k - d + 30) % 10) + 48);
    } else {
      out += input[i] ?? '';
    }
  }

  return { output: out };
}
