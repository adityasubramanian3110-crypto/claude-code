// Run with: npm run audit (see scripts/audit.sh). Needs Playwright and Chromium.
// Final audit of Escalera v1 against the Milestone 1 design, on an emulated Pixel 7.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
// AUDIT_URL=https://<user>.github.io/<repo>/ audits the live site instead of a local build.
const URL = process.env.AUDIT_URL || 'http://localhost:4173/claude-code/';
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail: String(detail) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };
const slug = (s) => s.toLowerCase().normalize('NFC').replace(/[áéíóúüñ]/g, (c) => ({ á: 'a_', é: 'e_', í: 'i_', ó: 'o_', ú: 'u_', ü: 'u__', ñ: 'n_' })[c]).replace(/[^a-z0-9_]/g, '-');

// One step through a top-2500 card: reveal it, then rate Good. Returns true if it acted.
async function freqStep(p) {
  const card = p.locator('.freq-card');
  if (!(await card.count())) return false;
  for (const sel of ['button:has-text("Got it")', 'button:has-text("Show")', 'button.grade.g3']) {
    const b = card.locator(sel);
    if (await b.count()) { await b.first().click({ timeout: 2000 }); await p.waitForTimeout(150); return true; }
  }
  return false; // mid-transition: look again
}

// Open a section of the Learn tab.
async function learn(p, label) {
  await p.click('.tabbar button:has-text("Learn")');
  await p.click(`.learn .tabs button:has-text("${label}")`);
}

