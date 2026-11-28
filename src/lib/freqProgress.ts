// Progress helpers for the top 2500 (shared by Home, the dictionary and the practice card).
import { LEVELS, LEVEL_SIZE } from '../content/freq';
import type { CardRow } from './db';
import { FREQ_ENTRIES, State, isMastered, progressCardId } from './deck';

export type FreqStatusKey = 'new' | 'learning' | 'known' | 'mastered';

export function freqStatus(row: CardRow | undefined): { key: FreqStatusKey; label: string } {
  if (!row || row.fsrs.state === State.New) return { key: 'new', label: 'new' };
  if (isMastered(row)) return { key: 'mastered', label: 'mastered' };
  if (row.fsrs.state === State.Review) return { key: 'known', label: 'learned' };
  return { key: 'learning', label: 'learning' };
}

/** The first level that still has words you haven't started. */
export function currentLevel(cards: CardRow[]): number {
  const rows = new Set(cards.map((c) => c.id));
  for (const e of FREQ_ENTRIES.values()) if (!rows.has(progressCardId(e))) return Math.ceil(e.freq!.rank / LEVEL_SIZE);
  return LEVELS;
}
