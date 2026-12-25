/**
 * RV-17 — Música generativa original. La compone la partida: cada energía que llevas añade su nota al arpegio
 * y el peligro añade pulso y percusión. Sin archivos externos.
 */
import type { WorldId } from '../gameplay/vital/sim';
import { noteOf } from './voices';
export type MusicMood = { on: boolean; energies: string[]; danger: 0 | 1 | 2; /** mundo que pisas: cambia instrumentos, compás y melodía */ world?: WorldId | null };
const BEAT = 60 / 92, STEP = BEAT / 2;
/** Raíces de cada compás: la menor, fa, do, sol. */
const ROOTS = [110, 87.31, 130.81, 98];
const CHORDS = [[1, 1.2, 1.5], [1, 1.25, 1.5], [1, 1.25, 1.5], [1, 1.25, 1.5]];

/** Un tema propio por mundo. Las melodías son semitonos sobre la raíz del compás; `_` es silencio. Todo original y sintetizado. */
const _ = null;
type Theme = { pace: number; roots: number[]; lead: [OscillatorType, number, number, number]; tune: (number | null)[]; bass: OscillatorType; beat: string; pad: number; minor: boolean };
export const THEMES: Record<WorldId, Theme> = {
  bloques: { pace: 1, roots: [130.8, 174.6, 98, 130.8], lead: ['square', 0.034, 0.16, 1800], tune: [0, _, 4, 7, _, 4, 12, _, 0, 4, _, 7, 9, _, 7, 4], bass: 'triangle', beat: 'x..ox.o.', pad: 0.02, minor: false },
  anime: { pace: 0.76, roots: [146.8, 110, 123.5, 98], lead: ['sawtooth', 0.04, 0.2, 2600], tune: [12, 11, _, 7, 9, _, 11, 12, 14, _, 12, 11, 7, _, 4, 7], bass: 'sawtooth', beat: 'x.oxx.ox', pad: 0.035, minor: false },
  oceano: { pace: 1.35, roots: [87.3, 110, 98, 73.4], lead: ['sine', 0.085, 0.9, 1800], tune: [7, _, _, 14, _, 12, _, _, 11, _, 7, _, _, 4, _, _], bass: 'sine', beat: '........', pad: 0.08, minor: false },
  cosmos: { pace: 1.2, roots: [65.4, 77.8, 58.3, 69.3], lead: ['sine', 0.06, 1.2, 3000], tune: [12, _, _, _, 19, _, 15, _, 24, _, _, 22, _, _, 19, _], bass: 'triangle', beat: 'x.......', pad: 0.085, minor: true },
  magma: { pace: 0.88, roots: [73.4, 73.4, 87.3, 69.3], lead: ['sawtooth', 0.045, 0.22, 900], tune: [0, 0, _, 3, 0, _, 1, _, 0, 0, _, 6, 5, _, 3, 1], bass: 'sawtooth', beat: 'xxoxx.oo', pad: 0.03, minor: true },
  cristal: { pace: 0.94, roots: [164.8, 146.8, 130.8, 123.5], lead: ['triangle', 0.07, 0.7, 5200], tune: [12, 19, 24, _, 16, 23, _, 19, 14, 21, 26, _, 12, _, 19, 24], bass: 'sine', beat: '..-...-.', pad: 0.04, minor: true },
  tinta: { pace: 1.28, roots: [146.8, 130.8, 110, 98], lead: ['triangle', 0.1, 0.55, 2000], tune: [0, _, 2, _, 7, _, _, 9, _, 7, _, 2, _, _, 0, _], bass: 'triangle', beat: 'x.....-.', pad: 0.02, minor: false },
  neon: { pace: 0.82, roots: [110, 87.3, 98, 82.4], lead: ['sawtooth', 0.036, 0.24, 2000], tune: [12, _, 12, 15, _, 12, 19, _, 17, _, 15, 12, _, 10, 12, _], bass: 'sawtooth', beat: 'x-oxx-ox', pad: 0.045, minor: true },
  retro: { pace: 0.9, roots: [220, 174.6, 196, 164.8], lead: ['square', 0.03, 0.09, 1500], tune: [0, 7, 12, 7, 0, _, 4, _, 5, 12, 5, _, 7, _, 11, _], bass: 'square', beat: '........', pad: 0, minor: false }
};
const semi = (n: number) => 2 ** (n / 12);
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
    while (this.next < until) { this.play(this.step++, this.next); this.next += STEP * (this.mood.world ? THEMES[this.mood.world].pace : 1); }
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
  private playWorld(m: Theme, step: number, t: number): void {
    const bar = Math.floor(step / 8) % 4, k = step % 8, root = m.roots[bar], long = STEP * m.pace, { energies, danger } = this.mood;
    if (k === 0 && m.pad) [1, m.minor ? 1.189 : 1.26, 1.498].forEach((x, i) => { this.note('sawtooth', root * 2 * x, t, long * 8.3, m.pad * 0.7, 0.5, 600); this.note('sine', root * 2 * x * (i % 2 ? 1.004 : 0.997), t, long * 8.3, m.pad, 0.4, 1400); });
    if (k === 0 || k === 3 || k === 6) this.note(m.bass, root * (k === 6 ? 1.498 : 1) * (root > 150 ? 0.5 : 1), t, long * 2, m.bass === 'square' ? 0.035 : 0.17, 0.01, 420);
    const n = m.tune[step % m.tune.length], [type, vol, dur, cut] = m.lead;
    if (n !== null) { this.note(type, root * 2 * semi(n), t, dur, vol, 0.006, cut); if (dur > 0.5) this.note('sine', root * 2 * semi(n), t + long * 3, dur * 0.8, vol * 0.3, 0.01, cut); }
    // tus energías siguen sonando, de fondo, en cualquier mundo
    if (m.pad && energies.length && k === 4) this.note('sine', noteOf(energies[(step >> 3) % energies.length]) * 2, t, 0.5, 0.03, 0.01, 3000);
    const b = m.beat[k]; if (b === 'x') { this.note('sine', 64, t, 0.2, 0.3, 0.004, 300); this.hit(t, 2600, 0.012, 0.04); } if (b === 'o') this.hit(t, 1700, 0.11, 0.075); if (b === '-') this.hit(t, 7200, 0.05, 0.04);
    if (danger >= 1 && k % 2 === 1) this.hit(t, 7000, 0.035, 0.04);
    if (danger >= 2 && k % 4 === 0) this.note('sine', 58, t, 0.24, 0.3, 0.004, 300);
  }
  private play(step: number, t: number): void {
    if (this.mood.world) return this.playWorld(THEMES[this.mood.world], step, t);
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
