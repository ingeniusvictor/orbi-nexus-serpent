/** Apodos y códigos: nada de datos personales, nada que moleste a otro. */
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';
export const CODE_LENGTH = 4;
export const newCode = (rng: () => number = Math.random): string => Array.from({ length: CODE_LENGTH }, () => LETTERS[Math.floor(rng() * LETTERS.length)]).join('');
/** Lo que alguien dicta por teléfono o pega con espacios también sirve. */
export const cleanCode = (raw: string): string => raw.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[AEIOUY01]/g, '').slice(0, CODE_LENGTH);
export const isCode = (c: unknown): c is string => typeof c === 'string' && c.length === CODE_LENGTH && [...c].every(l => LETTERS.includes(l));
const BAD = ['puta', 'puto', 'mierda', 'weon', 'hueon', 'aweon', 'culiao', 'culia', 'conchetu', 'maraco', 'maricon', 'zorra', 'pico', 'verga', 'pendej', 'nazi', 'hitler', 'fuck', 'shit', 'bitch', 'nigg', 'fag', 'cunt', 'dick', 'porn', 'sexo', 'pene', 'violad'];
const flat = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/[^a-z]/g, '');
export function cleanName(raw: unknown): string {
  const s = String(raw ?? '').normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim(); return !s || BAD.some(b => flat(s).includes(b)) ? 'Serpiente' : s;
}
