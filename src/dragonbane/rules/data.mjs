// Dragonbane game data. Descriptions are short original Hungarian summaries, not rulebook text.
// Sources and what still needs checking against the rulebook: docs/dragonbane-sheet.md

export const ATTRS = ['STR', 'CON', 'AGL', 'INT', 'WIL', 'CHA'];

export const ATTR_NAMES = { STR: 'Strength', CON: 'Constitution', AGL: 'Agility', INT: 'Intelligence', WIL: 'Willpower', CHA: 'Charisma' };

export const CONDITIONS = {
  STR: { name: 'Exhausted', hu: 'Kimerült' },
  CON: { name: 'Sickly', hu: 'Beteges' },
  AGL: { name: 'Dazed', hu: 'Kábult' },
  INT: { name: 'Angry', hu: 'Dühös' },
  WIL: { name: 'Scared', hu: 'Rémült' },
  CHA: { name: 'Disheartened', hu: 'Csüggedt' },
};

const skill = (id, name, attr, group = 'general') => ({ id, name, attr, group });
export const SKILLS = [
  skill('acrobatics', 'Acrobatics', 'AGL'), skill('awareness', 'Awareness', 'INT'), skill('bartering', 'Bartering', 'CHA'),
  skill('beast-lore', 'Beast Lore', 'INT'), skill('bluffing', 'Bluffing', 'CHA'), skill('bushcraft', 'Bushcraft', 'INT'),
  skill('crafting', 'Crafting', 'STR'), skill('evade', 'Evade', 'AGL'), skill('healing', 'Healing', 'INT'),
  skill('hunting-fishing', 'Hunting & Fishing', 'AGL'), skill('languages', 'Languages', 'INT'),
  skill('myths-legends', 'Myths & Legends', 'INT'), skill('performance', 'Performance', 'CHA'),
  skill('persuasion', 'Persuasion', 'CHA'), skill('riding', 'Riding', 'AGL'), skill('seamanship', 'Seamanship', 'INT'),
  skill('sleight-of-hand', 'Sleight of Hand', 'AGL'), skill('sneaking', 'Sneaking', 'AGL'),
  skill('spot-hidden', 'Spot Hidden', 'INT'), skill('swimming', 'Swimming', 'AGL'),
  skill('axes', 'Axes', 'STR', 'weapon'), skill('bows', 'Bows', 'AGL', 'weapon'), skill('brawling', 'Brawling', 'STR', 'weapon'),
  skill('crossbows', 'Crossbows', 'AGL', 'weapon'), skill('hammers', 'Hammers', 'STR', 'weapon'),
  skill('knives', 'Knives', 'AGL', 'weapon'), skill('slings', 'Slings', 'AGL', 'weapon'), skill('spears', 'Spears', 'STR', 'weapon'),
  skill('staves', 'Staves', 'AGL', 'weapon'), skill('swords', 'Swords', 'STR', 'weapon'),
  skill('animism', 'Animism', 'INT', 'magic'), skill('elementalism', 'Elementalism', 'INT', 'magic'),
  skill('mentalism', 'Mentalism', 'INT', 'magic'),
];

export const SCHOOLS = [
  { id: 'animism', name: 'Animism' },
  { id: 'elementalism', name: 'Elementalism' },
  { id: 'mentalism', name: 'Mentalism' },
];

const ability = (name, wp, desc, extra = {}) => ({ name, wp, desc, ...extra });

