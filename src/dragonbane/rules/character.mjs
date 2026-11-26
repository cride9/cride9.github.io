// Pure character model: every rule calculation and the import trust boundary live here.
import {
  AGES, ARMORS, ATTRS, DAMAGE_TYPES, HEROIC_ABILITIES, KINS, MAGE_SKILLS, PROFESSIONS, PROFESSION_SKILL_COUNT,
  RANGED_BANE, SCHOOLS, SKILLS, SPELLS, WEAPONS,
} from './data.mjs';

export const FORMAT = 'dragonbane-character';
export const VERSION = 1;
export const SKILL_MAX = 18;

const byId = (list, id) => list.find(x => x.id === id);

/** @returns {import('../types').Character} */
export function createCharacter() {
  return {
    format: FORMAT, version: VERSION,
    name: '', weakness: '', memento: '', appearance: '', notes: '',
    kin: '', profession: '', school: '', age: 'adult',
    customStart: false, startAbility: '', startSchool: '',
    attributes: Object.fromEntries(ATTRS.map(a => [a, null])),
    pool: [], poolAssign: {},
    professionPicks: [], freePicks: [], skillLevels: {}, marks: {},
    conditions: {}, hp: null, wp: null, deathSuccess: 0, deathFail: 0, injuries: [],
    abilities: [],
    weapons: [null, null, null], armor: null, helmet: null,
    inventory: [], tiny: [], backpack: false, coins: { gold: 0, silver: 0, copper: 0 },
    spells: [],
  };
}

// ---------- sanitising (used for imports, stored data, and after every edit) ----------

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '');
const int = (v, min, max, fallback) => (Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback);
const list = (v, max = 100) => (Array.isArray(v) ? v.slice(0, max) : []);
const oneOf = (v, options, fallback = '') => (options.includes(v) ? v : fallback);
const ids = items => items.map(x => x.id);
const skillIds = ids(SKILLS);
const schoolIds = ids(SCHOOLS);
const uniqueSkills = v => [...new Set(list(v))].filter(id => skillIds.includes(id));

let counter = 0;
export const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

function cleanWeapon(w) {
  if (!isObject(w)) return null;
  const max = w.durability === null ? null : int(w.durability, 0, 99, null);
  return {
    id: text(w.id, 60) || 'custom', name: text(w.name, 80), skill: oneOf(w.skill, skillIds, 'brawling'),
    grip: oneOf(w.grip, ['1H', '2H'], '1H'), str: w.str === null ? null : int(w.str, 0, 30, null),
    range: text(w.range, 20), damage: text(w.damage, 20), durability: max,
    tags: list(w.tags, 12).map(t => text(t, 30)).filter(Boolean), note: text(w.note, 300), damaged: w.damaged === true,
  };
}

function cleanArmor(a, slot) {
  if (!isObject(a)) return null;
  const vs = {};
  for (const type of DAMAGE_TYPES) {
    const bonus = int(isObject(a.vs) ? a.vs[type] : 0, 0, 30, 0);
    if (bonus) vs[type] = bonus;
  }
  return {
    id: text(a.id, 60) || 'custom', slot, name: text(a.name, 80), rating: int(a.rating, 0, 30, 0),
    banes: [...new Set(list(a.banes, 40))].filter(b => b === RANGED_BANE || skillIds.includes(b)), vs, note: text(a.note, 300),
  };
}

function cleanAbility(a) {
  if (!isObject(a)) return null;
  if (a.id === 'custom') {
    return { key: text(a.key, 60) || uid(), id: 'custom', name: text(a.name, 80), wp: text(a.wp, 20), desc: text(a.desc, 600), school: '' };
  }
  const def = byId(HEROIC_ABILITIES, a.id);
  if (!def) return null;
  return { key: text(a.key, 60) || uid(), id: def.id, school: def.magic ? oneOf(a.school, schoolIds, schoolIds[0]) : '' };
}