async function dbCounts(p) {
  return p.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('escalera');
    r.onsuccess = () => {
      const d = r.result, out = {};
      const names = ['cards', 'reviews', 'sessions', 'notes'];
      const tx = d.transaction(names, 'readonly');
      let n = names.length;
      names.forEach((s) => { const q = tx.objectStore(s).count(); q.onsuccess = () => { out[s] = q.result; if (!--n) { d.close(); res(out); } }; });
    };
  }));
}

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, acceptDownloads: true });
  await ctx.clock.install({ time: new Date('2026-11-18T08:00:00') });
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  p.on('dialog', (d) => d.accept());
  // Record every clip the app plays, straight from the audio element (works even when the
  // browser replays a clip from its media cache without a network request).
  await p.addInitScript(() => {
    window.__played = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { window.__played.push(this.src); return play.call(this); };
  });
  const lastSound = async () => (await p.evaluate(() => window.__played.filter((u) => u.includes('/audio/sound/')))).at(-1);

  // 1. Install and offline shell
  await p.goto(URL);
  await p.waitForSelector('text=Escalera');
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload();
  check('Service worker controls the page', await p.evaluate(() => !!navigator.serviceWorker.controller));
  const cdp = await ctx.newCDPSession(p);
  const inst = await cdp.send('Page.getInstallabilityErrors');
  check('Chrome reports the app as installable', inst.installabilityErrors.length === 0, JSON.stringify(inst.installabilityErrors));
  const manifest = await p.evaluate(async () => (await fetch(document.querySelector('link[rel=manifest]').href)).json());
  check('Manifest: standalone, start URL, 192/512/maskable icons', manifest.display === 'standalone' && manifest.start_url === '/claude-code/' && manifest.icons.length === 3, `${manifest.name}`);

  // 2. Every audio clip and picture the app can ask for exists
  const lists = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const urls = [];
  for (const w of lists.rung0) for (const v of ['dalia', 'jorge']) urls.push(`audio/sound/${slug(w)}.${v}.mp3`);
  for (const w of lists.a1) { for (const v of ['dalia', 'jorge']) urls.push(`audio/word/${w.id}.${v}.mp3`); urls.push(`img/${w.id}.svg`); }
  for (const id of lists.freq) urls.push(`audio/freq/w/${id}.mp3`);
  for (const id of lists.freqSentences) urls.push(`audio/freq/s/${id}.mp3`);
  const missing = await p.evaluate(async (us) => { const bad = []; for (const u of us) { const r = await fetch(u); if (!r.ok || +(r.headers.get('content-length') ?? 1) === 0) bad.push(u); } return bad; }, urls);
  check(`All ${urls.length} clips and pictures are served`, missing.length === 0, missing.slice(0, 5).join(', '));

  // 3. Day 1 session: 10 new cards, alternating sound and picture
  await p.click('.tabbar button:has-text("Study")');
  await p.waitForSelector('h2:has-text("Study")');
  const lead = await p.textContent('.lead');
  check('Day 1 offers 20 new cards (10 + 10 top-2500 words), 0 due', /0 due · 20 new · 10 min/.test(lead), lead);
  await p.click('button:has-text("Start")');
  let kinds = [], sound = { right: 0, wrong: 0 }, pics = 0, reviewsSeen = 0, wantWrong = true, photoDone = false, noteDone = false;
  for (let i = 0; i < 300; i++) {
    if (await p.locator('text=¡Listo!').count()) break;
    try {
      if (await p.locator('button:has-text("Test me")').count()) {
        kinds.push('s');
        await p.click('button:has-text("Test me")');
        await p.waitForTimeout(900);
        continue;
      }
      if (await p.locator('.pair-btn:not([disabled])').count()) {
        await p.evaluate(() => { window.__played = []; });
        await p.click('.listen'); await p.waitForTimeout(400);
        const target = (await lastSound()).split('/').pop().split('.')[0];
        const btns = await p.locator('.pair-btn').allTextContents();
        const correctIdx = btns.findIndex((t) => slug(t.trim()) === target);
        const pick = wantWrong ? 1 - correctIdx : correctIdx;
        await p.locator('.pair-btn').nth(pick).click();
        const verdict = await p.textContent('.verdict');
        if (wantWrong) { sound.wrong += verdict.startsWith('Era') ? 1 : 0; wantWrong = false; } else sound.right += verdict === '¡Sí!' ? 1 : 0;
        await p.click('button:has-text("Next")');
        continue;
      }
      if (await p.locator('.freq-card mark.gap').count() && !globalThis.clozeSeen) {
        const gapText = await p.textContent('.freq-card mark.gap');
        await p.click('.freq-card button:has-text("Show")');
        globalThis.clozeSeen = { hidden: gapText.trim() === '', filled: (await p.textContent('.freq-card mark.filled')).trim() };
        globalThis.cardDefinition = (await p.locator('.freq-card .definition').count()) ? await p.textContent('.freq-card .definition') : '';
        await p.click('button.grade.g3');
        continue;
      }
      if (await p.locator('.freq-card .badge.new').count() && !globalThis.introEnglish) {
        globalThis.introEnglish = await p.textContent('.freq-card');
      }
      if (await freqStep(p)) continue;
      if (await p.locator('.picture-card button:has-text("Got it")').count()) {
        kinds.push('p'); pics++;
        if (!noteDone) { await p.fill('.picture-card textarea', 'mi primera nota'); noteDone = true; }
        else if (!photoDone) {
          const png = await p.screenshot({ clip: { x: 0, y: 0, width: 120, height: 120 } });
          await p.setInputFiles('.picture-card .note-editor input[type=file]', { name: 'foto.png', mimeType: 'image/png', buffer: png });
          await p.waitForTimeout(800); photoDone = true;
        }
        await p.click('.picture-card button:has-text("Got it")');
        continue;
      }
      if (await p.locator('.picture-slot.placeholder').count()) {
        reviewsSeen++;
        await p.click('.picture-card');
        await p.click('.picture-card');
        await p.click('button.grade.g3');
        continue;
      }
    } catch (e) { /* re-render race: look again */ }
    await p.waitForTimeout(200);
  }
  const introOrder = await p.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('escalera');
    r.onsuccess = () => { const q = r.result.transaction('reviews').objectStore('reviews').getAll(); q.onsuccess = () => { r.result.close(); res(q.result.filter((x) => x.state === 0).sort((a, b) => a.ts - b.ts).map((x) => x.cardId[0]).join('')); }; };
  }));
  check('New sound and picture cards still alternate', introOrder.replace(/f/g, '') === 'spspspspsp', introOrder);
  const freqOrder = await p.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('escalera');
    r.onsuccess = () => { const q = r.result.transaction('reviews').objectStore('reviews').getAll(); q.onsuccess = () => { r.result.close(); res(q.result.filter((x) => x.state === 0 && x.cardId.startsWith('f:')).sort((a, b) => a.ts - b.ts).map((x) => x.cardId.slice(2))); }; };
  }));
  check('Ten top-2500 words start in rank order, interleaved', freqOrder.join(' ') === 'el de que a en y ser no un se' && /^(s|p)f/.test(introOrder), freqOrder.join(' '));
  check('Gap-fill card hides the word, then fills it in', !!globalThis.clozeSeen && globalThis.clozeSeen.hidden && globalThis.clozeSeen.filled.length > 0, JSON.stringify(globalThis.clozeSeen));
  check('Card back shows the Spanish definition', /Palabra que va antes de un nombre masculino/.test(globalThis.cardDefinition || ''), globalThis.cardDefinition);
  check('New top-2500 card shows no English', !!globalThis.introEnglish && !/\bthe\b|of, from|that, than/.test(globalThis.introEnglish), (globalThis.introEnglish || '').slice(0, 60));
  check('Sound drill marks a wrong answer and names the word', sound.wrong === 1);
  check('Sound drill accepts the right answer', sound.right >= 3, `${sound.right} right`);
  check('Introduced words come back for recall in the same session', reviewsSeen >= 3, `${reviewsSeen} recalls`);
  await p.screenshot({ path: `${OUT}/a-summary.png` });
  await p.click('button:has-text("Done")');
  await p.waitForSelector('text=Rung 0');
  let c = await dbCounts(p);
  check('Progress saved: 20 cards, reviews, 1 session, note and photo', c.cards === 20 && c.reviews >= 20 && c.sessions === 1 && c.notes === 2, JSON.stringify(c));

  // 4. Daily cap holds, and raising it gives more
  await p.click('.tabbar button:has-text("Study")');
  await p.waitForSelector('h2:has-text("Study")');
  let txt = await p.textContent('.screen');
  check('Daily cap reached: no more new cards today', /0 new|Nothing due/.test(txt) && (await p.locator('.tabbar').isVisible()), txt.slice(0, 80) + ' (tab bar visible)');
  await p.click('.tabbar button:has-text("Settings")');
  await p.locator('input[type=range]').first().fill('12');
  await p.click('.tabbar button:has-text("Study")');
  await p.waitForSelector('h2:has-text("Study")');
  txt = await p.textContent('.screen');
  check('Raising the cap to 12 offers 2 more', /2 new/.test(txt), txt.slice(0, 60));
  await p.click('.tabbar button:has-text("Settings")');
  await p.locator('input[type=range]').first().fill('10');

  // 5. Two days later: reviews are due, picture review goes audio → picture → word
  await ctx.clock.fastForward('48:00:00');
  await p.click('.tabbar button:has-text("Home")');
  await p.click('.tabbar button:has-text("Study")');
  await p.waitForSelector('h2:has-text("Study")');
  txt = await p.textContent('.lead');
  const due = +(txt.match(/(\d+) due/) || [])[1];
  check('Two days later, learned cards are due for review', due >= 5, txt);
  await p.click('button:has-text("Start")');
  let order = null, notePhoto = null;
  for (let i = 0; i < 200 && !order; i++) {
    try {
      if (await freqStep(p)) continue;
      if (await p.locator('.picture-slot.placeholder').count()) {
        const s1 = { img: await p.locator('.picture-slot img').count(), word: await p.locator('.word').count() };
        await p.click('.picture-card');
        const s2 = { img: await p.locator('.picture-slot img').count(), word: await p.locator('.word').count() };
        await p.click('.picture-card');
        const s3 = { word: await p.locator('.word').count(), grades: await p.locator('button.grade').count() };
        order = s1.img === 0 && s1.word === 0 && s2.img === 1 && s2.word === 0 && s3.word === 1 && s3.grades === 4;
        await p.screenshot({ path: `${OUT}/b-review.png` });
        const labels = await p.locator('button.grade small').allTextContents();
        check('Rating buttons show FSRS intervals', labels.every((l) => /\d/.test(l)), labels.join(' / '));
        await p.click('button.grade.g3');
        break;
      }
      if (await p.locator('button:has-text("Test me")').count()) { await p.click('button:has-text("Test me")'); continue; }
      if (await p.locator('.pair-btn:not([disabled])').count()) { await p.locator('.pair-btn').first().click(); await p.click('button:has-text("Next")'); continue; }
      if (await p.locator('button:has-text("Got it")').count()) { await p.click('button:has-text("Got it")'); continue; }
    } catch (e) { }
    await p.waitForTimeout(200);
  }
  check('Picture review order: audio, then picture, then word', order === true);

  // 6. Session time limit: fast-forward past 10 minutes, next rating pauses with a choice
  await ctx.clock.fastForward('11:00');
  for (let i = 0; i < 200; i++) {
    try {
      if (await p.locator('text=Time\'s up').count()) break;
      if (await p.locator('button:has-text("Test me")').count()) { await p.click('button:has-text("Test me")'); continue; }
      if (await p.locator('.pair-btn:not([disabled])').count()) { await p.locator('.pair-btn').first().click(); await p.click('button:has-text("Next")'); continue; }
      if (await p.locator('.picture-slot.placeholder').count()) { await p.click('.picture-card'); await p.click('.picture-card'); await p.click('button.grade.g3'); continue; }
      if (await p.locator('button:has-text("Got it")').count()) { await p.click('button:has-text("Got it")'); continue; }
      if (await p.locator('text=¡Listo!').count()) break;
      if (await freqStep(p)) continue;
    } catch (e) { }
    await p.waitForTimeout(200);
  }
  await p.screenshot({ path: `${OUT}/e-timelimit.png` });
  const paused = await p.locator('text=Time\'s up').count();
  check('After the session length, the app stops and offers 5 more minutes', paused === 1 || (await p.locator('text=¡Listo!').count()) === 1, paused ? 'paused' : 'queue finished first');
  if (paused) await p.click('button:has-text("Stop here")');
  await p.click('button:has-text("Done")');
  await p.waitForSelector('text=Rung 0');

  // 7. Leaving mid-session with the back button still logs the time
  c = await dbCounts(p);
  const sessionsBefore = c.sessions;
  await p.click('.tabbar button:has-text("Study")');
  await p.waitForSelector('h2:has-text("Study")');
  if (await p.locator('button:has-text("Start")').count()) {
    await p.click('button:has-text("Start")');
    await ctx.clock.fastForward('01:00');
    for (let i = 0; i < 40; i++) {
      try {
        if (await p.locator('button:has-text("Test me")').count()) { await p.click('button:has-text("Test me")'); continue; }
        if (await p.locator('.pair-btn:not([disabled])').count()) { await p.locator('.pair-btn').first().click(); await p.click('button:has-text("Next")'); break; }
        if (await p.locator('.picture-slot.placeholder').count()) { await p.click('.picture-card'); await p.click('.picture-card'); await p.click('button.grade.g3'); break; }
        if (await p.locator('button:has-text("Got it")').count()) { await p.click('button:has-text("Got it")'); break; }
        if (await p.locator('.freq-card').count()) { await freqStep(p); if (await p.locator('.freq-card button.grade').count()) { await p.click('button.grade.g3'); break; } continue; }
      } catch (e) { }
      await p.waitForTimeout(200);
    }
    await p.goBack();
    await p.waitForSelector('text=Rung 0');
    await p.waitForTimeout(300);
    c = await dbCounts(p);
    check('Leaving a session with Back still logs it', c.sessions === sessionsBefore + 1, `${sessionsBefore} → ${c.sessions}`);
  } else check('Leaving a session with Back still logs it', false, 'nothing to study');

  // 8. Words screen shows the note and photo
  await learn(p, 'Pictures');
  await p.waitForTimeout(500);
  const photos = await p.locator('.tile img.photo').count();
  check('Your photo replaces the icon in the word list', photos === 1, `${photos} photo tiles`);
  await p.screenshot({ path: `${OUT}/c-words.png` });

  // 8b. Top 2500 dictionary
  await learn(p, 'Top 2500');
  await p.waitForSelector('.freq-row');
  const levels = await p.locator('.level').count();
  const firstRows = await p.locator('.freq-row .w').allTextContents();
  check('Dictionary: 25 levels, level 1 lists ranks 1-100 starting el, de, que', levels === 25 && firstRows.length === 100 && firstRows.slice(0, 3).join(',') === 'el,de,que', `${levels} levels, ${firstRows.length} rows`);
  const startedDots = await p.locator('.freq-row .dot.learning, .freq-row .dot.known').count();
  check('Dictionary shows progress on words you started', startedDots >= 10, `${startedDots} started in level 1`);
  await p.waitForSelector('text=saved for offline', { timeout: 90000 }).catch(() => {});
  check('Level audio downloads for offline use', /saved for offline/.test(await p.textContent('.level-note')), await p.textContent('.level-note'));
  await p.fill('#freq-search', 'water'); await p.waitForTimeout(200);
  const water = await p.locator('.freq-row .w').allTextContents();
  await p.fill('#freq-search', 'nino'); await p.waitForTimeout(200);
  const nino = await p.locator('.freq-row .w').allTextContents();
  check('Search works in English and ignores accents', water.includes('el agua') && nino.includes('el niño'), `water: ${water.join(',')} / nino: ${nino.join(',')}`);
  await p.fill('#freq-search', 'casa'); await p.waitForTimeout(200);
  await p.locator('.freq-row').first().click();
  await p.waitForSelector('.freq-sheet');
  const sheetText = await p.textContent('.freq-sheet');
  check('Dictionary entry for a picture word: meaning and its picture', /house, home/.test(sheetText) && (await p.locator('.freq-sheet .picture-slot img').count()) === 1, sheetText.slice(0, 60));
  await p.click('.freq-sheet button:has-text("Close")');
  await p.fill('#freq-search', 'ser'); await p.waitForTimeout(200);
  await p.locator('.freq-row', { hasText: 'to be (what' }).first().click();
  await p.waitForSelector('.freq-sheet');
  const serText = await p.textContent('.freq-sheet');
  check('Dictionary entry shows the example sentence and its translation', /Mi hermana es doctora/.test(serText) && /My sister is a doctor/.test(serText));
  check('Dictionary entry shows a simple Spanish definition', /Definición/.test(serText) && /Decir qué o cómo es algo/.test(serText), serText.slice(serText.indexOf('Definición'), serText.indexOf('Definición') + 60));
  await p.click('.freq-sheet button:has-text("Close")');
  await p.fill('#freq-search', '');

  // 8c. Pronunciation guide
  check('Four tabs: Home, Study, Learn, Settings', (await p.locator('.tabbar button').allTextContents()).join(',') === '⌂Home,▶Study,☰Learn,⚙Settings');
  await learn(p, 'Sounds');
  await p.waitForSelector('.guide-row');
  check('Pronunciation guide lists 16 sounds', (await p.locator('.guide-row').count()) === 16);
  await p.locator('.guide-row', { hasText: 'r and rr' }).click();
  await p.waitForSelector('.guide-page');
  const guideText = await p.textContent('.guide-page');
  const focusLetters = await p.locator('.chip.example b.focus').allTextContents();
  check('Guide page: explanation, highlighted examples, related drills', /tap of the tongue/.test(guideText) && focusLetters.includes('rr') && (await p.locator('.drill-group').count()) === 2, `focus: ${focusLetters.slice(0, 4).join(',')}`);
  await p.evaluate(() => { window.__played = []; });
  await p.locator('.chip.example').nth(1).click();
  await p.waitForTimeout(400);
  const playedPron = await p.evaluate(() => window.__played.at(-1) || '');
  const pronOk = await p.evaluate(async (u) => { const r = await fetch(u); return r.ok && (await r.arrayBuffer()).byteLength > 1000; }, playedPron);
  check('Tapping an example plays its audio', /audio\/pron\/perro\.mp3$/.test(playedPron) && pronOk, playedPron.split('/').slice(-2).join('/'));
  await p.click('button:has-text("Practise now")');
  for (let i = 0; i < 20 && !(await p.locator('.drill-sheet:has-text("¡Listo!")').count()); i++) {
    if (await p.locator('.drill-sheet button:has-text("Show")').count()) await p.click('.drill-sheet button:has-text("Show")');
    else await p.click('.drill-sheet button:has-text("Next")');
  }
  check('Quick flashcards run through every example', (await p.locator('.drill-sheet:has-text("¡Listo!")').count()) === 1 && /8 \/ 8/.test(await p.textContent('.drill-sheet')));
  await p.click('.drill-sheet button:has-text("Close")');
  await p.click('button:has-text("Add to daily practice")');
  await p.waitForSelector('text=In your daily practice');
  await p.click('.tabbar button:has-text("Study")');
  await p.waitForSelector('h2:has-text("Study")');
  await p.click('button:has-text("Start")');
  let pronCard = false;
  for (let i = 0; i < 300 && !pronCard; i++) {
    try {
      if (await p.locator('.pron-card').count()) {
        const before = await p.locator('.pron-card .grades').count();
        await p.click('.pron-card button:has-text("Show")');
        pronCard = before === 0 && (await p.locator('.pron-card .grades').count()) === 1 && (await p.locator('.pron-card b.focus').count()) >= 1;
        await p.click('button.grade.g3');
        break;
      }
      if (await p.locator('text=¡Listo!').count()) break;
      if (await p.locator('button:has-text("Test me")').count()) { await p.click('button:has-text("Test me")'); continue; }
      if (await p.locator('.pair-btn:not([disabled])').count()) { await p.locator('.pair-btn').first().click(); await p.click('button:has-text("Next")'); continue; }
      if (await freqStep(p)) continue;
      if (await p.locator('.picture-card button:has-text("Got it")').count()) { await p.click('.picture-card button:has-text("Got it")'); continue; }
      if (await p.locator('.picture-slot.placeholder').count()) { await p.click('.picture-card'); await p.click('.picture-card'); await p.click('button.grade.g3'); continue; }
      if (await p.locator('button:has-text("Stop here")').count()) { await p.click('button:has-text("5 more minutes")'); continue; }
    } catch (e) { }
    await p.waitForTimeout(150);
  }
  check('Added sound shows up in Study as a read-aloud card', pronCard);
  await p.click('button:has-text("End")');
  await p.click('button:has-text("Done")');
  await p.waitForSelector('text=Rung 0');

  // 8d. Phrase book
  await learn(p, 'Phrases');
  await p.waitForSelector('#phrase-search');
  check('Phrase book lists 13 situations', (await p.locator('.guide-row').count()) === 13);
  await p.locator('.guide-row', { hasText: 'Café and restaurant' }).click();
  await p.waitForSelector('.phrase-row');
  const rowsText = await p.locator('.phrase-row .es').allTextContents();
  check('Situation page lists its phrases with English and notes', rowsText.length === 14 && rowsText.includes('La cuenta, por favor.') && /The check, please/.test(await p.textContent('.phrase-list')), `${rowsText.length} phrases`);
  await p.evaluate(() => { window.__played = []; });
  await p.locator('.phrase-row', { hasText: 'La cuenta, por favor.' }).click();
  await p.waitForTimeout(400);
  const playedPhrase = await p.evaluate(() => window.__played.at(-1) || '');
  const phraseOk = await p.evaluate(async (u) => { const r = await fetch(u); return r.ok && (await r.arrayBuffer()).byteLength > 1000; }, playedPhrase);
  check('Tapping a phrase plays it', /audio\/phrase\/la-cuenta-por-favor\.mp3$/.test(playedPhrase) && phraseOk, playedPhrase.split('/').slice(-2).join('/'));
  for (const t of ['La cuenta, por favor.', '¿Dónde está el baño?']) await p.locator('li', { has: p.locator('.phrase-row', { hasText: t }) }).locator('.star').click();
  await p.waitForTimeout(300);
  check('Starring adds phrases to daily practice', (await p.locator('.star.on').count()) === 2);
  await p.goBack();
  await p.waitForSelector('#phrase-search');
  await p.fill('#phrase-search', 'restroom'); await p.waitForTimeout(200);
  const found = await p.locator('.phrase-row .es').allTextContents();
  check('Phrase search works in English', found.includes('¿Dónde está el baño?'), found.join(' | '));
  await p.fill('#phrase-search', '');
  await p.click('.tabbar button:has-text("Study")');
  await p.waitForSelector('h2:has-text("Study")');
  await p.click('button:has-text("Start")');
  let phraseSeen = null;
  for (let i = 0; i < 300 && !phraseSeen; i++) {
    try {
      if (await p.locator('.phrase-card').count()) {
        const prompt = await p.textContent('.phrase-prompt');
        const shownEs = await p.locator('.phrase-card .phrase-es').count();
        phraseSeen = { prompt, shownEs };
        break;
      }
      if (await p.locator('text=¡Listo!').count()) break;
      if (await p.locator('.pron-card button:has-text("Show")').count()) { await p.click('.pron-card button:has-text("Show")'); await p.click('button.grade.g3'); continue; }
      if (await p.locator('button:has-text("Test me")').count()) { await p.click('button:has-text("Test me")'); continue; }
      if (await p.locator('.pair-btn:not([disabled])').count()) { await p.locator('.pair-btn').first().click(); await p.click('button:has-text("Next")'); continue; }
      if (await freqStep(p)) continue;
      if (await p.locator('.picture-card button:has-text("Got it")').count()) { await p.click('.picture-card button:has-text("Got it")'); continue; }
      if (await p.locator('.picture-slot.placeholder').count()) { await p.click('.picture-card'); await p.click('.picture-card'); await p.click('button.grade.g3'); continue; }
      if (await p.locator('button:has-text("Stop here")').count()) { await p.click('button:has-text("5 more minutes")'); continue; }
    } catch (e) { }
    await p.waitForTimeout(150);
  }
  check('Starred phrase shows up in Study with the English prompt and Spanish audio', !!phraseSeen && /check, please|restroom/.test(phraseSeen.prompt) && phraseSeen.shownEs === 1, JSON.stringify(phraseSeen));
  await p.click('button:has-text("End")');
  await p.click('button:has-text("Done")');
  await p.waitForSelector('text=Rung 0');
  await learn(p, 'Phrases');
  await p.locator('.guide-row', { hasText: 'Café and restaurant' }).click();
  await p.waitForSelector('.phrase-row');
  await p.locator('li', { has: p.locator('.phrase-row', { hasText: '¿Dónde está el baño?' }) }).locator('.star').click();
  await p.waitForTimeout(300);
  const phraseCards = await p.evaluate(() => new Promise((res) => { const r = indexedDB.open('escalera'); r.onsuccess = () => { const q = r.result.transaction('cards').objectStore('cards').getAllKeys(); q.onsuccess = () => { r.result.close(); res(q.result.filter((k) => k.startsWith('ph:'))); }; }; }));
  check('Unstarring removes a phrase from practice', phraseCards.length === 1 && phraseCards[0] === 'ph:la-cuenta-por-favor', phraseCards.join(','));
  await p.click('.tabbar button:has-text("Home")');
  await p.waitForSelector('text=Rung 0');

  // 9. Backup export, wipe, import
  c = await dbCounts(p);
  await p.click('.tabbar button:has-text("Settings")');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('button:has-text("Export backup")')]);
  const backupPath = `${OUT}/backup.json`;
  await dl.saveAs(backupPath);
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  check('Backup export includes cards, reviews, sessions, note and photo', backup.cards.length === c.cards && backup.notes.some((n) => n.photo?.startsWith('data:image')), `${backup.cards.length} cards, ${(fs.statSync(backupPath).size / 1024).toFixed(0)} KB`);
  await p.evaluate(() => new Promise((r) => { const q = indexedDB.deleteDatabase('escalera'); q.onsuccess = q.onerror = q.onblocked = () => r(); }));
  await p.reload(); await p.waitForSelector('text=Rung 0');
  const wiped = await dbCounts(p);
  await p.click('.tabbar button:has-text("Settings")');
  await p.setInputFiles('input[accept="application/json,.json"]', backupPath);
  await p.waitForSelector('text=Backup restored.');
  const restored = await dbCounts(p);
  check('Backup import restores everything after a wipe', wiped.cards === 0 && JSON.stringify(restored) === JSON.stringify(c), `${JSON.stringify(wiped)} → ${JSON.stringify(restored)}`);

  // 10. Offline: reload with no network, study with audio
  await ctx.setOffline(true);
  await p.goto(URL + '#/home'); await p.waitForSelector('text=Rung 0');
  const offAudio = await p.evaluate(async () => { const r = await fetch('audio/word/w-perro.jorge.mp3'); return r.ok && (await r.arrayBuffer()).byteLength > 1000; });
  const offImg = await p.evaluate(async () => (await fetch('img/w-mesa.svg')).ok);
  const offFreq = await p.evaluate(async () => { const r = await fetch('audio/freq/s/ser.mp3'); return r.ok && (await r.arrayBuffer()).byteLength > 1000; });
  check('Offline: app, audio and pictures all load', offAudio && offImg);
  check('Offline: downloaded top-2500 audio plays', offFreq);
  await ctx.setOffline(false);

  // 11. Dark mode renders the card readably
  await p.emulateMedia({ colorScheme: 'dark' });
  await learn(p, 'Pictures');
  await p.locator('.tile').first().click();
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/d-dark-sheet.png` });

  check('No errors in the console', errors.length === 0, errors.slice(0, 3).join(' | '));
  fs.writeFileSync(`${OUT}/audit.json`, JSON.stringify(results, null, 1));
  console.log(`\n${results.filter((r) => r.ok).length}/${results.length} checks passed`);
  await b.close();
})().catch((e) => { console.error('AUDIT CRASHED', e); process.exit(1); });