export const KINS = [
  { id: 'human', name: 'Human', movement: 10, blurb: 'Sokoldalú és alkalmazkodó.', abilities: [
    ability('Adaptive', '3', 'Egy skill helyett egy általad választott másik skillel dobhatsz, ha meg tudod indokolni és a GM elfogadja.')] },
  { id: 'halfling', name: 'Halfling', movement: 8, blurb: 'Apró, fürge, nehéz elkapni.', abilities: [
    ability('Hard to Catch', '3', 'Boont kapsz az Evade dobásra, amikor kitérsz.')] },
  { id: 'dwarf', name: 'Dwarf', movement: 8, blurb: 'Szívós, és semmit nem felejt el.', abilities: [
    ability('Unforgiving', '3', 'Boont kapsz a dobásra olyan ellenfél ellen, aki valaha ártott neked.')] },
  { id: 'elf', name: 'Elf', movement: 10, blurb: 'Ősi nyugalom és éles elme.', abilities: [
    ability('Inner Peace', '—', 'Stretch rest alatt meditálhatsz: további D6 HP-t és D6 WP-t nyersz vissza, és egy extra conditiont törölsz. Közben nem reagálsz semmire.')] },
  { id: 'mallard', name: 'Mallard', movement: 8, blurb: 'Tollas, vízkedvelő és ingerlékeny.', abilities: [
    ability('Ill-Tempered', '3', 'Boont kapsz egy skill dobásra (INT alapúra nem), de megkapod az Angry conditiont.'),
    ability('Webbed Feet', '—', 'Boont kapsz a Swimming dobásokra.')] },
  { id: 'wolfkin', name: 'Wolfkin', movement: 12, blurb: 'Gyors vadász, kifinomult szaglással.', abilities: [
    ability('Hunting Instincts', '1', 'Akcióként kijelölsz egy látott vagy kiszagolt prédát, amit egész nap követni tudsz. A préda elleni támadásnál 1 WP-ért boont kapsz.')] },
];

