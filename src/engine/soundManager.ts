class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0,
    endFreq?: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const start = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, start + durationSec);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + durationSec + 0.02);
    } catch {
      // Never allow audio failures to interrupt gameplay
    }
  }

  public playPickup(): void {
    this.playTone(340, 0.06, 'sine', 0.04, 0, 420);
  }

  public playCombine(): void {
    this.playTone(440, 0.11, 'triangle', 0.07, 0);
    this.playTone(587.33, 0.14, 'sine', 0.06, 0.045);
  }

  public playDiscovery(): void {
    // Warm ascending triad chime
    this.playTone(523.25, 0.15, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.08, 0.07);
    this.playTone(783.99, 0.2, 'sine', 0.085, 0.14);
    this.playTone(1046.5, 0.28, 'sine', 0.075, 0.21);
  }

  public playInvalid(): void {
    this.playTone(190, 0.1, 'sine', 0.045, 0, 145);
  }
}

export const soundManager = new SoundManager();
