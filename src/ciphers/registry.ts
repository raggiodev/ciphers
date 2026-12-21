import {
  deriveMod10Multiplier,
  normalizeAffineA,
  normalizeAffineB,
  runAffine,
} from './engines/affine';
import { runAtbash } from './engines/atbash';
import { runBeaufort } from './engines/beaufort';
import { normalizeCaesarShift, runCaesar } from './engines/caesar';
import { runMorse } from './engines/morse';
import { runPolybius } from './engines/polybius';
import { normalizeRailCount, runRailFence } from './engines/railFence';
import { runRot } from './engines/rot';
import { runVigenere, sanitizePolyalphabeticKey } from './engines/vigenere';
import { normalizeXorKey, runXor } from './engines/xor';
import type {
  CipherBlock,
  CipherDefinition,
  CipherId,
  CipherMode,
  CipherParamsMap,
  CipherResult,
  Language,
} from './types';

export const DEFAULT_CIPHER_PARAMS: CipherParamsMap = {
  caesar: { shift: 3 },
  rot: { variant: 'rot13_5' },
  atbash: {},
  affine: { a: 7, b: 8 },
  vigenere: { key: 'CLAVE' },
  beaufort: { key: 'ENIGMA' },
  railFence: { rails: 3 },
  polybius: { spaced: true },
  morse: {},
  xor: { key: 'KEY' },
};

export const CIPHER_BLOCKS: readonly CipherBlock[] = [
  {
    id: 1,
    title: {
      es: '01. Desplazamiento y Rotación',
      en: '01. Shift and Rotation',
    },
    ciphers: ['caesar', 'rot'],
  },
  {
    id: 2,
    title: {
      es: '02. Sustitución Matemática',
      en: '02. Mathematical Substitution',
    },
    ciphers: ['atbash', 'affine'],
  },
  {
    id: 3,
    title: {
      es: '03. Polialfabéticos con Clave',
      en: '03. Keyed Polyalphabetic',
    },
    ciphers: ['vigenere', 'beaufort'],
  },
  {
    id: 4,
    title: {
      es: '04. Transposición y Coordenadas',
      en: '04. Transposition and Coordinates',
    },
    ciphers: ['railFence', 'polybius'],
  },
  {
    id: 5,
    title: {
      es: '05. Señal y Flujo Bitwise',
      en: '05. Signal and Bitwise Stream',
    },
    ciphers: ['morse', 'xor'],
  },
] as const;

