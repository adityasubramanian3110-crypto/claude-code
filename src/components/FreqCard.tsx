import { useEffect, useRef, useState } from 'react';
import type { CardRow, Settings } from '../lib/db';
import type { CatalogEntry } from '../lib/deck';
import { Rating, previewIntervals, type Grade } from '../lib/deck';
import { freqSentenceAudio, freqWordAudio } from '../lib/freqData';
import { play, playSeq } from '../lib/audio';
import { splitGap } from '../content/freq';
import { usePhoto } from '../lib/usePhoto';
import { NoteEditor } from './NoteEditor';
import { FreqSheet } from './FreqSheet';

interface Props {
  entry: CatalogEntry;
  row: CardRow | null; // null for a word met for the first time
  settings: Settings;
  onRate: (grade: Grade, extra: { elapsedMs: number }) => void;
}

/**
 * A top-2500 word. Spanish only: meaning comes from the sentence and your own note; English
 * is one tap away in the dictionary. Reviews alternate between hearing the word and filling
 * the gap in its sentence (words without a sentence yet are always heard).
 */
export function FreqCard({ entry, row, settings, onRate }: Props) {
  const w = entry.freq!;
  const s = entry.sentence;
  const isNew = !row;
  const parts = s ? splitGap(s.text, s.gap) : null;
  const mode: 'intro' | 'listen' | 'cloze' = isNew ? 'intro' : parts && row!.fsrs.reps % 2 === 1 ? 'cloze' : 'listen';
  const [revealed, setRevealed] = useState(mode === 'intro');
  const [sheet, setSheet] = useState(false);
  const { note } = usePhoto(entry.id);
  const shownAt = useRef(Date.now());
  const g = w.g === 'f' ? 'fem' : w.g === 'm' ? 'masc' : '';

  const sayWord = () => play(freqWordAudio(w));
  const saySentence = () => (s ? play(freqSentenceAudio(w)) : Promise.resolve());

  useEffect(() => {
    // Listen first: intro plays the word then its sentence; a listening review plays the word.
    const t = setTimeout(() => {
      if (mode === 'intro') playSeq([freqWordAudio(w), ...(s ? [freqSentenceAudio(w)] : [])], 500);
      else if (mode === 'listen') sayWord();
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reveal = () => {
    if (revealed) return;
    setRevealed(true);
    if (mode === 'cloze') saySentence();
    else playSeq([freqWordAudio(w), ...(s ? [freqSentenceAudio(w)] : [])], 400);
  };

  const intervals = row ? previewIntervals(row, new Date(), settings.retention) : null;
  const rate = (gr: Grade) => onRate(gr, { elapsedMs: Date.now() - shownAt.current });

  const sentenceView = parts && (
    <p className="sentence">
      {parts[0]}
      <mark className={revealed ? 'filled' : 'gap'}>{revealed ? parts[1] : '   '}</mark>
      {parts[2]}
    </p>
  );

  return (
    <div className={`card freq-card ${revealed && g ? g : ''}`} onClick={!revealed ? reveal : undefined}>
      <p className="freq-meta">
        <span>#{w.rank}</span>
        {isNew && <span className="badge new">nuevo</span>}
      </p>

      {mode === 'cloze' && !revealed ? (
        <>
          {sentenceView}
          <p className="hint">Which word fills the gap? Say it out loud.</p>
          <button className="primary" onClick={(e) => { e.stopPropagation(); reveal(); }}>Show</button>
        </>
      ) : (
        <>
          <button className="listen" onClick={(e) => { e.stopPropagation(); sayWord(); }} aria-label="Play the word">🔊</button>
          {revealed ? (
            <p className={`word ${g}`}>
              {w.art && <span className="art">{w.art} </span>}
              {w.word}
            </p>
          ) : (
            <>
              <p className="hint">Listen. What does it mean?</p>
              <button className="primary" onClick={(e) => { e.stopPropagation(); reveal(); }}>Show</button>
            </>
          )}
          {revealed && sentenceView && (
            <button className="as-button" onClick={(e) => { e.stopPropagation(); saySentence(); }} aria-label="Play the sentence">
              {sentenceView}
            </button>
          )}
        </>
      )}

      {revealed && (
        <>
          {entry.definition && <p className="definition" lang="es">{entry.definition}</p>}
          {!isNew && note && <p className="note">{note}</p>}
          <button className="ghost small" onClick={(e) => { e.stopPropagation(); setSheet(true); }}>
            Diccionario
          </button>
          {isNew ? (
            <>
              <NoteEditor cardId={entry.id} />
              <button className="primary" onClick={() => rate(Rating.Good)}>Got it</button>
            </>
          ) : (
            <div className="grades">
              {([
                [Rating.Again, 'Again'],
                [Rating.Hard, 'Hard'],
                [Rating.Good, 'Good'],
                [Rating.Easy, 'Easy'],
              ] as [Grade, string][]).map(([gr, label]) => (
                <button key={gr} className={`grade g${gr}`} onClick={() => rate(gr)}>
                  {label}
                  <small>{intervals?.[gr]}</small>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {sheet && <FreqSheet entry={entry} row={row ?? undefined} onClose={() => setSheet(false)} />}
    </div>
  );
}
