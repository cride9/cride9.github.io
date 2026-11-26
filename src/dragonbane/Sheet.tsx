import { useState } from 'react';
import { AGES, ATTRS, ATTR_NAMES, CONDITIONS, HEROIC_ABILITIES, KINS, PROFESSIONS, SCHOOLS, SKILLS } from './rules/data.mjs';
import * as rules from './rules/character.mjs';
import { Field, Panel, Tags, Tip, skillName } from './ui';
import type { Armor, Attr, Character, HeroicAbility, ViewProps, Weapon } from './types';

type Props = ViewProps & { goTo: (tab: string) => void };

export default function Sheet({ c, update, goTo }: Props) {
  const kin = KINS.find(k => k.id === c.kin);
  const profession = PROFESSIONS.find(p => p.id === c.profession);
  const school = SCHOOLS.find(s => s.id === c.school);
  const age = AGES.find(a => a.id === c.age)!;
  return <div className="sheet">
    <section className="identity-card panel" aria-label="Karakter">
      <div>
        <h2>{c.name || 'Névtelen kalandor'}</h2>
        <p className="lineage">{[age.name, kin?.name, profession?.name, school && `(${school.name})`].filter(Boolean).join(' ')}</p>
      </div>
      <dl>
        <div><dt>Weakness</dt><dd>{c.weakness || '—'}</dd></div>
        <div><dt>Memento</dt><dd>{c.memento || '—'}</dd></div>
        <div className="wide"><dt>Appearance</dt><dd>{c.appearance || '—'}</dd></div>
      </dl>
    </section>
    <Attributes c={c} update={update} />
    <Derived c={c} />
    <div className="sheet-columns">
      <Skills c={c} update={update} />
      <div className="sheet-side">
        <Vitals c={c} update={update} />
        <Weapons c={c} update={update} goTo={goTo} />
        <Protection c={c} goTo={goTo} />
        <Abilities c={c} update={update} />
        <Injuries c={c} update={update} />
        <Panel title="Jegyzetek"><textarea aria-label="Jegyzetek" rows={5} value={c.notes} maxLength={5000} onChange={e => update(x => ({ ...x, notes: e.target.value }))} /></Panel>
      </div>
    </div>
  </div>;
}

function Attributes({ c, update }: ViewProps) {
  return <ul className="attributes" aria-label="Attribute-ok és conditionök">
    {ATTRS.map(a => {
      const attr = a as Attr;
      const condition = (CONDITIONS as Record<string, { name: string; hu: string }>)[a];
      const affected = SKILLS.filter(s => s.attr === a && s.group !== 'magic').map(s => s.name);
      const on = !!c.conditions[attr];
      return <li key={a} className={on ? 'afflicted' : ''}>
        <span className="attr-code" title={(ATTR_NAMES as Record<string, string>)[a]}>{a}</span>
        <span className="attr-value">{rules.attributeValue(c, attr) ?? '—'}</span>
        <Tip tip={<><strong>{condition.name} ({condition.hu})</strong>Bane minden {a} dobásra és minden {a} alapú skillre. Stretch rest alatt egy condition törölhető.<small>Érintett: {affected.length ? affected.join(', ') : `${a} dobások`}</small></>}>
          {describedBy => <label className="condition"><input type="checkbox" checked={on} aria-describedby={describedBy} onChange={e => update(x => ({ ...x, conditions: { ...x.conditions, [attr]: e.target.checked } }))} />{condition.name}</label>}
        </Tip>
      </li>;
    })}
  </ul>;
}

function Derived({ c }: { c: Character }) {
  const load = rules.encumbrance(c);
  const bonus = (a: Attr) => rules.damageBonus(rules.attributeValue(c, a));
  const items: [string, string, boolean?][] = [
    ['Movement', rules.movement(c) === null ? '—' : `${rules.movement(c)} m`],
    ['STR damage bonus', bonus('STR') ? `+${bonus('STR')}` : 'nincs'],
    ['AGL damage bonus', bonus('AGL') ? `+${bonus('AGL')}` : 'nincs'],
    ['Teherbírás', load.limit === null ? '—' : `${load.used} / ${load.limit}`, load.over],
    ['Armor rating', String(rules.protection(c).rating)],
  ];
  return <dl className="derived">{items.map(([label, value, warn]) => <div key={label} className={warn ? 'warn' : ''}><dt>{label}</dt><dd>{value}{warn && <small>Túlterhelt!</small>}</dd></div>)}</dl>;
}

