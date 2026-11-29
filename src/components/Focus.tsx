import { focusRuns } from '../content/pron';

/** An example with its focus letters highlighted (marked with [brackets] in the content). */
export function Focus({ text }: { text: string }) {
  return (
    <>
      {focusRuns(text).map(([t, f], i) => (f ? <b key={i} className="focus">{t}</b> : <span key={i}>{t}</span>))}
    </>
  );
}
