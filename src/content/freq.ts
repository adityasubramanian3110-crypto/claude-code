// Top 2500 frequency dictionary: parsing shared by the app and the build scripts.
// Data lives in public/freq/words.tsv (line order = rank) and public/freq/sentences.tsv.
import { slug } from './a1.ts';

export type Pos = 'n' | 'v' | 'adj' | 'adv' | 'prep' | 'conj' | 'pron' | 'det' | 'num' | 'intj';

export interface FreqWord {
  rank: number;
  word: string;
  pos: Pos;
  art: string; // el, la, los, las for nouns; '' otherwise
  g: 'm' | 'f' | ''; // grammatical gender for the colour code ('' for non-nouns)
  gloss: string; // English, shown in the dictionary only
  id: string; // file-safe id, also the card id suffix
}

export interface FreqSentence {
  word: string;
  text: string;
  gap: string; // the form of the word as it appears in the sentence
  en: string;
}

export const LEVEL_SIZE = 100;
export const LEVELS = 25;

// Feminine nouns that take "el" (stressed a- at the start).
const FEM_EL = new Set(['agua', 'área', 'arma', 'alma', 'ala', 'ave', 'hambre', 'águila', 'hacha']);

function rows(text: string): string[][] {
  return text
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => l.replace(/\r$/, '').split('\t'));
}

export function freqId(word: string) {
  return slug(word);
}

export function parseWords(text: string): FreqWord[] {
  return rows(text).map(([word, pos, art, gloss], i) => {
    const a = art === '-' ? '' : art;
    const g: FreqWord['g'] = pos !== 'n' ? '' : FEM_EL.has(word) || a === 'la' || a === 'las' ? 'f' : 'm';
    return { rank: i + 1, word, pos: pos as Pos, art: a, g, gloss, id: freqId(word) };
  });
}

/** Simple Spanish definitions (public/freq/definitions.tsv): word → definition. */
export function parseDefinitions(text: string): Map<string, string> {
  return new Map(rows(text).map(([word, def]) => [word, def]));
}

export function parseSentences(text: string): Map<string, FreqSentence> {
  return new Map(rows(text).map(([word, text, gap, en]) => [word, { word, text, gap, en }]));
}

/** What the word clip says: nouns with their article, everything else as is. */
export function spokenWord(w: Pick<FreqWord, 'word' | 'art'>) {
  return w.art ? `${w.art} ${w.word}` : w.word;
}

export const levelOf = (rank: number) => Math.ceil(rank / LEVEL_SIZE);

/** Split a sentence around its gap (first whole-word match), for cloze cards. */
export function splitGap(text: string, gap: string): [string, string, string] | null {
  const letters = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
  const re = new RegExp(`(^|[^${letters}])(${gap.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![${letters}])`);
  const m = re.exec(text);
  if (!m) return null;
  const start = m.index + m[1].length;
  return [text.slice(0, start), m[2], text.slice(start + m[2].length)];
}