function Track({ label, kind, value, max, onChange }: { label: string; kind: 'hp' | 'wp'; value: number | null; max: number | null; onChange: (v: number | null) => void }) {
  if (value === null || max === null) return <p className="empty">{label}: add meg a {kind === 'hp' ? 'CON' : 'WIL'} értéket.</p>;
  const set = (v: number) => { const n = Math.min(max, Math.max(0, v)); onChange(n === max ? null : n); };
  return <div className={`track track-${kind}`}>
    <div className="track-head"><h3>{label}</h3><output aria-live="polite"><b>{value}</b> / {max}</output></div>
    <div className="pips" role="group" aria-label={`${label} jelölők`}>
      {Array.from({ length: max }, (_, i) => <button key={i} type="button" className={i < value ? 'pip full' : 'pip'} aria-label={`${label} beállítása: ${i + 1}`} aria-pressed={i < value} onClick={() => set(i + 1 === value ? i : i + 1)} />)}
    </div>
    <div className="track-buttons">
      <button type="button" className="btn" onClick={() => set(value - 1)} disabled={value <= 0} aria-label={`${label} −1`}>−1</button>
      <button type="button" className="btn" onClick={() => set(value + 1)} disabled={value >= max} aria-label={`${label} +1`}>+1</button>
      <button type="button" className="btn btn-quiet" onClick={() => set(max)} disabled={value >= max}>Teljes</button>
    </div>
  </div>;
}

function Vitals({ c, update }: ViewProps) {
  const hpMax = rules.maxHp(c);
  const wpMax = rules.maxWp(c);
  const hp = rules.current(c.hp, hpMax);
  const deathRow = (key: 'deathSuccess' | 'deathFail', label: string) => <fieldset className={`death ${key}`}>
    <legend>{label}</legend>
    {[1, 2, 3].map(n => <input key={n} type="checkbox" aria-label={`${label} ${n}`} checked={c[key] >= n} onChange={e => update(x => ({ ...x, [key]: e.target.checked ? n : n - 1 }))} />)}
  </fieldset>;
  return <Panel title="Életerő és akaraterő">
    <Track label="Hit Points" kind="hp" value={hp} max={hpMax} onChange={v => update(x => ({ ...x, hp: v, ...(v !== 0 ? { deathSuccess: 0, deathFail: 0 } : {}) }))} />
    <Track label="Willpower Points" kind="wp" value={rules.current(c.wp, wpMax)} max={wpMax} onChange={v => update(x => ({ ...x, wp: v }))} />
    <div className={`death-box ${hp === 0 ? 'dying' : ''}`}>
      <h3>Death rolls</h3>
      {hp === 0 && <p className="alert" role="alert">0 HP: haldokolsz. Dobj CON-t.</p>}
      <div className="death-rows">{deathRow('deathSuccess', 'Siker')}{deathRow('deathFail', 'Kudarc')}</div>
      <p className="hint" aria-live="polite">{c.deathFail >= 3 ? 'Három kudarc: a karakter meghal.' : c.deathSuccess >= 3 ? 'Három siker: stabilizálódtál, és D6 HP-t nyersz vissza.' : '3 siker: D6 HP. 3 kudarc: halál. Dragon 2 sikernek, Demon 2 kudarcnak számít.'}</p>
      {(c.deathSuccess > 0 || c.deathFail > 0) && <button type="button" className="btn btn-quiet" onClick={() => update(x => ({ ...x, deathSuccess: 0, deathFail: 0 }), 'Death rollok törölve.')}>Rubrikák törlése</button>}
    </div>
  </Panel>;
}

