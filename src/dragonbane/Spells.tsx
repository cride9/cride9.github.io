import { useState } from 'react';
import type { FormEvent } from 'react';
import { SCHOOLS, SPELLS } from './rules/data.mjs';
import * as rules from './rules/character.mjs';
import { Field, NumberInput, Panel } from './ui';
import type { SpellEntry, SpellInfo, ViewProps } from './types';

const schoolName = (id: string) => (id === 'general' ? 'General' : SCHOOLS.find(s => s.id === id)?.name ?? id);
const rankName = (rank: number) => (rank === 0 ? 'Magic trick' : `Rank ${rank}`);

function SpellText({ s }: { s: SpellInfo }) {
  return <>
    <p className="spell-meta">{schoolName(s.school)} · {rankName(s.rank)}</p>
    {s.rank > 0 && <dl className="stats">
      <div><dt>Követelmény</dt><dd>{s.req || '—'}</dd></div><div><dt>Casting time</dt><dd>{s.cast || '—'}</dd></div>
      <div><dt>Range</dt><dd>{s.range || '—'}</dd></div><div><dt>Duration</dt><dd>{s.duration || '—'}</dd></div>
    </dl>}
    <p>{s.desc}</p>
  </>;
}

export default function Spells({ c, update }: ViewProps) {
  const schools = rules.knownSchools(c) as string[];
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const known = c.spells.map(entry => ({ entry, s: rules.spellData(entry) as SpellInfo })).sort((a, b) => a.s.rank - b.s.rank || a.s.name.localeCompare(b.s.name));
  const limit = rules.preparedLimit(c);
  const prepared = known.filter(k => k.s.rank > 0 && k.entry.prepared).length;
  const tricks = known.filter(k => k.s.rank === 0).length;
  const wpMax = rules.maxWp(c);
  const wp = rules.current(c.wp, wpMax);
  const library = (SPELLS as SpellInfo[]).filter(s => (s.school === 'general' || schools.includes(s.school))
    && !c.spells.some(e => e.id === s.id)
    && (filter === 'all' || (filter === 'tricks' ? s.rank === 0 : s.school === filter && s.rank > 0))
    && `${s.name} ${s.desc}`.toLowerCase().includes(query.trim().toLowerCase()));

  const cast = (s: SpellInfo, cost: number) => {
    update(x => ({ ...x, wp: wp! - cost }), `${s.name}: ${cost} WP elköltve.`);
    setMessage(`${s.name}: ${cost} WP levonva.${s.rank > 0 ? ' Most dobj a mágia skilledre.' : ''}`);
  };
  const setPrepared = (entry: SpellEntry, on: boolean) => update(x => ({ ...x, spells: x.spells.map(e => (e.id === entry.id ? { ...e, prepared: on } : e)) }));

  return <div className="spells">
    <dl className="derived">
      {schools.map(id => <div key={id}><dt>{schoolName(id)} skill</dt><dd>{rules.skillLevel(c, id) ?? '—'}</dd></div>)}
      <div><dt>Willpower</dt><dd>{wp === null ? '—' : `${wp} / ${wpMax}`}</dd></div>
      <div className={limit !== null && prepared > limit ? 'warn' : ''}><dt>Előkészítve</dt><dd>{prepared} / {limit ?? '—'}</dd></div>
      <div><dt>Magic trickek</dt><dd>{tricks}</dd></div>
    </dl>
    <p className="roll-result" role="status">{message}</p>
    <div className="spell-columns">
      <Panel title="Grimoire (ismert varázslatok)">
        <p className="hint">Trükk: 1 WP, mindig előkészítve. Varázslat: power levelenként 2 WP (1–3). Egyszerre az INT base chance-ének megfelelő számú varázslat lehet előkészítve.{c.profession === 'mage' ? ' Kezdő Mage: 3 trükk és 3 rank 1 varázslat.' : ''}</p>
        {!known.length && <p className="empty">Még nem tanultál varázslatot. Válassz a könyvtárból.</p>}
        <ul className="spell-list">{known.map(({ entry, s }) => {
          const usable = s.rank === 0 || entry.prepared;
          return <li key={entry.id} className={usable ? 'spell ready' : 'spell'}>
            <h3>{s.name}</h3>
            <SpellText s={s} />
            <div className="spell-actions">
              {s.rank > 0 && <label className="check"><input type="checkbox" checked={entry.prepared} disabled={!entry.prepared && limit !== null && prepared >= limit} onChange={e => setPrepared(entry, e.target.checked)} />Előkészítve</label>}
              {usable && wp !== null && (s.rank === 0
                ? <button type="button" className="btn btn-wp" disabled={wp < 1} onClick={() => cast(s, 1)}>Elsütés (1 WP)</button>
                : [1, 2, 3].map(level => <button key={level} type="button" className="btn btn-wp" disabled={wp < level * 2} onClick={() => cast(s, level * 2)} aria-label={`${s.name} elsütése, power level ${level}, ${level * 2} WP`}>PL{level} · {level * 2} WP</button>))}
              <button type="button" className="btn btn-danger" onClick={() => update(x => ({ ...x, spells: x.spells.filter(e => e.id !== entry.id) }), `${s.name} elfelejtve.`)}>Elfelejtés</button>
            </div>
          </li>;
        })}</ul>
      </Panel>
      <div>
        <Panel title="Új varázslat tanulása">
          <div className="add-row">
            <input type="search" aria-label="Keresés a varázslatok között" placeholder="Keresés…" value={query} onChange={e => setQuery(e.target.value)} />
            <select aria-label="Szűrés" value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="all">Mind</option><option value="tricks">Magic trickek</option><option value="general">General</option>
              {schools.map(id => <option key={id} value={id}>{schoolName(id)}</option>)}
            </select>
          </div>
          {!library.length && <p className="empty">Nincs a szűrésnek megfelelő, még nem ismert varázslat.</p>}
          <ul className="library">{library.map(s => <li key={s.id}>
            <details><summary><strong>{s.name}</strong><small>{schoolName(s.school)} · {rankName(s.rank)}</small></summary><SpellText s={s} /></details>
            <button type="button" className="btn" aria-label={`${s.name} megtanulása`} onClick={() => { update(x => ({ ...x, spells: [...x.spells, { id: s.id, prepared: false }] })); setMessage(`${s.name} bekerült a grimoire-ba.`); }}>Megtanul</button>
          </li>)}</ul>
        </Panel>
        <CustomSpell schools={schools} c={c} update={update} />
      </div>
    </div>
  </div>;
}

