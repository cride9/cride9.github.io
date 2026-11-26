import { useState } from 'react';
import type { FormEvent } from 'react';
import { ARMORS, DAMAGE_TYPES, RANGED_BANE, SKILLS, WEAPONS, WEAPON_TAGS } from './rules/data.mjs';
import * as rules from './rules/character.mjs';
import { ArmorSummary, weaponWarning } from './Sheet';
import { Field, NumberInput, Panel, Tags, skillName } from './ui';
import type { Armor, DamageType, ViewProps, Weapon } from './types';

const blankWeapon = (): Weapon => ({ id: 'custom', name: 'Saját fegyver', skill: 'swords', grip: '1H', str: null, range: '2', damage: 'D8', durability: 9, tags: [], note: '', damaged: false });
const blankArmor = (slot: Armor['slot']): Armor => ({ id: 'custom', slot, name: slot === 'armor' ? 'Saját páncél' : 'Saját sisak', rating: 1, banes: [], vs: {}, note: '' });
const toggled = (list: string[], value: string, on: boolean) => (on ? [...list, value] : list.filter(v => v !== value));

export default function Gear({ c, update }: ViewProps) {
  return <div className="gear">
    <Panel title="Fegyverhelyek (kéznél)">
      <p className="hint">A három kéznél lévő fegyver (pajzs is ide tartozik) nem számít a teherbírásba. A többit vedd fel a hátizsákba.</p>
      <div className="slots slots-three">{[0, 1, 2].map(i => <WeaponSlot key={i} index={i} c={c} update={update} />)}</div>
    </Panel>
    <Panel title="Páncélhelyek (viselt)">
      <p className="hint">A viselt páncél és sisak nem számít a teherbírásba.</p>
      <div className="slots slots-two"><ArmorSlot slot="armor" c={c} update={update} /><ArmorSlot slot="helmet" c={c} update={update} /></div>
    </Panel>
    <div className="gear-bottom">
      <Inventory c={c} update={update} />
      <div><TinyItems c={c} update={update} /><Coins c={c} update={update} /></div>
    </div>
  </div>;
}

