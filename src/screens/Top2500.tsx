import { useEffect, useMemo, useState } from 'react';
import { LEVELS, LEVEL_SIZE } from '../content/freq';
import { FREQ_ENTRIES, isMastered, progressCardId, type CatalogEntry } from '../lib/deck';
import { cachedInLevel, prefetchLevel } from '../lib/freqData';
import { FreqSheet } from '../components/FreqSheet';
import { currentLevel, freqStatus } from '../lib/freqProgress';
import type { Snapshot } from '../lib/useStore';

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function Top2500({ snap }: { snap: Snapshot }) {
  const rows = useMemo(() => new Map(snap.cards.map((c) => [c.id, c])), [snap.cards]);
  const entries = useMemo(() => [...FREQ_ENTRIES.values()], []);
  const [level, setLevel] = useState(() => currentLevel(snap.cards));
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<CatalogEntry | null>(null);
  const [offline, setOffline] = useState<{ cached: number; total: number } | null>(null);

  // Download the level's audio for offline use while you browse it.
  useEffect(() => {
    if (!snap.freq) return;
    let live = true;
    setOffline(null);
    (async () => {
      let c = await cachedInLevel(snap.freq!, level);
      if (live) setOffline(c);
      if (c.cached < c.total && navigator.onLine) {
        await prefetchLevel(snap.freq!, level);
        c = await cachedInLevel(snap.freq!, level);
        if (live) setOffline(c);
      }
    })();
    return () => { live = false; };
  }, [level, snap.freq]);

  if (!snap.freq || !entries.length) {
    return (
      <section className="screen center">
        <h2>Top 2500</h2>
        <p className="lead">The word list couldn't load. Connect to the internet once and open this tab again.</p>
      </section>
    );
  }

  const mastered = (e: CatalogEntry) => isMastered(rows.get(progressCardId(e)));
  const totalMastered = entries.filter(mastered).length;
  const levelEntries = entries.slice((level - 1) * LEVEL_SIZE, level * LEVEL_SIZE);

  const q = fold(query.trim());
  const results = q
    ? entries.filter((e) => fold(e.freq!.word).startsWith(q) || fold(e.freq!.gloss).includes(q)).slice(0, 60)
    : levelEntries;

  return (
    <section className="screen">
      <header className="top-head">
        <h2>Top 2500</h2>
        <p className="hint">{totalMastered} of 2500 mastered</p>
      </header>

      <input
        id="freq-search"
        className="search"
        type="search"
        placeholder="Search in Spanish or English"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {!q && (
        <div className="levels" role="tablist" aria-label="Levels of 100 words">
          {Array.from({ length: LEVELS }, (_, i) => i + 1).map((l) => {
            const done = entries.slice((l - 1) * LEVEL_SIZE, l * LEVEL_SIZE).filter(mastered).length;
            return (
              <button
                key={l}
                role="tab"
                aria-selected={l === level}
                className={`level ${l === level ? 'on' : ''} ${done === LEVEL_SIZE ? 'complete' : ''}`}
                onClick={() => setLevel(l)}
              >
                <b>{l}</b>
                <span className="mini-bar"><span style={{ width: `${done}%` }} /></span>
              </button>
            );
          })}
        </div>
      )}

      {!q && (
        <p className="hint level-note">
          Words {(level - 1) * LEVEL_SIZE + 1}–{level * LEVEL_SIZE} · {levelEntries.filter(mastered).length} mastered
          {offline && (offline.cached >= offline.total ? ' · saved for offline' : ` · downloading audio ${offline.cached}/${offline.total}`)}
        </p>
      )}

      <ol className="freq-list">
        {results.map((e) => {
          const w = e.freq!;
          const st = freqStatus(rows.get(progressCardId(e)));
          const g = w.g === 'f' ? 'fem' : w.g === 'm' ? 'masc' : '';
          return (
            <li key={w.id}>
              <button className="freq-row" onClick={() => setOpen(e)}>
                <span className="rank">{w.rank}</span>
                <span className={`w ${g}`}>
                  {w.art && <span className="art">{w.art} </span>}
                  {w.word}
                </span>
                <span className="gl">{w.gloss}</span>
                <span className={`dot ${st.key}`} title={st.label} aria-label={st.label} />
              </button>
            </li>
          );
        })}
        {q && !results.length && <li className="hint">No match in the top 2500.</li>}
      </ol>

      {open && <FreqSheet entry={open} row={rows.get(progressCardId(open))} onClose={() => setOpen(null)} />}
    </section>
  );
}
