/** RV-15 — efectos de combate sintetizados. Originales y sin archivos: no hay licencias que gestionar. */
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24];
export class CombatSfx {
  enabled = true;
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private last = new Map<string, number>();

  private ready(key: string, gap: number): { c: AudioContext; o: GainNode; t: number } | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        // Limitador: muchas muertes a la vez no saturan ni duelen.
        const limiter = this.ctx.createDynamicsCompressor();
        limiter.threshold.value = -14; limiter.ratio.value = 12; limiter.attack.value = 0.002; limiter.release.value = 0.12;
        this.out = this.ctx.createGain(); this.out.gain.value = 0.5;
        this.out.connect(limiter); limiter.connect(this.ctx.destination);
        const n = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        this.noise = n;
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      const t = this.ctx.currentTime;
      if (t - (this.last.get(key) ?? -1) < gap) return null;
      this.last.set(key, t);
      return { c: this.ctx, o: this.out!, t };
    } catch { return null; }
  }
  private tone(c: AudioContext, o: AudioNode, t: number, type: OscillatorType, from: number, to: number, dur: number, vol: number): void {
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = type; osc.frequency.setValueAtTime(from, t); osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + dur + 0.02);
  }
  private burst(c: AudioContext, o: AudioNode, t: number, type: BiquadFilterType, from: number, to: number, dur: number, vol: number): void {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.Q.value = 1.1;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(o); s.start(t, Math.random() * 0.4); s.stop(t + dur + 0.02);
  }
  private note(streak: number): number { return 220 * Math.pow(2, SCALE[Math.min(SCALE.length - 1, streak % SCALE.length)] / 12); }

  /** El tono sube con la racha: la racha se oye antes de leerse. */
  kill(streak: number): void {
    const r = this.ready('kill', 0.035); if (!r) return;
    this.burst(r.c, r.o, r.t, 'bandpass', 2600, 300, 0.16, 0.34);
    this.tone(r.c, r.o, r.t, 'triangle', this.note(streak) * 2, this.note(streak), 0.18, 0.2);
  }
  devour(streak: number): void {
    const r = this.ready('devour', 0.05); if (!r) return;
    this.tone(r.c, r.o, r.t, 'sine', 190, 58, 0.16, 0.6);
    this.burst(r.c, r.o, r.t, 'lowpass', 1500, 200, 0.1, 0.42);
    this.tone(r.c, r.o, r.t + 0.07, 'triangle', this.note(streak) * 2, this.note(streak) * 3, 0.22, 0.22);
  }
  weaken(): void { const r = this.ready('weaken', 0.2); if (r) this.tone(r.c, r.o, r.t, 'sine', 880, 1320, 0.12, 0.09); }
  hurt(): void {
    const r = this.ready('hurt', 0.09); if (!r) return;
    this.tone(r.c, r.o, r.t, 'sawtooth', 170, 48, 0.24, 0.3); this.burst(r.c, r.o, r.t, 'lowpass', 900, 120, 0.2, 0.4);
  }
  loop(): void {
    const r = this.ready('loop', 0.3); if (!r) return;
    [262, 330, 392, 523].forEach((f, i) => this.tone(r.c, r.o, r.t + i * 0.045, 'triangle', f, f * 1.01, 0.5, 0.16));
    this.burst(r.c, r.o, r.t, 'bandpass', 300, 3200, 0.38, 0.22);
  }
  hatch(): void { const r = this.ready('hatch', 0.1); if (r) [784, 988, 1319].forEach((f, i) => this.tone(r.c, r.o, r.t + 0.1 + i * 0.06, 'sine', f, f * 1.05, 0.14, 0.13)); }
  graze(): void { const r = this.ready('graze', 0.08); if (r) this.burst(r.c, r.o, r.t, 'highpass', 5200, 8200, 0.09, 0.09); }
  bossAim(): void {
    const r = this.ready('aim', 0.5); if (!r) return;
    for (let i = 0; i < 3; i++) this.tone(r.c, r.o, r.t + i * 0.26, 'square', 330 + i * 55, 330 + i * 55, 0.13, 0.1);
  }
  bossRush(): void { const r = this.ready('rush', 0.5); if (r) { this.tone(r.c, r.o, r.t, 'sawtooth', 70, 210, 0.42, 0.32); this.burst(r.c, r.o, r.t, 'bandpass', 180, 1500, 0.45, 0.4); } }
  bossDown(): void {
    const r = this.ready('down', 1); if (!r) return;
    this.tone(r.c, r.o, r.t, 'sine', 130, 28, 1.3, 0.7); this.burst(r.c, r.o, r.t, 'lowpass', 2600, 60, 1.4, 0.5);
    [196, 294, 392, 587].forEach((f, i) => this.tone(r.c, r.o, r.t + 0.35 + i * 0.1, 'triangle', f, f, 1.1, 0.13));
  }
  pixel(step: number): void { const r = this.ready('pixel', 0.04); if (r) this.tone(r.c, r.o, r.t, 'square', 440 + step * 110, 440 + step * 110, 0.07, 0.09); }
  awaken(): void {
    const r = this.ready('awaken', 1); if (!r) return;
    this.burst(r.c, r.o, r.t, 'bandpass', 160, 5200, 1.5, 0.28);
    [131, 196, 262, 330, 392, 523, 659, 784].forEach((f, i) => this.tone(r.c, r.o, r.t + i * 0.09, i < 2 ? 'square' : 'triangle', f, f, 1.5 - i * 0.08, 0.11));
  }
}
export const combatSfx = new CombatSfx();
