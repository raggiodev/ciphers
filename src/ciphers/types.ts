export type Language = 'es' | 'en';

export type CipherMode = 'encode' | 'decode';

export type CipherId =
  | 'caesar'
  | 'rot'
  | 'atbash'
  | 'affine'
  | 'vigenere'
  | 'beaufort'
  | 'railFence'
  | 'polybius'
  | 'morse'
  | 'xor';

export type CipherStatusCode =
  | 'rail_fence_min_chars'
  | 'polybius_invalid'
  | 'morse_invalid'
  | 'morse_partial'
  | 'xor_invalid_hex'
  | 'xor_non_utf8';

export interface CipherResult {
  output: string;
  error?: CipherStatusCode;
  notice?: CipherStatusCode;
}

export type RotVariant = 'rot13_5' | 'rot47';

export interface CipherParamsMap {
  caesar: { shift: number };
  rot: { variant: RotVariant };
  atbash: Record<string, never>;
  affine: { a: number; b: number };
  vigenere: { key: string };
  beaufort: { key: string };
  railFence: { rails: number };
  polybius: { spaced: boolean };
  morse: Record<string, never>;
  xor: { key: string };
}

export interface LocalizedText {
  es: string;
  en: string;
}

export interface CipherDefinition<K extends CipherId = CipherId> {
  id: K;
  name: string;
  blockId: number;
  defaultParams: CipherParamsMap[K];
  formula: LocalizedText;
  explanation: LocalizedText;
  getSummary: (params: CipherParamsMap[K], lang: Language) => string;
  run: (input: string, mode: CipherMode, params: CipherParamsMap[K]) => CipherResult;
}

export interface CipherBlock {
  id: number;
  title: LocalizedText;
  ciphers: readonly [CipherId, CipherId];
}
