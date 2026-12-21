import type { CipherMode, CipherResult } from '../types';

export interface PolybiusParams {
  spaced: boolean;
}

const POLYBIUS_GRID = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

const ENCODE_MAP = new Map<string, string>();
const DECODE_MAP = new Map<string, string>();

for (let idx = 0; idx < POLYBIUS_GRID.length; idx += 1) {
  const ch = POLYBIUS_GRID[idx];
  if (!ch) continue;
  const row = Math.floor(idx / 6) + 1;
  const col = (idx % 6) + 1;
  const pair = `${row}${col}`;
  ENCODE_MAP.set(ch, pair);
  DECODE_MAP.set(pair, ch);
}

function encodePolybius(input: string, spaced: boolean): CipherResult {
  const normalized = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();

  const lines = normalized.split(/\r?\n/);
  const encodedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (trimmed.length === 0) return '';

    const words = trimmed.split(/\s+/);
    const encodedWords = words.map((word) => {
      const tokens: string[] = [];
      for (const ch of word) {
        const pair = ENCODE_MAP.get(ch);
        if (pair) {
          tokens.push(pair);
        } else if (ch !== '/') {
          tokens.push(ch);
        }
      }
      return spaced ? tokens.join(' ') : tokens.join('');
    });

    return spaced ? encodedWords.join(' / ') : encodedWords.join(' ');
  });

  return { output: encodedLines.join('\n') };
}

function decodeDigitRun(digits: string): string | null {
  if (digits.length % 2 !== 0) return null;
  let result = '';
  for (let i = 0; i < digits.length; i += 2) {
    const pair = digits.slice(i, i + 2);
    const decoded = DECODE_MAP.get(pair);
    if (!decoded) return null;
    result += decoded;
  }
  return result;
}

function decodeWordChunk(chunk: string): string | null {
  let out = '';
  let i = 0;
  while (i < chunk.length) {
    const ch = chunk[i] ?? '';
    if (ch >= '0' && ch <= '9') {
      let end = i;
      while (end < chunk.length) {
        const next = chunk[end] ?? '';
        if (next < '0' || next > '9') break;
        end += 1;
      }
      const digits = chunk.slice(i, end);
      const decoded = decodeDigitRun(digits);
      if (decoded === null) return null;
      out += decoded;
      i = end;
    } else if (/[A-Za-z]/.test(ch)) {
      return null;
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
}

function decodePolybius(input: string, spaced: boolean): CipherResult {
  const lines = input.split(/\r?\n/);
  const decodedLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length === 0) {
      decodedLines.push('');
      continue;
    }

    if (trimmed.includes('/')) {
      const wordSegments = trimmed.split(/\s*\/\s*/);
      const decodedWords: string[] = [];
      for (const seg of wordSegments) {
        if (seg.length === 0) continue;
        const pieces = seg.split(/\s+/).filter(Boolean);
        let wordOut = '';
        for (const piece of pieces) {
          const decoded = decodeWordChunk(piece);
          if (decoded === null) {
            return { output: '', error: 'polybius_invalid' };
          }
          wordOut += decoded;
        }
        decodedWords.push(wordOut);
      }
      decodedLines.push(decodedWords.join(' '));
      continue;
    }

    const tokens = trimmed.split(/\s+/).filter(Boolean);
    const hasCompactWord = tokens.some((tok) => /\d{4,}/.test(tok));
    const treatSpaceAsWordGap = !spaced || hasCompactWord;

    if (treatSpaceAsWordGap) {
      const decodedWords: string[] = [];
      for (const tok of tokens) {
        const decoded = decodeWordChunk(tok);
        if (decoded === null) {
          return { output: '', error: 'polybius_invalid' };
        }
        decodedWords.push(decoded);
      }
      decodedLines.push(decodedWords.join(' '));
    } else {
      let combined = '';
      for (const tok of tokens) {
        const decoded = decodeWordChunk(tok);
        if (decoded === null) {
          return { output: '', error: 'polybius_invalid' };
        }
        combined += decoded;
      }
      decodedLines.push(combined);
    }
  }

  return { output: decodedLines.join('\n') };
}

export function runPolybius(
  input: string,
  mode: CipherMode,
  params: PolybiusParams,
): CipherResult {
  if (input.length === 0) return { output: '' };
  return mode === 'encode'
    ? encodePolybius(input, params.spaced)
    : decodePolybius(input, params.spaced);
}
