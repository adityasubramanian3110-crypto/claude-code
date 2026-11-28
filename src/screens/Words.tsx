import { useState } from 'react';
import { WORDS, type Word } from '../content/a1';
import { State, wordAudio, wordImage } from '../lib/deck';
import { playSeq } from '../lib/audio';
import { NoteEditor } from '../components/NoteEditor';
import { usePhoto } from '../lib/usePhoto';
import type { Snapshot } from '../lib/useStore';

const STATE_LABEL: Record<number, string> = { [State.Learning]: 'learning', [State.Review]: 'known', [State.Relearning]: 'relearning' };

export function Words({ snap }: { snap: Snapshot }) {
  const [open, setOpen] = useState<Word | null>(null);
  const byId = new Map(snap.cards.map((c) => [c.id, c]));

  return (
    <section className="screen">
      <header className="top-head">
        <h2>Picture words</h2>
        <p className="hint">{WORDS.length} A1 words</p>
      </header>
      <div className="grid">
          {WORDS.map((w) => {
            const st = byId.get(`p:${w.id}`)?.fsrs.state;
            return (
              <button key={w.id} className={`tile ${w.g === 'f' ? 'fem' : 'masc'} ${st === undefined ? 'unseen' : ''}`} onClick={() => setOpen(w)}>
                <Thumb w={w} />
                <span>{w.word}</span>
                {st !== undefined && st !== State.New && <small>{STATE_LABEL[st]}</small>}
              </button>
            );
          })}
      </div>

      {open && <WordSheet w={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Thumb({ w }: { w: Word }) {
  const { url } = usePhoto(`p:${w.id}`);
  return <img src={url ?? wordImage(w)} alt="" loading="lazy" className={url ? 'photo' : 'icon'} onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />;
}

function WordSheet({ w, onClose }: { w: Word; onClose: () => void }) {
  const { url, refresh } = usePhoto(`p:${w.id}`);
  const g = w.g === 'f' ? 'fem' : 'masc';
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className={`sheet card ${g}`} onClick={(e) => e.stopPropagation()}>
        <div className="picture-slot">
          <img src={url ?? wordImage(w)} alt="" className={url ? 'photo' : 'icon'} onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
        </div>
        <p className={`word ${g}`}><span className="art">{w.art}</span> {w.word}</p>
        <button className="ghost" onClick={() => playSeq([wordAudio(w, 'dalia'), wordAudio(w, 'jorge')])}>🔊 Listen</button>
        <NoteEditor cardId={`p:${w.id}`} onChange={refresh} />
        <button className="primary" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