// Heroic abilities. `req` is the requirement for learning it later; starting abilities ignore it.
/** @type {(id: string, name: string, wp: string, req: string, desc: string, extra?: object) => { id: string, name: string, wp: string, req: string, desc: string, magic?: boolean, bonusHp?: number, bonusWp?: number }} */
const heroic = (id, name, wp, req, desc, extra = {}) => ({ id, name, wp, req, desc, ...extra });
export const HEROIC_ABILITIES = [
  heroic('assassin', 'Assassin', '3', 'Knives 12', 'Orvtámadásnál +D8 sebzés.'),
  heroic('backstabbing', 'Backstabbing', '3', 'Knives 12', 'Egy szövetségesed által lekötött ellenfél elleni közelharci támadás orvtámadásnak számít.'),
  heroic('battle-cry', 'Battle Cry', '3', '—', 'Harci kiáltás, ami eloszlatja a közeli szövetségesek félelmét.'),
  heroic('berserker', 'Berserker', '3', 'STR alapú közelharci skill 12', 'Berserk dühbe esel: erősebben harcolsz, de nem tudsz védekezni vagy visszavonulni, amíg tart.'),
  heroic('catlike', 'Catlike', 'változó', 'Acrobatics 12', 'Esésnél minden elköltött WP eggyel csökkenti a sebzés D6-ainak számát.'),
  heroic('companion', 'Companion', '3', 'Hunting & Fishing 12', 'Hűséges állati társad van, akit utasíthatsz.'),
  heroic('defensive', 'Defensive', '3', 'STR alapú közelharci skill 12', 'Védekezhetsz (parry) úgy, hogy az nem veszi el az akciódat.'),
  heroic('deflect-arrow', 'Deflect Arrow', '1', 'Közelharci skill 12', 'Közelharci fegyverrel is háríthatsz távolsági támadást.'),
  heroic('disguise', 'Disguise', '2', 'Bluffing 12', 'Meggyőző álcát öltesz magadra.'),
  heroic('double-slash', 'Double Slash', '3', 'Swords vagy Axes 12', 'Egy csapással két szomszédos ellenfelet támadsz meg.'),
  heroic('dragonslayer', 'Dragonslayer', '3', 'Bármely fegyver skill 12', 'Szörnyek ellen +D8 sebzés.'),
  heroic('dual-wield', 'Dual Wield', '3', 'Közelharci skill 12', 'Másodlagos fegyverrel egy extra támadást tehetsz.'),
  heroic('fast-footwork', 'Fast Footwork', '3', 'Evade 12', 'Kitérhetsz úgy, hogy az nem veszi el az akciódat.'),
  heroic('fearless', 'Fearless', '2', '—', 'Ellenállsz a félelemnek anélkül, hogy dobnod kellene.'),
  heroic('focused', 'Focused', '—', '—', 'A maximum WP tartósan +2. Többször is felvehető.', { bonusWp: 2 }),
  heroic('guardian', 'Guardian', '2', 'Axes, Hammers vagy Swords 12', 'A melletted álló szövetségesre irányuló támadást magadra vonhatod.'),
  heroic('intuition', 'Intuition', '3', 'Myths & Legends 12', 'Megérzés: a GM-től útmutatást kapsz egy döntéshez vagy rejtélyhez.'),
  heroic('iron-fist', 'Iron Fist', '1', 'Brawling 12', 'Puszta kézzel nagyobbat ütsz.'),
  heroic('lightning-fast', 'Lightning Fast', '2', 'Evade 12', 'Két initiative kártyát húzol, és te választasz közülük.'),
  heroic('lone-wolf', 'Lone Wolf', '—', 'Bushcraft 12', 'A vadonban egyedül is jól elboldogulsz, tábor nélkül is tudsz pihenni.'),
  heroic('magic-talent', 'Magic Talent', '—', '—', 'Megnyit egy mágiaiskolát: megkapod a hozzá tartozó skillt és a varázslatok felületét.', { magic: true }),
  heroic('massive-blow', 'Massive Blow', '3', 'STR alapú közelharci skill 12', 'Kétkezes fegyverrel jóval nagyobb sebzést okozol.'),
  heroic('master-blacksmith', 'Master Blacksmith', '—', 'Crafting 12', 'Fémtárgyakat, fegyvereket és páncélokat készíthetsz.'),
  heroic('master-carpenter', 'Master Carpenter', '—', 'Crafting 12', 'Fából készült tárgyakat és építményeket készíthetsz.'),
  heroic('master-tanner', 'Master Tanner', '—', 'Crafting 12', 'Bőrtárgyakat és bőrpáncélt készíthetsz.'),
  heroic('monster-hunter', 'Monster Hunter', '3', 'Beast Lore 12', 'Megtudhatod egy szörny erősségeit és gyengeségeit.'),
  heroic('musician', 'Musician', '3', 'Performance 12', 'A zenéd bátorítja a barátaidat vagy elbizonytalanítja az ellenfeleket a közeledben.'),
  heroic('pathfinder', 'Pathfinder', '1', 'Bushcraft 12', 'Megbízhatóan megtalálod a helyes utat a vadonban.'),
  heroic('robust', 'Robust', '—', '—', 'A maximum HP tartósan +2. Többször is felvehető.', { bonusHp: 2 }),
  heroic('sea-legs', 'Sea Legs', '3', 'Swimming 12', 'Hajón és vízben magabiztosan mozogsz, a körülmények kevésbé hátráltatnak.'),
  heroic('shield-block', 'Shield Block', '2', 'STR alapú közelharci skill 12', 'Pajzsos parry boonnal, akár olyan szörnytámadás ellen is, amit egyébként nem lehet hárítani.'),
  heroic('throwing-arm', 'Throwing Arm', '2', '—', 'Messzebbre és hatásosabban dobsz fegyvert.'),
  heroic('treasure-hunter', 'Treasure Hunter', '3', 'Bartering 12', 'Útelágazásnál megérzed, merre várnak a legnagyobb kincsek.'),
  heroic('twin-shot', 'Twin Shot', '3', 'Bows 12', 'Egyszerre két nyilat lősz ki.'),
  heroic('veteran', 'Veteran', '1', 'Bármely fegyver skill 12', 'Megtarthatod az előző kör initiative kártyáját.'),
];

