import { AGES, ATTRS, ATTR_NAMES, HEROIC_ABILITIES, KINS, MEMENTO_IDEAS, PROFESSIONS, PROFESSION_SKILL_COUNT, SCHOOLS, SKILLS, WEAKNESS_IDEAS } from './rules/data.mjs';
import * as rules from './rules/character.mjs';
import { Field, NumberInput, Panel, skillName } from './ui';
import type { Attr, Character, ViewProps } from './types';

export function buildSteps(c: Character) {
  const age = AGES.find(a => a.id === c.age)!;
  const hasProfession = !!c.profession && (c.profession !== 'mage' || !!c.school);
  return [
    { id: 'step-kin', label: 'Kin', done: !!c.kin },
    { id: 'step-profession', label: 'Profession', done: hasProfession },
    { id: 'step-age', label: 'Kor', done: !!c.age },
    { id: 'step-attributes', label: 'Attribute-ok', done: ATTRS.every(a => c.attributes[a as Attr] !== null) },
    { id: 'step-skills', label: 'Skillek', done: hasProfession && c.professionPicks.length === PROFESSION_SKILL_COUNT && c.freePicks.length === age.free },
    { id: 'step-details', label: 'Részletek', done: !!c.name.trim() && !!c.weakness.trim() && !!c.memento.trim() && !!c.appearance.trim() },
  ];
}

const jump = (id: string) => {
  const el = document.getElementById(id);
  el?.scrollIntoView({ block: 'start' });
  el?.querySelector<HTMLElement>('input,select,button,textarea')?.focus({ preventScroll: true });
};

export default function Builder({ c, update, onFinish }: ViewProps & { onFinish: () => void }) {
  const steps = buildSteps(c);
  const done = steps.filter(s => s.done).length;
  return <div className="builder">
    <nav className="progress" aria-label="Karakteralkotás lépései">
      <p><strong>{done}/{steps.length}</strong> lépés kész</p>
      <ol>{steps.map((s, i) => <li key={s.id}><button type="button" className={s.done ? 'done' : ''} onClick={() => jump(s.id)}>
        <span aria-hidden="true">{s.done ? '✓' : i + 1}</span>{s.label}<span className="sr-only">{s.done ? ' (kész)' : ' (hiányos)'}</span></button></li>)}</ol>
      <button type="button" className="btn btn-primary" onClick={onFinish}>Karakterlap megnyitása</button>
    </nav>
    <div className="builder-steps">
      <KinStep c={c} update={update} />
      <ProfessionStep c={c} update={update} />
      <AgeStep c={c} update={update} />
      <AttributeStep c={c} update={update} />
      <SkillStep c={c} update={update} />
      <DetailStep c={c} update={update} />
      <button type="button" className="btn btn-primary btn-large" onClick={onFinish}>Kész, irány a karakterlap</button>
    </div>
  </div>;
}

function KinStep({ c, update }: ViewProps) {
  const kin = KINS.find(k => k.id === c.kin);
  return <Panel title="1. Válassz Kint" id="step-kin">
    <div className="choices" role="radiogroup" aria-label="Kin">
      {KINS.map(k => <label key={k.id} className="choice">
        <input type="radio" name="kin" checked={c.kin === k.id} onChange={() => update(x => ({ ...x, kin: k.id }))} />
        <strong>{k.name}</strong><small>{k.blurb}</small><small className="choice-meta">Mozgás {k.movement} · {k.abilities.map(a => a.name).join(', ')}</small>
      </label>)}
    </div>
    <div aria-live="polite">{kin && <div className="granted"><h3>Automatikusan megkapod</h3>{kin.abilities.map(a => <p key={a.name}><strong>{a.name}</strong>{a.wp !== '—' && <span className="wp">{a.wp} WP</span>} {a.desc}</p>)}</div>}</div>
  </Panel>;
}

