import type { CipherMode, CipherResult } from '../types';

const ITU_MORSE_TABLE: Record<string, string> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
  '.': '.-.-.-',
  ',': '--..--',
  '?': '..--..',
  '!': '-.-.--',
  '/': '-..-.',
  '(': '-.--.',
  ')': '-.--.-',
  '&': '.-...',
  ':': '---...',
  ';': '-.-.-.',
  '=': '-...-',
  '+': '.-.-.',
  '-': '-....-',
  _: '..--.-',
  '"': '.-..-.',
  '@': '.--.-.',
  "'": '.----.',
};

const REVERSE_MORSE_TABLE = new Map<string, string>(
  Object.entries(ITU_MORSE_TABLE).map(([char, code]) => [code, char]),
);

function encodeMorse(input: string): CipherResult {
  const normalized = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();

  let hasUnsupported = false;
  const lines = normalized.split(/\r?\n/);

  const encodedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (trimmed.length === 0) return '';

    const words = trimmed.split(/\s+/);
    const encodedWords: string[] = [];

    for (const word of words) {
      const tokens: string[] = [];
      for (const ch of word) {
        const code = ITU_MORSE_TABLE[ch];
        if (code) {
          tokens.push(code);
        } else {
          hasUnsupported = true;
        }
      }
      if (tokens.length > 0) {
        encodedWords.push(tokens.join(' '));
      }
    }

    return encodedWords.join(' / ');
  });

  const output = encodedLines.join('\n');
  if (hasUnsupported) {
    return { output, notice: 'morse_partial' };
  }
  return { output };
}

function decodeMorse(input: string): CipherResult {
  const normalized = input
    .replace(/[·•∙]/g, '.')
    .replace(/[−–—]/g, '-');

  const lines = normalized.split(/\r?\n/);
  const decodedLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length === 0) {
      decodedLines.push('');
      continue;
    }

    const rawWords = trimmed.split(/\s*\/\s*|\s{3,}/);
    const decodedWords: string[] = [];

    for (const rawWord of rawWords) {
      const cleanedWord = rawWord.trim();
      if (cleanedWord.length === 0) continue;

      const tokens = cleanedWord.split(/\s+/);
      let wordOut = '';

      for (const token of tokens) {
        const char = REVERSE_MORSE_TABLE.get(token);
        if (!char) {
          return { output: '', error: 'morse_invalid' };
        }
        wordOut += char;
      }
      decodedWords.push(wordOut);
    }

    decodedLines.push(decodedWords.join(' '));
  }

  return { output: decodedLines.join('\n') };
}

export function runMorse(input: string, mode: CipherMode): CipherResult {
  if (input.length === 0) return { output: '' };
  return mode === 'encode' ? encodeMorse(input) : decodeMorse(input);
}