function Injuries({ c, update }: ViewProps) {
  const set = (id: string, patch: object) => update(x => ({ ...x, injuries: x.injuries.map(i => (i.id === id ? { ...i, ...patch } : i)) }));
  return <Panel title="Severe injuries" aside={<button type="button" className="btn" onClick={() => update(x => ({ ...x, injuries: [...x.injuries, { id: rules.uid(), name: '', effect: '', days: '' }] }))}>+ Sérülés</button>}>
    {!c.injuries.length && <p className="empty">Nincs súlyos sérülés. Maradjon is így.</p>}
    {c.injuries.map((injury, n) => <div className="injury" key={injury.id}>
      <input aria-label={`${n + 1}. sérülés neve`} placeholder="Pl. törött orr" value={injury.name} onChange={e => set(injury.id, { name: e.target.value })} />
      <input aria-label={`${n + 1}. sérülés gyógyulási ideje`} placeholder="Napok" className="days" value={injury.days} onChange={e => set(injury.id, { days: e.target.value })} />
      <textarea aria-label={`${n + 1}. sérülés hatása`} placeholder="Hatás" rows={2} value={injury.effect} onChange={e => set(injury.id, { effect: e.target.value })} />
      <button type="button" className="btn btn-danger" onClick={() => update(x => ({ ...x, injuries: x.injuries.filter(i => i.id !== injury.id) }), 'Sérülés törölve.')}>Meggyógyult / törlés</button>
    </div>)}
  </Panel>;
}

function Skills({ c, update }: ViewProps) {
  const [advancing, setAdvancing] = useState(false);
  const [result, setResult] = useState('');
  const skills = rules.visibleSkills(c);
  const marked = Object.keys(c.marks).length;
  const setLevel = (id: string, level: number | null) => update(x => {
    const skillLevels = { ...x.skillLevels };
    if (level === null || level === rules.defaultSkillLevel(x, id)) delete skillLevels[id]; else skillLevels[id] = level;
    return { ...x, skillLevels };
  });
  const roll = (id: string, level: number) => {
    const r = rules.advancementRoll(level);
    update(x => {
      const marks = { ...x.marks };
      delete marks[id];
      return { ...x, marks, skillLevels: r.success ? { ...x.skillLevels, [id]: r.level } : x.skillLevels };
    }); // no undo: it would allow re-rolling the die
    setResult(`${skillName(id)}: D20 = ${r.roll}. ${r.success ? `Siker! ${level} → ${r.level}.${r.level === 18 ? ' 18-ra értél: új heroic abilityt vehetsz fel.' : ''}` : `Nem nőtt (${level} fölé kellett dobni).`}`);
  };
  return <Panel title="Skillek" className="skills-panel" aside={<button type="button" className={advancing ? 'btn btn-primary' : 'btn'} aria-pressed={advancing} onClick={() => { setAdvancing(!advancing); setResult(''); }}>{advancing ? 'Fejlesztés bezárása' : `Fejlesztés${marked ? ` (${marked})` : ''}`}</button>}>
    <p className="hint">{advancing ? 'A jelölt skilleknél dobhatsz D20-at: ha a mostani érték fölé dobsz, +1 (max 18). A ± gombokkal kézzel is átírhatod.' : 'Pipáld ki az advancement markot a skill mellett, ha Dragont vagy Demont dobtál rá, vagy a GM adja.'}</p>
    <p className="roll-result" role="status">{result}</p>
    {(['general', 'weapon', 'magic'] as const).map(group => {
      const rows = skills.filter(s => s.group === group);
      return rows.length > 0 && <div key={group} className="skill-group">
        <h3>{group === 'general' ? 'Skillek' : group === 'weapon' ? 'Fegyver skillek' : 'Mágia'}</h3>
        <ul>{rows.map(s => {
          const level = rules.skillLevel(c, s.id);
          const banes = rules.skillBanes(c, s.id) as string[];
          const trained = rules.isTrained(c, s.id);
          const changed = c.skillLevels[s.id] !== undefined;
          return <li key={s.id} className={trained ? 'trained' : ''}>
            <input type="checkbox" className="mark" aria-label={`${s.name} advancement mark`} checked={!!c.marks[s.id]} onChange={e => update(x => {
              const marks = { ...x.marks };
              if (e.target.checked) marks[s.id] = true; else delete marks[s.id];
              return { ...x, marks };
            })} />
            <span className="skill-name">{s.name} <small>{s.attr}</small>{trained && <span className="trained-dot" title="Trained"><span className="sr-only"> trained</span></span>}</span>
            {banes.length > 0 && <Tip tip={<><strong>Bane</strong>Forrás: {banes.join(', ')}</>}>{d => <button type="button" className="bane" aria-describedby={d}>bane</button>}</Tip>}
            <b className={changed ? 'level changed' : 'level'} title={changed ? `Kézzel módosítva (számolt: ${rules.defaultSkillLevel(c, s.id) ?? '—'})` : undefined}>{level ?? '—'}</b>
            {advancing && <div className="advance-controls">
              <button type="button" className="btn" aria-label={`${s.name} csökkentése`} disabled={level === null || level <= 0} onClick={() => setLevel(s.id, level! - 1)}>−</button>
              <button type="button" className="btn" aria-label={`${s.name} növelése`} disabled={level === null || level >= rules.SKILL_MAX} onClick={() => setLevel(s.id, level! + 1)}>+</button>
              <button type="button" className="btn" disabled={!c.marks[s.id] || level === null || level >= rules.SKILL_MAX} onClick={() => roll(s.id, level!)}>D20</button>
              <button type="button" className="btn btn-quiet" aria-label={`${s.name} visszaállítása a számolt értékre`} disabled={!changed} onClick={() => setLevel(s.id, null)}>↺</button>
            </div>}
          </li>;
        })}</ul>
      </div>;
    })}
  </Panel>;
}

