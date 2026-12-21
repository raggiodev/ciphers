import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpLeft,
  Check,
  Copy,
  Info,
  Minus,
  Plus,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { AFFINE_VALID_A } from '../ciphers/engines/affine';
import { CIPHER_REGISTRY, getCipherSummary } from '../ciphers/registry';
import type {
  CipherId,
  CipherMode,
  CipherParamsMap,
  CipherResult,
  Language,
  RotVariant,
} from '../ciphers/types';
import type { Translations } from '../i18n/translations';
import { morseAudioPlayer } from '../utils/morseAudio';

interface CipherPanelProps {
  cipherId: CipherId;
  input: string;
  mode: CipherMode;
  params: CipherParamsMap;
  result: CipherResult;
  lang: Language;
  t: Translations;
  onUpdateParam: <K extends CipherId>(
    id: K,
    patch: Partial<CipherParamsMap[K]>,
  ) => void;
  onUseOutput: (output: string, cipherName: string) => void;
  onAnnounce: (message: string) => void;
}

const SUPPORTS_POPOVER =
  typeof HTMLElement !== 'undefined' &&
  Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');

async function copyTextSafe(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.className = 'visually-hidden';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export function CipherPanel({
  cipherId,
  input,
  mode,
  params,
  result,
  lang,
  t,
  onUpdateParam,
  onUseOutput,
  onAnnounce,
}: CipherPanelProps) {
  const def = CIPHER_REGISTRY[cipherId];
  const baseId = useId();
  const popoverId = `${baseId}-info`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [copied, setCopied] = useState(false);
  const [fallbackInfoOpen, setFallbackInfoOpen] = useState(false);
  const [isPlayingMorse, setIsPlayingMorse] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const hasValidOutput = !result.error && result.output.length > 0;
  const summaryText = getCipherSummary(cipherId, params, lang);

  // Clean up timers and Morse audio on unmount or input/mode change
  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (cipherId === 'morse') {
        morseAudioPlayer.stop();
      }
    };
  }, [cipherId]);

  useEffect(() => {
    if (cipherId === 'morse' && isPlayingMorse) {
      morseAudioPlayer.stop();
      setIsPlayingMorse(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, mode]);

  // Anchor positioning fallback for browsers supporting Popover without CSS position-area
  useEffect(() => {
    if (!SUPPORTS_POPOVER) return;
    const popoverEl = popoverRef.current;
    const triggerEl = triggerRef.current;
    if (!popoverEl || !triggerEl) return;

    const supportsAnchor =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('position-area: top span-right');

    if (supportsAnchor) return;

    const handleBeforeToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent;
      if (toggleEvent.newState !== 'open') return;
      const rect = triggerEl.getBoundingClientRect();
      const maxWidth = Math.min(340, window.innerWidth - 32);
      const left = Math.min(
        Math.max(16, rect.left),
        Math.max(16, window.innerWidth - maxWidth - 16),
      );
      const preferTop = rect.top > 180;
      popoverEl.style.position = 'fixed';
      popoverEl.style.left = `${left}px`;
      popoverEl.style.right = 'auto';
      if (preferTop) {
        popoverEl.style.top = 'auto';
        popoverEl.style.bottom = `${window.innerHeight - rect.top + 8}px`;
      } else {
        popoverEl.style.top = `${rect.bottom + 8}px`;
        popoverEl.style.bottom = 'auto';
      }
    };

    popoverEl.addEventListener('beforetoggle', handleBeforeToggle);
    return () => {
      popoverEl.removeEventListener('beforetoggle', handleBeforeToggle);
    };
  }, []);

  const handleCopy = async () => {
    if (!hasValidOutput) return;
    const ok = await copyTextSafe(result.output);
    if (!ok) return;
    setCopied(true);
    onAnnounce(t.liveCopiedStatus(def.name));
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 1500);
  };

  const handleMorseToggle = () => {
    if (cipherId !== 'morse') return;
    if (isPlayingMorse) {
      morseAudioPlayer.stop();
      setIsPlayingMorse(false);
      return;
    }
    const signalSource = mode === 'encode' ? result.output : input;
    if (!signalSource || result.error) return;
    const started = morseAudioPlayer.play(signalSource, () => {
      setIsPlayingMorse(false);
    });
    setIsPlayingMorse(started);
  };

  const renderParams = () => {
    switch (cipherId) {
      case 'caesar': {
        const shift = params.caesar.shift;
        const inputId = `${baseId}-shift`;
        return (
          <div className="param-group">
            <label htmlFor={inputId} className="param-label">
              {t.paramShift}
            </label>
            <div className="stepper">
              <button
                type="button"
                className="stepper-btn"
                aria-label={t.paramShiftDecrease}
                disabled={shift <= 1}
                onClick={() =>
                  onUpdateParam('caesar', { shift: Math.max(1, shift - 1) })
                }
              >
                <Minus size={14} strokeWidth={1.7} aria-hidden="true" />
              </button>
              <input
                id={inputId}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                className="stepper-input mono-data"
                value={String(shift)}
                onChange={(e) => {
                  const digits = e.target.value.replace(/[^0-9]/g, '');
                  if (digits.length === 0) return;
                  const parsed = Number.parseInt(digits, 10);
                  if (!Number.isNaN(parsed)) {
                    onUpdateParam('caesar', {
                      shift: Math.min(25, Math.max(1, parsed)),
                    });
                  }
                }}
              />
              <button
                type="button"
                className="stepper-btn"
                aria-label={t.paramShiftIncrease}
                disabled={shift >= 25}
                onClick={() =>
                  onUpdateParam('caesar', { shift: Math.min(25, shift + 1) })
                }
              >
                <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      }

      case 'rot': {
        const variant = params.rot.variant;
        const setVariant = (next: RotVariant) =>
          onUpdateParam('rot', { variant: next });
        return (
          <fieldset className="segmented-control">
            <legend className="visually-hidden">{t.paramVariant}</legend>
            <label className="segmented-option mono-data">
              <input
                type="radio"
                name={`${baseId}-rot`}
                value="rot13_5"
                checked={variant === 'rot13_5'}
                onChange={() => setVariant('rot13_5')}
                className="visually-hidden"
              />
              <span>ROT13+5</span>
            </label>
            <label className="segmented-option mono-data">
              <input
                type="radio"
                name={`${baseId}-rot`}
                value="rot47"
                checked={variant === 'rot47'}
                onChange={() => setVariant('rot47')}
                className="visually-hidden"
              />
              <span>ROT47</span>
            </label>
          </fieldset>
        );
      }

      case 'affine': {
        const { a, b } = params.affine;
        const aId = `${baseId}-affine-a`;
        const bId = `${baseId}-affine-b`;
        return (
          <>
            <div className="param-group">
              <label htmlFor={aId} className="param-label mono-data">
                {t.paramAffineA}
              </label>
              <select
                id={aId}
                className="param-select mono-data"
                value={String(a)}
                onChange={(e) =>
                  onUpdateParam('affine', {
                    a: Number.parseInt(e.target.value, 10),
                  })
                }
              >
                {AFFINE_VALID_A.map((val) => (
                  <option key={val} value={String(val)}>
                    {val}
                  </option>
                ))}
              </select>
            </div>
            <div className="param-group">
              <label htmlFor={bId} className="param-label mono-data">
                {t.paramAffineB}
              </label>
              <input
                id={bId}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                className="param-input param-input--narrow mono-data"
                value={String(b)}
                onChange={(e) => {
                  const digits = e.target.value.replace(/[^0-9]/g, '');
                  if (digits.length === 0) {
                    onUpdateParam('affine', { b: 0 });
                    return;
                  }
                  const parsed = Number.parseInt(digits, 10);
                  if (!Number.isNaN(parsed)) {
                    onUpdateParam('affine', {
                      b: Math.min(25, Math.max(0, parsed)),
                    });
                  }
                }}
              />
            </div>
          </>
        );
      }

      case 'vigenere': {
        const inputId = `${baseId}-vigenere-key`;
        return (
          <div className="param-group">
            <label htmlFor={inputId} className="param-label">
              {t.paramKey}
            </label>
            <input
              id={inputId}
              type="text"
              className="param-input mono-data"
              value={params.vigenere.key}
              onChange={(e) =>
                onUpdateParam('vigenere', { key: e.target.value })
              }
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="characters"
              placeholder="CLAVE"
            />
          </div>
        );
      }

      case 'beaufort': {
        const inputId = `${baseId}-beaufort-key`;
        return (
          <div className="param-group">
            <label htmlFor={inputId} className="param-label">
              {t.paramKey}
            </label>
            <input
              id={inputId}
              type="text"
              className="param-input mono-data"
              value={params.beaufort.key}
              onChange={(e) =>
                onUpdateParam('beaufort', { key: e.target.value })
              }
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="characters"
              placeholder="ENIGMA"
            />
          </div>
        );
      }

      case 'railFence': {
        const rails = params.railFence.rails;
        const inputId = `${baseId}-rails`;
        return (
          <div className="param-group">
            <label htmlFor={inputId} className="param-label">
              {t.paramRails}
            </label>
            <div className="stepper">
              <button
                type="button"
                className="stepper-btn"
                aria-label={t.paramRailsDecrease}
                disabled={rails <= 2}
                onClick={() =>
                  onUpdateParam('railFence', { rails: Math.max(2, rails - 1) })
                }
              >
                <Minus size={14} strokeWidth={1.7} aria-hidden="true" />
              </button>
              <input
                id={inputId}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                className="stepper-input mono-data"
                value={String(rails)}
                onChange={(e) => {
                  const digits = e.target.value.replace(/[^0-9]/g, '');
                  if (digits.length === 0) return;
                  const parsed = Number.parseInt(digits, 10);
                  if (!Number.isNaN(parsed)) {
                    onUpdateParam('railFence', {
                      rails: Math.min(8, Math.max(2, parsed)),
                    });
                  }
                }}
              />
              <button
                type="button"
                className="stepper-btn"
                aria-label={t.paramRailsIncrease}
                disabled={rails >= 8}
                onClick={() =>
                  onUpdateParam('railFence', { rails: Math.min(8, rails + 1) })
                }
              >
                <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      }

      case 'polybius': {
        const spaced = params.polybius.spaced;
        return (
          <fieldset className="segmented-control">
            <legend className="visually-hidden">{t.paramFormat}</legend>
            <label className="segmented-option">
              <input
                type="radio"
                name={`${baseId}-polybius`}
                value="spaced"
                checked={spaced}
                onChange={() => onUpdateParam('polybius', { spaced: true })}
                className="visually-hidden"
              />
              <span>{t.formatSpaced}</span>
            </label>
            <label className="segmented-option">
              <input
                type="radio"
                name={`${baseId}-polybius`}
                value="compact"
                checked={!spaced}
                onChange={() => onUpdateParam('polybius', { spaced: false })}
                className="visually-hidden"
              />
              <span>{t.formatCompact}</span>
            </label>
          </fieldset>
        );
      }

      case 'xor': {
        const inputId = `${baseId}-xor-key`;
        return (
          <div className="param-group">
            <label htmlFor={inputId} className="param-label">
              {t.paramKey}
            </label>
            <input
              id={inputId}
              type="text"
              className="param-input mono-data"
              value={params.xor.key}
              onChange={(e) => onUpdateParam('xor', { key: e.target.value })}
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="none"
              placeholder="KEY"
            />
          </div>
        );
      }

      default:
        return null;
    }
  };

  const paramControls = renderParams();
  const canListenMorse =
    cipherId === 'morse' &&
    !result.error &&
    (mode === 'encode' ? result.output.length > 0 : input.trim().length > 0);

  const popoverTriggerProps = SUPPORTS_POPOVER
    ? ({ popovertarget: popoverId } as Record<string, string>)
    : {
        'aria-expanded': fallbackInfoOpen,
        'aria-controls': popoverId,
        onClick: () => setFallbackInfoOpen((prev) => !prev),
      };

  const popoverCloseProps = SUPPORTS_POPOVER
    ? ({
        popovertarget: popoverId,
        popovertargetaction: 'hide',
      } as Record<string, string>)
    : {
        onClick: () => setFallbackInfoOpen(false),
      };

  return (
    <article className="cipher-panel" data-cipher={cipherId}>
      <div className="panel-header">
        <h3 className="panel-title">{def.name}</h3>
        {paramControls && <div className="panel-params">{paramControls}</div>}
      </div>

      <div className="panel-output-region">
        {input.length === 0 ? (
          <p className="panel-output-empty">{t.emptyOutputPrompt}</p>
        ) : result.error ? (
          <p className="panel-output-error" role="status">
            <AlertCircle
              size={15}
              strokeWidth={1.6}
              className="panel-status-icon"
              aria-hidden="true"
            />
            <span>{t.statuses[result.error]}</span>
          </p>
        ) : (
          <>
            <output className="panel-output-value mono-data">
              {cipherId === 'morse' && mode === 'encode'
                ? result.output.split('\n').map((line, lineIdx, lines) => (
                    <span key={lineIdx}>
                      {line.split(' ').map((token, tokIdx, tokens) => (
                        <span key={tokIdx}>
                          <span className="morse-token">{token}</span>
                          {tokIdx < tokens.length - 1 ? ' ' : ''}
                        </span>
                      ))}
                      {lineIdx < lines.length - 1 ? '\n' : ''}
                    </span>
                  ))
                : result.output}
            </output>
            {result.notice && (
              <p className="panel-output-notice">
                <Info
                  size={14}
                  strokeWidth={1.6}
                  className="panel-status-icon"
                  aria-hidden="true"
                />
                <span>{t.statuses[result.notice]}</span>
              </p>
            )}
          </>
        )}
      </div>

      <div className="panel-footer">
        <div className="panel-meta">
          <span className="panel-summary">{summaryText}</span>
          <button
            ref={triggerRef}
            type="button"
            className="micro-btn micro-btn--icon-only"
            aria-label={t.actionInfoAria(def.name)}
            {...popoverTriggerProps}
          >
            <Info size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div className="panel-actions">
          {cipherId === 'morse' && (
            <button
              type="button"
              className={`micro-btn${isPlayingMorse ? ' micro-btn--accent' : ''}`}
              onClick={handleMorseToggle}
              disabled={!canListenMorse && !isPlayingMorse}
              aria-label={t.actionListenAria(isPlayingMorse)}
              aria-pressed={isPlayingMorse}
            >
              {isPlayingMorse ? (
                <Square size={14} strokeWidth={1.7} aria-hidden="true" />
              ) : (
                <Volume2 size={15} strokeWidth={1.6} aria-hidden="true" />
              )}
              <span>{isPlayingMorse ? t.actionStop : t.actionListen}</span>
            </button>
          )}

          <button
            type="button"
            className="micro-btn"
            onClick={() => onUseOutput(result.output, def.name)}
            disabled={!hasValidOutput}
            aria-label={t.actionUseAria(def.name)}
          >
            <ArrowUpLeft size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>{t.actionUse}</span>
          </button>

          <button
            type="button"
            className={`micro-btn${copied ? ' micro-btn--accent' : ''}`}
            onClick={() => void handleCopy()}
            disabled={!hasValidOutput}
            aria-label={t.actionCopyAria(def.name)}
          >
            {copied ? (
              <Check size={15} strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <Copy size={15} strokeWidth={1.6} aria-hidden="true" />
            )}
            <span>{copied ? t.actionCopied : t.actionCopy}</span>
          </button>
        </div>
      </div>

      {SUPPORTS_POPOVER ? (
        <div
          ref={popoverRef}
          id={popoverId}
          className="cipher-popover"
          {...({ popover: 'auto' } as Record<string, string>)}
        >
          <div className="popover-header">
            <span className="popover-title">{def.name}</span>
            <button
              type="button"
              className="micro-btn micro-btn--icon-only"
              aria-label={t.actionClose}
              {...popoverCloseProps}
            >
              <X size={14} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
          <p className="popover-formula mono-data" aria-label={t.formulaLabel}>
            {def.formula[lang]}
          </p>
          <p className="popover-desc">{def.explanation[lang]}</p>
        </div>
      ) : (
        fallbackInfoOpen && (
          <div id={popoverId} className="cipher-inline-info">
            <div className="popover-header">
              <span className="popover-title">{def.name}</span>
              <button
                type="button"
                className="micro-btn micro-btn--icon-only"
                aria-label={t.actionClose}
                {...popoverCloseProps}
              >
                <X size={14} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>
            <p className="popover-formula mono-data">{def.formula[lang]}</p>
            <p className="popover-desc">{def.explanation[lang]}</p>
          </div>
        )
      )}
    </article>
  );
}