const profession = (id, name, key, skills, abilities, blurb) => ({ id, name, key, skills, abilities, blurb });
export const PROFESSIONS = [
  profession('artisan', 'Artisan', 'STR', ['axes', 'brawling', 'crafting', 'hammers', 'knives', 'sleight-of-hand', 'spot-hidden', 'swords'], ['master-blacksmith', 'master-carpenter', 'master-tanner'], 'Mesterember, aki alkot és javít.'),
  profession('bard', 'Bard', 'CHA', ['acrobatics', 'bluffing', 'evade', 'knives', 'languages', 'myths-legends', 'performance', 'persuasion'], ['musician'], 'Dalnok és mesélő.'),
  profession('fighter', 'Fighter', 'STR', ['axes', 'bows', 'brawling', 'crossbows', 'evade', 'hammers', 'spears', 'swords'], ['veteran'], 'A harc mestere.'),
  profession('hunter', 'Hunter', 'AGL', ['acrobatics', 'awareness', 'bows', 'bushcraft', 'hunting-fishing', 'knives', 'slings', 'sneaking'], ['companion'], 'A vadon nyomkövetője.'),
  profession('knight', 'Knight', 'STR', ['beast-lore', 'hammers', 'myths-legends', 'performance', 'persuasion', 'riding', 'spears', 'swords'], ['guardian'], 'Becsület, pajzs és acél.'),
  profession('mage', 'Mage', 'WIL', [], [], 'A mágia tanulója. Heroic ability helyett varázslatai vannak.'),
  profession('mariner', 'Mariner', 'AGL', ['acrobatics', 'awareness', 'hunting-fishing', 'knives', 'languages', 'seamanship', 'swimming', 'swords'], ['sea-legs'], 'A tengerek vándora.'),
  profession('merchant', 'Merchant', 'CHA', ['awareness', 'bartering', 'bluffing', 'evade', 'knives', 'persuasion', 'sleight-of-hand', 'spot-hidden'], ['treasure-hunter'], 'Éles szem az üzletre és a kincsre.'),
  profession('scholar', 'Scholar', 'INT', ['awareness', 'beast-lore', 'bushcraft', 'evade', 'healing', 'languages', 'myths-legends', 'spot-hidden'], ['intuition'], 'A tudás hajszolója.'),
  profession('thief', 'Thief', 'AGL', ['acrobatics', 'awareness', 'bluffing', 'evade', 'knives', 'sleight-of-hand', 'sneaking', 'spot-hidden'], ['backstabbing'], 'Árnyékban jár, gyorsan jár a keze.'),
];

export const MAGE_SKILLS = {
  animism: ['animism', 'beast-lore', 'bushcraft', 'evade', 'healing', 'hunting-fishing', 'sneaking', 'staves'],
  elementalism: ['elementalism', 'awareness', 'evade', 'healing', 'languages', 'myths-legends', 'spot-hidden', 'staves'],
  mentalism: ['mentalism', 'acrobatics', 'awareness', 'brawling', 'evade', 'healing', 'languages', 'myths-legends'],
};

export const PROFESSION_SKILL_COUNT = 6;

export const AGES = [
  { id: 'young', name: 'Young', hu: 'Fiatal', free: 2, mods: { AGL: 1, CON: 1 } },
  { id: 'adult', name: 'Adult', hu: 'Felnőtt', free: 4, mods: {} },
  { id: 'old', name: 'Old', hu: 'Idős', free: 6, mods: { STR: -2, CON: -2, AGL: -2, INT: 1, WIL: 1 } },
];

const weapon = (id, name, skillId, grip, str, range, damage, durability, tags, note = '') =>
  ({ id, name, skill: skillId, grip, str, range, damage, durability, tags, note });
