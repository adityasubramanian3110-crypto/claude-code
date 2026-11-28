import { describe, expect, it } from 'vitest';
import { PRON_PAGES, focusRuns, plain } from '../content/pron';
import { CONTRASTS } from '../content/rung0';
import { slug } from '../content/a1';
import { CATALOG, PRON_CARDS, Rating, buildQueue, newCard, rate } from './deck';

const T0 = new Date('2026-11-28T09:00:00');

describe('pronunciation guide', () => {
  it('has 16 pages with examples, valid drill links and balanced focus marks', () => {
    expect(PRON_PAGES).toHaveLength(16);
    const ids = new Set(CONTRASTS.map((c) => c.id));
    for (const p of PRON_PAGES) {
      expect(p.examples.length, p.id).toBeGreaterThanOrEqual(5);
      for (const c of p.contrasts ?? []) expect(ids.has(c), `${p.id} → ${c}`).toBe(true);
      for (const e of p.examples) expect(e.split('[').length, e).toBe(e.split(']').length);
    }
    // Every Rung 0 drill is explained on at least one page.
    const covered = new Set(PRON_PAGES.flatMap((p) => p.contrasts ?? []));
    expect(CONTRASTS.filter((c) => !covered.has(c.id))).toEqual([]);
  });

  it('marks the focus letters and keeps distinct audio files', () => {
    expect(focusRuns('pe[rr]o')).toEqual([['pe', false], ['rr', true], ['o', false]]);
    expect(plain('pe[rr]o')).toBe('perro');
    expect(slug(plain('[pa]pa'))).not.toBe(slug(plain('pa[pá]')));
    expect(slug('¿Tienes hambre?')).not.toBe(slug('Tienes hambre.'));
  });

  it('read-aloud cards are never introduced automatically, only once added', () => {
    expect(PRON_CARDS.every((e) => CATALOG.has(e.id))).toBe(true);
    const q = buildQueue([], T0, 100, 0);
    expect(q.some((x) => x.id.startsWith('pr:'))).toBe(false);
    const added = newCard(CATALOG.get('pr:r')!, T0); // "Add to daily practice"
    expect(buildQueue([added], T0, 0, 0)).toEqual([{ id: 'pr:r', isNew: false }]);
    const reviewed = rate(added, Rating.Good, T0);
    expect(buildQueue([reviewed], T0, 0, 0)).toEqual([]);
  });
});
