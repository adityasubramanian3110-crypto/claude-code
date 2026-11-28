import { useMemo, useState } from 'react';
import { PRON_BY_ID, PRON_PAGES, type PronPage } from '../content/pron';
import { CONTRASTS } from '../content/rung0';
import { CATALOG, State, newCard, pronAudio, soundAudio } from '../lib/deck';
import { putCard, type CardRow } from '../lib/db';
import { play, playSeq } from '../lib/audio';
import { Focus } from '../components/Focus';
import type { Snapshot } from '../lib/useStore';

interface Props {
  snap: Snapshot;
  pageId?: string;
  go: (route: string) => void;
  onChange: () => void;
}

/** The pronunciation guide: a list of sounds, and one page per sound. */
export function Pronunciation({ snap, pageId, go, onChange }: Props) {
  const rows = useMemo(() => new Map(snap.cards.map((c) => [c.id, c])), [snap.cards]);
  const page = pageId ? PRON_BY_ID.get(pageId) : undefined;
  if (page) return <GuidePage page={page} rows={rows} onBack={() => history.back()} onChange={onChange} />;

  return (
    <section className="screen">
      <header className="top-head">
        <h2>Pronunciation</h2>
        <p className="hint">{PRON_PAGES.filter((p) => rows.has(`pr:${p.id}`)).length} in daily practice</p>
      </header>
      <p className="hint">Latin American Spanish, sound by sound. Read a page, tap the examples to hear them, then practise.</p>
      <ol className="guide-list">
        {PRON_PAGES.map((p, i) => (
          <li key={p.id}>
            <button className="guide-row" onClick={() => go(`learn/pron/${p.id}`)}>
              <span className="num">{i + 1}</span>
              <span className="txt">
                <b>{p.title}</b>
                <span className="hint">{p.summary}</span>
              </span>
              <span className="ipa">{p.ipa}</span>
              {rows.has(`pr:${p.id}`) && <span className="dot known" aria-label="in daily practice" />}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function GuidePage({ page, rows, onBack, onChange }: { page: PronPage; rows: Map<string, CardRow>; onBack: () => void; onChange: () => void }) {
  const [drill, setDrill] = useState(false);
  const cardId = `pr:${page.id}`;
  const inPractice = rows.has(cardId);
  const contrasts = CONTRASTS.filter((c) => page.contrasts?.includes(c.id));

  const addToPractice = async () => {
    await putCard(newCard(CATALOG.get(cardId)!, new Date()));
    onChange();
  };

  return (
    <section className="screen guide-page">
      <button className="ghost small back" onClick={onBack}>← All sounds</button>
      <header>
        <p className="ipa big">{page.ipa}</p>
        <h2>{page.title}</h2>
        <p className="hint" lang="es">{page.es}</p>
      </header>

      {page.body.map((para, i) => <p key={i} className="body">{para}</p>)}

      <div className="card">
        <h3>Listen</h3>
        <div className="examples">
          {page.examples.map((ex) => (
            <button key={ex} className="chip example" lang="es" onClick={() => play(pronAudio(ex))}>
              <Focus text={ex} />
            </button>
          ))}
        </div>
        <button className="ghost small" onClick={() => playSeq(page.examples.map(pronAudio), 500)}>Play all</button>
      </div>

      {page.tip && <p className="tip">{page.tip}</p>}

      {contrasts.length > 0 && (
        <div className="card">
          <h3>Related sound drills</h3>
          <p className="hint">These pairs come up in your daily sound drills. Tap one to hear both words.</p>
          {contrasts.map((c) => {
            const learned = c.pairs.filter((_, i) => rows.get(`s:${c.id}:${i}`)?.fsrs.state === State.Review).length;
            return (
              <div key={c.id} className="drill-group">
                <p className="drill-title">
                  <span lang="es">{c.title}</span> <span className="ipa">{c.hint}</span>
                  <span className="hint"> · {learned} of {c.pairs.length} learned</span>
                </p>
                <div className="chips">
                  {c.pairs.map((p, i) => (
                    <button key={i} className="chip" lang="es" onClick={() => playSeq([soundAudio(p[0], 'dalia'), soundAudio(p[1], 'dalia')])}>
                      {p[0]} · {p[1]}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card practice-box">
        <h3>Practise</h3>
        <p className="hint">Flashcards: read each example out loud, then check it against the native speaker.</p>
        <div className="row">
          <button className="primary" onClick={() => setDrill(true)}>Practise now</button>
          {inPractice ? (
            <span className="in-practice">✓ In your daily practice</span>
          ) : (
            <button className="ghost" onClick={addToPractice}>Add to daily practice</button>
          )}
        </div>
      </div>

      {drill && <QuickDrill page={page} onClose={() => setDrill(false)} />}
    </section>
  );
}

/** A quick, unscheduled flashcard run through a page's examples in random order. */
function QuickDrill({ page, onClose }: { page: PronPage; onClose: () => void }) {
  const order = useMemo(() => [...page.examples].sort(() => Math.random() - 0.5), [page]);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const done = i >= order.length;
  const ex = order[i];

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet card drill-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Practise: ${page.title}`}>
        <p className="freq-meta">
          <span lang="es">{page.es}</span>
          <span>{done ? order.length : i + 1} / {order.length}</span>
        </p>
        {done ? (
          <>
            <p className="pron-word">¡Listo!</p>
            <div className="row">
              <button className="ghost" onClick={() => { setI(0); setShown(false); }}>Again</button>
              <button className="primary" onClick={onClose}>Close</button>
            </div>
          </>
        ) : (
          <>
            <p className="pron-word" lang="es"><Focus text={ex} /></p>
            {!shown ? (
              <>
                <p className="hint">Say it out loud.</p>
                <button className="primary" onClick={() => { setShown(true); play(pronAudio(ex)); }}>Show</button>
              </>
            ) : (
              <div className="row">
                <button className="ghost" onClick={() => play(pronAudio(ex))}>🔊 Again</button>
                <button className="primary" onClick={() => { setShown(false); setI(i + 1); }}>Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
