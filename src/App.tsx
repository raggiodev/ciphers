import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CIPHER_BLOCKS,
  DEFAULT_CIPHER_PARAMS,
  runCipherById,
} from './ciphers/registry';
import { normalizeAffineA, normalizeAffineB } from './ciphers/engines/affine';
import { normalizeCaesarShift } from './ciphers/engines/caesar';
import { normalizeRailCount } from './ciphers/engines/railFence';
import type {
  CipherId,
  CipherMode,
  CipherParamsMap,
  CipherResult,
  Language,
} from './ciphers/types';
import { CipherBlockSection } from './components/CipherBlockSection';
import { Footer } from './components/Footer';
import { InputWorkbench } from './components/InputWorkbench';
import { TopBar } from './components/TopBar';
import type { Theme } from './components/TopBar';
import { TRANSLATIONS } from './i18n/translations';

const STORAGE_THEME = 'ciphers:theme';
const STORAGE_LANG = 'ciphers:lang';
const STORAGE_PARAMS = 'ciphers:params';

function getSystemTheme(): Theme {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    return 'light';
  }
  return 'dark';
}

function readInitialTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(STORAGE_THEME);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return getSystemTheme();
}

function readInitialLang(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_LANG);
    if (stored === 'es' || stored === 'en') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'es';
}

function readInitialParams(): CipherParamsMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_PARAMS);
    if (!raw) return DEFAULT_CIPHER_PARAMS;
    const parsed = JSON.parse(raw) as Partial<CipherParamsMap>;
    return {
      caesar: {
        shift: normalizeCaesarShift(
          parsed.caesar?.shift ?? DEFAULT_CIPHER_PARAMS.caesar.shift,
        ),
      },
      rot: {
        variant:
          parsed.rot?.variant === 'rot47' ? 'rot47' : 'rot13_5',
      },
      atbash: {},
      affine: {
        a: normalizeAffineA(parsed.affine?.a ?? DEFAULT_CIPHER_PARAMS.affine.a),
        b: normalizeAffineB(parsed.affine?.b ?? DEFAULT_CIPHER_PARAMS.affine.b),
      },
      vigenere: {
        key:
          typeof parsed.vigenere?.key === 'string'
            ? parsed.vigenere.key
            : DEFAULT_CIPHER_PARAMS.vigenere.key,
      },
      beaufort: {
        key:
          typeof parsed.beaufort?.key === 'string'
            ? parsed.beaufort.key
            : DEFAULT_CIPHER_PARAMS.beaufort.key,
      },
      railFence: {
        rails: normalizeRailCount(
          parsed.railFence?.rails ?? DEFAULT_CIPHER_PARAMS.railFence.rails,
        ),
      },
      polybius: {
        spaced:
          typeof parsed.polybius?.spaced === 'boolean'
            ? parsed.polybius.spaced
            : DEFAULT_CIPHER_PARAMS.polybius.spaced,
      },
      morse: {},
      xor: {
        key:
          typeof parsed.xor?.key === 'string'
            ? parsed.xor.key
            : DEFAULT_CIPHER_PARAMS.xor.key,
      },
    };
  } catch {
    return DEFAULT_CIPHER_PARAMS;
  }
}

function applyThemeToDocument(theme: Theme, metaValue: 'dark' | 'light' | 'dark light'): void {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', metaValue);
  }
}

