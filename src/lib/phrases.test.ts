import { describe, expect, it } from 'vitest';
import { PHRASES, SITUATIONS, phraseId } from '../content/phrases';
import { CATALOG, PHRASE_CARDS, Rating, buildQueue, newCard, rate } from './deck';

const T0 = new Date('2026-11-29T09:00:00');

describe('phrase book', () => {
  it('has 13 situations and 171 phrases with unique, file-safe ids', () => {
    expect(SITUATIONS).toHaveLength(13);
    expect(PHRASES).toHaveLength(171);
    expect(new Set(PHRASES.map((p) => p.id)).size).toBe(PHRASES.length);
    for (const p of PHRASES) {
      expect(p.id).toMatch(/^[a-z0-9_-]+$/);
      expect(p.es).toMatch(/[.?!]$/);
      expect(p.en.length).toBeGreaterThan(0);
    }
    expect(phraseId('¿Dónde está el baño?')).toBe('do_nde-esta_-el-ban_o');
  });

  it('phrases enter practice only when starred, and leave when unstarred', () => {
    expect(PHRASE_CARDS.every((e) => CATALOG.has(e.id))).toBe(true);
    expect(buildQueue([], T0, 100, 0).some((x) => x.id.startsWith('ph:'))).toBe(false);
    const starred = newCard(CATALOG.get('ph:la-cuenta-por-favor')!, T0);
    expect(buildQueue([starred], T0, 0, 0)).toEqual([{ id: 'ph:la-cuenta-por-favor', isNew: false }]);
    expect(buildQueue([rate(starred, Rating.Good, T0)], T0, 0, 0)).toEqual([]);
  });
});
