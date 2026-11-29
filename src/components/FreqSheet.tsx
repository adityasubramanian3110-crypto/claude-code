import type { CardRow } from '../lib/db';
import type { CatalogEntry } from '../lib/deck';
import { CATALOG, wordImage } from '../lib/deck';
import { freqStatus } from '../lib/freqProgress';
import { freqSentenceAudio, freqWordAudio } from '../lib/freqData';
import { play, playSeq } from '../lib/audio';
import { NoteEditor } from './NoteEditor';

const POS: Record<string, string> = {
  n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', conj: 'conjunction',
  pron: 'pronoun', det: 'determiner', num: 'number', intj: 'interjection',
};

/** Dictionary entry for one top-2500 word. The only place English meanings appear. */
export function FreqSheet({ entry, row, onClose }: { entry: CatalogEntry; row: CardRow | undefined; onClose: () => void }) {
  const w = entry.freq!;
  const s = entry.sentence;
  const g = w.g === 'f' ? 'fem' : w.g === 'm' ? 'masc' : '';
  const status = freqStatus(row);
  const picture = entry.linked ? CATALOG.get(entry.linked)?.word : undefined;
  const noteId = entry.linked ?? entry.id;

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className={`sheet card freq-sheet ${g}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={w.word}>
        <p className="freq-meta">
          <span>#{w.rank}</span>
          <span>{POS[w.pos] ?? w.pos}</span>
          <span className={`status ${status.key}`}>{status.label}</span>
        </p>
        {picture && (
          <div className="picture-slot small">
            <img src={wordImage(picture)} alt="" className="icon" />
          </div>
        )}
        <button className={`word as-button ${g}`} onClick={() => play(freqWordAudio(w))}>
          {w.art && <span className="art">{w.art} </span>}
          {w.word} <span aria-hidden>🔊</span>
        </button>
        {entry.definition && (
          <p className="definition" lang="es">
            <span className="label">Definición</span>
            {entry.definition}
          </p>
        )}
        <p className="gloss">{w.gloss}</p>
        {s && (
          <button className="sentence as-button" onClick={() => playSeq([freqSentenceAudio(w)])}>
            <span className="es">{s.text} <span aria-hidden>🔊</span></span>
            <span className="en">{s.en}</span>
          </button>
        )}
        <NoteEditor cardId={noteId} />
        <button className="primary" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