export function weaponWarning(c: Character, w: Weapon) {
  const str = rules.attributeValue(c, 'STR');
  if (str === null || w.str === null || str >= w.str) return '';
  return str * 2 < w.str ? `Túl nehéz: a STR-ed a követelmény (${w.str}) felét sem éri el.` : `STR ${w.str} kell: bane támadásra és hárításra.`;
}

function Weapons({ c, update, goTo }: Props) {
  return <Panel title="Fegyverek" aside={<button type="button" className="btn" onClick={() => goTo('gear')}>Szerkesztés</button>}>
    <ol className="weapons">{c.weapons.map((w, i) => {
      if (!w) return <li key={i} className="weapon empty-slot">{i + 1}. fegyverhely üres</li>;
      const bonus = rules.weaponBonus(c, w);
      const warning = weaponWarning(c, w);
      return <li key={i} className={w.damaged ? 'weapon damaged' : 'weapon'}>
        <div className="weapon-head"><strong>{w.name || 'Névtelen fegyver'}</strong><span>{skillName(w.skill)} {rules.skillLevel(c, w.skill) ?? '—'}</span></div>
        <dl className="stats">
          <div><dt>Grip</dt><dd>{w.grip}</dd></div>
          <div><dt>STR</dt><dd>{w.str ?? '—'}</dd></div>
          <div><dt>Range</dt><dd>{w.range || '—'}</dd></div>
          <div><dt>Damage</dt><dd>{w.damage || '—'}{bonus ? <em> +{bonus}</em> : null}</dd></div>
          <div><dt>Durability</dt><dd>{w.durability ?? '—'}</dd></div>
        </dl>
        <Tags tags={w.tags} />
        {w.note && <p className="note">{w.note}</p>}
        {warning && <p className="alert">{warning}</p>}
        <label className="check"><input type="checkbox" checked={!!w.damaged} onChange={e => update(x => ({ ...x, weapons: x.weapons.map((old, n) => (n === i && old ? { ...old, damaged: e.target.checked } : old)) }))} />Sérült</label>
      </li>;
    })}</ol>
  </Panel>;
}

export function ArmorSummary({ a }: { a: Armor }) {
  return <>
    <p>Armor rating <b>{a.rating}</b>{Object.entries(a.vs).map(([type, bonus]) => <span key={type}> · +{bonus} {type} ellen</span>)}</p>
    {a.banes.length > 0 && <p className="bane-line">Bane: {a.banes.map(skillName).join(', ')}</p>}
    {a.note && <p className="note">{a.note}</p>}
  </>;
}

function Protection({ c, goTo }: { c: Character; goTo: (tab: string) => void }) {
  const p = rules.protection(c);
  return <Panel title="Páncélzat" aside={<button type="button" className="btn" onClick={() => goTo('gear')}>Szerkesztés</button>}>
    <div className="protection-total">
      <div className="shield"><b>{p.rating}</b><small>véd</small></div>
      <ul>
        <li>Minden fizikai sebzésből <strong>{p.rating}</strong> jön le.</li>
        {p.vs.map(v => <li key={v.type}><strong>{v.total}</strong> jön le {v.type} sebzésből (+{v.bonus}, opcionális szabály).</li>)}
        {p.banes.length > 0 && <li className="bane-line">Bane: {p.banes.map(skillName).join(', ')}</li>}
      </ul>
    </div>
    <div className="two-col">{(['armor', 'helmet'] as const).map(slot => <div key={slot} className="armor-card">
      <h3>{c[slot]?.name || (slot === 'armor' ? 'Nincs páncél' : 'Nincs sisak')}</h3>
      {c[slot] && <ArmorSummary a={c[slot]!} />}
    </div>)}</div>
  </Panel>;
}

