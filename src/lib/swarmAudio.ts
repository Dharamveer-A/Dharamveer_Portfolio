"use client";

/**
 * Clean-room Web Audio synthesizer for Swarm Rebuild tactile feedback:
 * gentle glass-piano pentatonic notes, subtle keystroke clicks, and UI snaps.
 */
const PENTATONIC_FREQS = [329.63, 369.99, 415.3, 493.88, 554.37, 659.25, 739.99];

export type SoundStatus = "unmuted" | "locked" | "muted";

export class SwarmAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastTypeMs = 0;
  private lastNoteMs = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        this.ctx = new AudioCtor();
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  public getStatus(): SoundStatus {
    if (this.muted) return "muted";
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === "suspended") return "locked";
    return "unmuted";
  }

  public setMuted(next: boolean): SoundStatus {
    this.muted = next;
    if (!next) {
      void this.unlock();
    }
    return this.getStatus();
  }

  public async unlock(): Promise<SoundStatus> {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        // Ignore gesture failure until next explicit click
      }
    }
    return this.getStatus();
  }

  private getReadyCtx(): AudioContext | null {
    if (this.muted) return null;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running") return null;
    return ctx;
  }

  private connectPanned(
    ctx: AudioContext,
    node: AudioNode,
    xRatio: number
  ): void {
    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.75, Math.min(0.75, (xRatio - 0.5) * 1.4));
      node.connect(panner);
      panner.connect(ctx.destination);
    } else {
      node.connect(ctx.destination);
    }
  }

  public playAirSwell(): void {
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(196, now);
    osc.frequency.exponentialRampToValueAtTime(329.63, now + 0.45);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.03, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.56);
  }

  public playArpeggio(): void {
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    [329.63, 415.3, 493.88, 659.25].forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.028, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.34);
      osc.connect(gain);
      this.connectPanned(ctx, gain, 0.25 + idx * 0.16);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  public playMouseClick(xRatio = 0.5, isRelease = false): void {
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isRelease ? 980 : 1240, now);
    osc.frequency.exponentialRampToValueAtTime(isRelease ? 420 : 520, now + 0.025);
    gain.gain.setValueAtTime(0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
    osc.connect(gain);
    this.connectPanned(ctx, gain, xRatio);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playTypeTick(xRatio = 0.5, isSpace = false): void {
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTypeMs < 38) return;
    this.lastTypeMs = nowMs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const base = isSpace ? 320 : 760 + Math.random() * 140;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.55, now + 0.02);
    gain.gain.setValueAtTime(isSpace ? 0.02 : 0.014, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.026);
    osc.connect(gain);
    this.connectPanned(ctx, gain, xRatio);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  public playGuideSnap(xRatio = 0.5): void {
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.04);
    gain.gain.setValueAtTime(0.016, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
    osc.connect(gain);
    this.connectPanned(ctx, gain, xRatio);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playGlassNote(areaRatio = 0.2, xRatio = 0.5): void {
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastNoteMs < 95) return;
    this.lastNoteMs = nowMs;

    const now = ctx.currentTime;
    // Larger containers play deeper root notes; small pills play sparkles
    const poolIdx = Math.max(
      0,
      Math.min(
        PENTATONIC_FREQS.length - 1,
        Math.round((1 - Math.min(1, areaRatio * 2.5)) * 4 + xRatio * 2)
      )
    );
    const freq = PENTATONIC_FREQS[poolIdx];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
    osc.connect(gain);
    this.connectPanned(ctx, gain, xRatio);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playFinishChord(): void {
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    [329.63, 415.3, 493.88, 659.25].forEach((freq, i) => {
      const start = ctx.currentTime + i * 0.035;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.026, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  }

  public playGoLiveSweep(): void {
    const ctx = this.getReadyCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.28);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }
}
