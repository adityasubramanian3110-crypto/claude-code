// Loads the top-2500 word list and sentences (small TSV files, precached for offline use).
import { parseDefinitions, parseSentences, parseWords, type FreqSentence, type FreqWord } from '../content/freq';

export interface FreqData {
  words: FreqWord[];
  sentences: Map<string, FreqSentence>;
  definitions: Map<string, string>;
}

let loading: Promise<FreqData> | null = null;

export function loadFreq(): Promise<FreqData> {
  loading ??= (async () => {
    const base = import.meta.env.BASE_URL;
    const [w, s, d] = await Promise.all([
      fetch(`${base}freq/words.tsv`).then((r) => r.text()),
      fetch(`${base}freq/sentences.tsv`).then((r) => r.text()),
      fetch(`${base}freq/definitions.tsv`).then((r) => (r.ok ? r.text() : '')).catch(() => ''),
    ]);
    return { words: parseWords(w), sentences: parseSentences(s), definitions: parseDefinitions(d) };
  })().catch((e) => {
    loading = null; // allow a retry next time
    throw e;
  });
  return loading;
}

export const freqWordAudio = (w: FreqWord) => `${import.meta.env.BASE_URL}audio/freq/w/${w.id}.mp3`;
export const freqSentenceAudio = (w: FreqWord) => `${import.meta.env.BASE_URL}audio/freq/s/${w.id}.mp3`;

/**
 * Word and sentence clips are not in the install download; they are cached the first time they
 * play. This fetches a whole level ahead of time so it works offline. Returns clips now cached.
 */
export async function prefetchLevel(data: FreqData, level: number): Promise<number> {
  if (!navigator.onLine || !('caches' in window)) return 0;
  // Written straight into the cache the service worker reads from, so this also works on the
  // very first visit, before the service worker controls the page.
  const cache = await caches.open(FREQ_CACHE);
  const urls = levelUrls(data, level).map((u) => new URL(u, location.href).href);
  let ok = 0;
  for (let i = 0; i < urls.length; i += 8) {
    const res = await Promise.allSettled(
      urls.slice(i, i + 8).map(async (u) => {
        if (await cache.match(u)) return true;
        const r = await fetch(u);
        if (!r.ok) return false;
        await cache.put(u, r);
        return true;
      }),
    );
    ok += res.filter((r) => r.status === 'fulfilled' && r.value).length;
  }
  return ok;
}

function levelUrls(data: FreqData, level: number) {
  const words = data.words.slice((level - 1) * 100, level * 100);
  return words.flatMap((w) => [freqWordAudio(w), ...(data.sentences.has(w.word) ? [freqSentenceAudio(w)] : [])]);
}

/** Must match the runtime cache name in vite.config.ts. */
export const FREQ_CACHE = 'freq-audio';

/** How many of a level's clips are already in the offline cache. */
export async function cachedInLevel(data: FreqData, level: number): Promise<{ cached: number; total: number }> {
  const urls = levelUrls(data, level);
  if (!('caches' in window)) return { cached: 0, total: urls.length };
  const cache = await caches.open(FREQ_CACHE);
  const hits = await Promise.all(urls.map((u) => cache.match(new URL(u, location.href).href)));
  return { cached: hits.filter(Boolean).length, total: urls.length };
}
