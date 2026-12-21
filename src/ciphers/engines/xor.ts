import type { CipherMode, CipherResult } from '../types';

export interface XorParams {
  key: string;
}

const encoder = new TextEncoder();
const strictDecoder = new TextDecoder('utf-8', { fatal: true });
const lenientDecoder = new TextDecoder('utf-8', { fatal: false });

export function normalizeXorKey(key: string): string {
  return key.length > 0 ? key : 'K';
}

export function runXor(
  input: string,
  mode: CipherMode,
  params: XorParams,
): CipherResult {
  if (input.length === 0) return { output: '' };

  const effectiveKey = normalizeXorKey(params.key);
  const keyBytes = encoder.encode(effectiveKey);
  if (keyBytes.length === 0) {
    return { output: '' };
  }

  if (mode === 'encode') {
    const inputBytes = encoder.encode(input);
    const hexParts: string[] = new Array<string>(inputBytes.length);
    for (let i = 0; i < inputBytes.length; i += 1) {
      const plainByte = inputBytes[i] ?? 0;
      const keyByte = keyBytes[i % keyBytes.length] ?? 0;
      const xored = plainByte ^ keyByte;
      hexParts[i] = xored.toString(16).toUpperCase().padStart(2, '0');
    }
    return { output: hexParts.join(' ') };
  }

  const cleaned = input.replace(/\s+/g, '');
  if (cleaned.length === 0) return { output: '' };

  if (cleaned.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(cleaned)) {
    return { output: '', error: 'xor_invalid_hex' };
  }

  const byteCount = cleaned.length / 2;
  const outBytes = new Uint8Array(byteCount);

  for (let i = 0; i < byteCount; i += 1) {
    const hexByte = cleaned.slice(i * 2, i * 2 + 2);
    const cipherByte = Number.parseInt(hexByte, 16);
    const keyByte = keyBytes[i % keyBytes.length] ?? 0;
    outBytes[i] = cipherByte ^ keyByte;
  }

  try {
    return { output: strictDecoder.decode(outBytes) };
  } catch {
    return {
      output: lenientDecoder.decode(outBytes),
      notice: 'xor_non_utf8',
    };
  }
}