export const WEAPONS = [
  weapon('knife', 'Knife', 'knives', '1H', null, 'STR', 'D8', 6, ['subtle', 'piercing', 'thrown']),
  weapon('dagger', 'Dagger', 'knives', '1H', null, 'STR', 'D8', 9, ['subtle', 'piercing', 'slashing', 'thrown']),
  weapon('parrying-dagger', 'Parrying Dagger', 'knives', '1H', null, '2', 'D6', 15, ['subtle', 'piercing', 'slashing']),
  weapon('short-sword', 'Short Sword', 'swords', '1H', 7, '2', 'D10', 12, ['piercing', 'slashing']),
  weapon('broadsword', 'Broadsword', 'swords', '1H', 10, '2', '2D6', 15, ['piercing', 'slashing']),
  weapon('longsword', 'Longsword', 'swords', '1H', 13, '2', '2D8', 15, ['piercing', 'slashing']),
  weapon('greatsword', 'Greatsword', 'swords', '2H', 13, '2', '2D10', 15, ['piercing', 'slashing']),
  weapon('scimitar', 'Scimitar', 'swords', '1H', 10, '2', '2D6', 12, ['slashing', 'topple']),
  weapon('handaxe', 'Handaxe', 'axes', '1H', 7, 'STR', '2D6', 9, ['slashing', 'topple', 'thrown']),
  weapon('battleaxe', 'Battleaxe', 'axes', '1H', 13, '2', '2D8', 9, ['slashing', 'topple']),
  weapon('two-handed-axe', 'Two-Handed Axe', 'axes', '2H', 13, '2', '2D10', 9, ['slashing', 'topple']),
  weapon('light-mace', 'Light Mace', 'hammers', '1H', 7, '2', '2D4', 12, ['bludgeoning']),
  weapon('morningstar', 'Morningstar', 'hammers', '1H', 13, '2', '2D8', 12, ['bludgeoning']),
  weapon('flail', 'Flail', 'hammers', '1H', 13, '2', '2D8', null, ['bludgeoning', 'topple'], 'Nem lehet vele háríteni.'),
  weapon('small-warhammer', 'Light Warhammer', 'hammers', '1H', 10, '2', '2D6', 12, ['bludgeoning', 'topple']),
  weapon('large-warhammer', 'Heavy Warhammer', 'hammers', '2H', 16, '2', '2D10', 12, ['bludgeoning', 'topple']),
  weapon('small-club', 'Small Wooden Club', 'hammers', '1H', 7, '2', 'D8', 9, ['bludgeoning']),
  weapon('large-club', 'Large Wooden Club', 'hammers', '2H', 16, '2', '2D8', 12, ['bludgeoning']),
  weapon('staff', 'Staff', 'staves', '2H', 7, '2', 'D8', 9, ['bludgeoning', 'topple']),
  weapon('short-spear', 'Short Spear', 'spears', '1H', 7, 'STR×2', 'D10', 9, ['piercing', 'thrown']),
  weapon('long-spear', 'Long Spear', 'spears', '2H', 10, '4', '2D8', 9, ['long', 'piercing']),
  weapon('lance', 'Lance', 'spears', '1H', 13, '4', '2D10', 12, ['long', 'piercing'], 'Harci kiképzett hátas kell hozzá.'),
  weapon('halberd', 'Halberd', 'spears', '2H', 13, '4', '2D8', 12, ['long', 'piercing', 'slashing', 'topple']),
  weapon('trident', 'Trident', 'spears', '1H', 10, 'STR', '2D6', 9, ['piercing', 'thrown']),
  weapon('sling', 'Sling', 'slings', '1H', null, '20', 'D8', null, ['bludgeoning'], 'Parittyakő kell hozzá.'),
  weapon('short-bow', 'Short Bow', 'bows', '2H', 7, '30', 'D10', 3, ['piercing'], 'Tegez (quiver) kell hozzá.'),
  weapon('longbow', 'Longbow', 'bows', '2H', 13, '100', 'D12', 6, ['piercing'], 'Tegez (quiver) kell hozzá.'),
  weapon('light-crossbow', 'Light Crossbow', 'crossbows', '2H', 7, '40', '2D6', 6, ['piercing'], 'Tegez (quiver) kell hozzá.'),
  weapon('heavy-crossbow', 'Heavy Crossbow', 'crossbows', '2H', 13, '60', '2D8', 9, ['piercing'], 'Tegez (quiver) kell hozzá.'),
  weapon('small-shield', 'Small Shield', 'brawling', '1H', 7, '2', 'D8', 15, ['bludgeoning'], 'Pajzs.'),
  weapon('large-shield', 'Large Shield', 'brawling', '1H', 13, '2', 'D8', 18, ['bludgeoning'], 'Pajzs.'),
];

export const DAMAGE_TYPES = ['bludgeoning', 'slashing', 'piercing'];
export const WEAPON_TAGS = [...DAMAGE_TYPES, 'topple', 'subtle', 'long', 'thrown'];
export const RANGED_BANE = 'ranged attacks';

const armor = (id, name, slot, rating, banes = [], vs = {}, note = '') => ({ id, name, slot, rating, banes, vs, note });
export const ARMORS = [
  armor('leather', 'Leather Armor', 'armor', 1, [], { bludgeoning: 2 }),
  armor('studded-leather', 'Studded Leather', 'armor', 2, ['sneaking'], { bludgeoning: 2 }),
  armor('chainmail', 'Chainmail', 'armor', 4, ['evade', 'sneaking'], { slashing: 2 }),
  armor('plate', 'Plate Armor', 'armor', 6, ['acrobatics', 'evade', 'sneaking'], { slashing: 2 }),
  armor('open-helmet', 'Open Helmet', 'helmet', 1, ['awareness']),
  armor('great-helm', 'Great Helm', 'helmet', 2, ['awareness', RANGED_BANE]),
];

