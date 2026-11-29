import { useEffect, useRef, useState } from 'react';
import type { CardRow, Settings } from '../lib/db';
import type { CatalogEntry } from '../lib/deck';
import { Rating, phraseAudio, previewIntervals, type Grade } from '../lib/deck';
import { SITUATION_BY_ID } from '../content/phrases';
import { play } from '../lib/audio';

interface Props {
  entry: CatalogEntry;
  row: CardRow | null;
  settings: Settings;
  onRate: (grade: Grade, extra: { elapsedMs: number }) => void;
}

/**
 * Say it in Spanish: the prompt is the meaning in English (Pimsleur-style), you say the phrase
 * aloud, then hear a native speaker. A phrase seen for the first time is shown with its audio first.
 */
export function PhraseCard({ entry, row, settings, onRate }: Props) {
  const p = entry.phrase!;
  const isFirst = !row || row.fsrs.reps === 0;
  const [revealed, setRevealed] = useState(isFirst);
  const shownAt = useRef(Date.now());
  const say = () => play(phraseAudio(p));
  const intervals = row ? previewIntervals(row, new Date(), settings.retention) : null;

  useEffect(() => {
    if (!isFirst) return;
    const t = setTimeout(say, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="card phrase-card">
      <p className="freq-meta">
        <span lang="es">{SITUATION_BY_ID.get(p.situation)?.es}</span>
        {isFirst && <span className="badge new">nuevo</span>}
      </p>
      <p className="phrase-prompt">{p.en}</p>
      {!revealed ? (
        <>
          <p className="hint">How do you say it in Spanish? Say it out loud.</p>
          <button className="primary" onClick={() => { setRevealed(true); say(); }}>Show</button>
        </>
      ) : (
        <>
          <button className="as-button phrase-es" lang="es" onClick={say}>
            {p.es} <span aria-hidden>🔊</span>
          </button>
          {p.note && <p className="note">{p.note}</p>}
          {isFirst ? (
            <button className="primary" onClick={() => onRate(Rating.Good, { elapsedMs: Date.now() - shownAt.current })}>Got it</button>
          ) : (
            <div className="grades">
              {([
                [Rating.Again, 'Again'],
                [Rating.Hard, 'Hard'],
                [Rating.Good, 'Good'],
                [Rating.Easy, 'Easy'],
              ] as [Grade, string][]).map(([gr, label]) => (
                <button key={gr} className={`grade g${gr}`} onClick={() => onRate(gr, { elapsedMs: Date.now() - shownAt.current })}>
                  {label}
                  <small>{intervals?.[gr]}</small>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