function cleanSpell(s) {
  if (!isObject(s)) return null;
  if (isObject(s.custom)) {
    const c = s.custom;
    return { id: text(s.id, 60) || uid(), prepared: s.prepared === true, custom: {
      name: text(c.name, 80), school: oneOf(c.school, ['general', ...schoolIds], 'general'), rank: int(c.rank, 0, 9, 1),
      req: text(c.req, 120), cast: text(c.cast, 40), range: text(c.range, 40), duration: text(c.duration, 40), desc: text(c.desc, 1000),
    } };
  }
  return byId(SPELLS, s.id) ? { id: s.id, prepared: s.prepared === true } : null;
}

export function attributeValue(c, attr) {
  const base = c.attributes[attr];
  if (base === null) return null;
  const mod = byId(AGES, c.age)?.mods[attr] ?? 0;
  return Math.min(18, Math.max(1, base + mod));
}

export function professionSkillOptions(c) {
  if (c.profession === 'mage') return MAGE_SKILLS[c.school] ?? [];
  return byId(PROFESSIONS, c.profession)?.skills ?? [];
}

/** Ability id the profession grants, honouring the optional override checkbox. */
export function startingAbilityId(c) {
  if (c.customStart) return byId(HEROIC_ABILITIES, c.startAbility) ? c.startAbility : '';
  const options = byId(PROFESSIONS, c.profession)?.abilities ?? [];
  return options.includes(c.startAbility) ? c.startAbility : options[0] ?? '';
}

export function heroicAbilities(c) {
  const result = [];
  const startId = startingAbilityId(c);
  if (startId) {
    const def = byId(HEROIC_ABILITIES, startId);
    result.push({ ...def, key: 'start', starting: true, school: def.magic ? c.startSchool || schoolIds[0] : '' });
  }
  for (const entry of c.abilities) {
    const def = entry.id === 'custom' ? { ...entry, req: '' } : byId(HEROIC_ABILITIES, entry.id);
    result.push({ ...def, key: entry.key, starting: false, school: entry.school });
  }
  return result;
}

export function knownSchools(c) {
  const schools = new Set();
  if (c.profession === 'mage' && c.school) schools.add(c.school);
  for (const a of heroicAbilities(c)) if (a.magic && a.school) schools.add(a.school);
  return [...schools];
}

/** Restore the invariants that depend on other choices: skill picks must match profession and age. */
export function reconcile(c) {
  const options = professionSkillOptions(c);
  let professionPicks = c.professionPicks.filter(id => options.includes(id));
  // A mage's own school is always one of the six trained profession skills.
  if (c.profession === 'mage' && c.school) professionPicks = [c.school, ...professionPicks.filter(id => id !== c.school)];
  professionPicks = professionPicks.slice(0, PROFESSION_SKILL_COUNT);
  const schools = knownSchools(c);
  const freeCount = byId(AGES, c.age).free;
  const freePicks = c.freePicks
    .filter(id => !professionPicks.includes(id) && (!schoolIds.includes(id) || schools.includes(id)))
    .slice(0, freeCount);
  return { ...c, professionPicks, freePicks };
}

