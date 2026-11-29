import { Pronunciation } from './Pronunciation';
import { Top2500 } from './Top2500';
import { Words } from './Words';
import { Phrases } from './Phrases';
import type { Snapshot } from '../lib/useStore';

import { LEARN_SECTIONS, type LearnSection } from '../lib/learnSections';

interface Props {
  snap: Snapshot;
  section: LearnSection;
  id?: string;
  go: (route: string) => void;
  onChange: () => void;
}

/** The reference shelf: everything you look things up in, one tab with sections. */
export function Learn({ snap, section, id, go, onChange }: Props) {
  return (
    <div className="learn">
      <div className="tabs four" role="tablist" aria-label="Learn">
        {LEARN_SECTIONS.map(([s, label]) => (
          <button key={s} role="tab" aria-selected={s === section} className={s === section ? 'on' : ''} onClick={() => go(`learn/${s}`)}>
            {label}
          </button>
        ))}
      </div>
      {section === 'pron' && <Pronunciation snap={snap} pageId={id} go={go} onChange={onChange} />}
      {section === 'top' && <Top2500 snap={snap} />}
      {section === 'phrases' && <Phrases snap={snap} situationId={id} go={go} onChange={onChange} />}
      {section === 'pictures' && <Words snap={snap} />}
    </div>
  );
}
