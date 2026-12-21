import type {
  CipherBlock,
  CipherId,
  CipherMode,
  CipherParamsMap,
  CipherResult,
  Language,
} from '../ciphers/types';
import type { Translations } from '../i18n/translations';
import { CipherPanel } from './CipherPanel';

interface CipherBlockSectionProps {
  block: CipherBlock;
  input: string;
  mode: CipherMode;
  params: CipherParamsMap;
  results: Record<CipherId, CipherResult>;
  lang: Language;
  t: Translations;
  onUpdateParam: <K extends CipherId>(
    id: K,
    patch: Partial<CipherParamsMap[K]>,
  ) => void;
  onUseOutput: (output: string, cipherName: string) => void;
  onAnnounce: (message: string) => void;
}

export function CipherBlockSection({
  block,
  input,
  mode,
  params,
  results,
  lang,
  t,
  onUpdateParam,
  onUseOutput,
  onAnnounce,
}: CipherBlockSectionProps) {
  return (
    <section className="cipher-block">
      <h2 className="block-heading">{block.title[lang]}</h2>
      <div className="cipher-grid">
        {block.ciphers.map((cipherId) => (
          <CipherPanel
            key={cipherId}
            cipherId={cipherId}
            input={input}
            mode={mode}
            params={params}
            result={results[cipherId]}
            lang={lang}
            t={t}
            onUpdateParam={onUpdateParam}
            onUseOutput={onUseOutput}
            onAnnounce={onAnnounce}
          />
        ))}
      </div>
    </section>
  );
}