export function sanitizeCharacter(raw) {
  if (!isObject(raw) || raw.format !== FORMAT) throw new Error('Ez nem Dragonbane karakterfájl.');
  if (!Number.isInteger(raw.version) || raw.version < 1 || raw.version > VERSION) throw new Error('A fájl verziója nem támogatott.');
  const c = createCharacter();
  for (const key of ['name', 'weakness', 'memento']) c[key] = text(raw[key], 200);
  c.appearance = text(raw.appearance, 2000);
  c.notes = text(raw.notes, 5000);
  c.kin = oneOf(raw.kin, ids(KINS));
  c.profession = oneOf(raw.profession, ids(PROFESSIONS));
  c.school = oneOf(raw.school, schoolIds);
  c.age = oneOf(raw.age, ids(AGES), 'adult');
  c.customStart = raw.customStart === true;
  c.startAbility = oneOf(raw.startAbility, ids(HEROIC_ABILITIES));
  c.startSchool = oneOf(raw.startSchool, schoolIds);
  for (const attr of ATTRS) c.attributes[attr] = int(raw.attributes?.[attr], 3, 18, null);
  c.pool = list(raw.pool, 6).map(v => int(v, 3, 18, 3));
  const used = new Set();
  for (const attr of ATTRS) {
    const index = raw.poolAssign?.[attr];
    if (Number.isInteger(index) && index >= 0 && index < c.pool.length && !used.has(index)) {
      used.add(index);
      c.poolAssign[attr] = index;
    }
  }
  c.professionPicks = uniqueSkills(raw.professionPicks);
  c.freePicks = uniqueSkills(raw.freePicks);
  for (const id of skillIds) {
    const level = int(raw.skillLevels?.[id], 0, SKILL_MAX, null);
    if (level !== null) c.skillLevels[id] = level;
    if (raw.marks?.[id] === true) c.marks[id] = true;
  }
  for (const attr of ATTRS) if (raw.conditions?.[attr] === true) c.conditions[attr] = true;
  c.hp = int(raw.hp, 0, 99, null);
  c.wp = int(raw.wp, 0, 99, null);
  c.deathSuccess = int(raw.deathSuccess, 0, 3, 0);
  c.deathFail = int(raw.deathFail, 0, 3, 0);
  c.injuries = list(raw.injuries, 30).filter(isObject).map(i => ({ id: text(i.id, 60) || uid(), name: text(i.name, 120), effect: text(i.effect, 600), days: text(i.days, 40) }));
  c.abilities = list(raw.abilities, 40).map(cleanAbility).filter(Boolean);
  c.weapons = [0, 1, 2].map(i => cleanWeapon(raw.weapons?.[i]));
  c.armor = cleanArmor(raw.armor, 'armor');
  c.helmet = cleanArmor(raw.helmet, 'helmet');
  c.inventory = list(raw.inventory, 100).filter(isObject).map(i => ({ id: text(i.id, 60) || uid(), name: text(i.name, 120), slots: int(i.slots, 0, 99, 1) }));
  c.tiny = list(raw.tiny, 100).filter(isObject).map(i => ({ id: text(i.id, 60) || uid(), name: text(i.name, 120) }));
  c.backpack = raw.backpack === true;
  for (const coin of ['gold', 'silver', 'copper']) c.coins[coin] = int(raw.coins?.[coin], 0, 999999, 0);
  c.spells = list(raw.spells, 150).map(cleanSpell).filter(Boolean);
  return reconcile(c);
}

// ---------- rules ----------

export function baseChance(value) {
  if (value === null) return null;
  if (value <= 5) return 3;
  if (value <= 8) return 4;
  if (value <= 12) return 5;
  if (value <= 15) return 6;
  return 7;
}

export function damageBonus(value) {
  if (value === null || value <= 12) return null;
  return value <= 16 ? 'D4' : 'D6';
}

export function movementModifier(agl) {
  if (agl <= 6) return -4;
  if (agl <= 9) return -2;
  if (agl <= 12) return 0;
  if (agl <= 15) return 2;
  return 4;
}

export function movement(c) {
  const kin = byId(KINS, c.kin);
  const agl = attributeValue(c, 'AGL');
  return kin && agl !== null ? kin.movement + movementModifier(agl) : null;
}

export const isTrained = (c, id) => c.professionPicks.includes(id) || c.freePicks.includes(id);

export function defaultSkillLevel(c, id) {
  const base = baseChance(attributeValue(c, byId(SKILLS, id).attr));
  return base === null ? null : base * (isTrained(c, id) ? 2 : 1);
}

/** A manually set (advanced) level wins over the calculated one. */
export const skillLevel = (c, id) => c.skillLevels[id] ?? defaultSkillLevel(c, id);

export function visibleSkills(c) {
  const schools = knownSchools(c);
  return SKILLS.filter(s => s.group !== 'magic' || schools.includes(s.id));
}