export const CIPHER_REGISTRY: {
  [K in CipherId]: CipherDefinition<K>;
} = {
  caesar: {
    id: 'caesar',
    name: 'Caesar Cipher',
    blockId: 1,
    defaultParams: DEFAULT_CIPHER_PARAMS.caesar,
    formula: {
      es: 'Letras: (x + s) mod 26 | Dígitos: (d + s) mod 10',
      en: 'Letters: (x + s) mod 26 | Digits: (d + s) mod 10',
    },
    explanation: {
      es: 'Desplaza cada letra ASCII un número fijo de posiciones preservando mayúsculas y minúsculas, y rota los dígitos 0 a 9 módulo 10 para mantener reversibilidad completa.',
      en: 'Shifts each ASCII letter by a fixed offset while preserving case, and rotates digits 0 to 9 modulo 10 for deterministic reversibility.',
    },
    getSummary: (params, lang) => {
      const s = normalizeCaesarShift(params.shift);
      return lang === 'es'
        ? `Desplazamiento +${s}, alfanumérico`
        : `Shift +${s}, alphanumeric`;
    },
    run: runCaesar,
  },
  rot: {
    id: 'rot',
    name: 'ROT13+5 / ROT47',
    blockId: 1,
    defaultParams: DEFAULT_CIPHER_PARAMS.rot,
    formula: {
      es: 'ROT13+5: +13 letras, +5 dígitos | ROT47: (c - 33 + 47) mod 94 + 33',
      en: 'ROT13+5: +13 letters, +5 digits | ROT47: (c - 33 + 47) mod 94 + 33',
    },
    explanation: {
      es: 'Rotación simétrica autoinversa: aplicar la misma operación dos veces recupera el texto original. ROT47 cubre los 94 caracteres ASCII imprimibles.',
      en: 'Self-inverse rotation: applying the same operation twice restores the original text. ROT47 covers all 94 printable ASCII characters.',
    },
    getSummary: (params, lang) => {
      if (params.variant === 'rot47') {
        return lang === 'es'
          ? 'ASCII imprimible (33 a 126), autoinverso'
          : 'Printable ASCII (33 to 126), self-inverse';
      }
      return lang === 'es'
        ? 'ROT13 letras + ROT5 dígitos, autoinverso'
        : 'ROT13 letters + ROT5 digits, self-inverse';
    },
    run: runRot,
  },
  atbash: {
    id: 'atbash',
    name: 'Atbash',
    blockId: 2,
    defaultParams: DEFAULT_CIPHER_PARAMS.atbash,
    formula: {
      es: 'Letras: 25 - x | Dígitos: 9 - d',
      en: 'Letters: 25 - x | Digits: 9 - d',
    },
    explanation: {
      es: 'Sustitución en espejo originaria del alfabeto hebreo: invierte A con Z, a con z y cada dígito 0 con 9. Es completamente autoinverso.',
      en: 'Mirror substitution mapping A to Z, a to z, and each digit 0 to 9. Completely self-inverse across encode and decode.',
    },
    getSummary: (_params, lang) =>
      lang === 'es'
        ? 'Espejo A-Z y 0-9, autoinverso'
        : 'Mirror A-Z and 0-9, self-inverse',
    run: (input, mode) => runAtbash(input, mode),
  },
  affine: {
    id: 'affine',
    name: 'Affine Cipher',
    blockId: 2,
    defaultParams: DEFAULT_CIPHER_PARAMS.affine,
    formula: {
      es: 'E(x) = (a*x + b) mod 26 | D(y) = a^-1 * (y - b) mod 26',
      en: 'E(x) = (a*x + b) mod 26 | D(y) = a^-1 * (y - b) mod 26',
    },
    explanation: {
      es: 'Transformación lineal modular con pendiente coprima a 26. Para los dígitos deriva un multiplicador invertible módulo 10 a partir de a.',
      en: 'Modular linear map with slope coprime to 26. For digits, derives an invertible modulo 10 multiplier deterministically from a.',
    },
    getSummary: (params, lang) => {
      const a = normalizeAffineA(params.a);
      const b = normalizeAffineB(params.b);
      const a10 = deriveMod10Multiplier(a);
      return lang === 'es'
        ? `a=${a}, b=${b} (dígitos a10=${a10})`
        : `a=${a}, b=${b} (digits a10=${a10})`;
    },
    run: runAffine,
  },
  vigenere: {
    id: 'vigenere',
    name: 'Vigenère Cipher',
    blockId: 3,
    defaultParams: DEFAULT_CIPHER_PARAMS.vigenere,
    formula: {
      es: 'E_i = (x_i + k_i) mod 26 | Dígitos: (d_i + k_i) mod 10',
      en: 'E_i = (x_i + k_i) mod 26 | Digits: (d_i + k_i) mod 10',
    },
    explanation: {
      es: 'Cifrado polialfabético que aplica un desplazamiento César distinto según cada letra de la clave, avanzando la clave en cada letra o dígito transformado.',
      en: 'Polyalphabetic cipher applying a distinct Caesar shift per key letter, advancing the key index on every transformed letter or digit.',
    },
    getSummary: (params, lang) => {
      const cleanKey = sanitizePolyalphabeticKey(params.key);
      return lang === 'es'
        ? `Clave activa: ${cleanKey} (${cleanKey.length} letras)`
        : `Active key: ${cleanKey} (${cleanKey.length} letters)`;
    },
    run: runVigenere,
  },
  beaufort: {
    id: 'beaufort',
    name: 'Beaufort Cipher',
    blockId: 3,
    defaultParams: DEFAULT_CIPHER_PARAMS.beaufort,
    formula: {
      es: 'C_i = (k_i - x_i) mod 26 | Dígitos: (k_i - d_i) mod 10',
      en: 'C_i = (k_i - x_i) mod 26 | Digits: (k_i - d_i) mod 10',
    },
    explanation: {
      es: 'Variante recíproca de Vigenère donde el texto plano se resta de la clave. Cifrar y descifrar ejecutan exactamente la misma operación.',
      en: 'Reciprocal Vigenere variant where plaintext is subtracted from the key. Encoding and decoding execute the exact same operation.',
    },
    getSummary: (params, lang) => {
      const cleanKey = sanitizePolyalphabeticKey(params.key);
      return lang === 'es'
        ? `Recíproco, clave: ${cleanKey}`
        : `Reciprocal, key: ${cleanKey}`;
    },
    run: runBeaufort,
  },
  railFence: {
    id: 'railFence',
    name: 'Rail Fence',
    blockId: 4,
    defaultParams: DEFAULT_CIPHER_PARAMS.railFence,
    formula: {
      es: 'Onda zig-zag sobre R rieles, lectura fila por fila',
      en: 'Zig-zag wave across R rails, read row by row',
    },
    explanation: {
      es: 'Transposición geométrica que escribe los caracteres en diagonal a lo largo de R rieles y lee el resultado de arriba hacia abajo. Reconstruye la onda exacta al descifrar.',
      en: 'Geometric transposition writing characters diagonally across R rails and reading row by row. Reconstructs the exact wave when decoding.',
    },
    getSummary: (params, lang) => {
      const r = normalizeRailCount(params.rails);
      return lang === 'es'
        ? `${r} rieles, transposición exacta`
        : `${r} rails, exact transposition`;
    },
    run: runRailFence,
  },
  polybius: {
    id: 'polybius',
    name: 'Polybius Square 6x6',
    blockId: 4,
    defaultParams: DEFAULT_CIPHER_PARAMS.polybius,
    formula: {
      es: 'Matriz 6x6 (A-Z, 0-9) -> coordenadas fila y columna (11 a 66)',
      en: '6x6 grid (A-Z, 0-9) -> row and column coordinates (11 to 66)',
    },
    explanation: {
      es: 'Mapea las 26 letras latinas (sin tildes) y los 10 dígitos a pares numéricos de fila y columna entre 11 y 66. Usa / como separador de palabras en formato espaciado.',
      en: 'Maps the 26 Latin letters (diacritics stripped) and 10 digits to row-column coordinate pairs from 11 to 66. Uses / between words in spaced format.',
    },
    getSummary: (params, lang) => {
      if (params.spaced) {
        return lang === 'es'
          ? 'Cuadrícula 6x6, formato espaciado'
          : '6x6 grid, spaced format';
      }
      return lang === 'es'
        ? 'Cuadrícula 6x6, formato compacto'
        : '6x6 grid, compact format';
    },
    run: runPolybius,
  },
  morse: {
    id: 'morse',
    name: 'Morse Code (ITU)',
    blockId: 5,
    defaultParams: DEFAULT_CIPHER_PARAMS.morse,
    formula: {
      es: 'ITU-R M.1677: punto (.) = 1u, raya (-) = 3u, palabra = /',
      en: 'ITU-R M.1677: dot (.) = 1u, dash (-) = 3u, word = /',
    },
    explanation: {
      es: 'Codificación telegráfica internacional ITU-R M.1677 para A-Z, 0-9 y puntuación estándar. Incluye sintetizador de audio offline de 600 Hz mediante Web Audio API.',
      en: 'International ITU-R M.1677 telegraph code for A-Z, 0-9, and standard punctuation. Includes an offline 600 Hz Web Audio API tone synthesizer.',
    },
    getSummary: (_params, lang) =>
      lang === 'es'
        ? 'Estándar ITU-R M.1677, audio 600 Hz'
        : 'ITU-R M.1677 standard, 600 Hz audio',
    run: (input, mode) => runMorse(input, mode),
  },
  xor: {
    id: 'xor',
    name: 'XOR Stream (Hex)',
    blockId: 5,
    defaultParams: DEFAULT_CIPHER_PARAMS.xor,
    formula: {
      es: 'Byte_i = UTF8(texto)[i] XOR UTF8(clave)[i mod L] -> Hex',
      en: 'Byte_i = UTF8(text)[i] XOR UTF8(key)[i mod L] -> Hex',
    },
    explanation: {
      es: 'Aplica disyunción exclusiva bit a bit sobre los bytes UTF-8 del mensaje repitiendo los bytes de la clave y serializa el flujo resultante en hexadecimal.',
      en: 'Applies bitwise exclusive-OR over UTF-8 message bytes using repeating key bytes and serializes the resulting byte stream as uppercase hexadecimal.',
    },
    getSummary: (params, lang) => {
      const k = normalizeXorKey(params.key);
      return lang === 'es'
        ? `Flujo UTF-8, clave: ${k}`
        : `UTF-8 stream, key: ${k}`;
    },
    run: runXor,
  },
};

export function runCipherById<K extends CipherId>(
  id: K,
  input: string,
  mode: CipherMode,
  params: CipherParamsMap,
): CipherResult {
  const def = CIPHER_REGISTRY[id];
  return def.run(input, mode, params[id]);
}

export function getCipherSummary<K extends CipherId>(
  id: K,
  params: CipherParamsMap,
  lang: Language,
): string {
  const def = CIPHER_REGISTRY[id];
  return def.getSummary(params[id], lang);
}
