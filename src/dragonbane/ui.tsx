import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { SKILLS } from './rules/data.mjs';

export const skillName = (id: string) => SKILLS.find(s => s.id === id)?.name ?? (id === 'ranged attacks' ? 'Távolsági támadás' : id);

export function Panel({ title, id, aside, children, className = '' }: { title: ReactNode; id?: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`} id={id}>
    <header className="panel-head"><h2>{title}</h2>{aside && <div className="panel-aside">{aside}</div>}</header>
    {children}
  </section>;
}

/** Hover or keyboard focus (and therefore tap) shows the tip; Escape dismisses it. */
export function Tip({ tip, children }: { tip: ReactNode; children: (describedBy: string) => ReactNode }) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return <span className={`tip ${dismissed ? 'tip-dismissed' : ''}`} onKeyDown={e => { if (e.key === 'Escape') setDismissed(true); }}
    onMouseLeave={() => setDismissed(false)} onBlur={() => setDismissed(false)}>
    {children(id)}
    <span className="tip-bubble" role="tooltip" id={id}>{tip}</span>
  </span>;
}

/** Number field that lets the user type freely and only commits values inside the range. */
export function NumberInput({ value, min, max, onChange, ...rest }: { value: number | null; min: number; max: number; onChange: (v: number | null) => void; id?: string; placeholder?: string; 'aria-label'?: string; className?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  return <input {...rest} type="number" inputMode="numeric" min={min} max={max} value={draft ?? value ?? ''}
    onChange={e => {
      const text = e.target.value;
      setDraft(text);
      const n = Number(text);
      if (text === '') onChange(null);
      else if (Number.isInteger(n) && n >= min && n <= max) onChange(n);
    }}
    onBlur={() => {
      if (draft !== null && draft !== '') onChange(Math.min(max, Math.max(min, Math.round(Number(draft) || min))));
      setDraft(null);
    }} />;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label>{children(id)}{hint && <small>{hint}</small>}</div>;
}

export function Tags({ tags }: { tags: string[] }) {
  return tags.length ? <ul className="tags">{tags.map(t => <li key={t} className={`tag tag-${t}`}>{t}</li>)}</ul> : null;
}

export function DragonCrest() {
  return <svg className="crest" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M32 3 57 13v18c0 15-10 25-25 30C17 56 7 46 7 31V13z" fill="#8e1f16" stroke="#d8b45a" strokeWidth="2.5" />
    <path d="M20 17c5 1 8 3 10 6l8-7-2 9c6 1 11 6 12 12l-8-3-5 4 6 2c-3 5-8 7-13 6l3 7c-9-2-15-9-15-17 0-5 2-9 5-11z" fill="#e9c874" />
    <circle cx="31" cy="30" r="2.4" fill="#3b0c08" />
  </svg>;
}
