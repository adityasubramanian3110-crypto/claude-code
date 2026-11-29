/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { LEVELS, LEVEL_SIZE, parseDefinitions, parseSentences, parseWords, splitGap } from '../content/freq';
import { CATALOG, FREQ_CARDS, FREQ_ENTRIES, PICTURE_CARDS, Rating, State, buildQueue, isMastered, newCard, rate, registerFreq } from './deck';
import { currentLevel, freqStatus } from './freqProgress';

const words = parseWords(readFileSync('public/freq/words.tsv', 'utf8'));
const sentences = parseSentences(readFileSync('public/freq/sentences.tsv', 'utf8'));
const definitions = parseDefinitions(readFileSync('public/freq/definitions.tsv', 'utf8'));
const T0 = new Date('2026-11-28T09:00:00');

beforeAll(() => registerFreq(words, sentences, definitions));

describe('top 2500 data', () => {
  it('has 2500 unique words in 25 levels, with sentences for levels 1-5', () => {
    expect(words).toHaveLength(LEVELS * LEVEL_SIZE);
    expect(new Set(words.map((w) => w.id)).size).toBe(2500);
    expect(words.slice(0, 500).every((w) => sentences.has(w.word))).toBe(true);
  });

  it('codes gender, including feminine nouns that take "el"', () => {
    const w = (x: string) => words.find((y) => y.word === x)!;
    expect(w('agua')).toMatchObject({ art: 'el', g: 'f' });
    expect(w('casa')).toMatchObject({ art: 'la', g: 'f' });
    expect(w('año')).toMatchObject({ art: 'el', g: 'm' });
    expect(w('ser')).toMatchObject({ art: '', g: '' });
  });

  it('every sentence has its gap as a whole word', () => {
    for (const s of sentences.values()) expect(splitGap(s.text, s.gap), s.text).not.toBeNull();
    expect(splitGap('Hablo español e inglés.', 'e')).toEqual(['Hablo español ', 'e', ' inglés.']);
    expect(splitGap('Es caro, pero es muy bueno.', 'es')).toEqual(['Es caro, pero ', 'es', ' muy bueno.']);
  });
});

describe('top 2500 scheduling', () => {
  it('links words that are already picture cards instead of teaching them twice', () => {
    const casa = FREQ_ENTRIES.get('casa')!;
    expect(casa.linked).toBe('p:w-casa');
    expect(FREQ_CARDS.some((e) => e.id === 'f:casa')).toBe(false);
    expect(FREQ_CARDS).toHaveLength(2500 - 100);
    expect(CATALOG.has('f:ser')).toBe(true);
  });

  it('adds new top-2500 words in rank order, interleaved, with their own allowance', () => {
    const q = buildQueue([], T0, 4, 3);
    expect(q.map((x) => x.id)).toEqual([
      expect.stringMatching(/^s:/), 'f:el', expect.stringMatching(/^p:/), 'f:de', expect.stringMatching(/^s:/), 'f:que', expect.stringMatching(/^p:/),
    ]);
    expect(buildQueue([], T0, 4, 0).every((x) => !x.id.startsWith('f:'))).toBe(true);
    const started = rate(newCard(CATALOG.get('f:el')!, T0), Rating.Good, T0);
    expect(buildQueue([started], T0, 0, 1)[0]).toEqual({ id: 'f:de', isNew: true });
  });

  it('tracks status and level', () => {
    const e = CATALOG.get('f:el')!;
    let row = newCard(e, T0);
    expect(freqStatus(undefined).key).toBe('new');
    row = rate(row, Rating.Good, T0);
    expect(freqStatus(row).key).toBe('learning');
    expect(currentLevel([])).toBe(1);
    const mastered = { ...row, fsrs: { ...row.fsrs, state: State.Review, stability: 30 } };
    expect(isMastered(mastered)).toBe(true);
    expect(freqStatus(mastered).key).toBe('mastered');
    const first100 = FREQ_CARDS.slice(0, 100).map((x) => newCard(x, T0));
    const level1Linked = [...FREQ_ENTRIES.values()].slice(0, 100).filter((x) => x.linked).map((x) => newCard(PICTURE_CARDS.find((p) => p.id === x.linked)!, T0));
    expect(currentLevel([...first100, ...level1Linked])).toBeGreaterThan(1);
  });
});

describe('simple Spanish definitions', () => {
  it('cover levels 1-5 in rank order and reach the card entries', () => {
    expect([...definitions.keys()]).toEqual(words.slice(0, 500).map((w) => w.word));
    expect(FREQ_ENTRIES.get('casa')!.definition).toMatch(/edificio/);
    expect(CATALOG.get('f:ser')!.definition).toMatch(/^Decir/);
  });
});