function WeaponSlot({ index, c, update }: ViewProps & { index: number }) {
  const w = c.weapons[index];
  const put = (next: Weapon | null, undo?: string) => update(x => ({ ...x, weapons: x.weapons.map((old, i) => (i === index ? next : old)) }), undo);
  const patch = (p: Partial<Weapon>) => put({ ...w!, ...p });
  const warning = w ? weaponWarning(c, w) : '';
  return <div className="slot">
    <Field label={`${index + 1}. fegyver`}>{id => <select id={id} value={w?.id ?? ''} onChange={e => {
      const v = e.target.value;
      put(v === '' ? null : v === 'custom' ? blankWeapon() : rules.weaponTemplate(v), w ? `${w.name} lecserélve.` : undefined);
    }}>
      <option value="">Üres</option>
      <option value="custom">Saját fegyver…</option>
      {SKILLS.filter(s => WEAPONS.some(x => x.skill === s.id)).map(s => <optgroup key={s.id} label={s.name}>{WEAPONS.filter(x => x.skill === s.id).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
    </select>}</Field>
    {w && <>
      <p className="statline">{w.grip} · STR {w.str ?? '—'} · Range {w.range || '—'} · <b>{w.damage}</b> · Dur. {w.durability ?? '—'}</p>
      <Tags tags={w.tags} />
      {warning && <p className="alert">{warning}</p>}
      <details><summary>Statisztikák szerkesztése</summary>
        <div className="edit-grid">
          <Field label="Név">{id => <input id={id} value={w.name} maxLength={80} onChange={e => patch({ name: e.target.value })} />}</Field>
          <Field label="Skill">{id => <select id={id} value={w.skill} onChange={e => patch({ skill: e.target.value })}>{SKILLS.filter(s => s.group === 'weapon').map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>}</Field>
          <Field label="Grip">{id => <select id={id} value={w.grip} onChange={e => patch({ grip: e.target.value as Weapon['grip'] })}><option>1H</option><option>2H</option></select>}</Field>
          <Field label="STR követelmény">{id => <NumberInput id={id} value={w.str} min={0} max={30} onChange={v => patch({ str: v })} />}</Field>
          <Field label="Range">{id => <input id={id} value={w.range} maxLength={20} onChange={e => patch({ range: e.target.value })} />}</Field>
          <Field label="Damage">{id => <input id={id} value={w.damage} maxLength={20} onChange={e => patch({ damage: e.target.value })} />}</Field>
          <Field label="Durability">{id => <NumberInput id={id} value={w.durability} min={0} max={99} onChange={v => patch({ durability: v })} />}</Field>
          <Field label="Megjegyzés">{id => <input id={id} value={w.note} maxLength={300} onChange={e => patch({ note: e.target.value })} />}</Field>
        </div>
        <fieldset className="inline-set"><legend>Tagek</legend>{WEAPON_TAGS.map(t => <label key={t} className="chip"><input type="checkbox" checked={w.tags.includes(t)} onChange={e => patch({ tags: toggled(w.tags, t, e.target.checked) })} />{t}</label>)}</fieldset>
      </details>
    </>}
  </div>;
}

function ArmorSlot({ slot, c, update }: ViewProps & { slot: Armor['slot'] }) {
  const a = c[slot];
  const put = (next: Armor | null, undo?: string) => update(x => ({ ...x, [slot]: next }), undo);
  const patch = (p: Partial<Armor>) => put({ ...a!, ...p });
  const label = slot === 'armor' ? 'Páncél' : 'Sisak';
  const banes = [...SKILLS.filter(s => s.group === 'general').map(s => s.id), RANGED_BANE];
  return <div className="slot">
    <Field label={label}>{id => <select id={id} value={a?.id ?? ''} onChange={e => {
      const v = e.target.value;
      put(v === '' ? null : v === 'custom' ? blankArmor(slot) : rules.armorTemplate(v), a ? `${a.name} lecserélve.` : undefined);
    }}>
      <option value="">Üres</option>
      <option value="custom">Saját…</option>
      {ARMORS.filter(x => x.slot === slot).map(x => <option key={x.id} value={x.id}>{x.name} (AR {x.rating})</option>)}
    </select>}</Field>
    {a && <>
      <ArmorSummary a={a} />
      <details><summary>Statisztikák szerkesztése</summary>
        <div className="edit-grid">
          <Field label="Név">{id => <input id={id} value={a.name} maxLength={80} onChange={e => patch({ name: e.target.value })} />}</Field>
          <Field label="Armor rating">{id => <NumberInput id={id} value={a.rating} min={0} max={30} onChange={v => patch({ rating: v ?? 0 })} />}</Field>
          {DAMAGE_TYPES.map(t => <Field key={t} label={`Extra ${t} ellen`}>{id => <NumberInput id={id} value={a.vs[t as DamageType] ?? 0} min={0} max={30} onChange={v => patch({ vs: { ...a.vs, [t]: v ?? 0 } })} />}</Field>)}
          <Field label="Megjegyzés">{id => <input id={id} value={a.note} maxLength={300} onChange={e => patch({ note: e.target.value })} />}</Field>
        </div>
        <fieldset className="inline-set"><legend>Bane ezekre</legend>{banes.map(b => <label key={b} className="chip"><input type="checkbox" checked={a.banes.includes(b)} onChange={e => patch({ banes: toggled(a.banes, b, e.target.checked) })} />{skillName(b)}</label>)}</fieldset>
      </details>
    </>}
  </div>;
}

function Inventory({ c, update }: ViewProps) {
  const [name, setName] = useState('');
  const [slots, setSlots] = useState<number | null>(1);
  const load = rules.encumbrance(c);
  const coinCount = c.coins.gold + c.coins.silver + c.coins.copper;
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    update(x => ({ ...x, inventory: [...x.inventory, { id: rules.uid(), name: name.trim(), slots: slots ?? 1 }] }));
    setName('');
    setSlots(1);
  };
  return <Panel title="Felszerelés">
    <div className={load.over ? 'load over' : 'load'}>
      <p aria-live="polite"><strong>{load.used} / {load.limit ?? '—'}</strong> hely foglalt {load.over && <b>— túlterhelt: STR dobás kell a mozgáshoz harcban vagy hosszú úton.</b>}</p>
      <div className="meter" aria-hidden="true"><span style={{ width: `${load.limit ? Math.min(100, (load.used / load.limit) * 100) : 0}%` }} /></div>
      <small>Limit: STR fele felfelé kerekítve{c.backpack ? ', +2 a hátizsákért' : ''}.{load.limit === null ? ' Add meg a STR értéket.' : ''}</small>
    </div>
    <label className="check"><input type="checkbox" checked={c.backpack} onChange={e => update(x => ({ ...x, backpack: e.target.checked }))} />Hátizsákot viselek (+2 hely)</label>
    <form className="add-row" onSubmit={add}>
      <input aria-label="Új tárgy neve" placeholder="Tárgy neve" value={name} maxLength={120} onChange={e => setName(e.target.value)} />
      <label className="slots-field">Hely <NumberInput value={slots} min={0} max={99} onChange={setSlots} /></label>
      <button className="btn" disabled={!name.trim()}>Hozzáadás</button>
    </form>
    <p className="hint">4 adag élelem 1 hely. A nulla helyes tárgy nem számít bele.</p>
    {!c.inventory.length && !coinCount ? <p className="empty">Üres a hátizsák.</p> : <ul className="items">
      {c.inventory.map(item => <li key={item.id}>
        <input aria-label="Tárgy neve" value={item.name} maxLength={120} onChange={e => update(x => ({ ...x, inventory: x.inventory.map(i => (i.id === item.id ? { ...i, name: e.target.value } : i)) }))} />
        <NumberInput aria-label={`${item.name} helyigénye`} value={item.slots} min={0} max={99} onChange={v => update(x => ({ ...x, inventory: x.inventory.map(i => (i.id === item.id ? { ...i, slots: v ?? 0 } : i)) }))} />
        <button type="button" className="btn btn-danger" aria-label={`${item.name} törlése`} onClick={() => update(x => ({ ...x, inventory: x.inventory.filter(i => i.id !== item.id) }), `${item.name} törölve.`)}>×</button>
      </li>)}
      {coinCount >= 100 && <li className="coin-load">Pénzérmék: {Math.floor(coinCount / 100)} hely</li>}
    </ul>}
  </Panel>;
}

function TinyItems({ c, update }: ViewProps) {
  const [name, setName] = useState('');
  return <Panel title="Tiny items">
    <p className="hint">Apró tárgyak: nem foglalnak helyet.</p>
    <form className="add-row" onSubmit={e => {
      e.preventDefault();
      if (!name.trim()) return;
      update(x => ({ ...x, tiny: [...x.tiny, { id: rules.uid(), name: name.trim() }] }));
      setName('');
    }}>
      <input aria-label="Új tiny item" placeholder="Pl. gyűrű, kulcs" value={name} maxLength={120} onChange={e => setName(e.target.value)} />
      <button className="btn" disabled={!name.trim()}>Hozzáadás</button>
    </form>
    <ul className="tiny">{c.tiny.map(t => <li key={t.id}>{t.name}<button type="button" aria-label={`${t.name} törlése`} onClick={() => update(x => ({ ...x, tiny: x.tiny.filter(i => i.id !== t.id) }), `${t.name} törölve.`)}>×</button></li>)}</ul>
  </Panel>;
}

function Coins({ c, update }: ViewProps) {
  return <Panel title="Pénz">
    <div className="coins">{(['gold', 'silver', 'copper'] as const).map(k => <Field key={k} label={k === 'gold' ? 'Arany' : k === 'silver' ? 'Ezüst' : 'Réz'}>{id => <NumberInput id={id} value={c.coins[k]} min={0} max={999999} onChange={v => update(x => ({ ...x, coins: { ...x.coins, [k]: v ?? 0 } }))} />}</Field>)}</div>
    <p className="hint">Minden teljes 100 érme 1 helyet foglal.</p>
  </Panel>;
}
