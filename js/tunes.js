// The recordings, and where each of them is played. All of them are free of rights: CC0, or in the public domain. Nobody has to be named, and videos of the game may use them.
// f: the file in music/. n: what it is called. of: who wrote it. by: who plays. src: where it comes from (see credits in panels.js). g: evens out how loud the recordings are.
// v: the hand on the volume, one letter for every ten seconds: m leaves it alone, each letter after it lifts by one decibel, each before it lowers by one. Both are measured with labmusic.js.
import { clamp } from './core.js';

const CH = 'Fr\u00e9d\u00e9ric Chopin', SCH = 'Franz Schubert', ME = 'Felix Mendelssohn', MO = 'Wolfgang Amadeus Mozart', BE = 'Ludwig van Beethoven', GR = 'Edvard Grieg', DV = 'Anton\u00edn Dvo\u0159\u00e1k', BO = 'Alexander Borodin', HA = 'Joseph Haydn', BA = 'Johann Sebastian Bach';
const CN = 'the Czech National Symphony Orchestra', MQ = 'the Musopen String Quartet', PP = 'Paul Pitman', KI = 'Kimiko Ishizaka';
const c = (f, n, g, v) => ({ f: 'chopin-' + f, n, of: CH, src: 'c', lic: 'CC0', g, v }), k = (f, of, n, by, g, v) => ({ f, n, of, by, src: 'k', lic: 'PD', g, v }), b = (f, n, g, v) => ({ f: 'bach-goldberg-' + f, n, of: BA, by: KI, src: 'g', lic: 'CC0', g, v });
const mu = (f, n, lic, g, v) => ({ f: 'mussorgsky-' + f, n, of: 'Modest Mussorgsky', by: 'the Skidmore College Orchestra', src: 'w', lic, g, v });
export const TRACKS = {
  waltza: { f: 'chopin-waltz-a-minor', n: 'Waltz in A minor, B. 150', of: CH, by: 'Aya Higuchi', src: 'w', lic: 'CC0', g: 1.19, v: 'onmnnmlmlonmpp' },
  waltzb: { f: 'chopin-waltz-b-minor', n: 'Waltz in B minor, Op. 69 No. 2', of: CH, by: 'Olga Gurevich', src: 'w', lic: 'CC0', g: 1.57, v: 'onoomlnnmlnnmlllnnmlnn' },
  waltz69: c('waltz-69-1', 'Waltz in A flat major, Op. 69 No. 1', 1.7, 'nmnmnmnmmmlmmmooolnmlplmm'),
  waltz64: c('waltz-64-2', 'Waltz in C sharp minor, Op. 64 No. 2', 1.19, 'plnmolmnmnmmmnmnkomplnn'),
  noct9: c('nocturne-9-2', 'Nocturne in E flat major, Op. 9 No. 2', 1.21, 'nmomoonmnlmonmnmmooopmimqrqq'),
  noct72: c('nocturne-72-1', 'Nocturne in E minor, Op. 72 No. 1', 1.85, 'qpponmonmprpmmmkkjllmmonmpqq'),
  noct272: c('nocturne-27-2', 'Nocturne in D flat major, Op. 27 No. 2', 1.04, 'ppqoonmmnmpsqppmkkkklnpopkjlpppspqrrqq'),
  noct271: c('nocturne-27-1', 'Nocturne in C sharp minor, Op. 27 No. 1', 3.2, 'qqqpqoopqonoppmjjkmkknmkppnnpopqqsqq'),
  noct48: c('nocturne-48-1', 'Nocturne in C minor, Op. 48 No. 1', 1.23, 'urrqqrrrqnorrpqqopqnmkkjlmmmmmkkklmqqq'),
  rain: c('prelude-15', 'Prelude in D flat major, Op. 28 No. 15', 1.1, 'rrnpnpspsppmjnqqljmnnqllrssqqq'),
  satie: { f: 'satie-gymnopedie-1', n: 'Gymnop\u00e9die No. 1', of: 'Erik Satie', by: 'Robin Alciatore', src: 'w', lic: 'PD', g: 2.15, v: 'qmpnollkoqnnmnmmloo' },
  aria: b('aria', 'Goldberg Variations, Aria', 2.4, 'plnmlnmrmomomonlmmnmllonnnnmll'),
  gold13: b('13', 'Goldberg Variations, Variation 13', 1.9, 'nnmomlppnomlmmmmllnmnmmmmm'),
  gold25: b('25', 'Goldberg Variations, Variation 25', 2.26, 'pqqonmonqmommqrrponmnnomommpnolplnooolmkjpoompklonnmljjj'),
  morning: k('grieg-morning', GR, 'Morning, from Peer Gynt', CN, 1.07, 'rqqpmkklmlllponpqqqrsqn'),
  aase: k('grieg-aases-death', GR, '\u00c5se\u2019s Death, from Peer Gynt', CN, 2.25, 'qotrolmomlkkkmtssrtspsoruvqq'),
  king: k('grieg-mountain-king', GR, 'In the Hall of the Mountain King, from Peer Gynt', CN, .68, 'utrmlmmmm'),
  sch664: k('schubert-d664-andante', SCH, 'Sonata in A major, D. 664, Andante', PP, 1.24, 'onnmlnomnmpomlljoonmknnllmonqq'),
  sch784a: k('schubert-d784-allegro', SCH, 'Sonata in A minor, D. 784, Allegro giusto', PP, .61, 'trqnnlklplnqpqmopsrlkjkolppporrqnnlkklsqppnmortpmnsqq'),
  sch784b: k('schubert-d784-andante', SCH, 'Sonata in A minor, D. 784, Andante', PP, .9, 'poonpqmkimomnmoponnnoqq'),
  sch958: k('schubert-d958-adagio', SCH, 'Sonata in C minor, D. 958, Adagio', PP, 1.51, 'qporqrqqnomnklllnmoopqrqqlkilnnlmkloooorqrtmpqq'),
  lark1: k('haydn-lark-allegro', HA, 'String Quartet in D major, \u201cThe Lark\u201d, Allegro moderato', MQ, 1.3, 'ppoknklnnppolnllnnnnlmmmmpollmmoolmmoo'),
  lark3: k('haydn-lark-menuetto', HA, 'String Quartet in D major, \u201cThe Lark\u201d, Menuetto', MQ, 1.65, 'mmmmnlmmmmnnpnnnmlmnmmm'),
  scherzo: k('beethoven-quartet-scherzo', BE, 'String Quartet in B flat major, Op. 18 No. 6, Scherzo', MQ, 1.23, 'ommnlmmmlmonnmlmmmlnpnnnll'),
  amer3: k('dvorak-american-vivace', DV, '\u201cAmerican\u201d String Quartet, Molto vivace', MQ, 1.39, 'momlpolnlnnkmlpmlolnnolnn'),
  amer4: k('dvorak-american-finale', DV, '\u201cAmerican\u201d String Quartet, Finale', MQ, 1.18, 'pnpmmoonolnloosonponomnplnnnomljkkkk'),
  notturno: k('borodin-notturno', BO, 'String Quartet No. 2, Notturno', MQ, 1.08, 'nnopnmopnmnnmmomlllkjnmommmmjknpmkononlnlmnmmnpnnnoonnn'),
  steppes: k('borodin-steppes', BO, 'In the Steppes of Central Asia', CN, 1.47, 'vvwusrsssstrqtpqonliikmpooooopqoolllpqrpsrtuqq'),
  flute: k('mozart-magic-flute', MO, 'The Magic Flute, Overture', CN, .57, 'loqusrwtsmmmoqmonlmnptnmrttsmmllqommmlmll'),
  figaro: k('mozart-figaro', MO, 'The Marriage of Figaro, Overture', CN, .69, 'pnmlmpmnrpmpnmqmmrqqlllkk'),
  forty: k('mozart-40-finale', MO, 'Symphony No. 40 in G minor, Finale', CN, 1.05, 'nnnmmlnsqnnmppmmmmmnmmnspmnll'),
  hebrides: k('mendelssohn-hebrides', ME, 'The Hebrides, \u201cFingal\u2019s Cave\u201d', CN, 1.17, 'tnqnlmpppllspqqrpqsnjkkkmqprrqprqttnpmlsqmlkkmrqppsvuttsspmllmmllkloo'),
  storm1: k('mendelssohn-quartet-80-1', ME, 'String Quartet in F minor, Op. 80, Allegro vivace assai', MQ, 1.1, 'omnmomlmnnlmnopnlmoollklnnnmnmnmmmnooopnlklllll'),
  storm2: k('mendelssohn-quartet-80-2', ME, 'String Quartet in F minor, Op. 80, Allegro assai', MQ, .94, 'mmmmkmnpmklpopoomonplmmknoronn'),
  storm3: k('mendelssohn-quartet-80-3', ME, 'String Quartet in F minor, Op. 80, Adagio', MQ, 1.01, 'oonnmopqponmmmmomlnnomllmnkkmjmpmkknnnnllmppnooqq'),
  coriolan: k('beethoven-coriolan', BE, 'Coriolan Overture', CN, .9, 'noppnklosnnqnkmnplousponmnlopnoqnklmpotonllmnrvvqq'),
  egmont: k('beethoven-egmont', BE, 'Egmont Overture', CN, .76, 'splmmopmnoqrrqqssqmmomnpmmnrovumklnklllll'),
  brahms: k('brahms-symphony-1', 'Johannes Brahms', 'Symphony No. 1 in C minor, first movement', CN, 1.63, 'klllsrtqovqklntvxmmmnlnmllprqrnrqrrtnmlllnqpqpmmmllnrsusrolkkkklmmmrrsppqrusommlmlqoptoqmnn'),
  // the dark ones: for the cases, the locked house, and the level without a name
  bald: mu('bald-mountain', 'Night on Bald Mountain', 'PD', 1.06, 'qolnnpnlonuvtmoomlrplmpsrspolmnnqlnlklplllllrollljxywvuvxwuvstwwtvwxuttyuu'), gnomus: mu('gnomus', 'Gnomus, from Pictures at an Exhibition', 'CC0', 1.6, 'slmsnpoonommnqtni'), castle: mu('old-castle', 'The Old Castle, from Pictures at an Exhibition', 'CC0', 9, 'opnnonnonnllnomkmlpmklloolonn'), catacombs: mu('catacombs', 'Catacombs, from Pictures at an Exhibition', 'CC0', 1.8, 'pnmtmmqokpqq'), mortuis: mu('cum-mortuis', 'With the Dead in a Dead Language, from Pictures at an Exhibition', 'CC0', 12, 'pnmommllmnll'), baba: mu('baba-yaga', 'The Hut of Baba Yaga, from Pictures at an Exhibition', 'CC0', 1.41, 'nnlmmplxyyxttwpolmmnrn'),
  sch959: k('schubert-d959-andantino', SCH, 'Sonata in A major, D. 959, Andantino', PP, .65, 'rqrqqrporrqqprrporrpmmnlllkijinmqoprspqqqqppnqqqlprqqtt'), diss: k('mozart-dissonance-1', MO, 'String Quartet No. 19, \u201cDissonance\u201d, first movement', MQ, 1, 'slpnpomlopnrnmnlnmnmmmlmnlomlmlmlmnnkmnnmnmmlomokkqq'), malin: k('beethoven-malinconia', BE, 'String Quartet No. 6, \u201cLa Malinconia\u201d', MQ, 1.4, 'qqvtqqpqlmrpqplkmooollnmnlmmmmmnmkknrnnonolllnnokk'), pathet: k('tchaikovsky-pathetique-4', 'Pyotr Tchaikovsky', 'Symphony No. 6, \u201cPath\u00e9tique\u201d, last movement', CN, 1.8, 'qqspnqtrpstrptuxqopqmmlmmljkmopqpsupoqookjkjjmnrtstxpoorrrtrss'),
  vltava: k('smetana-vltava', 'Bed\u0159ich Smetana', 'The Moldau, from My Country', CN, .49, 'yyxwvvqpqomnponnnmmmmptprpmprrtxwuwtuttttsrsrrroloponnmllkkkkkolklkkmllkmpuypp'), scottish: k('mendelssohn-scottish-adagio', ME, 'Symphony No. 3, \u201cScottish\u201d, Adagio', CN, 1.36, 'rpqusruponrrrppkjkooonqolkmorppponqprpnjjjlpmnmonmprttmsrr'), easter: k('rimsky-russian-easter', 'Nikolai Rimsky-Korsakov', 'Russian Easter Festival Overture', CN, .77, 'utttvwwuuxsqqrtvwwvtuutwwqoqspllnlmmmlqnvrlosmmsvvvvvwwqqmlmomllnmmmnlrpqvyvmlnonnmnvmmkllkkkk'), tragic: k('brahms-tragic', 'Johannes Brahms', 'Tragic Overture', CN, 1.19, 'nmkllmmoomkmsqqqpnooonllllllmmlllmpportrprqqsssrqnpsqrrtsrrqoomlllmlmmmnlkllkntnpll'),
  anitra: k('grieg-anitra', GR, 'Anitra\u2019s Dance, from Peer Gynt', CN, 4.15, 'qpomolmpqpkmlnlmorokmmmm'), suk: k('suk-meditation', 'Josef Suk', 'Meditation on an Old Czech Hymn', CN, .87, 'rrpqomoqroopmmmnpqoppsrnonkkljkklllnopqss'), dumka: k('dvorak-dumka', DV, 'String Quartet No. 10, Dumka', MQ, 1.11, 'onmnmponmpkolnokpnmnnmlmmlmknonnolmnnlnlmmnmnoo'), romanza: k('dvorak-romanza', DV, 'String Quartet No. 10, Romanza', MQ, 1.29, 'pnmnonlnolomlonkknmnnmokmlpmonmnnlnpp'),
  boroA: k('borodin-quartet1-andante', BO, 'String Quartet No. 1, Andante con moto', MQ, 1.02, 'ppnnmmomloomlmomlnopomllnomlmlnonpnkooonokjlmkomnooo'), boroS: k('borodin-quartet1-scherzo', BO, 'String Quartet No. 1, Scherzo', MQ, 1.36, 'omnlmnmmmlnn'), moz421: k('mozart-k421-andante', MO, 'String Quartet No. 15 in D minor, Andante', MQ, 1.46, 'nmmnlnnonmmpnmnmoomnnlnoomlmmnoo'), storm4: k('mendelssohn-quartet-80-4', ME, 'String Quartet in F minor, Op. 80, Finale', MQ, .67, 'mmmpmnnmoqmmpmllprppqnlnnmpmollmmkmlkk'),
};
// Places first, then the fights: in the mines, in the old halls, and one for each of those who are in charge down there
export const PLAY = {
  title: ['morning'], city: ['waltza', 'waltz69'], night: ['noct9', 'noct72', 'noct272'], craft: ['aria', 'waltzb', 'satie', 'waltz64', 'sch664'], garden: ['lark1'], auction: ['figaro'],
  infirmary: ['lark1'], teahouse: ['waltz64', 'satie'], lamproom: ['noct72'], assay: ['aria', 'lark3'], guildhall: ['lark3', 'gold13'], chapel: ['aria'], wedding: ['notturno'], wedding2: ['morning'], wedding3: ['noct9'], feast: ['waltz69', 'amer3', 'waltza'], smithy: ['scherzo'], engine: ['amer4'], cellar: ['amer4'], sawshed: ['amer4'], tavern: ['amer3', 'dumka'], commons: ['waltz69'], library: ['gold13'], museum: ['notturno'], theatre: ['flute'], council: ['lark3'], clocks: ['sch664'], tower: ['gold25'],
  mine: ['steppes', 'rain', 'sch784b'], deep: ['hebrides', 'noct271'], under: ['sch958', 'noct48'], count: ['gold25'], choir: ['aase'], forge: ['sch784a'], below: ['storm3'],
  lv12: ['boroA', 'steppes'], lv13: ['anitra', 'steppes', 'rain'], lv14: ['storm4', 'sch958'], lv18: ['suk', 'morning'], lv21: ['boroS', 'hebrides'], lv22: ['vltava', 'sch784b'], lv23: ['noct271', 'sch959'], lv24: ['scottish', 'steppes'], lv25: ['aase', 'sch784b'], // some of the mine levels have their own
  dunbook: ['moz421', 'gold13', 'satie', 'lark3'], dunwater: ['vltava', 'notturno', 'gold13'], dunhall: ['scottish', 'amer3', 'lark3', 'waltz69'], dunvault: ['gold13', 'satie'], dundark: ['aase', 'gold25'], dunfree: ['easter', 'romanza', 'lark3', 'gold13'], dun: ['romanza', 'gold13', 'notturno', 'satie', 'lark3'], hollin: ['lark1', 'morning'], alder: ['romanza', 'lark3', 'morning'], dryboot: ['waltz69', 'amer3', 'dumka'], wood: ['morning', 'lark3', 'gold13'], mere: ['notturno', 'noct271'], burnt: ['steppes', 'hebrides'], dark: ['sch958', 'aase'], heart: ['gold25', 'flute'], cliff: ['hebrides', 'vltava', 'morning'], walks: ['romanza', 'lark3', 'notturno'], fern: ['anitra', 'flute', 'satie'], winter: ['satie', 'notturno', 'noct271'], stonewood: ['steppes', 'anitra', 'aria'], middle: ['aase'], joinery: ['waltz69'], manor: ['aria', 'amer3', 'noct9'],
  mother: ['storm1'], oldeel: ['brahms'], lighter: ['baba', 'gnomus'], therose: ['coriolan'], bellwether: ['egmont'], themaw: ['tragic'],
  fight: ['king', 'storm2'], brawl: ['storm1', 'forty'], steward: ['coriolan'], cantor: ['egmont'], smith: ['brahms'], mill: ['noct271', 'sch784a'], oak: ['aase', 'gold25'], miller: ['egmont'], warden: ['coriolan'], roots: ['mortuis', 'catacombs'], foreman: ['tragic'],
  lodge: ['catacombs', 'mortuis'], hunted: ['gnomus', 'baba'], lodger: ['bald'], road: ['sch784a', 'gold25'], quarter: ['brahms'], grey: ['castle', 'waltzb', 'sch958'], collection: ['forty'], other: ['hebrides', 'noct271', 'sch958'], tide: ['storm2'], lowhall: ['catacombs', 'gold25'], halvard: ['bald'], wake: ['noct48'], wake2: ['morning'], nursery: ['satie'], after9: ['pathet'], locked: ['castle'], observ: ['sch959', 'diss'], gloves: ['satie', 'lark3'], archive: ['gold13', 'gold25'], cistern: ['mortuis', 'aase'], round: ['sch664', 'aria'], round2: ['aria', 'sch664'], golems: ['gold25', 'aria'], sleepers: ['malin', 'mortuis'], crack: ['diss', 'sch959'], pocket: ['notturno', 'mortuis'],
};
// How far the hand has turned the volume, t seconds in
export function ride(T, t) { const v = T.v; if (!v) return 1; const u = clamp(t / 10 - .5, 0, v.length - 1), i = Math.floor(u), a = v.charCodeAt(i) - 109, z = i + 1 < v.length ? v.charCodeAt(i + 1) - 109 : a; return 10 ** ((a + (z - a) * (u - i)) / 20); }
