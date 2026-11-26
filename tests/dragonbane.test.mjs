import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../src/dragonbane/rules/data.mjs';
import * as rules from '../src/dragonbane/rules/character.mjs';

const make = (patch = {}) => rules.reconcile({
  ...rules.createCharacter(), kin: 'human', profession: 'fighter',
  attributes: { STR: 14, CON: 12, AGL: 13, INT: 10, WIL: 11, CHA: 8 }, ...patch,
});

test('rule tables match their breakpoints', () => {
  assert.deepEqual([5, 6, 8, 9, 12, 13, 15, 16, 18].map(rules.baseChance), [3, 4, 4, 5, 5, 6, 6, 7, 7]);
  assert.deepEqual([12, 13, 16, 17].map(rules.damageBonus), [null, 'D4', 'D4', 'D6']);
  assert.deepEqual([6, 7, 9, 10, 12, 13, 15, 16].map(rules.movementModifier), [-4, -2, -2, 0, 0, 2, 2, 4]);
});

test('age modifies attributes, derived values and the number of free skills', () => {
  const old = make({ age: 'old', kin: 'wolfkin' });
  assert.deepEqual(data.ATTRS.map(a => rules.attributeValue(old, a)), [12, 10, 11, 11, 12, 8]);
  assert.equal(rules.movement(old), 12);
  assert.equal(rules.maxHp(old), 10);
  assert.equal(rules.attributeValue(make({ age: 'young', attributes: { ...old.attributes, AGL: 18 } }), 'AGL'), 18);
  const free = ['awareness', 'healing', 'riding', 'sneaking', 'swimming', 'persuasion', 'bluffing'];
  assert.deepEqual(['young', 'adult', 'old'].map(age => make({ age, freePicks: free }).freePicks.length), [2, 4, 6]);
});

test('trained skills double the base chance and a manual level overrides it', () => {
  const c = make({ professionPicks: ['swords'] });
  assert.equal(rules.skillLevel(c, 'swords'), 12);
  assert.equal(rules.skillLevel(c, 'axes'), 6);
  assert.equal(rules.skillLevel({ ...c, skillLevels: { swords: 13 } }, 'swords'), 13);
});

test('changing profession drops picks that are no longer allowed', () => {
  const c = make({ professionPicks: ['swords', 'axes', 'evade'] });
  assert.deepEqual(rules.reconcile({ ...c, profession: 'thief' }).professionPicks, ['evade']);
});

test('mage and Magic Talent unlock the matching magic skill', () => {
  const mage = make({ profession: 'mage', school: 'mentalism' });
  assert.deepEqual(mage.professionPicks, ['mentalism']);
  assert.equal(rules.startingAbilityId(mage), '');
  assert.ok(rules.visibleSkills(mage).some(s => s.id === 'mentalism'));
  assert.ok(!rules.visibleSkills(make()).some(s => s.group === 'magic'));
  const talented = make({ abilities: [{ key: 'a', id: 'magic-talent', school: 'animism' }] });
  assert.deepEqual(rules.knownSchools(talented), ['animism']);
});

test('starting ability follows the profession unless the override is ticked', () => {
  assert.equal(rules.startingAbilityId(make()), 'veteran');
  assert.equal(rules.startingAbilityId(make({ startAbility: 'robust' })), 'veteran');
  const custom = make({ customStart: true, startAbility: 'robust' });
  assert.equal(rules.maxHp(custom), 14);
  assert.equal(rules.startingAbilityId(make({ profession: 'artisan', startAbility: 'master-tanner' })), 'master-tanner');
});

test('carrying capacity, coins, backpack and armour protection', () => {
  const c = make({ inventory: [{ id: '1', name: 'rope', slots: 7 }], coins: { gold: 60, silver: 50, copper: 0 } });
  assert.deepEqual(rules.encumbrance(c), { used: 8, limit: 7, over: true });
  assert.equal(rules.encumbrance({ ...c, backpack: true }).over, false);
  const armored = make({ armor: rules.armorTemplate('chainmail'), helmet: rules.armorTemplate('open-helmet') });
  const p = rules.protection(armored);
  assert.equal(p.rating, 5);
  assert.deepEqual(p.vs, [{ type: 'slashing', bonus: 2, total: 7 }]);
  assert.deepEqual(rules.skillBanes(armored, 'sneaking'), ['Chainmail']);
  assert.deepEqual(rules.skillBanes(armored, 'awareness'), ['Open Helmet']);
});

