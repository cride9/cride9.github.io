(window.SUBJ = window.SUBJ || []).push({
id: 'fa', name: 'Fejlett algoritmusok és adatszerkezetek', short: 'Fejlett algoritmusok', color: 'teal',
exams: [{
  kind: 'Pótlás', title: '1. ZH (keresőfák)', short: '50 pontos papíros ZH: bináris keresőfa, AVL, 2-3-4, B-fa, piros-fekete fa, intervallumfa. Lépésenként le kell rajzolni a fát.',
  facts: [
    'Pót/javító ZH a komplex héten (december 14-e hete), az előadás időpontjában. Ezen kívül a vizsgaidőszak első két hetében két javító dolgozat lesz.',
    '50 pont. Csak üres papír, toll és számológép használható.',
    'ZH-témák a gyakorlati anyag szerint: bináris keresőfa, AVL-fa, 2-3-4 fa, B-fa, piros-fekete fa, intervallumfa.',
    'Gyakorlati jegy a két ZH összegéből (100 pont): 50-től 2, 60-tól 3, 70-től 4, 85-től 5. A pluszpont csak akkor számít, ha a két ZH együtt eléri az 50-et.'
  ]
}],
sections: [
{ id: 'szim', type: 'tool', tool: 'tree', title: 'Fa-szimulátor', lead: 'Szúrj be és törölj kulcsokat, és nézd meg minden lépés után a fát és a végrehajtott forgatásokat, átszínezéseket, vágásokat. A törlés a gyakorlaton tanult módon a megelőzővel helyettesít. A gyakorlatok feladatai előre betölthetők.',
  presets: [
    { n: '1. gyak.: BST', m: 'bst', ops: '33 22 68 8 26 44 91 59 98 +11 +65 +60 -26 -8 -68' },
    { n: '2. gyak.: AVL beszúrás', m: 'avl', ops: '22 33 68 98 91 44 11 8 26 59 89 92' },
    { n: '2. gyak.: AVL törlés', m: 'avl', ops: '22 33 68 98 91 44 11 8 26 59 89 92 -8 -89 -68' },
    { n: 'Szorgalmi: AVL 2,4,…', m: 'avl', ops: '2 4 6 8 10 12 1 3 5 7 9 11' },
    { n: 'Szorgalmi: 2-3-4 fa 2,4,…', m: 'b4', ops: '2 4 6 8 10 12 1 3 5 7 9 11' },
    { n: '3. gyak. szorgalmi: piros-fekete', m: 'rb', ops: '41 38 31 12 19 8' },
    { n: 'B-fa (m = 5)', m: 'b5', ops: '10 20 30 40 50 60 70 80 90 25 35 45 -30 -80' }
  ] },
{ id: 'szabalyok', type: 'topics', title: 'Szabályok fánként', lead: 'Pontosan azok a szabályok, ahogy a gyakorlaton tanultátok. A ZH-n ezek szerint kell lépésenként rajzolni.',
  items: [
  { t: 'Bináris keresőfa: keresés, beszúrás, törlés, bejárások', b: [
    'Tulajdonság: a bal részfa kulcsai ≤ k(x), a jobb részfa kulcsai ≥ k(x).',
    'Minimum: végig balra. Maximum: végig jobbra.',
    '<b>Rákövetkező:</b> ha van jobb részfa, annak minimuma. Ha nincs, menjünk felfelé, amíg az aktuális csúcs bal fiú nem lesz: ennek az apja a rákövetkező.',
    '<b>Megelőző:</b> ha van bal részfa, annak maximuma. Ha nincs, felfelé, amíg az aktuális csúcs jobb fiú nem lesz: ennek az apja.',
    'Beszúrás: a gyökérből indulva x < y esetén balra, egyébként jobbra lépünk, és új levélként kerül a helyére.',
    'Törlés: levelet egyszerűen törlünk. Egygyerekes csúcsot a gyerekével helyettesítünk. <b>Kétgyerekes csúcsot a megelőzőjével helyettesítünk.</b>',
    'Bejárások: inorder (bal, gyökér, jobb, rendezett sorrendet ad), preorder (gyökér, bal, jobb), postorder (bal, jobb, gyökér).',
    'Érvényes keresési sorozat: minden lépés után az intervallum szűkül. A 20, 9, 12, 8, 15 nem jó: a 9 után jobbra (12) léptünk, tehát minden további elem > 9, a 8 viszont nem.' ] },
  { t: 'AVL-fa: egyensúlyfaktor és forgatások', b: [
    'Minden csúcsra BF(x) = h<sub>L</sub> − h<sub>R</sub> ∈ {−1, 0, +1}.',
    'Beszúrás és törlés a BST szerint, utána a beszúrt csúcstól felfelé ellenőrizzük a BF-et. Az első ±2-es csúcsnál (A) forgatunk.',
    '<b>LL:</b> A bal részfájának bal részfája a magasabb, ekkor egyszeres jobbra forgatás A körül. <b>RR:</b> tükörképe, balra forgatás.',
    '<b>LR:</b> a bal részfa jobb részfája a magasabb. Kettős forgatás: előbb balra B (A bal fia) körül, majd jobbra A körül. A diák szerint LR = RR + LL.',
    '<b>RL:</b> tükörképe: jobbra B körül, majd balra A körül.',
    'Beszúrás után legfeljebb egy (egyszeres vagy kettős) forgatás kell. Törlés után a gyökérig több is kellhet.',
    'Törlésnél, ha a testvér-részfa BF-je 0, egyszeres forgatás jár.' ] },
  { t: 'B-fa (m-rendű) és 2-3-4 fa', b: [
    'Minden csúcsnak legfeljebb m gyereke és legfeljebb m − 1 kulcsa van.',
    'A gyökéren és a leveleken kívül minden csúcsnak legalább t = ⌈m/2⌉ gyereke (t − 1 kulcsa) van. A gyökérnek, ha nem levél, legalább 2 gyereke van.',
    'Minden levél ugyanazon a szinten van. Egy k gyerekes csúcs k − 1 kulcsot tartalmaz.',
    '<b>Beszúrás:</b> mindig levélbe. Ha a levélben m kulcs lett, a középső kulcsnál kettévágjuk, és a középső kulcsot felemeljük a szülőbe. Ez felfelé ismétlődhet. Ha a gyökér is szétvágódik, új gyökér jön létre.',
    '<b>Törlés (optimista):</b> nem levélből törléskor a megelőzővel helyettesítünk. Ha egy csúcsban t − 2 kulcs marad: 1. ha a bal szomszédnak legalább t kulcsa van, annak legnagyobb kulcsa felmegy a szülőbe, a szülő kulcsa lejön. 2. különben ugyanez a jobb szomszéd legkisebb kulcsával. 3. különben összeolvasztás a szomszéddal és a köztük lévő szülőkulccsal.',
    'A 2-3-4 fa a 4-rendű B-fa (2, 3 vagy 4 gyerek).' ] },
  { t: 'Piros-fekete fa: tulajdonságok, beszúrás', b: [
    'Tulajdonságok: 1. minden csúcs piros vagy fekete. 2. a gyökér fekete. 3. minden NULL levél fekete. 4. piros csúcs gyerekei feketék. 5. bármely csúcsból a levelekig vezető minden úton ugyanannyi fekete csúcs van.',
    'Következmény: a leghosszabb csúcs–levél út legfeljebb kétszerese a legrövidebbnek, és h ≤ 2·log<sub>2</sub>(n + 1).',
    'Megfeleltetés a 2-3-4 fával: egy fekete csúcs a piros gyerekeivel együtt egy 2-, 3- vagy 4-csúcs.',
    '<b>Beszúrás:</b> BST-beszúrás, az új z csúcs <b>piros</b>. Ha a szülő is piros, javítunk.',
    '<b>1. eset</b> (a nagybácsi, y piros): a szülő és y feketére, a nagyapa pirosra színeződik, és z = nagyapa (folytatás felfelé).',
    '<b>3. eset</b> (y fekete, z „belső” unoka, pl. jobb gyerek, ha a szülő bal gyerek): z = szülő, balra forgatás z körül, ezzel a 2. esetre vezetjük vissza.',
    '<b>2. eset</b> (y fekete, z „külső” unoka): a szülő fekete, a nagyapa piros lesz, majd jobbra forgatás a nagyapa körül.',
    'A végén a gyökér mindig fekete lesz.' ] },
  { t: 'Piros-fekete fa: törlés', b: [
    'BST szerint törlünk. Ha a ténylegesen törölt csúcs piros, nincs teendő.',
    'Ha fekete, a helyére lépő V csúcs „dupla fekete” lesz. Ekkor a V testvére (S) és az S gyerekei alapján javítunk:',
    '<b>A eset:</b> S piros. Forgatás S-sel P (szülő) körül, S és P átszínezése. Ezzel a B, C vagy D esetek valamelyikébe jutunk.',
    '<b>B eset:</b> S fekete, mindkét gyereke fekete. S pirosra színeződik, a probléma felfelé, P-re lép (ha P piros, feketére színezzük, és kész).',
    '<b>C eset:</b> S fekete, a közeli gyereke piros, a távoli fekete. Forgatás S körül, S és a gyereke színének cseréje. Ezzel D esetre jutunk.',
    '<b>D eset:</b> S fekete, a távoli gyereke piros. Forgatás S-sel P körül, S és P színének cseréje, a távoli gyerek feketére. Ezzel kész.',
    'Ha az aktuális V piros vagy a gyökér, feketére színezzük, és megállunk.' ] },
  { t: 'Intervallumfa', b: [
    'Bináris keresőfa, amelynek csúcsai intervallumok, és a kulcs a <b>bal (alsó) végpont</b>.',
    'Kiegészítő információ: az adott részfában előforduló legnagyobb felső végpont, max = max(saját felső, bal.max, jobb.max).',
    'Két intervallum akkor fed át, ha i.alsó ≤ x.felső és i.felső ≥ x.alsó.',
    '<b>ÁtfedőKeres(x, i):</b> ha x átfedi i-t, megtaláltuk. Különben, ha van bal gyerek, és bal.max ≥ i.alsó, balra megyünk, egyébként jobbra.',
    'Beszúrás és törlés: BST-művelet a bal végpont szerint (törlésnél megelőzővel), majd a módosított úton a gyökérig frissítjük a max értékeket.',
    'Gyakorlati példa: [16;21], [8;9], [5;8], [25;30], [15;23], [17;19], [26;26], [0;3], [6;10] beszúrása után az ÁtfedőKeres([22;25]) útja: [16;21] → [8;9] → [15;23].' ] }
]},
{ id: 'kviz', type: 'quiz', title: 'Gyors ellenőrző kérdések', lead: 'Rövid kérdések a ZH elméleti részeihez és a tipikus csapdákhoz.', round: 12,
  items: [
  { q: 'Milyen sorrendben adja a kulcsokat egy BST inorder bejárása?', o: ['Beszúrási sorrendben', 'Növekvő sorrendben', 'Csökkenő sorrendben', 'Szintenként'], a: 1 },
  { q: 'Melyik a 5(2, 8(7, 9)) fa preorder bejárása?', o: ['2, 5, 7, 8, 9', '5, 2, 8, 7, 9', '2, 7, 9, 8, 5', '5, 8, 9, 7, 2'], a: 1 },
  { q: 'Mivel helyettesítjük a gyakorlaton tanult módon a törlendő kétgyerekes BST-csúcsot?', o: ['A rákövetkezőjével', 'A megelőzőjével', 'A bal gyerekével', 'A gyökérrel'], a: 1 },
  { q: 'Lehetséges keresési sorozat a 15-ös kulcsra: 20, 9, 12, 8, 15?', o: ['Igen', 'Nem, mert a 9 után jobbra léptünk, a 8 pedig kisebb 9-nél'], a: 1 },
  { q: 'Hogyan keressük meg x rákövetkezőjét, ha x-nek nincs jobb részfája?', o: ['A bal részfa maximuma', 'Felfelé megyünk, amíg az aktuális csúcs bal fiú nem lesz, és ennek apja a rákövetkező', 'Nincs rákövetkezője', 'A gyökér'], a: 1 },
  { q: 'Mi az AVL-fa egyensúlyfaktorának megengedett értékkészlete?', o: ['{0}', '{−1, 0, 1}', '{−2, …, 2}', 'tetszőleges'], a: 1 },
  { q: 'A ±2-es A csúcs bal részfájának jobb részfája a legmagasabb. Milyen forgatás kell?', o: ['LL', 'RR', 'LR (kettős)', 'RL (kettős)'], a: 2 },
  { q: 'Hány forgatás kell legfeljebb egy AVL-beszúrás után?', o: ['Egy (egyszeres vagy kettős)', 'O(log n)', 'n', 'Nem kell forgatás'], a: 0 },
  { q: 'Mennyi lehet legfeljebb egy m-rendű B-fa csúcsában lévő kulcsok száma?', o: ['m', 'm − 1', '⌈m/2⌉', '2m'], a: 1 },
  { q: 'Hány kulcsa van legalább egy 5-rendű B-fa nem gyökér belső csúcsának?', o: ['1', '2', '3', '4'], a: 1, e: 't = ⌈5/2⌉ = 3 gyerek, tehát legalább 2 kulcs.' },
  { q: 'Mi történik B-fába szúráskor, ha a levélben m kulcs lesz?', o: ['Forgatás', 'A középső kulcsnál kettévágjuk, és a középső kulcs felmegy a szülőbe', 'A kulcsot eldobjuk', 'Új levélszintet nyitunk'], a: 1 },
  { q: 'Hányad rendű B-fa a 2-3-4 fa?', o: ['2', '3', '4', '5'], a: 2 },
  { q: 'Milyen színű az újonnan beszúrt csúcs piros-fekete fában?', o: ['Fekete', 'Piros', 'A szülővel ellentétes', 'A nagybácsiéval azonos'], a: 1 },
  { q: 'Piros-fekete beszúrás: z szülője piros, a nagybácsi (y) is piros. Mi a teendő?', o: ['Jobbra forgatás a nagyapa körül', 'A szülő és y fekete, a nagyapa piros lesz, és z = nagyapa', 'Semmi', 'z feketére színezése'], a: 1 },
  { q: 'Mi igaz bármely piros-fekete fában?', o: ['Minden levél ugyanazon a szinten van', 'A gyökér piros', 'Bármely csúcsból a levelekig minden úton ugyanannyi fekete csúcs van', 'Egy piros csúcsnak lehet piros gyereke'], a: 2 },
  { q: 'Mennyi legfeljebb az n belső csúcsú piros-fekete fa magassága?', o: ['log<sub>2</sub> n', '2·log<sub>2</sub>(n + 1)', 'n/2', '√n'], a: 1 },
  { q: 'Mi felel meg a 2-3-4 fában egy fekete csúcsnak és két piros gyerekének?', o: ['Egy 2-csúcs', 'Egy 3-csúcs', 'Egy 4-csúcs', 'Három külön csúcs'], a: 2 },
  { q: 'Piros-fekete törlés, B eset: S fekete, mindkét gyereke fekete. Mit csinálunk?', o: ['S-t pirosra színezzük, és a probléma a szülőre lép', 'Forgatunk S körül', 'S-t feketén hagyjuk, és megállunk', 'Töröljük S-t'], a: 0 },
  { q: 'Mi a kulcs egy intervallumfában?', o: ['Az intervallum hossza', 'A felső végpont', 'Az alsó (bal) végpont', 'A középpont'], a: 2 },
  { q: 'Mit tárol egy intervallumfa csúcsa kiegészítő információként?', o: ['A részfa méretét', 'A részfában előforduló legnagyobb felső végpontot', 'A szülő intervallumát', 'A fekete magasságot'], a: 1 },
  { q: 'Mikor fedi át egymást az [a; b] és a [c; d] intervallum?', o: ['a ≤ d és b ≥ c', 'a = c', 'b < c', 'a > d'], a: 0 },
  { q: 'Az ÁtfedőKeres egy nem átfedő csúcsban mikor lép balra?', o: ['Mindig', 'Ha van bal gyerek, és bal.max ≥ i.alsó', 'Ha i.felső < x.alsó', 'Soha'], a: 1 }
]}
]
});
