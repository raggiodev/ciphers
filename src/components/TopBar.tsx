import { Moon, Sun } from 'lucide-react';
import type { Language } from '../ciphers/types';
import type { Translations } from '../i18n/translations';

export type Theme = 'dark' | 'light';

interface TopBarProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  theme: Theme;
  onThemeToggle: () => void;
  t: Translations;
}

export function TopBar({
  lang,
  onLangChange,
  theme,
  onThemeToggle,
  t,
}: TopBarProps) {
  return (
    <header className="top-bar" id="top">
      <div className="top-bar-inner">
        <div className="brand-lockup">
          <a href="#top" className="brand-wordmark">
            Ciphers
          </a>
          <span className="brand-domain mono-data">ciphers.raggiodev.com</span>
        </div>

        <div className="top-controls">
          <fieldset className="segmented-control">
            <legend className="visually-hidden">{t.langSwitcherLabel}</legend>
            <label className="segmented-option">
              <input
                type="radio"
                name="app-lang"
                value="es"
                checked={lang === 'es'}
                onChange={() => onLangChange('es')}
                className="visually-hidden"
              />
              <span>ES</span>
            </label>
            <label className="segmented-option">
              <input
                type="radio"
                name="app-lang"
                value="en"
                checked={lang === 'en'}
                onChange={() => onLangChange('en')}
                className="visually-hidden"
              />
              <span>EN</span>
            </label>
          </fieldset>

          <button
            type="button"
            className="theme-toggle"
            onClick={onThemeToggle}
            aria-pressed={theme === 'light'}
            aria-label={t.themeToggleLabel(theme)}
          >
            {theme === 'dark' ? (
              <Sun size={16} strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Moon size={16} strokeWidth={1.6} aria-hidden="true" />
            )}
            <span>{theme === 'dark' ? t.themeDark : t.themeLight}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