export function App() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [lang, setLang] = useState<Language>(readInitialLang);
  const [input, setInput] = useState<string>('');
  const [mode, setMode] = useState<CipherMode>('encode');
  const [params, setParams] = useState<CipherParamsMap>(readInitialParams);
  const [liveMessage, setLiveMessage] = useState<string>('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const t = TRANSLATIONS[lang];

  // Sync document language and title
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.documentTitle;
    try {
      window.localStorage.setItem(STORAGE_LANG, lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang, t.documentTitle]);

  // Follow system preference changes when no manual override is stored, and sync across tabs
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: light)');

    const handleSystemChange = () => {
      try {
        const stored = window.localStorage.getItem(STORAGE_THEME);
        if (stored === 'dark' || stored === 'light') return;
      } catch {
        // Proceed with system theme
      }
      const next = media.matches ? 'light' : 'dark';
      setTheme(next);
      applyThemeToDocument(next, 'dark light');
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_THEME) return;
      if (event.newValue === 'dark' || event.newValue === 'light') {
        setTheme(event.newValue);
        applyThemeToDocument(event.newValue, event.newValue);
      } else {
        const sys = getSystemTheme();
        setTheme(sys);
        applyThemeToDocument(sys, 'dark light');
      }
    };

    media.addEventListener('change', handleSystemChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      media.removeEventListener('change', handleSystemChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Persist cipher configuration parameters (never user plaintext)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PARAMS, JSON.stringify(params));
    } catch {
      // Ignore storage access errors
    }
  }, [params]);

  const handleThemeToggle = useCallback(() => {
    setTheme((prev) => {
      const target: Theme = prev === 'dark' ? 'light' : 'dark';
      const system = getSystemTheme();
      try {
        if (target === system) {
          window.localStorage.removeItem(STORAGE_THEME);
          applyThemeToDocument(target, 'dark light');
        } else {
          window.localStorage.setItem(STORAGE_THEME, target);
          applyThemeToDocument(target, target);
        }
      } catch {
        applyThemeToDocument(target, target);
      }
      return target;
    });
  }, []);

  const handleUpdateParam = useCallback(
    <K extends CipherId>(id: K, patch: Partial<CipherParamsMap[K]>) => {
      setParams((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          ...patch,
        },
      }));
    },
    [],
  );

  const handleAnnounce = useCallback((message: string) => {
    setLiveMessage('');
    window.requestAnimationFrame(() => {
      setLiveMessage(message);
    });
  }, []);

  const handleUseOutput = useCallback(
    (output: string, cipherName: string) => {
      setInput(output);
      handleAnnounce(t.liveUsedStatus(cipherName));
      const el = textareaRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top < 64 || rect.bottom > window.innerHeight) {
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          el.scrollIntoView({
            behavior: reduced ? 'auto' : 'smooth',
            block: 'center',
          });
        }
        el.focus({ preventScroll: true });
      }
    },
    [handleAnnounce, t],
  );

  // Real-time synchronous computation of all 10 cipher engines
  const results = useMemo<Record<CipherId, CipherResult>>(() => {
    return {
      caesar: runCipherById('caesar', input, mode, params),
      rot: runCipherById('rot', input, mode, params),
      atbash: runCipherById('atbash', input, mode, params),
      affine: runCipherById('affine', input, mode, params),
      vigenere: runCipherById('vigenere', input, mode, params),
      beaufort: runCipherById('beaufort', input, mode, params),
      railFence: runCipherById('railFence', input, mode, params),
      polybius: runCipherById('polybius', input, mode, params),
      morse: runCipherById('morse', input, mode, params),
      xor: runCipherById('xor', input, mode, params),
    };
  }, [input, mode, params]);

  return (
    <div className="app-shell">
      <a href="#entrada-heading" className="skip-link visually-hidden">
        {t.skipToInput}
      </a>

      <TopBar
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onThemeToggle={handleThemeToggle}
        t={t}
      />

      <main className="main-workspace">
        <InputWorkbench
          value={input}
          onChange={setInput}
          mode={mode}
          onModeChange={setMode}
          textareaRef={textareaRef}
          t={t}
        />

        <div className="blocks-stack">
          {CIPHER_BLOCKS.map((block) => (
            <CipherBlockSection
              key={block.id}
              block={block}
              input={input}
              mode={mode}
              params={params}
              results={results}
              lang={lang}
              t={t}
              onUpdateParam={handleUpdateParam}
              onUseOutput={handleUseOutput}
              onAnnounce={handleAnnounce}
            />
          ))}
        </div>
      </main>

      <Footer t={t} />

      <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
    </div>
  );
}
