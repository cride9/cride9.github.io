(window.SUBJ = window.SUBJ || []).push({
id: 'szt', name: 'Számítástudomány', short: 'Számítástudomány', color: 'amber',
exams: [
{ kind: 'Javítás', title: '2. ZH', short: '45 perces, 20 pontos dolgozat, 8 ponttól sikeres. Témák: CF nyelvtan, levezetés, idő- és tárigény, eldönthetetlenség, NP-nehézség.',
  facts: [
    '45 perc, 20 pont, 8 ponttól sikeres. A témakör azonos a 2. ZH-éval.',
    'A javító dolgozat pontszáma felülírja az eredetit, tehát rontani is lehet.',
    'A minta 2. ZH-ban négy feladat volt, egyenként 5 pontos: CF nyelvtan konstruálása, levezetési lépések, idő- vagy tárigény, eldönthetetlenség vagy NP-nehézség.',
    'Gyakorlati jegy javítás után (50 pontból): 20-tól 2, 30-tól 3, 37-től 4, 46-tól 5.'
  ] },
{ kind: 'Vizsga', title: 'géptermi CooSpace-teszt', short: 'Kifejtős és teszt kérdések definíciókról, tételekről és egyszerűbb bizonyításokról, 40%-tól sikeres.',
  facts: [
    'Kifejtős és teszt jellegű kérdések: definíciók, állítások, egyszerűbb bizonyítások. A teszt jellegű kérdéseknél a rossz válaszért pontlevonás járhat.',
    '40%-tól sikeres. Megajánlott jegy: 40–60% 2, 60–80% 3, 80–100% 4.',
    'Ötöshöz (vagy a megajánlottnál jobb jegyhez) szóbeli vizsgára lehet jelentkezni.',
    'Előfeltétel: legalább elégséges gyakorlati jegy és érvényes Neptun-vizsgajelentkezés.'
  ] }
],
sections: [
{ id: 'zh2', type: 'html', title: 'Minta 2. ZH megoldásokkal', lead: 'A CooSpace-en kiadott minta 2. ZH feladatai kidolgozva. A javítón ugyanilyen típusú feladatok jönnek.', html: `
<h3>1. CF nyelvtan: L = { a<sup>n</sup>b<sup>m</sup>c<sup>l</sup>d<sup>k</sup> | n páratlan, m, l ≥ 1, m ≤ k ≤ 2m }</h3>
<p>Ötlet: a páratlan sok <i>a</i> külön generálható. A <i>b</i>-k és a <i>d</i>-k „egymásba ágyazódnak” a <i>c</i>-blokk körül, és minden <i>b</i>-hez 1 vagy 2 <i>d</i> tartozik.</p>
<pre>S → aaS | aB
B → bBd | bBdd | bCd | bCdd
C → cC | c</pre>
<p>Ellenőrzés: az S páratlan sok <i>a</i>-t ad. Minden B-lépés egy <i>b</i>-t és 1 vagy 2 <i>d</i>-t ad, legalább egyszer, így m ≥ 1 és m ≤ k ≤ 2m. A C legalább egy <i>c</i>-t ad. Fordítva, minden L-beli szó így levezethető.</p>
<h3>2. Levezetés legfeljebb 3 lépésben w = BaSb-ből</h3>
<p>G szabályai: S → AB | aC, A → Ab | bS, B → CaC | b, C → A | ε.</p>
<table><tr><th>Szó</th><th>Levezethető?</th><th>Indoklás</th></tr>
<tr><td>CaAaABb</td><td><span class="pill ok">igen</span></td><td>BaSb ⇒ CaCaSb (B → CaC) ⇒ CaCaABb (S → AB) ⇒ CaAaABb (a második C → A): 3 lépés.</td></tr>
<tr><td>baab</td><td><span class="pill ok">igen</span></td><td>BaSb ⇒ baSb (B → b) ⇒ baaCb (S → aC) ⇒ baab (C → ε): 3 lépés.</td></tr>
<tr><td>CaCaAbbb</td><td><span class="pill bad">nem</span></td><td>B → CaC, S → AB és B → b után CaCaAbb adódik (3 lépés). Még egy b-hez az A → Ab negyedik lépés kellene.</td></tr>
<tr><td>BabSb</td><td><span class="pill bad">nem</span></td><td>Az S helyén bS kellene. Az S → AB, A → bS ág után egy B marad, amely nem tűnik el (B → CaC | b). Az S → aC ág <i>a</i>-val kezdődik.</td></tr>
<tr><td>BabSBb</td><td><span class="pill ok">igen</span></td><td>BaSb ⇒ BaABb (S → AB) ⇒ BabSBb (A → bS): 2 lépés.</td></tr></table>
<h3>3/a. Időigény</h3>
<pre>while (a &lt; T[0]) a := a + a + 1;
for (i := 0; i &lt; T.length; i++) if (T[i] &lt; a) count++;</pre>
<ul><li>Az <i>a</i> értékei 0, 1, 3, 7, …, 2<sup>j</sup> − 1. A while ciklus addig fut, amíg 2<sup>j</sup> − 1 &lt; T[0], vagyis kb. log<sub>2</sub>(T[0] + 1)-szer. Ez O(log T[0]).</li>
<li>A for ciklus n = T.length-szer fut, a magja O(1), összesen O(n).</li>
<li>A többi utasítás O(1). Összesen O(n + log T[0]).</li>
<li>Mivel T[0] leírása log T[0] bit, és ez része a bemenetnek, a bemenet méretében (N) mérve O(N): lineáris. Mindkét lépést írd le, ne csak a végeredményt.</li></ul>
<h3>3/b. Tárigény</h3>
<pre>int f(int a, int b){ if (b ≤ 0) return a; return f(a + 1, b - 2); }
main: for i := 0 … n−1: sum := sum + f(T[i], i)</pre>
<ul><li>Az f(·, i) hívás rekurziós mélysége kb. ⌈i/2⌉ + 1, mert b kettesével csökken 0-ig. Minden veremkeret O(1) tárat foglal (a, b, visszatérési cím).</li>
<li>A hívások egymás után futnak, és befejeződnek, mielőtt a következő indul. Egyszerre legfeljebb ⌈(n−1)/2⌉ + 1 keret van a veremben.</li>
<li>A main változói (sum, i) O(1) tárat foglalnak. A bemeneten felüli tárigény tehát O(n).</li></ul>
<h3>4/a. Eldönthetetlenség: M1, M2, M3 ekvivalens-e?</h3>
<p>Visszavezetjük rá a megállási problémát: H = { ⟨M, x⟩ | M megáll x-en }.</p>
<ul><li>⟨M, x⟩-hez készítsük el a következő programokat. <b>M1</b> az y bemeneten először futtatja M-et x-en, majd 0-t ad vissza. <b>M2</b> és <b>M3</b>: minden y-ra azonnal 0-t ad vissza.</li>
<li>Ha M megáll x-en, akkor M1(y) = 0 minden y-ra, tehát a három program ekvivalens. Ha nem áll meg, M1 sehol sem ad eredményt, tehát nem ekvivalensek.</li>
<li>A konstrukció kiszámítható (csak forráskódot ír), tehát H ≤ EKV3. Ha EKV3 eldönthető lenne, H is az lenne, ami ellentmondás. Ezért EKV3 eldönthetetlen.</li></ul>
<h3>4/b. NP-nehézség: van-e G-ben K hosszú út?</h3>
<p>Visszavezetjük rá a Hamilton-út problémát, amely NP-teljes.</p>
<ul><li>A G gráfhoz (n csúcs) rendeljük a (G, K = n − 1) példányt. Ez polinom időben elkészül.</li>
<li>G-ben pontosan akkor van Hamilton-út, ha van benne n − 1 élű (egyszerű) út, mert az ilyen út mind az n csúcsot érinti.</li>
<li>Tehát HAMILTON-ÚT ≤<sub>p</sub> K-ÚT, így a K-ÚT NP-nehéz (sőt NP-ben is van, tehát NP-teljes).</li></ul>
<h3>Sablon: pumpáló lemma regularitás cáfolatára</h3>
<ol><li>Indirekt tegyük fel, hogy L reguláris, és legyen p a lemma szerinti szám.</li>
<li>Válasszunk egy p-től függő u ∈ L szót, amelyre |u| ≥ p (pl. a<sup>p</sup>b<sup>p</sup>).</li>
<li>Minden u = xyz felbontásra, ahol |xy| ≤ p és |y| ≥ 1, az y csak a-kból áll.</li>
<li>Mutassunk egy i-t (gyakran i = 0 vagy 2), amelyre xy<sup>i</sup>z ∉ L. Ez ellentmondás, tehát L nem reguláris.</li></ol>` },
{ id: 'kviz', type: 'quiz', title: 'Igaz/hamis gyakorlás', lead: 'Állítások a vizsgateszt témaköreiből. A teszt jellegű kérdéseknél a rossz válasz levonással járhat, ezért itt gyakorold, mit tudsz biztosan.', round: 15,
  items: [
  { q: 'Minden véges nyelv reguláris.', a: true },
  { q: 'A reguláris nyelvek zártak a komplementerképzésre.', a: true, e: 'A DFA elfogadó és nem elfogadó állapotait kell felcserélni.' },
  { q: 'A környezetfüggetlen nyelvek zártak a metszetre.', a: false, e: 'Például {a<sup>n</sup>b<sup>n</sup>c<sup>m</sup>} ∩ {a<sup>m</sup>b<sup>n</sup>c<sup>n</sup>} = {a<sup>n</sup>b<sup>n</sup>c<sup>n</sup>}, amely nem CF.' },
  { q: 'A környezetfüggetlen nyelvek zártak az unióra, a konkatenációra és a Kleene-iterációra.', a: true },
  { q: 'Egy CF nyelv és egy reguláris nyelv metszete környezetfüggetlen.', a: true },
  { q: 'Minden NFA-hoz van vele ekvivalens DFA, amelynek legfeljebb 2<sup>n</sup> állapota van.', a: true, e: 'Részhalmaz-konstrukció.' },
  { q: 'Egy reguláris nyelvhez tartozó minimális DFA izomorfia erejéig egyértelmű.', a: true },
  { q: 'Az {a<sup>n</sup>b<sup>n</sup> | n ≥ 0} nyelv reguláris.', a: false },
  { q: 'Az {a<sup>n</sup>b<sup>n</sup>c<sup>n</sup> | n ≥ 0} nyelv környezetfüggetlen.', a: false, e: 'A CF pumpáló lemmával cáfolható. Környezetfüggő nyelv.' },
  { q: 'A reguláris nyelvekre vonatkozó pumpáló lemma elégséges feltétele a regularitásnak.', a: false, e: 'Csak szükséges feltétel, nem reguláris nyelvek is teljesíthetik.' },
  { q: 'A reguláris kifejezések pontosan a véges automatákkal felismerhető nyelveket írják le (Kleene-tétel).', a: true },
  { q: 'Minden ε-t nem tartalmazó CF nyelvhez van Chomsky-normálformájú nyelvtan.', a: true, e: 'Szabályok: A → BC vagy A → a.' },
  { q: 'Fix nyelvtan esetén a CYK algoritmus időigénye O(n³).', a: true },
  { q: 'A determinisztikus veremautomaták ugyanazt a nyelvosztályt ismerik fel, mint a nemdeterminisztikusak.', a: false, e: 'A determinisztikus CF nyelvek a CF nyelvek valódi részosztálya.' },
  { q: 'A veremautomatával felismerhető nyelvek pontosan a környezetfüggetlen nyelvek.', a: true },
  { q: 'Egy nyelvtan egyértelmű, ha minden szónak legfeljebb egy derivációs fája (bal oldali levezetése) van.', a: true },
  { q: 'Van lényegesen nem egyértelmű CF nyelv, amelynek egyetlen nyelvtana sem egyértelmű.', a: true },
  { q: 'A Chomsky-hierarchiában a 3-as típusú nyelvek a környezetfüggetlenek.', a: false, e: '3-as: reguláris, 2-es: környezetfüggetlen, 1-es: környezetfüggő, 0-s: általános (RE).' },
  { q: 'Minden környezetfüggő nyelv rekurzív (eldönthető).', a: true },
  { q: 'Minden CF nyelv rekurzív.', a: true },
  { q: 'Az LL elemzők top-down, az LR elemzők bottom-up módon dolgoznak.', a: true },
  { q: 'A Mealy-automatában a kimenet az átmenetekhez, a Moore-automatában az állapotokhoz tartozik.', a: true },
  { q: 'A nemdeterminisztikus Turing-gépek több nyelvet ismernek fel, mint a determinisztikusak.', a: false, e: 'Ugyanazt a nyelvosztályt ismerik fel, csak a szimuláció exponenciális idejű lehet.' },
  { q: 'A többszalagos Turing-gép szimulálható egyszalagossal, legfeljebb négyzetes időveszteséggel.', a: true },
  { q: 'Egy nyelv rekurzív, ha van olyan Turing-gép, amely minden bemeneten megáll, és pontosan a nyelv szavait fogadja el.', a: true },
  { q: 'Ha L és a komplementere is rekurzívan felsorolható, akkor L rekurzív.', a: true },
  { q: 'Minden rekurzívan felsorolható nyelv rekurzív.', a: false },
  { q: 'A megállási probléma rekurzívan felsorolható.', a: true },
  { q: 'A megállási probléma komplementere rekurzívan felsorolható.', a: false, e: 'Ha az lenne, a megállási probléma rekurzív lenne.' },
  { q: 'Rice tétele: a rekurzívan felsorolható nyelvek minden nemtriviális tulajdonsága eldönthetetlen.', a: true },
  { q: 'Ha A ≤ B és A eldönthetetlen, akkor B is eldönthetetlen.', a: true },
  { q: 'Ha A ≤ B és B eldönthetetlen, akkor A is eldönthetetlen.', a: false, e: 'Az irány fordított: a nehézség a visszavezetés célpontjára öröklődik.' },
  { q: 'P ⊆ NP.', a: true },
  { q: 'Bizonyított, hogy P ≠ NP.', a: false },
  { q: 'A SAT NP-teljes (Cook–Levin-tétel).', a: true },
  { q: 'A 2-SAT NP-teljes.', a: false, e: 'A 2-SAT polinom időben megoldható. A 3-SAT NP-teljes.' },
  { q: 'Ha egy NP-teljes probléma P-ben van, akkor P = NP.', a: true },
  { q: 'Egy NP-nehéz problémának nem kell feltétlenül NP-ben lennie.', a: true },
  { q: 'A Hamilton-út és a KLIKK probléma NP-teljes.', a: true },
  { q: 'Savitch tétele: NSPACE(f(n)) ⊆ SPACE(f(n)²), ha f(n) ≥ log n.', a: true },
  { q: 'PSPACE = NPSPACE.', a: true, e: 'Savitch tételének következménye.' },
  { q: 'NP ⊆ PSPACE.', a: true },
  { q: 'NL ⊆ P.', a: true },
  { q: 'Az irányított gráfbeli elérhetőség (PATH) NL-teljes.', a: true },
  { q: 'A TQBF (teljesen kvantifikált Boole-formulák) PSPACE-teljes.', a: true },
  { q: 'A logaritmikus tárigényű visszavezetés egyben polinom idejű is.', a: true }
]},
{ id: 'kartyak', type: 'cards', title: 'Definíciók és tételek', lead: 'A vizsgateszt kifejtős részéhez. Mondd ki hangosan, mielőtt megfordítod a kártyát.',
  items: [
  { q: 'Reguláris kifejezés (Σ felett)', a: '∅, ε és minden a ∈ Σ reguláris kifejezés. Ha R és S az, akkor (R + S), (R·S) és R* is az. Jelentésük: ∅, {ε}, {a}, unió, konkatenáció, iteráció.' },
  { q: 'Determinisztikus véges automata (DFA)', a: 'M = (Q, Σ, δ, q<sub>0</sub>, F): állapotok, ábécé, δ: Q × Σ → Q átmenetfüggvény, kezdőállapot, végállapotok. L(M) = { w | δ*(q<sub>0</sub>, w) ∈ F }.' },
  { q: 'Részhalmaz-konstrukció', a: 'NFA-ból DFA: az új állapotok az eredeti állapotok halmazai, δ′(H, a) = ∪<sub>q∈H</sub> δ(q, a). Végállapot minden olyan H, amely tartalmaz végállapotot.' },
  { q: 'DFA minimalizálása', a: 'Az elérhetetlen állapotokat elhagyjuk, majd az ekvivalens (megkülönböztethetetlen) állapotokat összevonjuk partíciófinomítással: kezdetben F és Q∖F, utána finomítunk, amíg változik.' },
  { q: 'Kleene-tétel', a: 'Egy nyelv pontosan akkor reguláris (reguláris kifejezéssel leírható), ha véges automatával felismerhető.' },
  { q: 'Pumpáló lemma reguláris nyelvekre', a: 'Ha L reguláris, van olyan p, hogy minden u ∈ L, |u| ≥ p szó felírható u = xyz alakban, ahol |xy| ≤ p, |y| ≥ 1, és xy<sup>i</sup>z ∈ L minden i ≥ 0-ra.' },
  { q: 'Környezetfüggetlen nyelvtan', a: 'G = (N, Σ, P, S): nemterminálisok, terminálisok, A → α alakú szabályok (A ∈ N, α ∈ (N ∪ Σ)*), kezdőszimbólum.' },
  { q: 'Chomsky-normálforma', a: 'Minden szabály A → BC vagy A → a alakú (esetleg S → ε, ha S nem szerepel jobb oldalon).' },
  { q: 'Greibach-normálforma', a: 'Minden szabály A → aα alakú, ahol a terminális, α nemterminálisok sorozata.' },
  { q: 'CYK algoritmus', a: 'Chomsky-normálformájú nyelvtanra dinamikus programozás. T[i, j] azon nemterminálisok halmaza, amelyekből w<sub>i…j</sub> levezethető. w ∈ L ⇔ S ∈ T[1, n]. Időigénye O(n³).' },
  { q: 'Pumpáló lemma CF nyelvekre', a: 'Ha L CF, van olyan p, hogy minden u ∈ L, |u| ≥ p felírható u = vwxyz alakban, ahol |wxy| ≤ p, |wy| ≥ 1, és vw<sup>i</sup>xy<sup>i</sup>z ∈ L minden i ≥ 0-ra.' },
  { q: 'Veremautomata', a: 'P = (Q, Σ, Γ, δ, q<sub>0</sub>, Z<sub>0</sub>, F), ahol δ: Q × (Σ ∪ {ε}) × Γ → P<sub>fin</sub>(Q × Γ*). Végállapottal vagy üres veremmel fogad el.' },
  { q: 'Chomsky-hierarchia', a: '0. típus: általános (RE, Turing-gép). 1.: környezetfüggő (lineárisan korlátozott automata). 2.: környezetfüggetlen (veremautomata). 3.: reguláris (véges automata). A tartalmazás valódi: L<sub>3</sub> ⊂ L<sub>2</sub> ⊂ L<sub>1</sub> ⊂ L<sub>0</sub>.' },
  { q: 'Turing-gép', a: 'M = (Q, Σ, Γ, δ, q<sub>0</sub>, q<sub>i</sub>, q<sub>n</sub>), ahol δ: (Q ∖ {q<sub>i</sub>, q<sub>n</sub>}) × Γ → Q × Γ × {L, R, S}. Végtelen szalag, olvasó-író fej.' },
  { q: 'Rekurzív és rekurzívan felsorolható nyelv', a: 'Rekurzív: van olyan TG, amely minden bemeneten megáll, és eldönti. RE: van olyan TG, amely pontosan L szavait fogadja el (a többin akár nem áll meg).' },
  { q: 'Megállási probléma', a: 'H = { ⟨M, w⟩ | M megáll w-n }. RE, de nem rekurzív (átlós módszerrel). A komplementere nem RE.' },
  { q: 'Visszavezetés (A ≤ B)', a: 'Van olyan kiszámítható f, hogy w ∈ A ⇔ f(w) ∈ B. Ha B eldönthető, A is az. Ha A eldönthetetlen, B is az.' },
  { q: 'Rice tétele', a: 'Ha a RE nyelvek egy P tulajdonsága nemtriviális (van RE nyelv, amelyre teljesül, és van, amelyre nem), akkor { ⟨M⟩ | L(M) ∈ P } eldönthetetlen.' },
  { q: 'Időbonyolultság, P', a: 'TIME(f(n)): O(f(n)) idejű determinisztikus TG-pel eldönthető nyelvek. P = ∪<sub>k</sub> TIME(n<sup>k</sup>).' },
  { q: 'NP (két definíció)', a: 'Polinom idejű nemdeterminisztikus TG-pel eldönthető nyelvek. Ekvivalensen: van polinom idejű ellenőrző algoritmus és polinom hosszú tanú.' },
  { q: 'Polinom idejű visszavezetés, NP-teljesség', a: 'A ≤<sub>p</sub> B, ha van polinom idejű f, hogy w ∈ A ⇔ f(w) ∈ B. B NP-nehéz, ha minden NP-beli A ≤<sub>p</sub> B. NP-teljes, ha ráadásul B ∈ NP.' },
  { q: 'NP-teljesség bizonyításának sablonja', a: '1. B ∈ NP (tanú és ellenőrzés). 2. Egy ismert NP-teljes A-ra A ≤<sub>p</sub> B: konstrukció, polinom idő, „⇔” mindkét irányban.' },
  { q: 'Ismert NP-teljes problémák', a: 'SAT, 3-SAT, KLIKK, FÜGGETLEN CSÚCSHALMAZ, CSÚCSFEDÉS, HAMILTON-ÚT/-KÖR, TSP (döntési), RÉSZLETÖSSZEG, 3-SZÍNEZÉS.' },
  { q: 'Cook–Levin-tétel', a: 'A SAT NP-teljes.' },
  { q: 'Tárbonyolultság, PSPACE', a: 'SPACE(f(n)): O(f(n)) munkaszalag-tárral eldönthető nyelvek. PSPACE = ∪ SPACE(n<sup>k</sup>). PSPACE-teljes például a TQBF és a földrajzi játék.' },
  { q: 'Savitch tétele', a: 'Ha f(n) ≥ log n, akkor NSPACE(f(n)) ⊆ SPACE(f(n)²). Következmény: PSPACE = NPSPACE.' },
  { q: 'L, NL, log-tár visszavezetés', a: 'L = SPACE(log n), NL = NSPACE(log n) (csak olvasható bemenő szalag). NL-teljes: minden NL-beli nyelv log-tárral visszavezethető rá, pl. PATH.' },
  { q: 'A bonyolultsági osztályok láncolata', a: 'L ⊆ NL ⊆ P ⊆ NP ⊆ PSPACE = NPSPACE ⊆ EXPTIME. Ismert valódi tartalmazás például NL ⊊ PSPACE és P ⊊ EXPTIME.' },
  { q: 'Immerman–Szelepcsényi-tétel', a: 'NL = coNL.' }
]},
{ id: 'regex', type: 'tool', tool: 'regex', title: 'Reguláris kifejezés tesztelő', lead: 'A tárgy jelölésével: + az unió, * az iteráció, ε az üres szó. Egyszerre több szót is ellenőrizhetsz (soronként egyet), mint a minta 1. ZH 3. feladatában.' },
{ id: 'cyk', type: 'tool', tool: 'cyk', title: 'CYK algoritmus', lead: 'Chomsky-normálformájú nyelvtan és egy szó: kitölti a CYK-táblázatot, és megmondja, levezethető-e a szó.' }
]
});
