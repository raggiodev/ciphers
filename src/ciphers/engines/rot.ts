import type { CipherMode, CipherResult, RotVariant } from '../types';

export interface RotParams {
  variant: RotVariant;
}

export function runRot(
  input: string,
  _mode: CipherMode,
  params: RotParams,
): CipherResult {
  if (input.length === 0) return { output: '' };

  let out = '';

  if (params.variant === 'rot47') {
    for (let i = 0; i < input.length; i += 1) {
      const code = input.charCodeAt(i);
      if (code >= 33 && code <= 126) {
        out += String.fromCharCode(((code - 33 + 47) % 94) + 33);
      } else {
        out += input[i] ?? '';
      }
    }
    return { output: out };
  }

  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      out += String.fromCharCode(((code - 65 + 13) % 26) + 65);
    } else if (code >= 97 && code <= 122) {
      out += String.fromCharCode(((code - 97 + 13) % 26) + 97);
    } else if (code >= 48 && code <= 57) {
      out += String.fromCharCode(((code - 48 + 5) % 10) + 48);
    } else {
      out += input[i] ?? '';
    }
  }

  return { output: out };
}
