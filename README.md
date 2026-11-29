# Escalera: Spanish, Milestone 1

An installable PWA for Android Chrome that teaches Latin American Spanish. It follows the Fluent Forever and Pimsleur spec. Milestone 1 covers **Rung 0 and the core of Study mode**:

- **Sound drills (Rung 0):** 12 minimal-pair contrasts (r/rr, stress, n/ñ, vowels, b/p, d/t, g/k, r/l, j/g), 62 pairs. You hear one word and pick which one it was. Each pair is recorded by two es-MX voices so you learn the sound, not the speaker. Seseo and yeísmo are assumed, so s/z and ll/y are not drilled.
- **Picture words (A1):** 178 picturable nouns in Mexican/neutral vocabulary (carro, celular, jugo, chamarra, elote…). Reviews go audio first, then image, then word. Gender is coded by colour (blue masculine, rose feminine) on the frame, article and word, and includes exceptions like *el agua*, *el mapa* and *la mano*. There is no English on cards. Each card takes your own note and photo.
- **FSRS scheduling** (`ts-fsrs`): 1-minute and 10-minute learning steps, so new words come back in the same session. Target recall defaults to 90%. The daily new-card cap defaults to 10, alternating sound and picture.
- **10-minute sessions:** due reviews first, with new cards mixed in. When time is up you choose whether to stop or add 5 minutes. Each session is logged (minutes and items) for the pace tracker in Milestone 4.
- **Top 2500 frequency dictionary:** the 2,500 most frequent Spanish words in 25 levels of 100, as a browsable, searchable reference (English meanings live here only) and as practice cards in rank order. 10 new words a day by default, on top of the 10 sound and picture cards. Cards are Spanish-only: listen and recall, or fill the gap in an example sentence. Words already taught as picture cards (100 of them) share progress instead of being taught twice. A level counts as mastered when its words reach 21+ days of stability.
- **Pronunciation guide:** 16 pages (vowels, stress, r/rr, ñ, h/ch, ll/y, b/v, soft d, p/t/k, c/qu/z, g, j, x, vowel pairs, linking, intonation), each with a short explanation, highlighted examples with audio, a tip and the related sound drills. "Practise now" runs quick read-aloud flashcards; "Add to daily practice" schedules a read-aloud card.
- **Phrase book:** 171 original everyday phrases in 13 situations (greetings, politeness, restaurant, shopping, directions, at home, phone, plans, doctor, emergencies, reactions…), with audio, English meanings and usage notes, and search. Star a phrase to practise it daily (English prompt, say it, hear it).
- **Simple Spanish definitions:** a learner-level *Definición* for each top-2500 word, shown in the dictionary and on the back of practice cards. Levels 1–5 so far.
- **Layout:** four tabs (Home, Study, Learn, Settings). Learn holds Sounds, Top 2500, Phrases and Pictures.
- **Offline-first:** a service worker precaches the app, the core, guide and phrase audio, and every image (about 10 MB). Top-2500 audio (about 3,000 clips) downloads a level at a time when you reach or open it. Progress lives in IndexedDB on the phone, with JSON backup export and import in Settings.

## Install on your phone

1. In the repo, open **Settings → Pages** and set **Source** to **GitHub Actions**. Pages on a private repo needs a paid GitHub plan; otherwise make the repo public or use another static host (`BASE=/ npm run build`).
2. Merge to `main`. The `Deploy to GitHub Pages` workflow tests, builds and publishes.
3. Open `https://<user>.github.io/<repo>/` in Chrome on Android, then tap **⋮ → Add to Home screen / Install app**.
4. Open it once while online so everything is cached. After that it works with no signal.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173/claude-code/
npm test           # scheduler, queue, content and storage tests
npm run audit      # end-to-end check of every feature on an emulated Pixel 7 (47 checks)
npm run build      # production build + service worker in dist/
```

## Content pipeline

Content is plain TypeScript in `src/content/` (`rung0.ts`, `a1.ts`), plus the top 2500 in `public/freq/`:

- `words.tsv`: one word per line in rank order (word, part of speech, article, English meaning).
- `sentences.tsv`: example sentence, the word's form in it (the gap), and an English translation. Levels 1 to 5 (ranks 1–500) have sentences so far.
- `definitions.tsv`: a simple Spanish definition per word. Levels 1 to 5 so far.

The pronunciation guide is in `src/content/pron.ts` (examples mark the letters in focus with `[brackets]`), and the phrase book in `src/content/phrases.ts`.

After changing content:

| Step | Command | Needs |
| --- | --- | --- |
| Icons | `npm run icons` copies the OpenMoji SVG per word into `public/img/` and lists words with no icon | nothing |
| Generated images | `npm run images` makes an image for words marked `pic: 'generated'` (none yet: *mesa*, the only word with no emoji, is hand-drawn in `public/img/w-mesa.svg`) | `AZURE_OPENAI_RESOURCE`, `AZURE_OPENAI_IMAGE_DEPLOYMENT`, plus `AZURE_OPENAI_KEY` (or a proxy-injected key) |
| Audio | `npm run audio` synthesises every clip with es-MX Dalia and Jorge into `public/audio/`, including each top-2500 word (Dalia) and sentence (Jorge). Existing files are skipped, so adding sentences only makes the new clips | `AZURE_SPEECH_KEY` (or a proxy-injected key), optionally `AZURE_SPEECH_REGION` (default `eastus`) |
| App icons | `npm run app-icons` renders `public/favicon.svg` to the manifest PNGs | Playwright |

Generated audio and images are committed, so the deploy needs no secrets.

Behind an HTTPS proxy (as in Claude Code cloud sessions), run the audio script with `NODE_USE_ENV_PROXY=1`, so Node's `fetch` uses the proxy.

## Layout

```
src/content/      rung 0 contrasts, A1 words, top-2500 parsing (freq.ts)
public/freq/      top-2500 word list and example sentences (TSV)
src/lib/deck.ts   catalog, FSRS wrapper, session queue (pure, tested)
src/lib/db.ts     IndexedDB stores: cards, reviews, sessions, notes, meta
src/components/   SoundCard, PictureCard, FreqCard, FreqSheet, PronCard, PhraseCard, NoteEditor
src/screens/      Home, Study, Learn (Pronunciation, Top2500, Phrases, Words), Settings
scripts/          icon, image and audio build scripts
```

## Credits

Illustrations: [OpenMoji](https://openmoji.org), the open-source emoji and icon project, licensed CC BY-SA 4.0. Word frequencies: [wordfreq](https://github.com/rspeer/wordfreq) by Robyn Speer et al., CC BY-SA 4.0; the top-2500 list in `public/freq/` is derived from it (merged into dictionary forms and curated by hand) and shared under the same license. Voices: Azure AI Speech neural voices es-MX-DaliaNeural and es-MX-JorgeNeural.
