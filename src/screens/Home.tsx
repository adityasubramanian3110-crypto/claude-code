import { CONTRASTS } from '../content/rung0';
import { dayStart } from '../lib/db';
import { FREQ_ENTRIES, PICTURE_CARDS, SOUND_CARDS, State, buildQueue, isMastered, progressCardId } from '../lib/deck';
import { currentLevel } from '../lib/freqProgress';
import type { Snapshot } from '../lib/useStore';

const pct = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0);

export function Home({ snap, go }: { snap: Snapshot; go: (r: string) => void }) {
  const now = new Date();
  const newAllowed = Math.max(0, snap.settings.newPerDay - snap.newToday);
  const freqAllowed = snap.freq ? Math.max(0, snap.settings.freqPerDay - snap.freqNewToday) : 0;
  const q = buildQueue(snap.cards, now, newAllowed, freqAllowed);
  const due = q.filter((x) => !x.isNew).length;

  const byId = new Map(snap.cards.map((c) => [c.id, c]));
  // "Known" = graduated to Review state; "mature" = stability of 21+ days (the checkpoint bar in the spec).
  const known = (ids: string[]) => ids.filter((id) => byId.get(id)?.fsrs.state === State.Review).length;
  const mature = (ids: string[]) => ids.filter((id) => (byId.get(id)?.fsrs.stability ?? 0) >= 21).length;
  const soundIds = SOUND_CARDS.map((e) => e.id);
  const picIds = PICTURE_CARDS.map((e) => e.id);

  const today = snap.sessions.filter((s) => s.start >= dayStart());
  const minToday = Math.round(today.reduce((a, s) => a + (s.end - s.start), 0) / 60000);
  const hours = snap.sessions.reduce((a, s) => a + (s.end - s.start), 0) / 3600000;

  return (
    <section className="screen">
      <h1 className="brand">Escalera</h1>
      <div className="card hero">
        <p className="lead">
          {due} due · {q.length - due} new today
        </p>
        <button className="primary big" onClick={() => go('study')} disabled={!q.length}>
          {q.length ? 'Study' : 'All done today'}
        </button>
        <p className="hint">{minToday} min today · {hours.toFixed(1)} h total</p>
      </div>

      <button className="card as-button top-card" onClick={() => go('learn/pron')}>
        <h3>Rung 0 · sounds</h3>
        <Bar value={pct(known(soundIds), soundIds.length)} />
        <p className="hint">
          {known(soundIds)} of {soundIds.length} pairs learned · {mature(soundIds)} mature · {CONTRASTS.length} contrasts
        </p>
        <p className="hint link">Pronunciation guide →</p>
      </button>

      {FREQ_ENTRIES.size > 0 && <TopCard snap={snap} go={go} />}

      <button className="card as-button top-card" onClick={() => go('learn/pictures')}>
        <h3>A1 · picture words</h3>
        <Bar value={pct(known(picIds), picIds.length)} />
        <p className="hint">
          {known(picIds)} of {picIds.length} words learned · {mature(picIds)} mature
        </p>
      </button>
    </section>
  );
}

function TopCard({ snap, go }: { snap: Snapshot; go: (r: string) => void }) {
  const rows = new Map(snap.cards.map((c) => [c.id, c]));
  const all = [...FREQ_ENTRIES.values()];
  const level = currentLevel(snap.cards);
  const inLevel = all.slice((level - 1) * 100, level * 100);
  const mastered = (ids: typeof all) => ids.filter((e) => isMastered(rows.get(progressCardId(e)))).length;
  const started = all.filter((e) => rows.has(progressCardId(e))).length;
  return (
    <button className="card as-button top-card" onClick={() => go('learn/top')}>
      <h3>Top 2500 · level {level}</h3>
      <Bar value={mastered(inLevel)} />
      <p className="hint">
        {mastered(inLevel)} of 100 mastered in this level · {started} started · {mastered(all)} of 2500 mastered
      </p>
    </button>
  );
}

function Bar({ value }: { value: number }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${value}%` }} />
    </div>
  );
}