function ProfessionStep({ c, update }: ViewProps) {
  const profession = PROFESSIONS.find(p => p.id === c.profession);
  const startId = rules.startingAbilityId(c);
  const start = HEROIC_ABILITIES.find(a => a.id === startId);
  const pickProfession = (id: string) => update(x => rules.reconcile({ ...x, profession: id, school: id === 'mage' ? x.school : '', startAbility: x.customStart ? x.startAbility : '' }));
  return <Panel title="2. Válassz Professiont" id="step-profession">
    <div className="choices choices-compact" role="radiogroup" aria-label="Profession">
      {PROFESSIONS.map(p => <label key={p.id} className="choice">
        <input type="radio" name="profession" checked={c.profession === p.id} onChange={() => pickProfession(p.id)} />
        <strong>{p.name}</strong><small>{p.blurb}</small><small className="choice-meta">Kulcs: {p.key}</small>
      </label>)}
    </div>
    {profession && <>
      {c.profession === 'mage' && <fieldset className="inline-set"><legend>Mágiaiskola (kötelező)</legend>
        {SCHOOLS.map(s => <label key={s.id} className="chip"><input type="radio" name="school" checked={c.school === s.id} onChange={() => update(x => rules.reconcile({ ...x, school: s.id }))} />{s.name}</label>)}
      </fieldset>}
      {!c.customStart && profession.abilities.length > 1 && <Field label="Válaszd ki a mesterségedet">{id =>
        <select id={id} value={startId} onChange={e => update(x => ({ ...x, startAbility: e.target.value }))}>
          {(profession.abilities as string[]).map(a => <option key={a} value={a}>{HEROIC_ABILITIES.find(h => h.id === a)!.name}</option>)}
        </select>}</Field>}
      <label className="check"><input type="checkbox" checked={c.customStart} onChange={e => update(x => rules.reconcile({ ...x, customStart: e.target.checked, startAbility: e.target.checked ? rules.startingAbilityId(x) : '' }))} />Más kezdő heroic abilityt választok</label>
      {c.customStart && <Field label="Kezdő heroic ability">{id =>
        <select id={id} value={startId} onChange={e => update(x => rules.reconcile({ ...x, startAbility: e.target.value }))}>
          <option value="">Nincs</option>
          {HEROIC_ABILITIES.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>}</Field>}
      {start?.magic && <Field label="Magic Talent iskolája">{id =>
        <select id={id} value={c.startSchool || SCHOOLS[0].id} onChange={e => update(x => rules.reconcile({ ...x, startSchool: e.target.value }))}>
          {SCHOOLS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>}</Field>}
      <div className="granted" aria-live="polite">
        {start ? <><h3>Kezdő heroic ability</h3><p><strong>{start.name}</strong>{start.wp !== '—' && <span className="wp">{start.wp} WP</span>} {start.desc}</p></>
          : c.profession === 'mage' ? <><h3>Mágia</h3><p>A Mage heroic ability helyett varázsol. Kezdéskor 3 trükköt és 3 rank 1 varázslatot válassz a <strong>Varázslatok</strong> fülön.</p></>
            : <p>Nincs kezdő heroic ability kiválasztva.</p>}
      </div>
    </>}
  </Panel>;
}

function AgeStep({ c, update }: ViewProps) {
  return <Panel title="3. Életkor" id="step-age">
    <div className="choices choices-three" role="radiogroup" aria-label="Életkor">
      {AGES.map(a => <label key={a.id} className="choice">
        <input type="radio" name="age" checked={c.age === a.id} onChange={() => update(x => rules.reconcile({ ...x, age: a.id as Character['age'] }))} />
        <strong>{a.name}</strong><small>{a.hu}</small>
        <small className="choice-meta">{PROFESSION_SKILL_COUNT} profession + {a.free} szabad skill</small>
        <small className="choice-meta">{Object.entries(a.mods).map(([k, v]) => `${k} ${Number(v) > 0 ? '+' : ''}${v}`).join(', ') || 'Nincs módosító'}</small>
      </label>)}
    </div>
  </Panel>;
}

function AttributeStep({ c, update }: ViewProps) {
  const rollPool = () => update(x => ({
    ...x, pool: Array.from({ length: 6 }, () => rules.rollAttribute()), poolAssign: {},
    attributes: Object.fromEntries(ATTRS.map(a => [a, null])) as Character['attributes'],
  }), ATTRS.some(a => c.attributes[a as Attr] !== null) ? 'Attribute-ok újradobva.' : undefined);
  const inOrder = () => update(x => ({
    ...x, poolAssign: Object.fromEntries(ATTRS.map((a, i) => [a, i])), attributes: Object.fromEntries(ATTRS.map((a, i) => [a, x.pool[i]])) as Character['attributes'],
  }));
  return <Panel title="4. Attribute-ok" id="step-attributes">
    <p className="hint">Írd be kézzel, amit az asztalnál dobtál (3–18), vagy dobass 4D6-ot (a legkisebb kocka kiesik) és oszd szét tetszés szerint. A kor módosítói automatikusan rákerülnek.</p>
    <div className="dice-bar">
      <button type="button" className="btn" onClick={rollPool}>{c.pool.length ? 'Újradobás (4D6 × 6)' : 'Dobás (4D6 × 6)'}</button>
      {c.pool.length > 0 && <>
        <button type="button" className="btn btn-quiet" onClick={inOrder}>Kiosztás sorban</button>
        <ul className="pool" aria-label="Dobott értékek">{c.pool.map((v, i) => <li key={i} className={Object.values(c.poolAssign).includes(i) ? 'used' : ''}>{v}<span className="sr-only">{Object.values(c.poolAssign).includes(i) ? ' kiosztva' : ' szabad'}</span></li>)}</ul>
      </>}
    </div>
    <div className="attribute-inputs">
      {ATTRS.map(a => {
        const attr = a as Attr;
        const effective = rules.attributeValue(c, attr);
        const mod = (AGES.find(x => x.id === c.age)!.mods as Partial<Record<Attr, number>>)[attr];
        return <div key={a} className="attribute-input">
          <label htmlFor={`attr-${a}`}><strong>{a}</strong><small>{(ATTR_NAMES as Record<string, string>)[a]}</small></label>
          <NumberInput id={`attr-${a}`} value={c.attributes[attr]} min={3} max={18} placeholder="–" onChange={v => update(x => {
            const poolAssign = { ...x.poolAssign };
            delete poolAssign[attr];
            return { ...x, poolAssign, attributes: { ...x.attributes, [attr]: v } };
          })} />
          {c.pool.length > 0 && <select aria-label={`${a}: dobott érték`} value={c.poolAssign[attr] ?? ''} onChange={e => update(x => rules.assignPool(x, attr, e.target.value === '' ? null : Number(e.target.value)) as Character)}>
            <option value="">Dobott…</option>
            {c.pool.map((v, i) => {
              const holder = ATTRS.find(o => o !== a && c.poolAssign[o as Attr] === i);
              return <option key={i} value={i}>{v}{holder ? ` (csere: ${holder})` : ''}</option>;
            })}
          </select>}
          <output className="effective">{effective === null ? '—' : <>Végső: <b>{effective}</b>{mod ? <em className={mod > 0 ? 'up' : 'down'}> ({mod > 0 ? '+' : ''}{mod} kor)</em> : null}</>}</output>
        </div>;
      })}
    </div>
  </Panel>;
}

function SkillStep({ c, update }: ViewProps) {
  const age = AGES.find(a => a.id === c.age)!;
  const options = rules.professionSkillOptions(c) as string[];
  const freeOptions = rules.visibleSkills(c).filter(s => !c.professionPicks.includes(s.id));
  const toggle = (key: 'professionPicks' | 'freePicks', id: string, on: boolean) => update(x => rules.reconcile({
    ...x, [key]: on ? [...x[key], id] : x[key].filter(v => v !== id),
    // A newly picked profession skill must not stay counted among the free ones as well.
    ...(key === 'professionPicks' && on ? { freePicks: x.freePicks.filter(v => v !== id) } : {}),
  }));
  const row = (key: 'professionPicks' | 'freePicks', id: string, full: boolean) => {
    const skill = SKILLS.find(s => s.id === id)!;
    const checked = c[key].includes(id);
    const locked = key === 'professionPicks' && c.profession === 'mage' && id === c.school;
    return <label key={id} className={`skill-pick ${checked ? 'on' : ''}`}>
      <input type="checkbox" checked={checked} disabled={locked || (!checked && full)} onChange={e => toggle(key, id, e.target.checked)} />
      <span>{skill.name} <small>{skill.attr}{locked ? ' · kötelező' : ''}</small></span>
      <b>{rules.skillLevel(c, id) ?? '—'}</b>
    </label>;
  };
  const professionFull = c.professionPicks.length >= PROFESSION_SKILL_COUNT;
  const freeFull = c.freePicks.length >= age.free;
  return <Panel title="5. Trained skillek" id="step-skills">
    <p className="hint">A trained skill értéke a base chance duplája. Az érték az attribute-ból számolódik.</p>
    {!options.length ? <p className="empty">Előbb válassz professiont{c.profession === 'mage' ? ' és mágiaiskolát' : ''}.</p> : <>
      <h3 className="count-head">Profession skillek <span className={professionFull ? 'counter full' : 'counter'} aria-live="polite">{c.professionPicks.length} / {PROFESSION_SKILL_COUNT}</span></h3>
      <div className="skill-grid">{options.map(id => row('professionPicks', id, professionFull))}</div>
      <h3 className="count-head">Szabad skillek ({age.name}) <span className={freeFull ? 'counter full' : 'counter'} aria-live="polite">{c.freePicks.length} / {age.free}</span></h3>
      <div className="skill-grid">{freeOptions.map(s => row('freePicks', s.id, freeFull))}</div>
    </>}
    {c.professionPicks.some(id => c.skillLevels[id] !== undefined) && <p className="hint">A kézzel módosított skillek ({Object.keys(c.skillLevels).map(skillName).join(', ')}) megtartják a beállított értéket.</p>}
  </Panel>;
}

function DetailStep({ c, update }: ViewProps) {
  const suggest = (key: 'weakness' | 'memento', ideas: string[]) => update(x => {
    const rest = ideas.filter(i => i !== x[key]);
    return { ...x, [key]: rest[Math.floor(Math.random() * rest.length)] };
  }, c[key] ? 'Szöveg lecserélve ötletre.' : undefined);
  return <Panel title="6. Ki ez a kalandor?" id="step-details">
    <Field label="Karakter neve">{id => <input id={id} value={c.name} maxLength={200} onChange={e => update(x => ({ ...x, name: e.target.value }))} />}</Field>
    <div className="two-col">
      <Field label="Weakness">{id => <div className="with-button"><input id={id} value={c.weakness} maxLength={200} onChange={e => update(x => ({ ...x, weakness: e.target.value }))} /><button type="button" className="btn btn-quiet" onClick={() => suggest('weakness', WEAKNESS_IDEAS)}>Ötlet</button></div>}</Field>
      <Field label="Memento">{id => <div className="with-button"><input id={id} value={c.memento} maxLength={200} onChange={e => update(x => ({ ...x, memento: e.target.value }))} /><button type="button" className="btn btn-quiet" onClick={() => suggest('memento', MEMENTO_IDEAS)}>Ötlet</button></div>}</Field>
    </div>
    <Field label="Appearance">{id => <textarea id={id} rows={3} value={c.appearance} maxLength={2000} onChange={e => update(x => ({ ...x, appearance: e.target.value }))} />}</Field>
  </Panel>;
}
