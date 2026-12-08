"use client";

/**
 * Procedural Web Audio Foley synthesizer for AJ Azeem Jabbar.
 * Produces clean cinematic knife-on-wood impact, subtle blade whoosh,
 * low-frequency impact, and room ambience without external audio files
 * or fabricated animal audio.
 */
class FoleyAudioEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: AudioNode[] = [];
  private timers: number[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    // Warm pink-tinted noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
    }
    return buffer;
  }

  public stopAll(): void {
    for (const id of this.timers) window.clearTimeout(id);
    this.timers = [];
    for (const node of this.activeNodes) {
      try {
        node.disconnect();
      } catch {
        // ignore already disconnected
      }
    }
    this.activeNodes = [];
  }

  private playLowImpact(ctx: AudioContext, delaySec: number, gainPeak = 0.35): void {
    const t = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(105, t);
    osc.frequency.exponentialRampToValueAtTime(36, t + 0.42);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(gainPeak, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.58);
    this.activeNodes.push(osc, gain);
  }

  private playWhoosh(ctx: AudioContext, delaySec: number, durationSec = 0.55): void {
    const t = ctx.currentTime + delaySec;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, durationSec);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(220, t);
    filter.frequency.exponentialRampToValueAtTime(1600, t + durationSec * 0.5);
    filter.frequency.exponentialRampToValueAtTime(340, t + durationSec);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + durationSec * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + durationSec + 0.02);
    this.activeNodes.push(src, filter, gain);
  }

  private playKnifeWoodChop(ctx: AudioContext, delaySec: number, intensity = 1): void {
    const t = ctx.currentTime + delaySec;

    // 1. Solid hardwood cutting-board body resonance
    const woodOsc = ctx.createOscillator();
    const woodGain = ctx.createGain();
    woodOsc.type = "triangle";
    woodOsc.frequency.setValueAtTime(215, t);
    woodOsc.frequency.exponentialRampToValueAtTime(84, t + 0.095);
    woodGain.gain.setValueAtTime(0.001, t);
    woodGain.gain.linearRampToValueAtTime(0.32 * intensity, t + 0.006);
    woodGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    woodOsc.connect(woodGain);
    woodGain.connect(ctx.destination);
    woodOsc.start(t);
    woodOsc.stop(t + 0.16);

    // 2. Crisp steel blade transient click
    const steelNoise = ctx.createBufferSource();
    steelNoise.buffer = this.createNoiseBuffer(ctx, 0.08);
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(2600, t);
    hp.Q.value = 2.4;
    const steelGain = ctx.createGain();
    steelGain.gain.setValueAtTime(0.24 * intensity, t);
    steelGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);

    steelNoise.connect(hp);
    hp.connect(steelGain);
    steelGain.connect(ctx.destination);
    steelNoise.start(t);
    steelNoise.stop(t + 0.08);

    this.activeNodes.push(woodOsc, woodGain, steelNoise, hp, steelGain);
  }

  private playAmbienceBed(ctx: AudioContext, durationSec: number): void {
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, durationSec);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(320, t);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.045, t + 0.4);
    gain.gain.linearRampToValueAtTime(0.04, t + durationSec - 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    src.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + durationSec);
    this.activeNodes.push(src, lp, gain);
  }

  /**
   * 4.0s intro sequence synchronized with the rooster cutting-board visual:
   * - 0.0s: subtle warm kitchen ambience + deep opener impact
   * - 1.3s: steel blade lift whoosh
   * - 2.15s: decisive knife-on-wood chop
   * - 2.68s: clean follow-up chop
   * - 3.15s: final cinematic impact resolve
   */
  public playIntroSequence(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.stopAll();
    this.playAmbienceBed(ctx, 4.0);
    this.playLowImpact(ctx, 0.12, 0.28);
    this.playWhoosh(ctx, 1.25, 0.52);
    this.playKnifeWoodChop(ctx, 2.15, 1.0);
    this.playKnifeWoodChop(ctx, 2.68, 0.82);
    this.playLowImpact(ctx, 3.12, 0.34);
  }

  /**
   * Short branded route transition cue (~1.6s audio span inside 2.5s visual wipe).
   */
  public playTransitionCue(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playWhoosh(ctx, 0.08, 0.48);
    this.playKnifeWoodChop(ctx, 0.72, 0.72);
    this.playLowImpact(ctx, 0.74, 0.22);
  }
}

export const foleyAudio = new FoleyAudioEngine();
