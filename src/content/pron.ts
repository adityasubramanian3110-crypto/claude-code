// Pronunciation guide for Latin American Spanish: one page per sound or rule.
// Explanations are in English (this is a reference, like the dictionary). Examples mark the
// letters in focus with [brackets]; each example has its own audio clip.

export interface PronPage {
  id: string;
  title: string; // English, for the guide list
  es: string; // Spanish name, shown on practice cards (cards stay English-free)
  ipa: string;
  summary: string; // one line for the list
  body: string[]; // short paragraphs
  examples: string[]; // words or phrases; [brackets] mark the letters in focus
  tip?: string;
  contrasts?: string[]; // related Rung 0 drills (ids in rung0.ts)
}

export const PRON_PAGES: PronPage[] = [
  {
    id: 'vowels',
    title: 'The five vowels',
    es: 'Las vocales',
    ipa: 'a · e · i · o · u',
    summary: 'Five short, pure vowels that never change.',
    body: [
      'Spanish has five vowels, and each one keeps the same short, clean sound wherever it appears. They never glide the way English vowels do ("no" is not "noh-oo"), and they never shrink to "uh" in unstressed syllables: both a\'s in casa sound exactly alike.',
      'a as in "father" · e as in "met" · i as in "machine" · o as in "more" with no w at the end · u as in "rule".',
    ],
    examples: ['p[a]p[á]', 'b[e]b[é]', 's[í]', 's[o]l[o]', 't[ú]', '[a]m[i]g[o]', '[e]sc[ue]l[a]'],
    tip: 'Keep vowels short and crisp, even at the end of a word: "mucho" ends in a clean o.',
    contrasts: ['e-i', 'o-u', 'a-o', 'e-a'],
  },
  {
    id: 'stress',
    title: 'Stress and accent marks',
    es: 'El acento',
    ipa: 'ˈ',
    summary: 'The spelling tells you which syllable to stress.',
    body: [
      'Every word has one stressed syllable, and the spelling tells you which. Words ending in a vowel, n or s stress the next-to-last syllable: casa, hablan, zapatos. All other words stress the last syllable: hablar, ciudad, español.',
      'A written accent marks every exception: café, lápiz, música, también. It also tells apart words that would otherwise look the same: tú (you) and tu (your), sí (yes) and si (if), papá (dad) and papa (potato). In verbs it can change the meaning: hablo (I speak), habló (he spoke).',
    ],
    examples: ['[ca]sa', 'ha[blar]', 'ciu[dad]', 'ca[fé]', '[mú]sica', '[lá]piz', '[pa]pa', 'pa[pá]', '[ha]blo', 'ha[bló]'],
    tip: 'When you learn a new word, notice the stress first. Stressing the wrong syllable confuses listeners more than an imperfect r.',
    contrasts: ['stress'],
  },
  {
    id: 'r',
    title: 'r and rr',
    es: 'La r y la rr',
    ipa: '[ɾ] · [r]',
    summary: 'A quick tap and a rolled trill.',
    body: [
      'A single r between vowels is one quick tap of the tongue behind the top teeth, like the tt in American "butter": pero, cara. Double rr is a trill, several taps in a row: perro, carro. Swapping them changes the word.',
      'A single r is also trilled at the start of a word (rojo, rápido) and after n, l or s (Enrique, alrededor, Israel). At the end of a word or before another consonant it is a tap: hablar, puerta.',
    ],
    examples: ['pe[r]o', 'pe[rr]o', 'ca[r]o', 'ca[rr]o', '[r]ojo', 'En[r]ique', 'habla[r]', 'pue[r]ta'],
    tip: 'No trill yet? Say "butter" quickly and keep the tt tap going: tr-tr-tr. It comes with practice, and a clear tap is understood in the meantime.',
    contrasts: ['r-rr', 'r-l'],
  },
  {
    id: 'ny',
    title: 'ñ',
    es: 'La eñe',
    ipa: '[ɲ]',
    summary: 'Like the ny in "canyon".',
    body: [
      'ñ is an n made with the middle of the tongue pressed against the roof of the mouth, like the ny in "canyon". It is a separate letter, not a decoration: caña (cane) and cana (gray hair) are different words.',
    ],
    examples: ['a[ñ]o', 'ni[ñ]o', 'ma[ñ]ana', 'espa[ñ]ol', 'pi[ñ]a', 'se[ñ]or'],
    contrasts: ['n-ny'],
  },
  {
    id: 'h-ch',
    title: 'Silent h, and ch',
    es: 'La h y la ch',
    ipa: '— · [tʃ]',
    summary: 'h is never pronounced; ch is as in "church".',
    body: [
      'h is always silent: hola sounds just like ola (wave), and hay like ay. Start the word with its vowel.',
      'ch is its own sound, as in "church": chico, mucho, noche.',
    ],
    examples: ['[h]ola', '[h]ay', 'a[h]ora', '[h]ermano', '[ch]ico', 'mu[ch]o', 'no[ch]e'],
  },
  {
    id: 'll-y',
    title: 'll and y',
    es: 'La ll y la y',
    ipa: '[ʝ] · [ʃ]',
    summary: 'The same sound, close to the y in "yes".',
    body: [
      'In almost all of Latin America ll and y sound the same, like the y in "yes" with a little more friction: calle, llave, yo, playa.',
      'In Argentina and Uruguay both sound like sh ("cashe", "sho"), so expect that from those speakers. On its own, y ("and") is the vowel i.',
    ],
    examples: ['ca[ll]e', '[ll]ave', '[ll]uvia', '[y]o', 'pla[y]a', 'a[y]er'],
  },
  {
    id: 'b-v',
    title: 'b and v',
    es: 'La b y la v',
    ipa: '[b] · [β]',
    summary: 'Two letters, one sound.',
    body: [
      'b and v are the same sound in Spanish; spelling is the only difference. Never use the English v with teeth on the lip.',
      'At the start of a phrase or after m or n it is a full b: vamos, beso, también, invierno. Between vowels the lips barely touch, giving a soft b: uva, saber, la vaca.',
    ],
    examples: ['[v]amos', '[b]eso', 'tam[b]ién', 'in[v]ierno', 'u[v]a', 'sa[b]er', 'la [v]aca'],
    contrasts: ['b-p'],
  },
  {
    id: 'd',
    title: 'Soft d',
    es: 'La d suave',
    ipa: '[d] · [ð]',
    summary: 'Hard at the start, like "th" between vowels.',
    body: [
      'At the start of a phrase, or after n or l, d is like English d with the tongue against the back of the top teeth: dos, donde, falda.',
      'Between vowels it softens to the th of "this": nada, cada, todo. At the end of a word it is very light, almost silent: ciudad, usted, verdad.',
    ],
    examples: ['[d]os', '[d]ía', 'fal[d]a', 'na[d]a', 'ca[d]a', 'to[d]o', 'ciuda[d]', 'uste[d]'],
    contrasts: ['d-t'],
  },
  {
    id: 'ptk',
    title: 'p, t, k without a puff',
    es: 'La p, la t y la k',
    ipa: '[p] · [t] · [k]',
    summary: 'No burst of air, unlike English.',
    body: [
      'English p, t and k come with a small puff of air ("pin", "top"). Spanish ones have none, like the p in "spin". Hold your hand in front of your mouth: you should feel almost nothing.',
      'Spanish t is also made with the tongue on the back of the top teeth, not on the ridge behind them.',
    ],
    examples: ['[p]apá', '[p]ero', '[t]ú', '[t]odo', '[c]asa', '[qu]ién'],
    contrasts: ['b-p', 'd-t', 'g-k'],
  },
  {
    id: 'c-z',
    title: 'c, qu and z',
    es: 'La c, la qu y la z',
    ipa: '[k] · [s]',
    summary: 'c is k or s; z is always s.',
    body: [
      'c before a, o, u is a k sound: casa, cosa, cuna. Before e or i it is an s in Latin America: cena, cine. (Much of Spain says th instead.)',
      'To get a k sound before e or i, Spanish writes qu with a silent u: queso, quién. z is always an s in Latin America: zapato, azul, luz. So casa (house) and caza (hunt) sound the same.',
    ],
    examples: ['[c]asa', '[c]ena', '[c]ine', '[qu]eso', '[qu]ién', '[z]apato', 'a[z]ul', 'lu[z]'],
  },
  {
    id: 'g',
    title: 'Hard and soft g',
    es: 'La g',
    ipa: '[g] · [ɣ]',
    summary: 'g as in "go", with a silent u before e and i.',
    body: [
      'g before a, o, u or a consonant is a hard g, as in "go": gato, gol, grande. Between vowels it softens to a light, breathy g: agua, amigo.',
      'To keep the hard g before e or i, Spanish adds a silent u: guerra, guitarra. If that u is pronounced, it gets two dots: pingüino, vergüenza.',
    ],
    examples: ['[g]ato', '[g]rande', 'a[g]ua', 'ami[g]o', '[gu]erra', '[gu]itarra', 'pin[gü]ino'],
    contrasts: ['g-k'],
  },
  {
    id: 'j',
    title: 'j, and g before e or i',
    es: 'La jota',
    ipa: '[x] · [h]',
    summary: 'A breathy sound, close to h in Mexico.',
    body: [
      'j is a breathy sound from the back of the mouth. In Mexico and most of Latin America it is soft, close to the h in "hello"; Caribbean speakers make it even lighter.',
      'g before e or i makes the same sound: gente, gigante. So does x in México and Oaxaca.',
    ],
    examples: ['[j]ugo', '[j]ueves', 'o[j]o', '[g]ente', '[g]igante', 'Mé[x]ico'],
    contrasts: ['j-g'],
  },
  {
    id: 'x',
    title: 'x',
    es: 'La equis',
    ipa: '[ks] · [x] · [s]',
    summary: 'Usually ks, but j or s in some Mexican names.',
    body: [
      'x is usually ks: taxi, examen, éxito.',
      'In Mexican names that come from Nahuatl it can sound like j (México, Oaxaca, Texas) or s (Xochimilco). Learn those names one by one.',
    ],
    examples: ['ta[x]i', 'e[x]amen', 'é[x]ito', 'Mé[x]ico', 'Oa[x]aca', '[X]ochimilco'],
  },
  {
    id: 'diphthongs',
    title: 'Vowel pairs',
    es: 'Los diptongos',
    ipa: 'ie · ue · ai · au',
    summary: 'i and u blend with the vowel next to them.',
    body: [
      'i and u join a neighbouring vowel into one syllable: bueno (bue-no), tiempo, aire, ciudad.',
      'A written accent on í or ú breaks the pair into two syllables: día (dí-a), país (pa-ís), río (rí-o). Two of a, e, o side by side are separate syllables: le-o, a-e-ro-puer-to.',
    ],
    examples: ['b[ue]no', 't[ie]mpo', '[ai]re', 'c[iu]dad', 'd[ía]', 'pa[ís]', 'r[ío]'],
  },
  {
    id: 'linking',
    title: 'Linking words',
    es: 'El enlace',
    ipa: '‿',
    summary: 'Words run together into one smooth chain.',
    body: [
      'Spanish is spoken as a smooth chain, not word by word. A final consonant joins the vowel that starts the next word: los otros sounds like "lo-so-tros".',
      'Vowels meeting across words merge into one syllable: ¿Qué es eso? sounds like "quees-eso". Practising whole phrases, not single words, is the quickest way to sound natural.',
    ],
    examples: ['los otros', '¿Qué es eso?', 'mi amigo', '¿Cómo estás?', 'Va a ir.', 'en el aeropuerto'],
  },
  {
    id: 'intonation',
    title: 'Questions and intonation',
    es: 'La entonación',
    ipa: '↗ · ↘',
    summary: 'Yes/no questions rise; question-word questions fall.',
    body: [
      'Statements fall at the end. Yes/no questions rise: ¿Tienes hambre? is the same words as Tienes hambre, only the melody changes.',
      'Questions that start with a question word (qué, dónde, cómo, cuándo) usually fall at the end, like statements: ¿Dónde vives?',
    ],
    examples: ['Tienes hambre.', '¿Tienes hambre?', '¿Dónde vives?', '¿Vienes mañana?', '¡Qué bonito!'],
  },
];

export const PRON_BY_ID = new Map(PRON_PAGES.map((p) => [p.id, p]));

/** Text without the focus brackets, as spoken. */
export const plain = (example: string) => example.replace(/[[\]]/g, '');

/** Split an example into [text, isFocus] runs for highlighting. */
export function focusRuns(example: string): [string, boolean][] {
  return example.split(/(\[[^\]]*\])/).filter(Boolean).map((r) => (r.startsWith('[') ? [r.slice(1, -1), true] : [r, false]));
}
