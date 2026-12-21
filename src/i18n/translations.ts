import type { CipherStatusCode, Language } from '../ciphers/types';

export interface Translations {
  documentTitle: string;
  skipToInput: string;
  langSwitcherLabel: string;
  themeDark: string;
  themeLight: string;
  themeToggleLabel: (current: 'dark' | 'light') => string;
  inputHeading: string;
  inputPlaceholder: string;
  modeLegend: string;
  modeEncode: string;
  modeDecode: string;
  metricsLabel: (chars: number, bytes: number) => string;
  actionSample: string;
  actionPaste: string;
  actionClear: string;
  pasteUnavailable: string;
  emptyOutputPrompt: string;
  actionUse: string;
  actionUseAria: (cipherName: string) => string;
  actionCopy: string;
  actionCopied: string;
  actionCopyAria: (cipherName: string) => string;
  actionInfo: string;
  actionInfoAria: (cipherName: string) => string;
  actionClose: string;
  actionListen: string;
  actionStop: string;
  actionListenAria: (playing: boolean) => string;
  paramShift: string;
  paramShiftDecrease: string;
  paramShiftIncrease: string;
  paramVariant: string;
  paramAffineA: string;
  paramAffineB: string;
  paramKey: string;
  paramRails: string;
  paramRailsDecrease: string;
  paramRailsIncrease: string;
  paramFormat: string;
  formatSpaced: string;
  formatCompact: string;
  formulaLabel: string;
  liveCopiedStatus: (cipherName: string) => string;
  liveUsedStatus: (cipherName: string) => string;
  footerPrivacyNote: string;
  footerCreditPrefix: string;
  authorCreditName: string;
  samples: readonly string[];
  statuses: Record<CipherStatusCode, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  es: {
    documentTitle: 'Ciphers | Banco criptográfico en tiempo real',
    skipToInput: 'Ir a Entrada',
    langSwitcherLabel: 'Seleccionar idioma',
    themeDark: 'Oscuro',
    themeLight: 'Claro',
    themeToggleLabel: (current) =>
      current === 'dark'
        ? 'Oscuro: cambiar a tema claro'
        : 'Claro: cambiar a tema oscuro',
    inputHeading: 'Entrada',
    inputPlaceholder:
      'Escribí un texto, número o mensaje para transformar en vivo (ej. 1 o Hola mundo)...',
    modeLegend: 'Modo de operación',
    modeEncode: 'Cifrar',
    modeDecode: 'Descifrar',
    metricsLabel: (chars, bytes) =>
      `${chars} ${chars === 1 ? 'carácter' : 'caracteres'} · ${bytes} ${bytes === 1 ? 'byte' : 'bytes'} UTF-8`,
    actionSample: 'Ejemplo',
    actionPaste: 'Pegar',
    actionClear: 'Limpiar',
    pasteUnavailable: 'El navegador bloqueó el acceso directo al portapapeles. Pegá con Ctrl+V.',
    emptyOutputPrompt: 'Escribí en Entrada para ver el resultado',
    actionUse: 'Usar',
    actionUseAria: (cipherName) => `Usar salida de ${cipherName} en Entrada`,
    actionCopy: 'Copiar',
    actionCopied: 'Copiado',
    actionCopyAria: (cipherName) => `Copiar salida de ${cipherName}`,
    actionInfo: 'Info',
    actionInfoAria: (cipherName) => `Info sobre ${cipherName}`,
    actionClose: 'Cerrar',
    actionListen: 'Escuchar',
    actionStop: 'Detener',
    actionListenAria: (playing) =>
      playing
        ? 'Detener reproducción de audio Morse'
        : 'Escuchar señal Morse por audio',
    paramShift: 'Salto',
    paramShiftDecrease: 'Reducir desplazamiento',
    paramShiftIncrease: 'Aumentar desplazamiento',
    paramVariant: 'Variante',
    paramAffineA: 'a',
    paramAffineB: 'b',
    paramKey: 'Clave',
    paramRails: 'Rieles',
    paramRailsDecrease: 'Reducir rieles',
    paramRailsIncrease: 'Aumentar rieles',
    paramFormat: 'Formato',
    formatSpaced: 'Espaciado',
    formatCompact: 'Compacto',
    formulaLabel: 'Fórmula',
    liveCopiedStatus: (cipherName) => `Resultado de ${cipherName} copiado al portapapeles.`,
    liveUsedStatus: (cipherName) => `Salida de ${cipherName} cargada en Entrada.`,
    footerPrivacyNote: 'Procesamiento 100% local en memoria. Sin analítica ni envío de datos.',
    footerCreditPrefix: 'Desarrollado por',
    authorCreditName: 'Raggiodev (Fernando Andres Raggio)',
    samples: [
      'Hola mundo 2026',
      'Seguridad defensiva: cero telemetría, 100% local.',
      '1',
    ],
    statuses: {
      rail_fence_min_chars: 'Requiere 2 o más caracteres para transponer',
      polybius_invalid: 'Coordenadas inválidas: usá pares numéricos del 11 al 66 (y / entre palabras).',
      morse_invalid: 'Secuencia Morse inválida: usá puntos (.), rayas (-) y / entre palabras.',
      morse_partial: 'Se omitieron símbolos fuera del estándar ITU-R M.1677.',
      xor_invalid_hex: 'Entrada hexadecimal inválida: ingresá pares hexadecimales (0-9, A-F).',
      xor_non_utf8: 'Los bytes resultantes no forman UTF-8 válido con la clave actual.',
    },
  },
  en: {
    documentTitle: 'Ciphers | Real-Time Cryptographic Workbench',
    skipToInput: 'Skip to Input',
    langSwitcherLabel: 'Select language',
    themeDark: 'Dark',
    themeLight: 'Light',
    themeToggleLabel: (current) =>
      current === 'dark'
        ? 'Dark: switch to light theme'
        : 'Light: switch to dark theme',
    inputHeading: 'Input',
    inputPlaceholder:
      'Type text, numbers, or ciphertext to transform live (e.g. 1 or Hello world)...',
    modeLegend: 'Operation mode',
    modeEncode: 'Encode',
    modeDecode: 'Decode',
    metricsLabel: (chars, bytes) =>
      `${chars} ${chars === 1 ? 'character' : 'characters'} · ${bytes} UTF-8 ${bytes === 1 ? 'byte' : 'bytes'}`,
    actionSample: 'Sample',
    actionPaste: 'Paste',
    actionClear: 'Clear',
    pasteUnavailable: 'Clipboard access was blocked by the browser. Paste with Ctrl+V.',
    emptyOutputPrompt: 'Type in Input to see the result',
    actionUse: 'Use',
    actionUseAria: (cipherName) => `Use ${cipherName} output in Input`,
    actionCopy: 'Copy',
    actionCopied: 'Copied',
    actionCopyAria: (cipherName) => `Copy ${cipherName} output`,
    actionInfo: 'Info',
    actionInfoAria: (cipherName) => `Info about ${cipherName}`,
    actionClose: 'Close',
    actionListen: 'Listen',
    actionStop: 'Stop',
    actionListenAria: (playing) =>
      playing
        ? 'Stop Morse audio playback'
        : 'Listen to Morse signal audio',
    paramShift: 'Shift',
    paramShiftDecrease: 'Decrease shift',
    paramShiftIncrease: 'Increase shift',
    paramVariant: 'Variant',
    paramAffineA: 'a',
    paramAffineB: 'b',
    paramKey: 'Key',
    paramRails: 'Rails',
    paramRailsDecrease: 'Decrease rails',
    paramRailsIncrease: 'Increase rails',
    paramFormat: 'Format',
    formatSpaced: 'Spaced',
    formatCompact: 'Compact',
    formulaLabel: 'Formula',
    liveCopiedStatus: (cipherName) => `${cipherName} output copied to clipboard.`,
    liveUsedStatus: (cipherName) => `${cipherName} output loaded into Input.`,
    footerPrivacyNote: '100% client-side in-memory processing. Zero analytics, zero data transmission.',
    footerCreditPrefix: 'Developed by',
    authorCreditName: 'Raggiodev (Fernando Andres Raggio)',
    samples: [
      'Hello world 2026',
      'Defensive security: zero telemetry, 100% local.',
      '1',
    ],
    statuses: {
      rail_fence_min_chars: 'Requires 2 or more characters to transpose',
      polybius_invalid: 'Invalid coordinates: use numeric pairs from 11 to 66 (and / between words).',
      morse_invalid: 'Invalid Morse sequence: use dots (.), dashes (-), and / between words.',
      morse_partial: 'Characters outside the ITU-R M.1677 table were omitted.',
      xor_invalid_hex: 'Invalid hex input: provide even-length hexadecimal pairs (0-9, A-F).',
      xor_non_utf8: 'Decoded bytes are not valid UTF-8 with the current key.',
    },
  },
};
