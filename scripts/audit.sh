#!/usr/bin/env bash
# End-to-end audit: builds the app, serves it, and drives every Milestone 1 feature on an emulated Pixel 7.
# Screenshots, the backup file and audit.json land in audit-output/.
set -euo pipefail
OUT=audit-output
mkdir -p "$OUT"
node --experimental-strip-types -e "Promise.all([import('./src/content/rung0.ts'),import('./src/content/a1.ts'),import('./src/content/freq.ts')]).then(([r,a,f])=>{const fs=require('fs');const W=f.parseWords(fs.readFileSync('public/freq/words.tsv','utf8'));const S=f.parseSentences(fs.readFileSync('public/freq/sentences.tsv','utf8'));fs.writeFileSync('$OUT/lists.json',JSON.stringify({rung0:r.rung0Words(),a1:a.WORDS.map(w=>({id:w.id})),freq:W.map(w=>w.id),freqSentences:W.filter(w=>S.has(w.word)).map(w=>w.id)}))})" 2>/dev/null
npx vite build >/dev/null
npx vite preview --port 4173 --strictPort >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER' EXIT
sleep 2
NODE_PATH="${NODE_PATH:-$(npm root -g)}" node scripts/audit.cjs "$OUT" "$OUT/lists.json"