const emptySpell = { name: '', school: 'general', rank: 2, req: '', cast: 'Action', range: '', duration: '', desc: '' };

function CustomSpell({ schools, update }: ViewProps & { schools: string[] }) {
  const [draft, setDraft] = useState(emptySpell);
  const text = (key: 'name' | 'req' | 'cast' | 'range' | 'duration', label: string) => <Field label={label}>{id => <input id={id} value={draft[key]} onChange={e => setDraft({ ...draft, [key]: e.target.value })} />}</Field>;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    update(x => ({ ...x, spells: [...x.spells, { id: rules.uid(), prepared: false, custom: draft }] }));
    setDraft(emptySpell);
  };
  return <Panel title="Saját varázslat">
    <details><summary>Magasabb rankú vagy házi varázslat felvétele</summary>
      <p className="hint">A beépített könyvtár a trükköket és a rank 1 varázslatokat tartalmazza. A többit a könyvedből veheted fel ide.</p>
      <form onSubmit={submit}>
        <div className="edit-grid">
          {text('name', 'Név')}
          <Field label="Iskola">{id => <select id={id} value={draft.school} onChange={e => setDraft({ ...draft, school: e.target.value })}><option value="general">General</option>{schools.map(s => <option key={s} value={s}>{schoolName(s)}</option>)}</select>}</Field>
          <Field label="Rank (0 = trükk)">{id => <NumberInput id={id} value={draft.rank} min={0} max={9} onChange={v => setDraft({ ...draft, rank: v ?? 0 })} />}</Field>
          {text('req', 'Követelmény')}{text('cast', 'Casting time')}{text('range', 'Range')}{text('duration', 'Duration')}
        </div>
        <Field label="Leírás">{id => <textarea id={id} rows={3} value={draft.desc} onChange={e => setDraft({ ...draft, desc: e.target.value })} />}</Field>
        <button className="btn" disabled={!draft.name.trim()}>Felvétel a grimoire-ba</button>
      </form>
    </details>
  </Panel>;
}