function Abilities({ c, update }: ViewProps) {
  const [choice, setChoice] = useState('');
  const [custom, setCustom] = useState({ name: '', wp: '', desc: '' });
  const kin = KINS.find(k => k.id === c.kin);
  const heroics = rules.heroicAbilities(c) as HeroicAbility[];
  const wpMax = rules.maxWp(c);
  const wp = rules.current(c.wp, wpMax);
  const owned = new Set(heroics.map(a => a.id));
  const add = () => {
    update(x => rules.reconcile({
      ...x, abilities: [...x.abilities, choice === 'custom' ? { key: rules.uid(), id: 'custom', school: '', ...custom } : { key: rules.uid(), id: choice, school: choice === 'magic-talent' ? SCHOOLS.find(s => !rules.knownSchools(x).includes(s.id))?.id ?? SCHOOLS[0].id : '' }],
    }));
    setChoice('');
    setCustom({ name: '', wp: '', desc: '' });
  };
  const useButton = (cost: string) => /^\d+$/.test(cost) && wp !== null
    ? <button type="button" className="btn btn-wp" disabled={wp < Number(cost)} onClick={() => update(x => ({ ...x, wp: wp - Number(cost) }), `${cost} WP elköltve.`)}>Használat (−{cost} WP)</button> : null;
  return <Panel title="Abilityk">
    <ul className="abilities">
      {kin?.abilities.map(a => <li key={a.name}><div><strong>{a.name}</strong><span className="origin">Kin</span>{a.wp !== '—' && <span className="wp">{a.wp} WP</span>}</div><p>{a.desc}</p>{useButton(a.wp)}</li>)}
      {heroics.map(a => <li key={a.key}>
        <div><strong>{a.name}</strong><span className="origin">{a.starting ? 'Kezdő' : 'Heroic'}</span>{a.wp && a.wp !== '—' && <span className="wp">{a.wp} WP</span>}</div>
        <p>{a.desc}</p>
        {a.magic && !a.starting && <select aria-label="Magic Talent iskolája" value={a.school} onChange={e => update(x => rules.reconcile({ ...x, abilities: x.abilities.map(o => (o.key === a.key ? { ...o, school: e.target.value } : o)) }))}>{SCHOOLS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>}
        {useButton(a.wp)}
        {!a.starting && <button type="button" className="btn btn-danger" onClick={() => update(x => rules.reconcile({ ...x, abilities: x.abilities.filter(o => o.key !== a.key) }), `${a.name} eltávolítva.`)}>Eltávolítás</button>}
      </li>)}
    </ul>
    {!kin && !heroics.length && <p className="empty">Válassz Kint és Professiont az Alkotás fülön.</p>}
    <div className="add-row">
      <select aria-label="Új heroic ability" value={choice} onChange={e => setChoice(e.target.value)}>
        <option value="">Új heroic ability…</option>
        {HEROIC_ABILITIES.filter(a => !owned.has(a.id) || a.bonusHp || a.bonusWp || a.magic).map(a => <option key={a.id} value={a.id}>{a.name}{a.req !== '—' ? ` (${a.req})` : ''}</option>)}
        <option value="custom">Saját ability…</option>
      </select>
      <button type="button" className="btn" disabled={!choice || (choice === 'custom' && !custom.name.trim())} onClick={add}>Felvétel</button>
    </div>
    {choice === 'custom' && <div className="custom-form">
      <Field label="Név">{id => <input id={id} value={custom.name} onChange={e => setCustom({ ...custom, name: e.target.value })} />}</Field>
      <Field label="WP költség">{id => <input id={id} value={custom.wp} inputMode="numeric" onChange={e => setCustom({ ...custom, wp: e.target.value })} />}</Field>
      <Field label="Leírás">{id => <textarea id={id} rows={2} value={custom.desc} onChange={e => setCustom({ ...custom, desc: e.target.value })} />}</Field>
    </div>}
  </Panel>;
}
