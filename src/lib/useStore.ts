import { useCallback, useEffect, useState } from 'react';
import { allCards, allSessions, dayStart, getSettings, reviewsSince, type CardRow, type SessionRow, type Settings } from './db';
import { State, registerFreq } from './deck';
import { loadFreq, type FreqData } from './freqData';

export interface Snapshot {
  cards: CardRow[];
  settings: Settings;
  sessions: SessionRow[];
  newToday: number; // new sound and picture cards started today
  freqNewToday: number; // new top-2500 words started today
  freq: FreqData | null; // null if the word list could not load
}

/** Loads everything the screens need; small enough to read in full. */
export function useSnapshot() {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const reload = useCallback(async () => {
    const [cards, settings, sessions, today, freq] = await Promise.all([
      allCards(), getSettings(), allSessions(), reviewsSince(dayStart()), loadFreq().catch(() => null),
    ]);
    if (freq) registerFreq(freq.words, freq.sentences, freq.definitions);
    const started = today.filter((r) => r.state === State.New);
    setSnap({
      cards, settings, sessions, freq,
      // Read-aloud and phrase cards are added by hand, so they don't use up the daily allowance.
      newToday: started.filter((r) => !/^(f|pr|ph):/.test(r.cardId)).length,
      freqNewToday: started.filter((r) => r.cardId.startsWith('f:')).length,
    });
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return [snap, reload] as const;
}
