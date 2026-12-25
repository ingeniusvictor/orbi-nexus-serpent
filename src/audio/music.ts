/**
 * RV-17 — Música generativa original. La compone la partida: cada energía que llevas añade su nota al arpegio
 * y el peligro añade pulso y percusión. Sin archivos externos.
 */
import { noteOf } from './voices';
export type MusicMood = { on: boolean; energies: string[]; danger: 0 | 1 | 2 };
const BEAT = 60 / 92, STEP = BEAT / 2;
/** Raíces de cada compás: la menor, fa, do, sol. */
const ROOTS = [110, 87.31, 130.81, 98];
const CHORDS = [[1, 1.2, 1.5], [1, 1.25, 1.5], [1, 1.25, 1.5], [1, 1.25, 1.5]];

export class SerpentMusic {
  enabled = true;
  mood: MusicMood = { on: false, energies: ['foton'], danger: 0 };
  private ctx: BaseAudioContext | null = null;
  private out: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private step = 0; private next = 0; private timer: ReturnType<typeof setInterval> | null = null;
  constructor(private readonly given: BaseAudioContext | null = null) {}

  set(mood: MusicMood): void {
    this.mood = mood;
    const live = mood.on && this.enabled;
    if (live && !this.timer) this.start();
    if (!live && this.timer) this.stop();
  }
  private prepare(): boolean {
    if (this.ctx) return true;
    const AC = typeof window === 'undefined' ? undefined : window.AudioContext;
    if (!this.given && !AC) return false;
    try {
      const c = this.ctx = this.given ?? new AC!();
      this.out = c.createGain(); this.out.gain.value = 0.0001; this.out.connect(c.destination);
      const n = c.createBuffer(1, c.sampleRate >> 1, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.sin(i * 12.9898) * 43758.5453 % 1;
      this.noise = n;
      return true;
    } catch { this.ctx = null; return false; }
  }
  private start(): void {
    if (!this.prepare()) return;
    const c = this.ctx!;
    if (c.state === 'suspended' && 'resume' in c) void (c as AudioContext).resume();
    this.fade(0.62, 1.6); this.next = c.currentTime + 0.1;
    this.timer = setInterval(() => this.fill(c.currentTime + 0.35), 120);
  }
  private stop(): void { if (this.timer) clearInterval(this.timer); this.timer = null; this.fade(0.0001, 0.7); }
  private fade(to: number, sec: number): void {
    const g = this.out!.gain, t = this.ctx!.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.exponentialRampToValueAtTime(to, t + sec);
  }
  /** Programa por adelantado; si la pestaña durmió, retoma sin amontonar notas. */
  private fill(until: number): void {
    const now = this.ctx!.currentTime;
    if (this.next < now - 0.5) this.next = now + 0.05;
    while (this.next < until) { this.play(this.step++, this.next); this.next += STEP; }
  }
  /** Para las pruebas: escribe los primeros segundos en un contexto sin conexión. */
  render(seconds: number): void { if (!this.prepare()) return; this.out!.gain.value = 0.62; this.next = 0; this.fill(seconds); }

  private note(type: OscillatorType, f: number, t: number, dur: number, vol: number, soft = 0.01, cut = 2400): void {
    const c = this.ctx!, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter();
    o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(l); l.connect(g); g.connect(this.out!); o.start(t); o.stop(t + dur + 0.02);
  }
  private hit(t: number, cut: number, dur: number, vol: number): void {
    const c = this.ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'highpass'; f.frequency.value = cut;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.out!); s.start(t); s.stop(t + dur);
  }
  private play(step: number, t: number): void {
    const bar = Math.floor(step / 8) % 4, k = step % 8, root = ROOTS[bar], { energies, danger } = this.mood;
    if (k === 0) CHORDS[bar].forEach((m, i) => {
      this.note('sawtooth', root * 2 * m, t, STEP * 8.4, 0.05, 0.7, 520 + danger * 260);
      this.note('sine', root * 2 * m * (i % 2 ? 1.004 : 0.996), t, STEP * 8.4, 0.07, 0.5, 1200);
    });
    if (k === 0 || k === 5 || (danger && k === 3)) this.note('triangle', root * (k === 5 ? 1.5 : 1), t, STEP * 1.7, 0.22, 0.012, 420);
    // Arpegio: tus energías, en el orden en que las reuniste.
    if (energies.length && (danger > 0 || k % 2 === 0)) {
      const id = energies[(step + bar) % energies.length];
      this.note('triangle', noteOf(id) * (k === 6 ? 2 : 1), t, 0.5, 0.075, 0.006, 2600);
      this.note('sine', noteOf(id) * 2, t + STEP * 1.5, 0.35, 0.022, 0.006, 3000);
    }
    if (danger >= 1 && k % 2 === 1) this.hit(t, 7000, 0.04, 0.05);
    if (danger >= 2) {
      if (k % 4 === 0) { this.note('sine', 62, t, 0.24, 0.42, 0.004, 300); this.hit(t, 2600, 0.015, 0.06); }
      if (k === 4) this.hit(t, 1700, 0.13, 0.1);
      this.note('sawtooth', root * (k % 4 === 3 ? 1.5 : 1), t, STEP * 0.8, 0.075, 0.006, 360 + k * 60);
    }
  }
}
export const serpentMusic = new SerpentMusic();