export function maxHp(c) {
  const con = attributeValue(c, 'CON');
  return con === null ? null : con + heroicAbilities(c).reduce((sum, a) => sum + (a.bonusHp ?? 0), 0);
}

export function maxWp(c) {
  const wil = attributeValue(c, 'WIL');
  return wil === null ? null : wil + heroicAbilities(c).reduce((sum, a) => sum + (a.bonusWp ?? 0), 0);
}

/** `null` stored HP/WP means "full", so it follows the maximum while the character is being built. */
export const current = (stored, max) => (max === null ? null : stored === null ? max : Math.min(stored, max));

export function encumbrance(c) {
  const str = attributeValue(c, 'STR');
  const coins = c.coins.gold + c.coins.silver + c.coins.copper;
  const used = c.inventory.reduce((sum, item) => sum + item.slots, 0) + Math.floor(coins / 100);
  const limit = str === null ? null : Math.ceil(str / 2) + (c.backpack ? 2 : 0);
  return { used, limit, over: limit !== null && used > limit };
}

export function protection(c) {
  const worn = [c.armor, c.helmet].filter(Boolean);
  const rating = worn.reduce((sum, a) => sum + a.rating, 0);
  const vs = DAMAGE_TYPES
    .map(type => ({ type, bonus: worn.reduce((sum, a) => sum + (a.vs[type] ?? 0), 0) }))
    .filter(x => x.bonus)
    .map(x => ({ ...x, total: rating + x.bonus }));
  return { rating, vs, banes: [...new Set(worn.flatMap(a => a.banes))] };
}

/** Why a skill currently rolls with a bane: active condition or worn armour. */
export function skillBanes(c, id) {
  const reasons = [];
  const attr = byId(SKILLS, id).attr;
  if (c.conditions[attr]) reasons.push(`${attr} condition`);
  for (const a of [c.armor, c.helmet]) if (a?.banes.includes(id)) reasons.push(a.name);
  return reasons;
}

export function weaponBonus(c, w) {
  const attr = byId(SKILLS, w.skill).attr;
  return damageBonus(attributeValue(c, attr));
}

export function preparedLimit(c) {
  return baseChance(attributeValue(c, 'INT'));
}

export const spellData = entry => (entry.custom ? { ...entry.custom, id: entry.id } : byId(SPELLS, entry.id));

export const weaponTemplate = id => cleanWeapon(byId(WEAPONS, id));
export const armorTemplate = id => { const a = byId(ARMORS, id); return a ? cleanArmor(a, a.slot) : null; };

// ---------- dice ----------

export const die = (sides, random = Math.random) => 1 + Math.floor(random() * sides);

/** 4D6, drop the lowest. */
export function rollAttribute(random = Math.random) {
  const rolls = [die(6, random), die(6, random), die(6, random), die(6, random)].sort((a, b) => b - a);
  return rolls[0] + rolls[1] + rolls[2];
}

/** Give a rolled value to an attribute. If another attribute holds it, the two swap. */
export function assignPool(c, attr, index) {
  const poolAssign = { ...c.poolAssign };
  const attributes = { ...c.attributes };
  const previous = poolAssign[attr];
  const holder = ATTRS.find(a => a !== attr && poolAssign[a] === index);
  if (index === null) {
    delete poolAssign[attr];
    attributes[attr] = null;
  } else {
    if (holder) {
      if (previous === undefined) { delete poolAssign[holder]; attributes[holder] = null; }
      else { poolAssign[holder] = previous; attributes[holder] = c.pool[previous]; }
    }
    poolAssign[attr] = index;
    attributes[attr] = c.pool[index];
  }
  return { ...c, poolAssign, attributes };
}

/** One advancement roll: D20 above the current level raises it by one. */
export function advancementRoll(level, random = Math.random) {
  const roll = die(20, random);
  const success = level < SKILL_MAX && roll > level;
  return { roll, success, level: success ? level + 1 : level };
}
