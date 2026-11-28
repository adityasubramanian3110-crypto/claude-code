import { useMemo, useRef, useState } from 'react';
import type { CardRow, Settings } from '../lib/db';
import type { CatalogEntry } from '../lib/deck';
import { Rating, previewIntervals, pronAudio, type Grade } from '../lib/deck';
import { play } from '../lib/audio';
import { Focus } from './Focus';

interface Props {
  entry: CatalogEntry;
  row: CardRow | null;
  settings: Settings;
  onRate: (grade: Grade, extra: { elapsedMs: number }) => void;
}

/** Read aloud: see a word with the sound in focus, say it, then hear a native speaker. */
export function PronCard({ entry, row, settings, onRate }: Props) {
  const page = entry.pron!;
  const example = useMemo(() => page.examples[Math.floor(Math.random() * page.examples.length)], [page]);
  const [revealed, setRevealed] = useState(false);
  const shownAt = useRef(Date.now());
  const say = () => play(pronAudio(example));
  const intervals = row ? previewIntervals(row, new Date(), settings.retention) : null;

  return (
    <div className="card pron-card">
      <p className="freq-meta">
        <span>{page.es}</span>
        <span className="ipa">{page.ipa}</span>
      </p>
      <p className="pron-word"><Focus text={example} /></p>
      {!revealed ? (
        <>
          <p className="hint">Read it out loud, then check.</p>
          <button className="primary" onClick={() => { setRevealed(true); say(); }}>Show</button>
        </>
      ) : (
        <>
          <button className="listen" onClick={say} aria-label="Play again">🔊</button>
          <p className="hint">Did yours sound like that?</p>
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
        </>
      )}
    </div>
  );
}
