import { useMemo, useState } from 'react';
import type { RefObject } from 'react';
import { AlertCircle, ClipboardPaste, Sparkles, Trash2 } from 'lucide-react';
import type { CipherMode } from '../ciphers/types';
import type { Translations } from '../i18n/translations';

interface InputWorkbenchProps {
  value: string;
  onChange: (next: string) => void;
  mode: CipherMode;
  onModeChange: (mode: CipherMode) => void;
  textareaRef: RefObject<HTMLTextAreaElement>;
  t: Translations;
}

const utf8Encoder = new TextEncoder();

export function InputWorkbench({
  value,
  onChange,
  mode,
  onModeChange,
  textareaRef,
  t,
}: InputWorkbenchProps) {
  const [sampleIndex, setSampleIndex] = useState(0);
  const [clipboardError, setClipboardError] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const chars = Array.from(value).length;
    const bytes = utf8Encoder.encode(value).length;
    return { chars, bytes };
  }, [value]);

  const handleLoadSample = () => {
    setClipboardError(null);
    const nextSample = t.samples[sampleIndex % t.samples.length] ?? 'Hola mundo 2026';
    onChange(nextSample);
    setSampleIndex((prev) => (prev + 1) % t.samples.length);
    textareaRef.current?.focus();
  };

  const handlePaste = async () => {
    setClipboardError(null);
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
      setClipboardError(t.pasteUnavailable);
      textareaRef.current?.focus();
      return;
    }

    try {
      const text = await navigator.clipboard.readText();
      onChange(text);
      textareaRef.current?.focus();
    } catch {
      setClipboardError(t.pasteUnavailable);
      textareaRef.current?.focus();
    }
  };

  const handleClear = () => {
    setClipboardError(null);
    onChange('');
    textareaRef.current?.focus();
  };

  return (
    <section className="workbench-shell">
      <div className="input-workbench">
        <div className="workbench-header">
          <h1 id="entrada-heading" className="workbench-heading" tabIndex={-1}>
            <label htmlFor="cipher-input">{t.inputHeading}</label>
          </h1>

          <fieldset className="segmented-control segmented-control--primary">
            <legend className="visually-hidden">{t.modeLegend}</legend>
            <label className="segmented-option">
              <input
                type="radio"
                name="cipher-mode"
                value="encode"
                checked={mode === 'encode'}
                onChange={() => onModeChange('encode')}
                className="visually-hidden"
              />
              <span>{t.modeEncode}</span>
            </label>
            <label className="segmented-option">
              <input
                type="radio"
                name="cipher-mode"
                value="decode"
                checked={mode === 'decode'}
                onChange={() => onModeChange('decode')}
                className="visually-hidden"
              />
              <span>{t.modeDecode}</span>
            </label>
          </fieldset>
        </div>

        <textarea
          ref={textareaRef}
          id="cipher-input"
          name="cipher-input"
          className="workbench-textarea mono-data"
          rows={3}
          value={value}
          onChange={(e) => {
            if (clipboardError) setClipboardError(null);
            onChange(e.target.value);
          }}
          placeholder={t.inputPlaceholder}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="none"
          aria-describedby="input-metrics"
        />

        {clipboardError && (
          <div className="workbench-feedback" role="status">
            <AlertCircle size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>{clipboardError}</span>
          </div>
        )}

        <div className="workbench-utility">
          <span id="input-metrics" className="workbench-metrics mono-data">
            {t.metricsLabel(metrics.chars, metrics.bytes)}
          </span>

          <div className="workbench-actions">
            <button
              type="button"
              className="micro-btn"
              onClick={handleLoadSample}
            >
              <Sparkles size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>{t.actionSample}</span>
            </button>

            <button
              type="button"
              className="micro-btn"
              onClick={() => void handlePaste()}
            >
              <ClipboardPaste size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>{t.actionPaste}</span>
            </button>

            <button
              type="button"
              className="micro-btn"
              onClick={handleClear}
              disabled={value.length === 0}
            >
              <Trash2 size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>{t.actionClear}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
