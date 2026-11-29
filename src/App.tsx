import { useEffect, useState } from 'react';
import { Home } from './screens/Home';
import { Study } from './screens/Study';
import { Learn } from './screens/Learn';
import { LEARN_SECTIONS, type LearnSection } from './lib/learnSections';
import { Settings } from './screens/Settings';
import { useSnapshot } from './lib/useStore';

type Tab = 'home' | 'study' | 'learn' | 'settings';
interface Route {
  tab: Tab;
  section: LearnSection;
  id?: string;
}

// Hash routes (#/learn/pron/r) so Android's back button moves between screens.
// Older links (#/words, #/top) still work.
function readHash(): Route {
  const [first, second, third] = location.hash.replace(/^#\/?/, '').split('/');
  const sections = LEARN_SECTIONS.map(([s]) => s);
  if (first === 'words') return { tab: 'learn', section: 'pictures' };
  if (first === 'top') return { tab: 'learn', section: 'top' };
  if (first === 'learn') return { tab: 'learn', section: sections.includes(second as LearnSection) ? (second as LearnSection) : 'pron', id: third };
  const tab = (['home', 'study', 'settings'] as Tab[]).includes(first as Tab) ? (first as Tab) : 'home';
  return { tab, section: 'pron' };
}

const TABS: [Tab, string, string][] = [
  ['home', '⌂', 'Home'],
  ['study', '▶', 'Study'],
  ['learn', '☰', 'Learn'],
  ['settings', '⚙', 'Settings'],
];

export default function App() {
  const [route, setRoute] = useState<Route>(readHash);
  const [snap, reload] = useSnapshot();

  useEffect(() => {
    const on = () => { setRoute(readHash()); reload(); window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, [reload]);

  const go = (r: string) => { location.hash = `#/${r}`; };

  if (!snap) return <div className="screen center"><p className="hint">Loading…</p></div>;

  return (
    <div className="app">
      <main>
        {route.tab === 'home' && <Home snap={snap} go={go} />}
        {route.tab === 'study' && <Study key={snap.cards.length + ':' + snap.sessions.length} snap={snap} onDone={() => go('home')} />}
        {route.tab === 'learn' && <Learn snap={snap} section={route.section} id={route.id} go={go} onChange={reload} />}
        {route.tab === 'settings' && <Settings snap={snap} onChange={reload} />}
      </main>
      {/* Hidden while a study session runs (Study sets body[data-session]) so the card has the whole screen. */}
      <nav className="tabbar">
        {TABS.map(([t, icon, label]) => (
          <button key={t} className={route.tab === t ? 'on' : ''} onClick={() => go(t === 'learn' ? `learn/${route.section}` : t)}>
            <span aria-hidden>{icon}</span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
