import { useMemo, useState } from 'react';
import { PHRASES, SITUATIONS, SITUATION_BY_ID, type Phrase, type Situation } from '../content/phrases';
import { CATALOG, newCard, phraseAudio } from '../lib/deck';
import { deleteCard, putCard } from '../lib/db';
import { play, playSeq } from '../lib/audio';
import type { Snapshot } from '../lib/useStore';

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,]/g, '').toLowerCase();

interface Props {
  snap: Snapshot;
  situationId?: string;
  go: (route: string) => void;
  onChange: () => void;
}

/** Phrase book: situations, phrases with audio, and a star to add a phrase to daily practice. */
export function Phrases({ snap, situationId, go, onChange }: Props) {
  const starred = useMemo(() => new Set(snap.cards.filter((c) => c.id.startsWith('ph:')).map((c) => c.id.slice(3))), [snap.cards]);
  const [query, setQuery] = useState('');

  const toggle = async (p: Phrase) => {
    if (starred.has(p.id)) await deleteCard(`ph:${p.id}`);
    else await putCard(newCard(CATALOG.get(`ph:${p.id}`)!, new Date()));
    onChange();
  };

  const situation = situationId ? SITUATION_BY_ID.get(situationId) : undefined;
  if (situation) return <SituationPage s={situation} starred={starred} toggle={toggle} onChange={onChange} />;

  const q = fold(query.trim());
  const results = q ? PHRASES.filter((p) => fold(p.es).includes(q) || fold(p.en).includes(q)) : [];

  return (
    <section className="screen">
      <header className="top-head">
        <h2>Phrases</h2>
        <p className="hint">{starred.size} in daily practice</p>
      </header>
      <input
        id="phrase-search"
        className="search"
        type="search"
        placeholder="Search in Spanish or English"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {q ? (
        <PhraseList phrases={results} starred={starred} toggle={toggle} showSituation />
      ) : (
        <>
          <p className="hint">Everyday Latin American Spanish. Tap a phrase to hear it; star it to practise it daily.</p>
          <ol className="guide-list">
            {SITUATIONS.map((s) => {
              const n = s.phrases.filter((p) => starred.has(p.id)).length;
              return (
                <li key={s.id}>
                  <button className="guide-row" onClick={() => go(`learn/phrases/${s.id}`)}>
                    <span className="num">{s.phrases.length}</span>
                    <span className="txt">
                      <b>{s.title}</b>
                      <span className="hint" lang="es">{s.es}</span>
                    </span>
                    <span className="hint">{n ? `★ ${n}` : ''}</span>
                    <span aria-hidden className="chev">›</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}

function SituationPage({ s, starred, toggle, onChange }: { s: Situation; starred: Set<string>; toggle: (p: Phrase) => void; onChange: () => void }) {
  const unstarred = s.phrases.filter((p) => !starred.has(p.id));
  const starAll = async () => {
    const now = new Date();
    for (const p of unstarred) await putCard(newCard(CATALOG.get(`ph:${p.id}`)!, now));
    onChange();
  };
  return (
    <section className="screen">
      <button className="ghost small back" onClick={() => history.back()}>← All situations</button>
      <header>
        <h2>{s.title}</h2>
        <p className="hint" lang="es">{s.es}</p>
      </header>
      <div className="row start">
        <button className="ghost small" onClick={() => playSeq(s.phrases.map(phraseAudio), 700)}>Play all</button>
        {unstarred.length > 0 ? (
          <button className="ghost small" onClick={starAll}>★ Practise all {s.phrases.length}</button>
        ) : (
          <span className="in-practice">✓ All in daily practice</span>
        )}
      </div>
      <PhraseList phrases={s.phrases} starred={starred} toggle={toggle} />
    </section>
  );
}

function PhraseList({ phrases, starred, toggle, showSituation }: { phrases: Phrase[]; starred: Set<string>; toggle: (p: Phrase) => void; showSituation?: boolean }) {
  if (!phrases.length) return <p className="hint">No phrase matches.</p>;
  return (
    <ul className="phrase-list">
      {phrases.map((p) => {
        const on = starred.has(p.id);
        return (
          <li key={p.id}>
            <button className="phrase-row" onClick={() => play(phraseAudio(p))}>
              <span className="es" lang="es">{p.es}</span>
              <span className="en">{p.en}</span>
              {p.note && <span className="pnote">{p.note}</span>}
              {showSituation && <span className="pnote">{SITUATION_BY_ID.get(p.situation)?.title}</span>}
            </button>
            <button
              className={`star ${on ? 'on' : ''}`}
              aria-pressed={on}
              aria-label={on ? `Remove "${p.es}" from daily practice` : `Practise "${p.es}" daily`}
              onClick={() => toggle(p)}
            >
              {on ? '★' : '☆'}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
