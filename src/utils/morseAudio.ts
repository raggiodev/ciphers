const TONE_FREQUENCY_HZ = 600;
const UNIT_SECONDS = 0.065;
const RAMP_SECONDS = 0.005;
const PEAK_GAIN = 0.2;

export class MorseAudioPlayer {
  private ctx: AudioContext | null = null;
  private endTimer: number | null = null;
  private activeOscillator: OscillatorNode | null = null;
  private activeGain: GainNode | null = null;

  public isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const w = window as Window & { webkitAudioContext?: typeof AudioContext };
    return Boolean(window.AudioContext || w.webkitAudioContext);
  }

  public play(morseText: string, onEnd: () => void): boolean {
    this.stop();

    if (!this.isSupported()) {
      onEnd();
      return false;
    }

    const cleaned = morseText
      .replace(/[·•∙]/g, '.')
      .replace(/[−–—]/g, '-')
      .trim();

    if (!/[.-]/.test(cleaned)) {
      onEnd();
      return false;
    }

    const w = window as Window & { webkitAudioContext?: typeof AudioContext };
    const AudioCtx = window.AudioContext || w.webkitAudioContext;
    if (!AudioCtx) {
      onEnd();
      return false;
    }

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(TONE_FREQUENCY_HZ, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);

    osc.connect(gain);
    gain.connect(ctx.destination);

    this.ctx = ctx;
    this.activeOscillator = osc;
    this.activeGain = gain;

    const startBase = ctx.currentTime + 0.03;
    let cursor = startBase;

    const words = cleaned.split(/\s*\/\s*|\r?\n/);

    words.forEach((word, wordIdx) => {
      const letters = word.trim().split(/\s+/).filter(Boolean);
      letters.forEach((letter, letterIdx) => {
        for (let i = 0; i < letter.length; i += 1) {
          const sym = letter[i];
          if (sym !== '.' && sym !== '-') continue;

          const toneDuration = sym === '.' ? UNIT_SECONDS : UNIT_SECONDS * 3;
          const ramp = Math.min(RAMP_SECONDS, toneDuration / 3);

          gain.gain.setValueAtTime(0.0001, cursor);
          gain.gain.linearRampToValueAtTime(PEAK_GAIN, cursor + ramp);
          gain.gain.setValueAtTime(PEAK_GAIN, cursor + toneDuration - ramp);
          gain.gain.linearRampToValueAtTime(0.0001, cursor + toneDuration);

          cursor += toneDuration;

          if (i < letter.length - 1) {
            cursor += UNIT_SECONDS;
          }
        }

        if (letterIdx < letters.length - 1) {
          cursor += UNIT_SECONDS * 3;
        }
      });

      if (wordIdx < words.length - 1) {
        cursor += UNIT_SECONDS * 7;
      }
    });

    const totalDurationSec = Math.max(0.1, cursor - startBase + 0.06);
    osc.start(startBase);
    osc.stop(cursor + 0.04);

    this.endTimer = window.setTimeout(() => {
      this.stop();
      onEnd();
    }, Math.ceil(totalDurationSec * 1000));

    return true;
  }

  public stop(): void {
    if (this.endTimer !== null) {
      window.clearTimeout(this.endTimer);
      this.endTimer = null;
    }

    if (this.activeOscillator) {
      try {
        this.activeOscillator.stop();
      } catch {
        // Already stopped
      }
      try {
        this.activeOscillator.disconnect();
      } catch {
        // Already disconnected
      }
      this.activeOscillator = null;
    }

    if (this.activeGain) {
      try {
        this.activeGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.activeGain = null;
    }

    if (this.ctx) {
      const closingCtx = this.ctx;
      this.ctx = null;
      void closingCtx.close().catch(() => {});
    }
  }
}

export const morseAudioPlayer = new MorseAudioPlayer();