// rank 0 = magic trick. Only tricks and rank 1 are bundled; higher ranks are added as custom spells.
const spell = (id, name, school, rank, req, cast, range, duration, desc) =>
  ({ id, name, school, rank, req, cast, range, duration, desc });
const trick = (id, name, school, desc) => spell(id, name, school, 0, '—', 'Action', '—', '—', desc);
export const SPELLS = [
  trick('fetch', 'Fetch', 'general', 'Magadhoz húzol egy legfeljebb 1 súlyú, szabadon álló tárgyat 10 méteren belülről.'),
  trick('flick', 'Flick', 'general', '1 mágikus sebzés egy tárgyra vagy lényre 10 méteren belül (üveget is eltörhet).'),
  trick('light', 'Light', 'general', 'Egy shiftig tartó fény 10 méteres körben. Kialszik, ha 0 HP-ra esel.'),
  trick('open-close', 'Open/Close', 'general', 'Kinyitsz vagy becsuksz egy látható, nem zárt ajtót 10 méteren belül.'),
  trick('repair-clothing', 'Repair Clothing', 'general', 'Azonnal megjavítod és kitisztítod a ruhát 10 méteren belül.'),
  trick('sense-magic', 'Sense Magic', 'general', 'Megérzed, van-e mágia a helyszínen vagy a kezedben tartott tárgyon, és milyen fajta.'),
  trick('birdsong', 'Birdsong', 'general', 'A madarak figyelnek helyetted: egy stretchig boon az Awareness dobásra. Csak szabadban.'),
  trick('clean', 'Clean', 'animism', 'Egy helyiség kitakarodik és rendbe kerül.'),
  trick('cook-food', 'Cook Food', 'animism', 'Az étel azonnal megfő, Bushcraft dobás nélkül.'),
  trick('floral-trail', 'Floral Trail', 'animism', 'Virágok nyílnak a nyomodban, egy shift múlva elhervadnak.'),
  trick('hairstyle', 'Hairstyle', 'animism', 'Megváltoztatod a haj színét, hosszát és formáját; adhat boont Bluffingra vagy Persuasionre.'),
  trick('heat-chill', 'Heat/Chill', 'elementalism', 'Egy területet 10 méteren belül kellemesen meleggé vagy hűvössé teszel; egy shiftig véd a hidegtől.'),
  trick('ignite', 'Ignite', 'elementalism', 'Meggyújtasz vagy eloltasz egy gyertyát, fáklyát vagy lámpást 10 méteren belül.'),
  trick('puff-of-smoke', 'Puff of Smoke', 'elementalism', 'Füstpamacs; a GM döntése szerint boont adhat Sneakingre.'),
  trick('lock-unlock', 'Lock/Unlock', 'mentalism', 'Érintéssel bezársz vagy kinyitsz egy nem mágikus zárat.'),
  trick('magic-chair', 'Magic Chair', 'mentalism', 'Fél méteres lebegő ülőfelület, amíg el nem hagyod.'),
  trick('slow-fall', 'Slow Fall', 'mentalism', 'Bármilyen magasságból puhán érkezel le.'),
  spell('dispel', 'Dispel', 'general', 1, 'Word, gesture', 'Action', '10 m', 'Instant', 'Megszüntet egy futó varázslatot, aminek a power levelje nem nagyobb a tiédnél.'),
  spell('protector', 'Protector', 'general', 1, 'Gesture, ingredient', 'Action', 'Touch', 'Shift', 'Személyt vagy kis helyet véd: a rá irányuló varázslat power levelje a tiéddel csökken. Szörnymágiánál szintenként 1 sebzéskocka marad el.'),
  spell('animal-whisperer', 'Animal Whisperer', 'animism', 1, 'Word', 'Stretch', '2 m', 'Instant', 'Beszélhetsz egy madárral vagy emlőssel; a kérdések száma a power level. Az állat nem hazudik, de a válasza nehezen érthető.'),
  spell('banish', 'Banish', 'animism', 1, 'Word, gesture, focus', 'Action', '10 m', 'Instant', '2D8 sebzés démonnak vagy élőholtnak, extra szintenként +D8. A páncél nem véd, nem lehet kitérni vagy hárítani.'),
  spell('ensnaring-roots', 'Ensnaring Roots', 'animism', 1, 'Gesture, ingredient', 'Action', '10 m', 'Shift', 'Gyökerek fogják le a célpontot. Evade dobással szabadulhat (1. szinten boon, 2. szinten normál, 3. szinten bane). Szörnyekre nem hat.'),
  spell('lightning-flash', 'Lightning Flash', 'animism', 1, 'Gesture', 'Action', '30 m', 'Instant', '2D6 a célpontra, majd 2D4 egy tőle 2 méteren belüli másikra; extra szintenként +1 kocka. Fémpáncél nem véd. Beltérben dupla WP.'),
  spell('treat-wound', 'Treat Wound', 'animism', 1, 'Word', 'Action', 'Touch', 'Instant', 'Egy élőlény 2D6 HP-t gyógyul, extra szintenként +D6.'),
  spell('fireball', 'Fireball', 'elementalism', 1, 'Word, gesture', 'Action', '20 m', 'Instant', '2D6 sebzés, távolsági támadásként védhető. Extra szintenként +D6, vagy egy újabb 2D6 gömb másik célpontra.'),
  spell('frost', 'Frost', 'elementalism', 1, 'Word, gesture', 'Action', '4 m sugarú gömb', 'Stretch', 'A gömbben lévő élőlények D6 HP-t és D6 WP-t vesztenek és átfagynak; a humanoidok lefagyhatnak (STR dobással szabadulnak). Extra szintenként +4 m.'),
  spell('gust-of-wind', 'Gust of Wind', 'elementalism', 1, 'Word, gesture', 'Action', '10 m kúp', 'Instant', 'Legfeljebb ember méretű célpontokat 2D4 métert lök, ugyanennyi bludgeoning sebzéssel. Extra szintenként +1 kocka.'),
  spell('pillar', 'Pillar', 'elementalism', 1, 'Word, gesture', 'Action', '10 m', 'Shift', '3 méter magas oszlop emelkedik ki. Aki ott áll, Acrobatics dobást tesz vagy leesik; alacsony plafonnál 2D6 sebzés. Extra szintenként +3 m.'),
  spell('shatter', 'Shatter', 'elementalism', 1, 'Word', 'Action', 'Touch', 'Instant', '2D10 sebzés egy nem mágikus, élettelen tárgyra, páncélértéktől függetlenül. Extra szintenként +D10.'),
  spell('farsight', 'Farsight', 'mentalism', 1, 'Word, gesture', 'Action', '1 km', 'Concentration', 'Úgy látsz és hallasz egy távoli, általad ismert vagy látott helyet, mintha ott lennél. A hatótáv extra szintenként tízszeres.'),
  spell('levitate', 'Levitate', 'mentalism', 1, 'Word, gesture', 'Action', '6 m', 'Instant', 'Magadat, mást vagy egy ember méretű tárgyat mozgatsz legfeljebb 6 métert. Extra szintenként +2 m vagy még egy célpont.'),
  spell('longstrider', 'Longstrider', 'mentalism', 1, 'Word, gesture', 'Action', 'Touch', 'Stretch', 'Megduplázza a movementet. Magadra is használható.'),
  spell('power-fist', 'Power Fist', 'mentalism', 1, 'Word, gesture', 'Action', 'Személyes', 'Stretch', 'A puszta kezes sebzés power levelenként +D6.'),
  spell('stone-skin', 'Stone Skin', 'mentalism', 1, 'Word, gesture, ingredient (kő)', 'Action', 'Touch', 'Stretch', '4-es armor ratinget ad, extra szintenként +2. Viselt páncéllal nem adódik össze, a magasabb számít.'),
];

export const WEAKNESS_IDEAS = ['Hiszékeny', 'Meggondolatlan', 'Kapzsi', 'Nem tud nemet mondani egy fogadásra', 'Retteg a sötéttől', 'Mindig neki kell az utolsó szó', 'Gyűlöli a tekintélyt', 'Gyenge az italra'];
export const MEMENTO_IDEAS = ['Egy törött iránytű', 'Anyád gyűrűje', 'Egy sárkánypikkely (talán hamis)', 'Gyerekkori fakard markolata', 'Egy soha fel nem bontott levél', 'Faragott fakacsa'];
