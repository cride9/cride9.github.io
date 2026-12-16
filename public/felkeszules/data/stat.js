{ const F = ['<code>0_R_alapok.r</code>', '<code>1_leiro_es_abra.r</code>', '<code>2_parameteres.r</code>'];
(window.SUBJ = window.SUBJ || []).push({
id: 'stat', name: 'Alkalmazott statisztika', short: 'Statisztika', color: 'pink',
exams: [
{ kind: 'Pótlás', title: '1. ZH (R-es CooSpace-teszt)', short: 'R-es CooSpace-teszt becslésekből, ábrákból, konfidenciaintervallumból és paraméteres próbákból. 40 pont, legalább 12 kell, a rossz válasz levonással jár.',
  facts: [
    '40 pont, legalább 12 kell a gyakorlat teljesítéséhez.',
    'Csak a közös színtér Segédeszközök mappájának anyagai használhatók (R-szkriptek, osszefoglalo.pdf).',
    'Rossz válasz esetén az adott feladat 10%-át levonják, ezért csak biztos válasz menjen be.',
    'A pótló vagy javító dolgozat pontszáma felülírja a korábbit, tehát rontani is lehet.',
    'Bármelyik megoldást később reprodukálni kell tudni a gyakorlatvezető előtt, magyarázattal.',
    'Témák (Kidolgozott példák 1.): beolvasás, gyakoriságok, ábrák, leíró statisztikák, konfidenciaintervallum, t-próbák, F-próba, ANOVA, Welch. A Segédeszközökből a 0_R_alapok.r, az 1_leiro_es_abra.r és a 2_parameteres.r kell.',
    'A CooSpace 1. gyakorló tesztjének leírása szerint a ZH feladatai az 1., 3., 4., 8., 10., 11. és 13. feladathoz hasonlók lesznek. Ezek megoldása a „gyakorló teszt” részben van.'
  ] },
{ kind: 'Vizsga', title: 'CooSpace-kvíz (kollokvium)', short: 'Elméleti kvíz a teljes anyagból: becslések, próbák és feltételeik, regresszió, álvéletlen számok.',
  facts: [
    'Csak legalább elégséges gyakorlati jeggyel lehet vizsgázni.',
    'A jegy a vizsga pontszámából és az előadáson szerzett pluszpontokból jön ki. A részletek az előadás színterén vannak.',
    'Elmélet a teljes tematikából: becslések és tulajdonságaik, konfidenciaintervallum, paraméteres és nemparaméteres próbák feltételekkel és nullhipotézissel, korreláció, regresszió, álvéletlenszám-generálás.'
  ] }
],
sections: [
{ id: 'gyakorlo', type: 'html', title: 'Az 1. gyakorló teszt ZH-típusú feladatai', lead: 'A CooSpace „1. gyakorló” tesztjének leírása szerint a ZH feladatai az 1., 3., 4., 8., 10., 11. és 13. feladathoz hasonlók lesznek. Itt mind a hét meg van oldva a Segédeszközök szkriptjeinek soraival. Az eredményeket az Adatok mappa fájljaiból számoltam ki, a 8. feladat kivételével, mert annak az adatai egy külső oldalon vannak. Először próbáld meg egyedül, aztán ellenőrizz.', html: `
<p class="note">A típusok: <b>gyakoriság és ábra</b> (1.), <b>leíró statisztika szűrt mintán</b> (3., 4.), <b>egymintás t-próba</b> (8.), <b>KI a szórások hányadosára</b> (10.), <b>két csoport: szórásteszt, majd t- vagy Welch-próba</b> (11.), <b>több csoport: ANOVA</b> (13.). A kitöltendő mezők: számok, és legördülő listák a próba nevével meg a döntéssel („elfogadjuk / elvetjük”).</p>

<h3>1. Valószínűségek becslése és kördiagram (6 pont)</h3>
<p>„Olvassuk be a home_office.txt-t! Adjunk becslést a Home.office változó értékeinek valószínűségeire! Ábrázoljuk kördiagramon!”</p>
<pre>ho &lt;- read.table("home_office.txt", header=TRUE, stringsAsFactors=TRUE, fileEncoding="UTF8")   # 0_R_alapok.r
prop.table(table(ho$Home.office))    # 1_leiro_es_abra.r: relatív gyakoriságok
pie(table(ho$Home.office))           # kördiagram</pre>
<p>Ellenőrzés (24 válasz): szembe fal <b>0,25</b>, oldalsó fal <b>0,4167</b>, padló <b>0,3333</b>.</p>
<p class="note">A valószínűség becslése a relatív gyakoriság. A fájlban a „ szembe fal” előtt szóköz van, ezért ez kerül előre a kimenetben. Mindig név alapján olvasd le az értéket, ne a sorrendből.</p>

<h3>3. Szűrt minta: elemszám, hiányzó adatok, terjedelem (1 pont)</h3>
<p>„Olvassuk be az emberek.txt <b>tabulátorral tagolt</b> szövegfájlt! A <b>nők</b> cipőméretére adjuk meg: mintaelemszám a hiányzó adatok nélkül, hiányzó adatok száma, mintaterjedelem.”</p>
<pre>emberek &lt;- read.table("emberek.txt", header=TRUE, sep="\\t", na.strings="NA",
                      strip.white=TRUE, stringsAsFactors=TRUE, fileEncoding="UTF8")
attach(emberek)
v &lt;- cipomeret[nem=="n"]                     # 0_R_alapok.r: szűrés, v1[bool_vektor]
sum(!is.na(v))                                # elemszám hiányzók nélkül
sum(is.na(v))                                 # hiányzó adatok száma
max(v, na.rm=TRUE) - min(v, na.rm=TRUE)       # mintaterjedelem</pre>
<p>Ellenőrzés: <b>3</b>, <b>3</b>, <b>3</b> (a nők mérete 39, 38, 36, és háromnál hiányzik).</p>
<p class="note">A „tabulátorral tagolt” szó jelzi, hogy <code>sep="\\t"</code> kell. A nem kódja ebben a fájlban <code>"n"</code> és <code>"f"</code>: a <code>table(nem)</code> megmutatja. A „nagy minta esetén is gyorsan működik” azt jelenti, hogy R-paranccsal számolj, ne kézzel.</p>

<h3>4. Variancia, medián, interkvartilis terjedelem (4 pont)</h3>
<pre>var(cipomeret, na.rm=TRUE)      # 1_leiro_es_abra.r
median(cipomeret, na.rm=TRUE)
IQR(cipomeret, na.rm=TRUE)</pre>
<p>Ellenőrzés (20 nem hiányzó adat): variancia <b>5,8</b>, medián <b>42</b>, IQR <b>3,25</b>.</p>

<h3>8. Egymintás t-próba egy csoportban (10 pont)</h3>
<p>„Teszteljük 5%-os szinten, hogy a 'notadmit' csoportban a GPA várható értéke 2,4.” (admission.csv)</p>
<pre>adm &lt;- read.table("admission.csv", header=TRUE, sep=",", stringsAsFactors=TRUE)   # vesszővel tagolt csv
t.test(adm$GPA[adm$De=="notadmit"], mu=2.4)     # 2_parameteres.r: egymintás t</pre>
<p>Kitöltés: <b>egymintás t-próbát</b> alkalmazzuk. A próbastatisztika (<code>t</code>) és a p-érték a kimenetből jön. Ha p &lt; 0,05, <b>elvetjük</b> a nullhipotézist, egyébként elfogadjuk.</p>
<p class="note">Ha a csv pontosvesszővel tagolt, a <code>read.csv2</code> kell. A szűrés ugyanaz, mint a 3. feladatban: a <code>[ ]</code>-be a csoport feltétele kerül.</p>

<h3>10. KI a két csoport varianciájának hányadosára (8 pont)</h3>
<pre>magas &lt;- read.table("magas.txt", header=TRUE, stringsAsFactors=TRUE, fileEncoding="UTF8")
attach(magas)
var.test(magassag ~ csoport, conf.level=0.90)$conf.int      # 2_parameteres.r: F-próba</pre>
<p>Ellenőrzés: <b>(3,479; 14,640)</b>. Ez az óriás/törpe hányados, mert a <code>levels(csoport)</code> sorrendje „óriás”, „törpe”. Fordított sorrendben a törpe/óriás hányadosé lenne: (0,0683; 0,2875).</p>
<p class="note">A variancia hányadosának intervalluma az F-próba (<code>var.test</code>) mellékterméke, nem a t-próbáé. A 90% miatt a <code>conf.level=0.90</code> kell, mert az alapértelmezés 95%.</p>

<h3>11. Két csoport várható értéke (10 pont)</h3>
<pre>tapply(magassag, list(csoport), mean, na.rm=TRUE)   # 1_leiro_es_abra.r: becslések
var.test(magassag ~ csoport)                         # 2_parameteres.r: előbb a szórások
t.test(magassag ~ csoport)                           # Welch, mert a szórások eltérnek</pre>
<p>Ellenőrzés: a becslés az óriás csoportban <b>198,37</b>, a törpe csoportban <b>102,44</b>. Az F-próbánál F = 6,83 és p ≈ 4,5·10<sup>−6</sup>, tehát a szórások <b>nem</b> egyenlők. Ezért <b>Welch-próbát</b> alkalmazunk: t = <b>8,007</b> és p ≈ <b>1,2·10<sup>−7</sup></b>, így <b>elvetjük</b> a nullhipotézist.</p>
<p class="note">A csapda: <code>var.equal=TRUE</code>-val (kétmintás t-próba) t = 9,949 jönne ki, ez itt rossz válasz. A döntés sorrendje mindig: szórásteszt, és ennek alapján t- vagy Welch-próba.</p>

<h3>13. Három csoport várható értéke (10 pont)</h3>
<p>„A méret normális eloszlású, minden nap ugyanannyi szórással. Teszteljük, hogy a várható érték mindhárom nap ugyanaz.” (csavarok.txt)</p>
<pre>csav &lt;- read.table("csavarok.txt", header=TRUE)
oneway.test(meret ~ nap, data=csav, var.equal = TRUE)      # 2_parameteres.r: egyszempontos ANOVA</pre>
<p>Ellenőrzés: <b>egyszempontos varianciaanalízist</b> használunk, F = <b>11,41</b> és p ≈ <b>0,00017</b>, ezért <b>elvetjük</b> a nullhipotézist.</p>
<p class="note">Itt nem kell szórásteszt, mert a feladat kimondja, hogy a szórás egyenlő (egyébként a Bartlett-próba p-értéke 0,30). Három csoportra a <code>t.test</code> nem működik. A <code>nap</code> szám (1, 2, 3), de a <code>oneway.test</code> magától csoportként kezeli.</p>` },
{ id: 'szkriptek', type: 'html', title: 'Az 1. ZH-hoz kellő R-szkriptek', lead: 'A ZH alatt csak a Segédeszközök mappa használható. Az 1. ZH-hoz ebből három fájl kell: 0_R_alapok.r (beolvasás, szűrés), 1_leiro_es_abra.r (becslések, ábrák) és 2_parameteres.r (konfidenciaintervallum, t-próbák, F-próba, ANOVA). Itt az áll, hogy a feladat melyik mondatához melyik sor tartozik.', html: `
<h3>Gyors döntés: melyik fájlt nyisd meg?</h3>
<table>
<tr><th>Ha a feladat azt kéri…</th><th>Fájl</th></tr>
<tr><td>olvass be egy fájlt, vagy csak egy csoportra (pl. a nőkre) számolj</td><td style="white-space:nowrap"><code>0_R_alapok.r</code></td></tr>
<tr><td>adj meg egy <b>számot vagy ábrát</b> a mintáról: elemszám, hiányzók száma, gyakoriság, relatív gyakoriság, átlag, variancia, medián, kvartilis, IQR, terjedelem, ferdeség, eloszlásfüggvény, hisztogram, boxplot, csoportonkénti átlag</td><td style="white-space:nowrap"><code>1_leiro_es_abra.r</code></td></tr>
<tr><td><b>tesztelj</b> (nullhipotézis, p-érték, „5%-os szinten”) vagy adj <b>konfidenciaintervallumot</b> várható értékre, szórásra, szórások hányadosára</td><td style="white-space:nowrap"><code>2_parameteres.r</code></td></tr>
</table>
<p class="note">A legfontosabb kérdés: a feladat <b>becslést</b> kér (egy számot a mintából), vagy <b>tesztet</b>? A „várható érték becslése” az átlag az 1-es fájlból, a „várható érték tesztje vagy KI-je” a t-próba a 2-esből. A 11. gyakorló feladat mindkettőt kéri: előbb <code>tapply</code>, aztán próba.</p>

<h3>Helyettesítési szabály</h3>
<table>
<tr><th>A szkriptben</th><th>Jelentése</th><th>Példa</th></tr>
<tr><td><code>adatok</code></td><td>a beolvasott adattábla</td><td><code>emberek</code>, <code>magas</code></td></tr>
<tr><td><code>v</code>, <code>v1</code>, <code>v2</code></td><td>számértékű változó</td><td><code>cipomeret</code>, <code>magassag</code></td></tr>
<tr><td><code>kat</code></td><td>csoportosító (kategóriás) változó</td><td><code>nem</code>, <code>csoport</code>, <code>nap</code></td></tr>
<tr><td><code>bool_vektor</code></td><td>feltétel a szűréshez</td><td><code>nem=="n"</code>, <code>De=="notadmit"</code></td></tr>
</table>
<p>Az <code>attach(adatok)</code> után a változók név szerint elérhetők, enélkül <code>adatok$magassag</code> alakban kell írni őket.</p>

<h3><code>0_R_alapok.r</code>: beolvasás és szűrés</h3>
<table>
<tr><th>Feladat</th><th>Sor</th></tr>
<tr><td>.txt, szóközzel tagolt</td><td><code>read.table("adatok.txt", header=TRUE, sep="", na.strings="NA", dec=".", strip.white=TRUE, stringsAsFactors=TRUE, fileEncoding = "")</code></td></tr>
<tr><td>.txt, <b>tabulátorral</b> tagolt</td><td>ugyanez <code>sep="\\t"</code>-vel</td></tr>
<tr><td>.csv pontosvesszővel</td><td><code>read.csv2("adatok.csv", dec=",", na.strings="", stringsAsFactors=TRUE, fileEncoding = "")</code></td></tr>
<tr><td>.csv vesszővel</td><td><code>read.table("adatok.csv", header=TRUE, sep=",", stringsAsFactors=TRUE)</code></td></tr>
<tr><td>.sav (SPSS), .xls</td><td><code>library(foreign, pos=4); read.spss("adatok.sav", to.data.frame=TRUE)</code>, <code>library("readxl"); read_excel("adatok.xls")</code></td></tr>
<tr><td>csak egy csoport adatai</td><td><code>v[kat=="érték"]</code>, pl. <code>cipomeret[nem=="n"]</code></td></tr>
</table>
<p class="note">Csapdák:</p>
<ul class="note">
<li>A <code>dec</code> legyen az, ami a fájlban van.</li>
<li>Ha az ékezetes szöveg rosszul jön be, a fileEncoding legyen <code>"UTF8"</code> vagy <code>"iso-8859-2"</code>.</li>
<li>A <code>stringsAsFactors=TRUE</code> nélkül a szöveges oszlop nem csoportosító változó.</li>
<li>A szűrésnél dupla egyenlőségjel kell (<code>==</code>), és a csoport kódját a <code>table(kat)</code> mutatja meg pontosan.</li>
</ul>

<h3><code>1_leiro_es_abra.r</code>: becslések és ábrák</h3>
<table>
<tr><th>Feladat</th><th>Sor</th></tr>
<tr><td>mintaelemszám (a hiányzókkal együtt)</td><td><code>nrow(adatok)</code> vagy <code>length(v)</code></td></tr>
<tr><td>elemszám hiányzó adatok nélkül</td><td><code>sum(!is.na(v))</code></td></tr>
<tr><td>hiányzó adatok száma</td><td><code>sum(is.na(v))</code> (= <code>length(v) - sum(!is.na(v))</code>)</td></tr>
<tr><td>gyakoriságok, relatív gyakoriságok (valószínűségek becslése)</td><td><code>table(kat)</code>, <code>prop.table(table(kat))</code></td></tr>
<tr><td>oszlop- és kördiagram</td><td><code>barplot(prop.table(table(kat)))</code>, <code>pie(table(kat))</code></td></tr>
<tr><td>minimum, maximum, mintaterjedelem</td><td><code>range(v, na.rm=TRUE)</code>, <code>max(v, na.rm=TRUE) - min(v, na.rm=TRUE)</code></td></tr>
<tr><td>átlag (a várható érték becslése)</td><td><code>mean(v, na.rm=TRUE)</code></td></tr>
<tr><td>variancia, szórás becslése</td><td><code>var(v, na.rm=TRUE)</code>, <code>sd(v, na.rm=TRUE)</code></td></tr>
<tr><td>medián, kvartilisek, p-kvantilis, IQR</td><td><code>median(v, na.rm=TRUE)</code>, <code>quantile(v, na.rm=TRUE)</code>, <code>quantile(v, probs=c(p,q), na.rm=TRUE)</code>, <code>IQR(v, na.rm=TRUE)</code></td></tr>
<tr><td>ferdeség, csúcsosság</td><td><code>library(moments); skewness(v, na.rm=TRUE); kurtosis(v, na.rm=TRUE)</code></td></tr>
<tr><td>empirikus eloszlásfüggvény: ábra és érték x0-ban</td><td><code>plot(ecdf(v))</code>, <code>ecdf(v)(x0)</code></td></tr>
<tr><td>sűrűséghisztogram, boxplot</td><td><code>hist(v, freq=FALSE)</code>, <code>boxplot(v, range=0)</code></td></tr>
<tr><td>standardizálás, normális QQ-ábra</td><td><code>std_v = scale(v); qqnorm(std_v); abline(0,1, col="red")</code></td></tr>
<tr><td>bármelyik fenti csoportonként</td><td><code>tapply(v, list(kat), mean, na.rm=TRUE)</code> (a <code>mean</code> helyére bármelyik függvény), <code>boxplot(v~kat, range=0)</code></td></tr>
<tr><td>kovariancia, korreláció értéke</td><td><code>cov(v1, v2, use="complete.obs")</code>, <code>cor(v1, v2, use="complete.obs")</code></td></tr>
</table>
<p class="note">Csapdák: hiányzó adatnál a <code>na.rm=TRUE</code> nélkül az eredmény <code>NA</code>. A <code>prop.table</code> a nem hiányzó elemszámmal oszt. A <code>var</code> és az <code>sd</code> a korrigált (n − 1-es) becslés. A boxplot téglalapjának magassága az IQR, a teljes magassága (<code>range=0</code> mellett) a mintaterjedelem.</p>

<h3><code>2_parameteres.r</code>: KI és próbák</h3>
<table>
<tr><th>Feladat</th><th>Sor</th></tr>
<tr><td>egy várható érték = μ<sub>0</sub>?</td><td><code>t.test(v, alternative='two.sided', mu=0, conf.level=0.95)</code> (a <code>mu</code> helyére a feladat száma)</td></tr>
<tr><td>KI a várható értékre</td><td><code>t.test(v, conf.level=0.95)$conf.int</code></td></tr>
<tr><td>csak a próbastatisztika vagy a p-érték</td><td><code>t.test(…)$statistic</code>, <code>t.test(…)$p.value</code></td></tr>
<tr><td>két mérés <b>ugyanazokon</b> az egyedeken (előtte–utána)</td><td><code>t.test(v1, v2, paired=TRUE)</code></td></tr>
<tr><td>két csoport szórása egyenlő? KI a varianciák hányadosára</td><td><code>var.test(v ~ kat)</code>, <code>var.test(v ~ kat, conf.level=0.90)$conf.int</code></td></tr>
<tr><td>két csoport várható értéke, egyenlő szórással</td><td><code>t.test(v~kat, var.equal=TRUE)</code> (kétmintás t)</td></tr>
<tr><td>két csoport várható értéke, eltérő szórással</td><td><code>t.test(v~kat)</code> (Welch)</td></tr>
<tr><td>több csoport szórása egyenlő?</td><td><code>bartlett.test(v~kat)</code></td></tr>
<tr><td>több csoport várható értéke, egyenlő szórással</td><td><code>oneway.test(v~kat, var.equal = TRUE)</code> (ANOVA)</td></tr>
<tr><td>több csoport várható értéke, eltérő szórással</td><td><code>oneway.test(v~kat, var.equal = FALSE)</code> (Welch)</td></tr>
</table>
<p class="note">A csoportos feladatoknál előbb a szórásteszt jön (két csoportnál <code>var.test</code>, többnél <code>bartlett.test</code>), hacsak a feladat nem mondja ki, hogy a szórások egyenlők. A döntés: ha p &lt; 0,05, <b>elvetjük</b> a nullhipotézist, egyébként elfogadjuk. A „próbastatisztika &lt; p-érték” típusú válaszok mindig rosszak.</p>
<p class="note">A <code>3_nemparameteres.r</code>, a <code>4_regresszio.r</code> és az <code>egyeb.r</code> az 1. ZH-hoz nem kell: a χ²-, binomiális és Kolmogorov–Szmirnov-próba, a korrelációteszt és a regresszió a 2. ZH anyaga.</p>` },
{ id: 'melyik', type: 'quiz', title: 'Melyik szkript kell?', lead: 'Az 1. ZH anyagából, a gyakorló teszt feladataihoz hasonló kérdések. Döntsd el, melyik fájlt nyitnád meg. A kiértékelés után ott a pontos sor is.', round: 12,
  items: [
  { q: 'Olvassa be a tabulátorral tagolt emberek.txt-t!', o: F, a: 0, e: '<code>read.table("emberek.txt", header=TRUE, sep="\\t", na.strings="NA", strip.white=TRUE, stringsAsFactors=TRUE)</code>' },
  { q: 'Olvassa be az autok.xls fájlt!', o: F, a: 0, e: '<code>library("readxl"); autok &lt;- read_excel("autok.xls")</code>' },
  { q: 'Válassza ki a férfiak testmagasságát egy külön vektorba!', o: F, a: 0, e: 'Szűrés: <code>magassag[nem=="f"]</code>' },
  { q: 'Hány nem hiányzó adat van a súly változóban?', o: F, a: 1, e: '<code>sum(!is.na(suly))</code>' },
  { q: 'Hány hiányzó adat van a nők cipőméretében?', o: F, a: 1, e: '<code>sum(is.na(cipomeret[nem=="n"]))</code>. A szűrés a 0-s fájlból jön, a számolás az 1-esből.' },
  { q: 'Adjon becslést a Home.office változó értékeinek valószínűségeire!', o: F, a: 1, e: '<code>prop.table(table(Home.office))</code>' },
  { q: 'Ábrázolja a hajszín relatív gyakoriságait kördiagramon!', o: F, a: 1, e: '<code>pie(prop.table(table(Hajszin)))</code>' },
  { q: 'Mennyi a cipőméret interkvartilis terjedelme?', o: F, a: 1, e: '<code>IQR(cipomeret, na.rm=TRUE)</code>' },
  { q: 'Adjon becslést a cipőméret varianciájára!', o: F, a: 1, e: 'Becslés, nem teszt: <code>var(cipomeret, na.rm=TRUE)</code>' },
  { q: 'Mennyi a magasság mintaterjedelme?', o: F, a: 1, e: '<code>max(magassag, na.rm=TRUE) - min(magassag, na.rm=TRUE)</code>' },
  { q: 'Adja meg a magasság 0,9-kvantilisének becslését!', o: F, a: 1, e: '<code>quantile(magassag, probs=0.9, na.rm=TRUE)</code>' },
  { q: 'Adja meg a jövedelem ferdeségének becslését!', o: F, a: 1, e: '<code>library(moments); skewness(Jovedelem, na.rm=TRUE)</code>' },
  { q: 'Mennyi az empirikus eloszlásfüggvény értéke a 165 cm-es helyen?', o: F, a: 1, e: '<code>ecdf(Magassag)(165)</code>' },
  { q: 'Mennyi a magasság várható értékének becslése a „törpe” csoportban?', o: F, a: 1, e: '<code>tapply(magassag, list(csoport), mean, na.rm=TRUE)</code>' },
  { q: 'Ábrázolja a férfiak és a nők magasságát boxploton!', o: F, a: 1, e: '<code>boxplot(magassag~nem, range=0)</code>' },
  { q: 'Tesztelje, hogy a notadmit csoportban a GPA várható értéke 2,4!', o: F, a: 2, e: '<code>t.test(GPA[De=="notadmit"], mu=2.4)</code>' },
  { q: 'Adjon 99%-os konfidenciaintervallumot a súly várható értékére!', o: F, a: 2, e: '<code>t.test(suly, conf.level=0.99)$conf.int</code>' },
  { q: 'Adjon 90%-os KI-t a két csoport varianciájának hányadosára!', o: F, a: 2, e: '<code>var.test(magassag ~ csoport, conf.level=0.90)$conf.int</code>' },
  { q: 'Hatásos-e a kezelés? 15 beteg vérnyomása kezelés előtt és után.', o: F, a: 2, e: '<code>t.test(elotte, utana, paired=TRUE)</code>' },
  { q: 'Megegyezik-e a férfiak és a nők magasságának szórása?', o: F, a: 2, e: '<code>var.test(magassag ~ nem)</code>' },
  { q: 'Megegyezik-e a két csoport várható magassága (a szórások eltérnek)?', o: F, a: 2, e: '<code>t.test(magassag ~ csoport)</code> (Welch)' },
  { q: 'Megegyezik-e a csavarok mérete mindhárom napon (egyenlő szórással)?', o: F, a: 2, e: '<code>oneway.test(meret ~ nap, var.equal = TRUE)</code>' },
  { q: 'Megegyezik-e a négy hajszín-csoport magasságának szórása?', o: F, a: 2, e: '<code>bartlett.test(Magassag~Hajszin)</code>' },
  { q: 'Csak a p-értéket kérik az egymintás t-próbából (μ<sub>0</sub> = 100).', o: F, a: 2, e: '<code>t.test(v, mu=100)$p.value</code>' }
]},
{ id: 'parancs', type: 'quiz', title: 'Melyik sor kell?', lead: 'A második lépés: a fájlon belül melyik sort futtasd. A <code>v</code> helyére egy szám oszlop neve kerül (pl. <code>magassag</code>), a <code>v1</code> és <code>v2</code> helyére két szám oszlopé (pl. <code>VIQ</code>, <code>PIQ</code>), a <code>kat</code> helyére a csoportokat tartalmazó oszlopé (pl. <code>nem</code>). Az oszlopok nevét a <code>names(adatok)</code> írja ki. A példák <code>attach(adatok)</code> után működnek, enélkül <code>emberek$magassag</code> alakban kell írni őket.', round: 10,
  items: [
  { q: 'Kezelés előtti és utáni vérnyomás ugyanazokon a betegeken. Hatásos-e a kezelés?<br><small class="note">Pl. <code>v1</code> = <code>elotte</code> (vérnyomás előtte), <code>v2</code> = <code>utana</code> (vérnyomás utána)</small>', o: ['<code>t.test(v1, v2, paired=TRUE)</code>', '<code>t.test(v~kat)</code>', '<code>var.test(v1 ~ v2)</code>', '<code>oneway.test(v~kat, var.equal = TRUE)</code>'], a: 0, e: 'Beírva: <code>t.test(elotte, utana, paired=TRUE)</code>' },
  { q: 'Két csoport. Az F-próba nem vetette el a szórások egyenlőségét. Egyenlő-e a várható érték?<br><small class="note">Pl. <code>v</code> = <code>magassag</code> (a mért szám), <code>kat</code> = <code>nem</code> (férfi vagy nő)</small>', o: ['<code>t.test(v~kat)</code>', '<code>t.test(v~kat, var.equal=TRUE)</code>', '<code>oneway.test(v~kat, var.equal = FALSE)</code>', '<code>t.test(v1, v2, paired=TRUE)</code>'], a: 1, e: 'Beírva: <code>t.test(magassag~nem, var.equal=TRUE)</code>' },
  { q: 'Két csoport. Az F-próba p-értéke 0,00001. Egyenlő-e a várható érték?<br><small class="note">Pl. <code>v</code> = <code>magassag</code> (a mért szám), <code>kat</code> = <code>csoport</code> (törpe vagy óriás)</small>', o: ['<code>t.test(v~kat, var.equal=TRUE)</code>', '<code>t.test(v~kat)</code>', '<code>var.test(v ~ kat)</code>', '<code>bartlett.test(v~kat)</code>'], a: 1, e: 'A szórások eltérnek, ezért a Welch-próba kell. Ez az alapbeállítás.<br>Beírva: <code>t.test(magassag~csoport)</code>' },
  { q: 'Három nap, a szórás a feladat szerint nem változik. Ugyanaz-e a várható méret?<br><small class="note">Pl. <code>v</code> = <code>meret</code> (a csavar mérete), <code>kat</code> = <code>nap</code> (1., 2. vagy 3. nap)</small>', o: ['<code>oneway.test(meret ~ nap, var.equal = TRUE)</code>', '<code>oneway.test(meret ~ nap, var.equal = FALSE)</code>', '<code>t.test(meret ~ nap)</code>', '<code>bartlett.test(meret ~ nap)</code>'], a: 0, e: 'Egyszempontos ANOVA. A <code>t.test(v~kat)</code> csak két csoportra jó.<br>Beírva: <code>oneway.test(meret ~ nap, var.equal = TRUE)</code>' },
  { q: 'Négy csoport, a Bartlett-próba elvetette a szórások egyenlőségét. Egyenlő-e a várható érték?<br><small class="note">Pl. <code>v</code> = <code>Magassag</code>, <code>kat</code> = <code>Hajszin</code> (barna, fekete, szőke, vörös)</small>', o: ['<code>oneway.test(v~kat, var.equal = TRUE)</code>', '<code>oneway.test(v~kat, var.equal = FALSE)</code>', '<code>t.test(v~kat)</code>', '<code>var.test(v ~ kat)</code>'], a: 1, e: 'Beírva: <code>oneway.test(Magassag~Hajszin, var.equal = FALSE)</code>' },
  { q: '90%-os KI a két csoport varianciájának hányadosára:<br><small class="note">Pl. <code>v</code> = <code>magassag</code>, <code>kat</code> = <code>csoport</code> (törpe vagy óriás)</small>', o: ['<code>t.test(v~kat, conf.level=0.90)$conf.int</code>', '<code>var.test(v ~ kat, conf.level=0.90)$conf.int</code>', '<code>var(v)/var(v)</code>', '<code>bartlett.test(v~kat)</code>'], a: 1, e: 'Beírva: <code>var.test(magassag ~ csoport, conf.level=0.90)$conf.int</code>' },
  { q: 'A notadmit csoportban a GPA várható értéke 2,4?<br><small class="note">Pl. <code>GPA</code> a szám oszlop (ez a <code>v</code>), <code>De</code> a csoport oszlop (ez a <code>kat</code>), <code>notadmit</code> az egyik csoport neve</small>', o: ['<code>t.test(GPA ~ De, mu=2.4)</code>', '<code>t.test(GPA[De=="notadmit"], mu=2.4)</code>', '<code>t.test(GPA, mu=2.4)</code>', '<code>var.test(GPA ~ De)</code>'], a: 1, e: 'Előbb szűrünk a csoportra, utána egymintás t-próba.<br>Beírva: <code>t.test(GPA[De=="notadmit"], mu=2.4)</code>' },
  { q: 'Csak a nők cipőmérete:<br><small class="note">Pl. <code>cipomeret</code> a szám oszlop, <code>nem</code> a csoport oszlop, a nők kódja benne <code>n</code></small>', o: ['<code>cipomeret[nem=="n"]</code>', '<code>cipomeret[nem="n"]</code>', '<code>cipomeret==nem</code>', '<code>table(cipomeret, nem)</code>'], a: 0, e: 'A feltételhez dupla egyenlőségjel kell.<br>Beírva: <code>cipomeret[nem=="n"]</code>' },
  { q: 'A fájl tabulátorral tagolt. Melyik paraméter kell a read.table-be?<br><small class="note">Pl. a fájl neve <code>emberek.txt</code>, a tabulátor jele R-ben <code>\\t</code></small>', o: ['<code>sep=""</code>', '<code>sep="\\t"</code>', '<code>dec=","</code>', '<code>sep=";"</code>'], a: 1, e: 'Beírva: <code>emberek = read.table("emberek.txt", header=TRUE, sep="\\t")</code>' },
  { q: 'Hiányzó adatok száma:<br><small class="note">Pl. <code>v</code> = <code>cipomeret</code></small>', o: ['<code>sum(!is.na(v))</code>', '<code>sum(is.na(v))</code>', '<code>length(v)</code>', '<code>na.omit(v)</code>'], a: 1, e: 'Beírva: <code>sum(is.na(cipomeret))</code>' },
  { q: 'Elemszám a hiányzó adatok nélkül:<br><small class="note">Pl. <code>v</code> = <code>cipomeret</code>, <code>adatok</code> = <code>emberek</code></small>', o: ['<code>length(v)</code>', '<code>sum(!is.na(v))</code>', '<code>nrow(adatok)</code>', '<code>ncol(adatok)</code>'], a: 1, e: 'Beírva: <code>sum(!is.na(cipomeret))</code>' },
  { q: 'A variancia becslése:<br><small class="note">Pl. <code>v</code> = <code>cipomeret</code></small>', o: ['<code>var(v, na.rm=TRUE)</code>', '<code>sd(v, na.rm=TRUE)</code>', '<code>var.test(v ~ kat)</code>', '<code>IQR(v, na.rm=TRUE)</code>'], a: 0, e: 'Az <code>sd</code> a szórás, ennek a négyzete a variancia.<br>Beírva: <code>var(cipomeret, na.rm=TRUE)</code>' },
  { q: 'Az értékek valószínűségeinek becslése:<br><small class="note">Pl. <code>kat</code> = <code>Home.office</code> (szembe fal, oldalsó fal, padló)</small>', o: ['<code>table(kat)</code>', '<code>summary(kat)</code>', '<code>prop.table(table(kat))</code>', '<code>length(kat)</code>'], a: 2, e: 'Beírva: <code>prop.table(table(Home.office))</code>' },
  { q: 'A várható érték becslése csoportonként:<br><small class="note">Pl. <code>v</code> = <code>magassag</code>, <code>kat</code> = <code>csoport</code> (törpe vagy óriás)</small>', o: ['<code>tapply(v, list(kat), mean, na.rm=TRUE)</code>', '<code>mean(v)</code>', '<code>table(v, kat)</code>', '<code>summary(kat)</code>'], a: 0, e: 'Beírva: <code>tapply(magassag, list(csoport), mean, na.rm=TRUE)</code>' },
  { q: 'Csak a p-értéket kérik:<br><small class="note">Pl. <code>v</code> = <code>Weight</code>, és a feladat szerint a várható érték 150, tehát <code>mu=0</code> helyett <code>mu=150</code></small>', o: ['<code>t.test(v, mu=0)$statistic</code>', '<code>t.test(v, mu=0)$p.value</code>', '<code>t.test(v)$estimate</code>', '<code>t.test(v)$conf.int</code>'], a: 1, e: 'Beírva: <code>t.test(Weight, mu=150)$p.value</code>' },
  { q: 'A p-érték 0,03, a szignifikanciaszint 5%. A döntés:', o: ['Elfogadjuk a nullhipotézist', 'Elvetjük a nullhipotézist', 'Nem lehet dönteni', 'A próbastatisztikától függ'], a: 1 },
  { q: '99%-os KI a várható értékre:<br><small class="note">Pl. <code>v</code> = <code>suly</code></small>', o: ['<code>t.test(v, conf.level=0.99)$conf.int</code>', '<code>t.test(v, mu=0.99)</code>', '<code>quantile(v, 0.99)</code>', '<code>var.test(v, conf.level=0.99)</code>'], a: 0, e: 'Beírva: <code>t.test(suly, conf.level=0.99)$conf.int</code>' }
]},

{ id: 'zh1', type: 'topics', title: '1. ZH típusfeladatai R-rel', lead: 'Az R feladatok programozóknak első két fejezete a CooSpace-en kiadott megoldásokkal. A végeredmények számait használd ellenőrzésre. A pótlón ugyanezek a lépések kellenek, más adatokkal vagy kérdésekkel.',
  items: [
  { h: 'Beolvasás' },
  { t: 'Adatfájlok beolvasása (csv, txt, sav)', x: `<pre>kerdoiv &lt;- read.csv2("kerdoiv.csv", dec = ",", stringsAsFactors = TRUE,
                     fileEncoding = "iso-8859-2")     # ; tagolt, tizedesvessző
emberek &lt;- read.table("emberek.txt", header = TRUE, sep = "", na.strings = "NA",
                      dec = ",", strip.white = TRUE)
library(foreign)
brain &lt;- read.spss("brain.sav", to.data.frame = TRUE)
attach(kerdoiv)   # utána a változók név szerint: Magassag, Hajszin …
summary(kerdoiv); str(kerdoiv)</pre>` },
  { h: 'Becslések, ábrák' },
  { t: 'Mintaelemszám, gyakoriság, relatív gyakoriság, oszlop- és kördiagram', b: ['Mintaelemszám: <code>nrow(kerdoiv)</code>, itt 120.', 'Gyakoriság: <code>table(Hajszin)</code>, eredmény: 88 barna, 8 fekete, 21 szőke, 2 vörös (1 hiányzó). Relatív gyakoriság: <code>table(Hajszin)/n</code>, eredmény: 0,739, 0,067, 0,176, 0,017.', 'Ábrák: <code>barplot(table(Hajszin)/n)</code> és <code>pie(table(Hajszin)/n)</code>, mentés az Export gombbal.'] },
  { t: 'Hiányzó adat, minimum, empirikus eloszlásfüggvény', b: ['Nem hiányzó elemek száma: <code>length(na.omit(Magassag))</code>, itt 119.', 'Minimum: <code>min(Magassag, na.rm = TRUE)</code>, itt 150.', 'Ábra: <code>plot(ecdf(Magassag))</code>. Értéke egy pontban: <code>ecdf(Magassag)(165)</code>, itt 0,2353.'] },
  { t: 'Sűrűséghisztogram, ferdeség, átlag és medián', b: ['Hisztogram: <code>hist(Magassag, freq = FALSE)</code>.', 'Ferdeség: <code>skewness(Magassag, na.rm = TRUE)</code> (csomag a Segédeszközök szkriptjeiből), itt 0,317. Átlag: <code>mean(…, na.rm = TRUE)</code>, itt 172,9. Medián: 170.', 'A jövedelem ferdesége 1,27, átlaga 178 356, mediánja 155 000. Jobbra ferde eloszlás, az átlag nagyobb a mediánnál.'] },
  { t: 'Új változó, kvartilisek, boxplot', b: ['Testtömegindex: <code>ttidx &lt;- suly/(magassag/100)^2</code>.', 'Kvartilisek: <code>quantile(ttidx)</code> vagy <code>summary(ttidx)</code>, itt 20,95; 23,15; 24,39.', 'Ábra: <code>boxplot(ttidx, range = 0)</code>. A range = 0 nélkül a kilógó adat külön pontként jelenik meg.'] },
  { t: 'Várható érték és variancia becslése csoportonként', b: ['<code>mean(magassag)</code> = 174,09, <code>var(magassag)</code> = 66,81 (korrigált empirikus variancia).', 'Csoportonként: <code>tapply(magassag, nem, mean)</code>, a férfiak átlaga 176,8, a nőké 166,3. <code>tapply(magassag, nem, var)</code>: 56,40 és 15,87.', 'Ábra: <code>barplot(tapply(magassag, nem, mean))</code>, illetve <code>boxplot(magassag ~ nem)</code>.'] },
  { t: 'Standardizálás, hisztogram, QQ-ábra', b: ['<code>z &lt;- scale(magassag)</code>, <code>hist(z, freq = FALSE)</code>.', '<code>qqnorm(z); qqline(z)</code> (vagy qqplot és abline). Ha a pontok a vonalon vannak, az normalitásra utal.'] },
  { h: 'Konfidenciaintervallum, paraméteres próbák (brain.sav)' },
  { t: 'Egymintás t-próba és konfidenciaintervallum', b: ['<code>t.test(Weight, mu = 80)</code>: t = 18,66, p &lt; 2,2·10<sup>−16</sup>, tehát elvetjük. Az átlag 151,05, a súly valószínűleg fontban van.', '<code>t.test(Weight, mu = 150)</code>: t = 0,276, p = 0,784, tehát elfogadjuk.', 'A 95%-os KI: (143,34; 158,77). A 80-at nem tartalmazza, a 150-et igen, ez összhangban van a két teszttel.'] },
  { t: 'Páros t-próba (VIQ és PIQ)', b: ['Összetartozó minták (ugyanaz az ember), ezért: <code>t.test(VIQ, PIQ, paired = TRUE)</code>.', 'A különbség 95%-os KI-je (−3,60; 6,25), t = 0,545, p = 0,589, tehát nincs szignifikáns eltérés.', 'Ugyanez egymintás próbával: <code>t.test(VIQ - PIQ, mu = 0)</code> azonos eredményt ad.'] },
  { t: 'F-próba szórásegyenlőségre', b: ['Két független csoport (nem): <code>var.test(VIQ ~ Gender)</code>, F = 0,714, p = 0,470, tehát elfogadjuk.', 'Ebből nem következik, hogy a szórások egyenlők, csak annyi, hogy nincs szignifikáns eltérés.'] },
  { t: 'Kétmintás t-próba és Welch-próba, 90%-os KI', b: ['Egyenlő szórással: <code>t.test(VIQ ~ Gender, var.equal = TRUE, conf.level = 0.90)</code>, KI (−18,46; 6,86), t = −0,773, p = 0,4445.', 'Szórásegyenlőség nélkül (Welch): <code>t.test(VIQ ~ Gender, conf.level = 0.90)</code>, KI (−18,47; 6,87), p = 0,4447. Ez az intervallum hosszabb.'] },
  { t: 'Kétmintás t-próba és ANOVA két csoportra', b: ['<code>t.test(PIQ ~ Gender, var.equal = TRUE)</code>: t = −0,160, p = 0,874.', '<code>summary(aov(PIQ ~ Gender))</code>: F = 0,0255 = t², ugyanaz a p-érték, ugyanaz a döntés.'] },
  { t: 'Több csoport várható értéke, eltérő szórással', b: ['Hajszín szerint 4 független minta. Bartlett: <code>bartlett.test(Magassag ~ Hajszin)</code>, p = 0,065. A kis csoport miatt nem tételezzük fel az egyenlő szórást.', 'Welch-féle ANOVA: <code>oneway.test(Magassag ~ Hajszin)</code>, F = 1,04, p = 0,458, tehát nincs szignifikáns eltérés.'] }
]},
{ id: 'proba', type: 'html', title: 'Melyik próbát használjam? (vizsgához)', lead: 'A vizsgakvízhez: az osszefoglalo.pdf táblázata, benne a 2. ZH nemparaméteres próbái is, mindegyik mellett a Segédeszközök szkriptjének pontos sorával. 20 elemű minta már nagynak számít.', html: `
<div class="cg">
<div><b>Egy várható érték, σ ismert</b>u-próba. Feltétel: normális vagy nagy minta. H<sub>0</sub>: μ = μ<sub>0</sub>.<code>(mean(v)-m0)/(sigma/sqrt(n))  # nincs a szkriptekben, kézzel</code></div>
<div><b>Egy várható érték</b>Egymintás t-próba. Feltétel: normális vagy nagy minta. H<sub>0</sub>: μ = μ<sub>0</sub>.<code>t.test(v, mu=m0)  # 2_parameteres.r</code></div>
<div><b>Összetartozó (páros) minták várható értéke</b>Páros t-próba. Feltétel: normális vagy nagy minták. H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0.<code>t.test(v1, v2, paired=TRUE)  # 2_parameteres.r</code></div>
<div><b>Két független minta, egyenlő szórás</b>Kétmintás t-próba. Feltétel: normális vagy nagy minták. H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub>.<code>t.test(v~kat, var.equal=TRUE)  # 2_parameteres.r</code></div>
<div><b>Két független minta, a szórás nem feltételezhető egyenlőnek</b>Welch-próba. H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub>.<code>t.test(v~kat)  # 2_parameteres.r</code></div>
<div><b>Két független minta szórása</b>F-próba. Feltétel: normális, független minták. H<sub>0</sub>: σ<sub>1</sub>²/σ<sub>2</sub>² = 1.<code>var.test(v ~ kat)  # 2_parameteres.r</code></div>
<div><b>k független minta várható értéke, egyenlő szórás</b>Egyszempontos ANOVA. H<sub>0</sub>: μ<sub>1</sub> = … = μ<sub>k</sub>.<code>oneway.test(v~kat, var.equal = TRUE)  # 2_parameteres.r</code></div>
<div><b>k független minta várható értéke, eltérő szórás</b>A Welch-próba általánosítása.<code>oneway.test(v~kat, var.equal = FALSE)  # 2_parameteres.r</code></div>
<div><b>k minta szórása</b>Bartlett-próba. Feltétel: normális, független minták. H<sub>0</sub>: σ<sub>1</sub> = … = σ<sub>k</sub>.<code>bartlett.test(v~kat)  # 2_parameteres.r</code></div>
<div><b>Egy esemény valószínűsége</b>Binomiális próba. H<sub>0</sub>: P(A) = p<sub>0</sub>.<code>k = table(kat)[2]; binom.test(k, n, p = 0.5)  # 3_nemparameteres.r</code></div>
<div><b>Véges sok esemény adott valószínűségei</b>χ²-próba illeszkedésre. Feltétel: nagy minta. H<sub>0</sub>: P(E<sub>i</sub>) = p<sub>i</sub>.<code>chisq.test(table(kat), p=c(.5,.3,.1,.1))  # 3_nemparameteres.r</code></div>
<div><b>Folytonos eloszlásfüggvény illeszkedése</b>Kolmogorov–Szmirnov-próba. H<sub>0</sub>: F<sub>ξ</sub> = F<sub>0</sub>. Normalitásra becsült paraméterekkel a Lilliefors-változat kell.<code>library(nortest); lillie.test(v)  # 3_nemparameteres.r</code></div>
<div><b>Becsléses illeszkedés</b>χ²-próba becsült paraméterekkel. Feltétel: nagy minta. A szabadsági fok a becsült paraméterek számával csökken.<code>library(nortest); pearson.test(v)  # normalitásra, 3_nemparameteres.r</code></div>
<div><b>Két minta eloszlása azonos (folytonos)</b>Kétmintás K–Sz. Feltétel: folytonos eloszlások, független minták. H<sub>0</sub>: F<sub>ξ</sub> = F<sub>η</sub>.<code>ks.test(v~kat)  # 3_nemparameteres.r</code></div>
<div><b>Homogenitás (kevés értékű diszkrét)</b>χ²-próba homogenitásra. Feltétel: nagy, független minták.<code>chisq.test(kat1, kat2, correct=F)  # 3_nemparameteres.r</code></div>
<div><b>Függetlenség (kevés értékű diszkrét)</b>χ²-próba függetlenségre, kontingenciatáblán. A várt gyakoriság ν<sub>i•</sub>ν<sub>•j</sub>/n.<code>chisq.test(kat1, kat2, correct=F); chisq.test(kat1, kat2)$expected</code></div>
<div><b>Függetlenség (normális vagy nagy minták)</b>Pearson-féle korrelációteszt.<code>cor.test(v1, v2, method="pearson")  # 3_nemparameteres.r</code></div>
<div><b>Függetlenség (folytonos, nem normális)</b>Spearman-féle rangkorreláció-teszt.<code>cor.test(v1, v2, method="spearman")  # 3_nemparameteres.r</code></div>
<div><b>Lineáris kapcsolat leírása</b>Lineáris regresszió: a meredekség tesztje és konfidenciaintervalluma, R².<code>modell = lm(v2~v1); summary(modell); confint(modell)  # 4_regresszio.r</code></div>
</div>
<p class="note">Döntés: ha p &lt; α (általában 0,05), elvetjük H<sub>0</sub>-t. Ha p ≥ α, a szokásos fogalmazás: „nincs szignifikáns eltérés” (ez nem bizonyítja H<sub>0</sub>-t).</p>` },
{ id: 'kviz', type: 'quiz', title: 'Elméleti kvíz', lead: 'A vizsgakvízhez: becslések, próbák, feltételek, döntések.', round: 12,
  items: [
  { q: 'A mintaátlag a várható érték…', o: ['torzított becslése', 'torzítatlan becslése', 'csak nagy mintára becslése', 'nem becslése'], a: 1 },
  { q: 'Az empirikus variancia (1/n-es) a varianciát átlagosan…', o: ['pontosan becsli', 'felülbecsli', 'alulbecsli', 'nem becsli'], a: 2, e: 'E(V<sub>n</sub>) = (n − 1)/n · D². Ezért használjuk a korrigált, n/(n − 1)-gyel szorzott változatot.' },
  { q: 'Mit mond ki a Glivenko–Cantelli-tétel?', o: ['A mintaátlag normális eloszlású', 'Az empirikus eloszlásfüggvény 1 valószínűséggel egyenletesen tart az elméletihez', 'A medián torzítatlan', 'A korreláció 0'], a: 1 },
  { q: 'Mennyi a normális eloszlás ferdesége és csúcsossága?', o: ['0 és 0', '0 és 3', '1 és 3', '3 és 0'], a: 1 },
  { q: 'Jobbra ferde eloszlásnál általában:', o: ['átlag < medián', 'átlag ≈ medián', 'átlag > medián', 'nincs medián'], a: 2 },
  { q: 'Mit ábrázol a boxplot doboza?', o: ['A minimumot és a maximumot', 'Az alsó és a felső kvartilist, benne a mediánnal', 'Az átlagot és a szórást', 'A konfidenciaintervallumot'], a: 1 },
  { q: 'Ha a p-érték kisebb a szignifikanciaszintnél:', o: ['elfogadjuk H<sub>0</sub>-t', 'elvetjük H<sub>0</sub>-t', 'nem döntünk', 'növeljük a mintát'], a: 1 },
  { q: 'Az elsőfajú hiba:', o: ['hamis H<sub>0</sub> elfogadása', 'igaz H<sub>0</sub> elvetése', 'rossz modell', 'kerekítési hiba'], a: 1, e: 'A valószínűsége legfeljebb α.' },
  { q: 'A másodfajú hiba:', o: ['hamis H<sub>0</sub> elfogadása', 'igaz H<sub>0</sub> elvetése', 'hiányzó adat', 'p-érték > 1'], a: 0 },
  { q: 'A 95%-os KI a várható értékre nem tartalmazza μ<sub>0</sub>-t. Mit dönt a kétoldali egymintás t-próba 5%-on?', o: ['Elfogadja H<sub>0</sub>: μ = μ<sub>0</sub>-t', 'Elveti H<sub>0</sub>-t', 'Nem lehet tudni', 'Csak egyoldali próbánál dönthető el'], a: 1 },
  { q: 'Hogyan változik a KI hossza, ha n nő (azonos megbízhatóság mellett)?', o: ['Nő', 'Csökken', 'Nem változik', 'Kétszeresére nő'], a: 1 },
  { q: 'Hogyan változik a KI hossza, ha a megbízhatósági szintet 95%-ról 99%-ra emeljük?', o: ['Nő', 'Csökken', 'Nem változik', 'Nullára csökken'], a: 0 },
  { q: 'Mikor használunk páros t-próbát?', o: ['Két független csoportnál', 'Összetartozó mintáknál (pl. ugyanaz a személy két mérése)', 'Szórások összehasonlításakor', 'Diszkrét adatnál'], a: 1 },
  { q: 'Mit tesztel az F-próba?', o: ['Két független normális minta szórásának egyenlőségét', 'Két várható érték egyenlőségét', 'A függetlenséget', 'A normalitást'], a: 0 },
  { q: 'Miben különbözik a Welch-próba a kétmintás t-próbától?', o: ['Páros mintára való', 'Nem feltételezi a szórások egyenlőségét', 'Nemparaméteres', 'Csak nagy mintára jó'], a: 1 },
  { q: 'Két csoport esetén mi a kapcsolat az egyszempontos ANOVA F-statisztikája és a kétmintás t-statisztika között?', o: ['F = t', 'F = t²', 'F = 1/t', 'Nincs kapcsolat'], a: 1 },
  { q: 'Melyik próba vizsgálja több (k > 2) normális minta szórásának egyenlőségét?', o: ['F-próba', 'Bartlett-próba', 'Kolmogorov–Szmirnov', 'Spearman'], a: 1 },
  { q: 'A Kolmogorov–Szmirnov-próba feltétele:', o: ['diszkrét eloszlás', 'folytonos eloszlásfüggvény', 'kevés értékű változó', 'páros minta'], a: 1 },
  { q: 'Mennyi a várt gyakoriság a χ²-függetlenségvizsgálatban az (i, j) cellában?', o: ['ν<sub>ij</sub>/n', 'ν<sub>i•</sub>·ν<sub>•j</sub>/n', 'n/(rs)', 'ν<sub>i•</sub>+ν<sub>•j</sub>'], a: 1 },
  { q: 'Melyik próba illik két kevés értékű diszkrét változó függetlenségéhez?', o: ['Pearson-korrelációteszt', 'χ²-próba függetlenségre', 'Páros t-próba', 'F-próba'], a: 1 },
  { q: 'Folytonos, de nem normális összetartozó változók függetlenségére melyik a megfelelő?', o: ['Pearson', 'Spearman', 'Bartlett', 'ANOVA'], a: 1 },
  { q: 'Mit tesztel a Pearson-féle korrelációteszt?', o: ['A szórások egyenlőségét', 'A függetlenséget (ρ = 0), normális vagy nagy összetartozó mintákon', 'A normalitást', 'A várható értékek egyenlőségét'], a: 1 },
  { q: 'Egyszerű lineáris regresszióban az R² (determinációs együttható):', o: ['a meredekség', 'a függő változó szórásának a modell által megmagyarázott hányada, amely r²', 'a p-érték', 'mindig 1'], a: 1 },
  { q: 'Hány elemű minta számít már nagynak az összefoglaló szerint?', o: ['5', '10', '20', '100'], a: 2 },
  { q: 'A próba elfogadta H<sub>0</sub>-t. Helyes következtetés:', o: ['H<sub>0</sub> biztosan igaz', 'Nem találtunk szignifikáns eltérést', 'H<sub>1</sub> igaz', 'A minta hibás'], a: 1 },
  { q: 'Mi az egymintás t-próba statisztikája?', o: ['(x̄ − μ<sub>0</sub>)/(s/√n)', '(x̄ − μ<sub>0</sub>)/s', 'x̄/s', 's²/σ²'], a: 0, e: 'n − 1 szabadsági fokú t-eloszlást követ.' },
  { q: 'Mit tesztel a binomiális próba?', o: ['P(A) = p<sub>0</sub>', 'μ = μ<sub>0</sub>', 'σ<sub>1</sub> = σ<sub>2</sub>', 'függetlenséget'], a: 0 },
  { q: 'Az álvéletlenszám-generátor:', o: ['valódi fizikai véletlent ad', 'determinisztikus algoritmus, amely kezdőértékből (seed) véletlennek tűnő sorozatot ad', 'csak normális eloszlást ad', 'nem reprodukálható'], a: 1, e: 'R-ben a set.seed() teszi reprodukálhatóvá.' },
  { q: 'Hogyan állítható elő F eloszlású véletlen szám egyenletes U-ból (inverz transzformáció)?', o: ['F(U)', 'F<sup>−1</sup>(U)', 'U²', '1/U'], a: 1 },
  { q: 'Melyik R-parancs ad Welch-féle ANOVA-t (eltérő szórásokkal)?', o: ['aov', 'oneway.test(x ~ g)', 'var.test', 'bartlett.test'], a: 1 },
  { q: 'Melyik R-parancs ad 90%-os KI-t a két csoport várható értékének különbségére, egyenlő szórással?', o: ['t.test(x ~ g, conf.level = 0.9, var.equal = TRUE)', 'var.test(x ~ g, conf.level = 0.9)', 'confint(x)', 'quantile(x, 0.9)'], a: 0 },
  { q: 'Melyik a medián előnye az átlaggal szemben?', o: ['Mindig torzítatlan', 'Robusztus a kiugró értékekre', 'Kisebb a szórása normális esetben', 'Egyszerűbb képlet'], a: 1 }
]},
{ id: 'kartyak', type: 'cards', title: 'Kártyák', lead: 'Definíciók és képletek.',
  items: [
  { q: 'Korrigált empirikus variancia', a: 'V<sub>n</sub>* = 1/(n − 1) · Σ(ξ<sub>i</sub> − ξ̄)². Torzítatlan, R-ben <code>var()</code>.' },
  { q: 'Empirikus eloszlásfüggvény', a: 'F<sub>n</sub>(x) = |{ i : ξ<sub>i</sub> ≤ x }| / n. Lépcsős függvény, R-ben <code>ecdf(x)</code>.' },
  { q: 'Sűrűséghisztogram', a: 'f<sub>n</sub>(x) = ν<sub>k</sub> / (n·h<sub>n</sub>), ha x ∈ I<sub>k</sub> (h<sub>n</sub> hosszú intervallumok).' },
  { q: 'Ferdeség és csúcsosság', a: 'm<sub>3</sub><sup>c</sup> / (m<sub>2</sub><sup>c</sup>)<sup>3/2</sup> és m<sub>4</sub><sup>c</sup> / (m<sub>2</sub><sup>c</sup>)². A normális eloszlásnál 0 és 3.' },
  { q: 'p-kvantilis', a: 'Q(p) = inf{ x : F(x) ≥ p }. Kvartilisek: p = 1/4, 1/2 (medián), 3/4.' },
  { q: 'QQ-ábra', a: 'Az elméleti eloszlás kvantilisei a rendezett mintaelemek függvényében. Ha a pontok egy egyenesen vannak, a minta illeszkedik az eloszláshoz.' },
  { q: 'Konfidenciaintervallum a várható értékre (σ ismeretlen)', a: 'x̄ ± t<sub>n−1, 1−α/2</sub> · s/√n.' },
  { q: 'Szignifikanciaszint és p-érték', a: 'α: az elsőfajú hiba megengedett valószínűsége. p-érték: annak valószínűsége, hogy H<sub>0</sub> mellett legalább ilyen extrém statisztikát kapunk. Ha p < α, elvetjük H<sub>0</sub>-t.' },
  { q: 'Empirikus kovariancia és korreláció', a: 'C<sub>n</sub> = 1/n · Σ(ξ<sub>i</sub> − ξ̄)(η<sub>i</sub> − η̄). r = C / (s<sub>ξ</sub>s<sub>η</sub>), értéke −1 és 1 között.' },
  { q: 'Lineáris regresszió becslése', a: 'b̂ = C(x, y)/V(x), â = ȳ − b̂x̄ (legkisebb négyzetek). R-ben <code>lm(y ~ x)</code>.' },
  { q: 'Regresszió: a meredekség tesztje', a: 'H<sub>0</sub>: b = 0 (nincs lineáris kapcsolat). A <code>summary(lm)</code> t-próbája, KI-je a <code>confint</code>-ből.' },
  { q: 'χ²-próba feltétele', a: 'Nagy minta: a várt gyakoriságok ne legyenek túl kicsik (ökölszabály szerint ≥ 5).' },
  { q: 'ANOVA alapötlete', a: 'A teljes szórásnégyzetet csoportok közötti és csoporton belüli részre bontja. F = (csoportok közötti / (k − 1)) / (csoporton belüli / (n − k)).' },
  { q: 'Lineáris kongruenciális generátor', a: 'x<sub>n+1</sub> = (a·x<sub>n</sub> + c) mod m, és u<sub>n</sub> = x<sub>n</sub>/m ≈ egyenletes eloszlású [0, 1)-en.' },
  { q: 'Monte Carlo-módszer', a: 'Véletlen mintavétellel közelítünk egy mennyiséget (pl. várható értéket vagy integrált), a pontosság kb. 1/√n ütemben javul.' }
]}
]
}); }
