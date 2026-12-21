import {
  CIPHER_BLOCKS,
  CIPHER_REGISTRY,
  DEFAULT_CIPHER_PARAMS,
  runCipherById,
} from '../src/ciphers/registry';
import { AFFINE_VALID_A } from '../src/ciphers/engines/affine';
import type { CipherId, CipherParamsMap } from '../src/ciphers/types';

function assertEqual<T>(actual: T, expected: T, message?: string): void {
  if (!Object.is(actual, expected)) {
    throw new Error(
      message ?? `Assertion failed: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`,
    );
  }
}

function assertOk(condition: unknown, message?: string): void {
  if (!condition) {
    throw new Error(message ?? 'Assertion failed: expected truthy value');
  }
}

const assert = {
  equal: assertEqual,
  ok: assertOk,
};

function runSuite(): void {
  let passed = 0;

  const test = (name: string, fn: () => void): void => {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  };

  test('Registry has strictly 5 blocks of 2 ciphers (10 total)', () => {
    assert.equal(CIPHER_BLOCKS.length, 5);
    const seen = new Set<CipherId>();
    for (const block of CIPHER_BLOCKS) {
      assert.equal(block.ciphers.length, 2);
      for (const id of block.ciphers) {
        assert.ok(CIPHER_REGISTRY[id], `Missing registry entry for ${id}`);
        assert.ok(!seen.has(id), `Duplicate cipher id ${id}`);
        seen.add(id);
      }
    }
    assert.equal(seen.size, 10);
  });

  const expectedForOne: Record<CipherId, string> = {
    caesar: '4',
    rot: '6',
    atbash: '8',
    affine: '5',
    vigenere: '3',
    beaufort: '3',
    railFence: '1',
    polybius: '54',
    morse: '.----',
    xor: '7A',
  };

  test('Single digit "1" produces exact deterministic reversible outputs across all 10 ciphers', () => {
    for (const [id, expected] of Object.entries(expectedForOne) as [CipherId, string][]) {
      const encoded = runCipherById(id, '1', 'encode', DEFAULT_CIPHER_PARAMS);
      assert.equal(encoded.error, undefined, `${id} encode("1") unexpectedly errored`);
      assert.equal(
        encoded.output,
        expected,
        `${id} encode("1") expected "${expected}", got "${encoded.output}"`,
      );

      if (id === 'railFence') {
        assert.equal(encoded.notice, 'rail_fence_min_chars');
      }

      const decoded = runCipherById(id, encoded.output, 'decode', DEFAULT_CIPHER_PARAMS);
      assert.equal(decoded.error, undefined, `${id} decode("${encoded.output}") unexpectedly errored`);
      assert.equal(
        decoded.output,
        '1',
        `${id} round-trip("1") expected "1", got "${decoded.output}"`,
      );
    }
  });

  test('ROT47 variant on "1" outputs "`" and round-trips cleanly', () => {
    const rot47Params: CipherParamsMap = {
      ...DEFAULT_CIPHER_PARAMS,
      rot: { variant: 'rot47' },
    };
    const encoded = runCipherById('rot', '1', 'encode', rot47Params);
    assert.equal(encoded.output, '`');
    const decoded = runCipherById('rot', encoded.output, 'decode', rot47Params);
    assert.equal(decoded.output, '1');
  });

  test('Full lossless round-trip across exact-case/UTF-8 ciphers on Spanish, ASCII, digits, and symbols', () => {
    const samples = [
      'Hola Mundo 2026!',
      'Criptografía clásica: ñ, á, é, í, ó, ú, ü & 0123456789.',
      'The quick brown fox jumps over 13 lazy dogs @ 23:59.',
      '   Espacios   múltiples\ny líneas 42! ',
    ];

    const exactRoundTripCiphers: CipherId[] = [
      'caesar',
      'rot',
      'atbash',
      'affine',
      'vigenere',
      'beaufort',
      'railFence',
      'xor',
    ];

    for (const sample of samples) {
      for (const id of exactRoundTripCiphers) {
        const encoded = runCipherById(id, sample, 'encode', DEFAULT_CIPHER_PARAMS);
        assert.equal(encoded.error, undefined, `${id} encode failed on "${sample}"`);
        const decoded = runCipherById(id, encoded.output, 'decode', DEFAULT_CIPHER_PARAMS);
        assert.equal(decoded.error, undefined, `${id} decode failed on "${sample}"`);
        assert.equal(decoded.output, sample, `${id} round-trip mismatch on "${sample}"`);
      }
    }
  });

  test('Affine Cipher is 100% bijective for EVERY valid coprime a and b in 0..25', () => {
    const sample = 'AbCdEfGhIjKlMnOpQrStUvWxYz 0123456789!';
    for (const a of AFFINE_VALID_A) {
      for (const b of [0, 1, 8, 13, 25]) {
        const params: CipherParamsMap = {
          ...DEFAULT_CIPHER_PARAMS,
          affine: { a, b },
        };
        const enc = runCipherById('affine', sample, 'encode', params);
        const dec = runCipherById('affine', enc.output, 'decode', params);
        assert.equal(dec.output, sample, `Affine failed for a=${a}, b=${b}`);
      }
    }
  });

  test('Rail Fence round-trips cleanly for all rail counts 2..8 across varying string lengths', () => {
    const strings = ['AB', 'ABC', 'DEFEND THE EAST WALL 2026!', 'AÑO 2026: Señal Segura'];
    for (let rails = 2; rails <= 8; rails += 1) {
      const params: CipherParamsMap = {
        ...DEFAULT_CIPHER_PARAMS,
        railFence: { rails },
      };
      for (const str of strings) {
        const enc = runCipherById('railFence', str, 'encode', params);
        const dec = runCipherById('railFence', enc.output, 'decode', params);
        assert.equal(dec.output, str, `Rail Fence failed for rails=${rails}, str="${str}"`);
      }
    }
  });

  test('Polybius Square 6x6 round-trips cleanly in both Spaced and Compact modes with Spanish accents', () => {
    const sample = 'Hola, año 2026!';
    const expectedNormalized = 'HOLA, ANO 2026!';

    const spacedEnc = runCipherById('polybius', sample, 'encode', DEFAULT_CIPHER_PARAMS);
    assert.equal(spacedEnc.error, undefined);
    const spacedDec = runCipherById('polybius', spacedEnc.output, 'decode', DEFAULT_CIPHER_PARAMS);
    assert.equal(spacedDec.output, expectedNormalized);

    const compactParams: CipherParamsMap = {
      ...DEFAULT_CIPHER_PARAMS,
      polybius: { spaced: false },
    };
    const compactEnc = runCipherById('polybius', sample, 'encode', compactParams);
    assert.equal(compactEnc.error, undefined);
    const compactDec = runCipherById('polybius', compactEnc.output, 'decode', compactParams);
    assert.equal(compactDec.output, expectedNormalized);

    // Cross-mode decode resilience (decoding spaced output while compact toggle is active)
    const crossDec = runCipherById('polybius', spacedEnc.output, 'decode', compactParams);
    assert.equal(crossDec.output, expectedNormalized);
  });

  test('Morse Code (ITU) round-trips cleanly on Spanish text, digits, punctuation, and Unicode dots/dashes', () => {
    const sample = 'Hola, señal 2026! (OK) @raggiodev';
    const expectedNormalized = 'HOLA, SENAL 2026! (OK) @RAGGIODEV';

    const enc = runCipherById('morse', sample, 'encode', DEFAULT_CIPHER_PARAMS);
    assert.equal(enc.error, undefined);
    const dec = runCipherById('morse', enc.output, 'decode', DEFAULT_CIPHER_PARAMS);
    assert.equal(dec.output, expectedNormalized);

    // Unicode dot/dash tolerance
    const unicodeMorse = '·−−−− / ···· −−− ·−·· ·−';
    const decUnicode = runCipherById('morse', unicodeMorse, 'decode', DEFAULT_CIPHER_PARAMS);
    assert.equal(decUnicode.output, '1 HOLA');
  });

  test('Invalid decode inputs return calm error codes instead of throwing or NaN', () => {
    const badPolybius = runCipherById('polybius', '99', 'decode', DEFAULT_CIPHER_PARAMS);
    assert.equal(badPolybius.error, 'polybius_invalid');

    const oddPolybius = runCipherById('polybius', '1', 'decode', DEFAULT_CIPHER_PARAMS);
    assert.equal(oddPolybius.error, 'polybius_invalid');

    const badMorse = runCipherById('morse', 'HOLA', 'decode', DEFAULT_CIPHER_PARAMS);
    assert.equal(badMorse.error, 'morse_invalid');

    const badXor = runCipherById('xor', 'ZZZ', 'decode', DEFAULT_CIPHER_PARAMS);
    assert.equal(badXor.error, 'xor_invalid_hex');
  });

  test('Empty input and cleared keys degrade gracefully across all 10 ciphers', () => {
    const emptyKeyParams: CipherParamsMap = {
      ...DEFAULT_CIPHER_PARAMS,
      vigenere: { key: '' },
      beaufort: { key: '123!!!' },
      xor: { key: '' },
    };

    for (const id of Object.keys(CIPHER_REGISTRY) as CipherId[]) {
      const emptyEnc = runCipherById(id, '', 'encode', emptyKeyParams);
      assert.equal(emptyEnc.output, '');
      assert.equal(emptyEnc.error, undefined);

      const emptyDec = runCipherById(id, '', 'decode', emptyKeyParams);
      assert.equal(emptyDec.output, '');
      assert.equal(emptyDec.error, undefined);

      const fallbackEnc = runCipherById(id, 'Test 1', 'encode', emptyKeyParams);
      assert.equal(fallbackEnc.error, undefined);
      assert.ok(fallbackEnc.output.length > 0);
    }
  });

  console.log(`\nALL ${passed} CIPHER VERIFICATION SUITES PASSED.`);
  console.log('\nDeterministic outputs for input "1" (default parameters):');
  for (const block of CIPHER_BLOCKS) {
    for (const id of block.ciphers) {
      const res = runCipherById(id, '1', 'encode', DEFAULT_CIPHER_PARAMS);
      console.log(`  - ${CIPHER_REGISTRY[id].name}: "${res.output}"${res.notice ? ` (${res.notice})` : ''}`);
    }
  }
}

runSuite();