test('damage bonus follows the attribute of the weapon skill', () => {
  assert.equal(rules.weaponBonus(make(), rules.weaponTemplate('broadsword')), 'D4');
  assert.equal(rules.weaponBonus(make(), rules.weaponTemplate('longbow')), 'D4');
});

test('dice and pool assignment', () => {
  assert.equal(rules.rollAttribute(() => 0), 3);
  assert.equal(rules.rollAttribute(() => 0.999), 18);
  assert.deepEqual(rules.advancementRoll(10, () => 0.999), { roll: 20, success: true, level: 11 });
  assert.equal(rules.advancementRoll(18, () => 0.999).success, false);
  let c = { ...rules.createCharacter(), pool: [15, 9] };
  c = rules.assignPool(c, 'STR', 0);
  c = rules.assignPool(c, 'CON', 1);
  c = rules.assignPool(c, 'CON', 0);
  assert.deepEqual([c.attributes.STR, c.attributes.CON, c.poolAssign.STR, c.poolAssign.CON], [9, 15, 1, 0]);
});

test('export survives a round trip and hostile files are neutralised', () => {
  const c = make({ name: 'Brakka', professionPicks: ['swords'], weapons: [rules.weaponTemplate('flail'), null, null], armor: rules.armorTemplate('plate') });
  assert.deepEqual(rules.sanitizeCharacter(JSON.parse(JSON.stringify(c))), c);
  assert.throws(() => rules.sanitizeCharacter({ hello: 1 }), /nem Dragonbane/);
  assert.throws(() => rules.sanitizeCharacter(null), /nem Dragonbane/);
  assert.throws(() => rules.sanitizeCharacter({ ...c, version: 99 }), /verziója/);
  const dirty = rules.sanitizeCharacter({
    format: rules.FORMAT, version: 1, name: 5, kin: 'orc', attributes: { STR: 999, CON: 'x' }, weapons: 'no',
    inventory: [null, { slots: -4 }], abilities: [{ id: 'nope' }], spells: [{ id: 'nope' }, 7], armor: { banes: ['x'], vs: null },
    skillLevels: { swords: 400, bogus: 3 }, coins: null, professionPicks: ['bogus'],
  });
  assert.equal(dirty.name, '');
  assert.equal(dirty.kin, '');
  assert.deepEqual([dirty.attributes.STR, dirty.attributes.CON], [18, null]);
  assert.deepEqual(dirty.weapons, [null, null, null]);
  assert.deepEqual([dirty.abilities, dirty.spells, dirty.armor.banes], [[], [], []]);
  assert.deepEqual(dirty.skillLevels, { swords: 18 });
  assert.equal(dirty.inventory[0].slots, 0);
});

test('game data references are consistent', () => {
  const skillIds = new Set(data.SKILLS.map(s => s.id));
  const abilityIds = new Set(data.HEROIC_ABILITIES.map(a => a.id));
  for (const list of [data.SKILLS, data.HEROIC_ABILITIES, data.WEAPONS, data.ARMORS, data.SPELLS, data.KINS, data.PROFESSIONS]) {
    assert.equal(new Set(list.map(x => x.id)).size, list.length);
  }
  for (const p of data.PROFESSIONS) {
    for (const id of p.skills) assert.ok(skillIds.has(id), id);
    for (const id of p.abilities) assert.ok(abilityIds.has(id), id);
    if (p.id !== 'mage') assert.equal(p.skills.length, 8, p.id);
  }
  for (const [school, skills] of Object.entries(data.MAGE_SKILLS)) {
    assert.ok(skills.includes(school));
    for (const id of skills) assert.ok(skillIds.has(id), id);
  }
  for (const w of data.WEAPONS) assert.ok(skillIds.has(w.skill), w.id);
});
