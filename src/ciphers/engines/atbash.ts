import type { CipherMode, CipherResult } from '../types';

export function runAtbash(
  input: string,
  _mode: CipherMode,
): CipherResult {
  if (input.length === 0) return { output: '' };

  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      out += String.fromCharCode(90 - (code - 65));
    } else if (code >= 97 && code <= 122) {
      out += String.fromCharCode(122 - (code - 97));
    } else if (code >= 48 && code <= 57) {
      out += String.fromCharCode(57 - (code - 48));
    } else {
      out += input[i] ?? '';
    }
  }

  return { output: out };
}
