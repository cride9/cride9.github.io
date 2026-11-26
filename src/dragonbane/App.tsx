import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import * as rules from './rules/character.mjs';
import Builder from './Builder';
import Sheet from './Sheet';
import Gear from './Gear';
import Spells from './Spells';
import { DragonCrest } from './ui';
import type { Character, Update } from './types';

const STORAGE_KEY = 'dragonbane-character-v1';
const MAX_FILE_BYTES = 1_000_000;
const TABS = [
  { id: 'build', hash: 'alkotas', label: 'Alkotás' },
  { id: 'sheet', hash: 'karakterlap', label: 'Karakterlap' },
  { id: 'gear', hash: 'felszereles', label: 'Felszerelés' },
  { id: 'spells', hash: 'varazslatok', label: 'Varázslatok' },
];

type Toast = { message: string; undo?: Character; error?: boolean; id: number };

function loadStored(): { character: Character; problem: string } {
  const fresh = rules.createCharacter() as Character;
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
    return { character: stored ? rules.sanitizeCharacter(JSON.parse(stored)) as Character : fresh, problem: '' };
  } catch {
    // Keep the unreadable save so the next autosave does not destroy it.
    try { if (stored) localStorage.setItem(`${STORAGE_KEY}-backup`, stored); } catch { /* storage unavailable */ }
    return { character: fresh, problem: stored ? 'A mentett karaktert nem sikerült betölteni. Biztonsági másolat készült róla a böngészőben.' : 'A böngésző nem engedi a mentést. Exportáld a karaktert!' };
  }
}

const tabFromHash = (c: Character) => TABS.find(t => `#${t.hash}` === location.hash)?.id ?? (c.kin && c.profession ? 'sheet' : 'build');
const isBlank = (c: Character) => JSON.stringify(c) === JSON.stringify(rules.createCharacter());

export default function App() {
  const [initial] = useState(loadStored);
  const [c, setCharacter] = useState(initial.character);
  const [tab, setTab] = useState(() => tabFromHash(initial.character));
  const [toast, setToast] = useState<Toast | null>(initial.problem ? { message: initial.problem, error: true, id: 0 } : null);
  const [saveFailed, setSaveFailed] = useState(false);
  const latest = useRef(c);
  const fileInput = useRef<HTMLInputElement>(null);
  const main = useRef<HTMLElement>(null);

  const notify = useCallback((message: string, extra: Partial<Toast> = {}) => setToast({ message, id: Date.now(), ...extra }), []);

  const update: Update = useCallback((edit, undoLabel) => {
    const previous = latest.current;
    latest.current = edit(previous);
    setCharacter(latest.current);
    if (undoLabel) notify(undoLabel, { undo: previous });
    // A later edit makes an older snapshot stale: undoing it would silently drop that edit.
    else setToast(t => (t?.undo ? null : t));
  }, [notify]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(c)); setSaveFailed(false); } catch { setSaveFailed(true); }
  }, [c]);

  useEffect(() => {
    if (!toast || toast.error) return;
    const timer = setTimeout(() => setToast(null), toast.undo ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const route = () => setTab(tabFromHash(latest.current));
    window.addEventListener('hashchange', route);
    return () => window.removeEventListener('hashchange', route);
  }, []);

  const goTo = (id: string) => {
    location.hash = TABS.find(t => t.id === id)!.hash;
    setTab(id);
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  };

  const hasMagic = rules.knownSchools(c).length > 0;
  const tabs = TABS.filter(t => t.id !== 'spells' || hasMagic);
  const activeTab = tab === 'spells' && !hasMagic ? 'sheet' : tab;

  const exportCharacter = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(c, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${c.name.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'karakter'}.dragonbane.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`Exportálva: ${link.download}`);
  };

  const importCharacter = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      if (file.size > MAX_FILE_BYTES) throw new Error('A fájl túl nagy ahhoz, hogy karakterfájl legyen.');
      let raw: unknown;
      try { raw = JSON.parse(await file.text()); } catch { throw new Error('A fájl nem érvényes JSON.'); }
      const next = rules.sanitizeCharacter(raw) as Character;
      if (!isBlank(latest.current) && !confirm(`Lecseréled a mostani karaktert erre: ${next.name || 'névtelen'}? Ha meg akarod tartani a mostanit, előbb exportáld.`)) return;
      update(() => next, `Importálva: ${next.name || 'névtelen karakter'}.`);
      goTo(next.kin && next.profession ? 'sheet' : 'build');
    } catch (error) {
      notify(`Sikertelen import. ${(error as Error).message} Válassz egy ezzel az oldallal exportált .json fájlt.`, { error: true });
    }
  };

  const newCharacter = () => {
    if (!isBlank(c) && !confirm('Új karaktert kezdesz? A mostani törlődik ebből a böngészőből. Előbb érdemes exportálni.')) return;
    update(() => rules.createCharacter() as Character, isBlank(c) ? undefined : 'Új karakter kezdve.');
    goTo('build');
  };

  return <>
    <a className="skip-link" href="#content" onClick={e => { e.preventDefault(); main.current?.focus(); }}>Ugrás a tartalomhoz</a>
    <header className="topbar">
      <div className="brand"><DragonCrest /><div><h1>Dragonbane</h1><p>{c.name || 'Karakterlap'}</p></div></div>
      <div className="actions">
        <button type="button" className="btn btn-gold" onClick={exportCharacter}>Exportálás</button>
        <button type="button" className="btn btn-gold" onClick={() => fileInput.current?.click()}>Importálás</button>
        <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={importCharacter} />
        <button type="button" className="btn btn-ghost" onClick={newCharacter}>Új karakter</button>
      </div>
    </header>
    <nav className="tabs" aria-label="Nézetek">
      {tabs.map(t => <a key={t.id} href={`#${t.hash}`} aria-current={activeTab === t.id ? 'page' : undefined} onClick={e => { e.preventDefault(); goTo(t.id); }}>{t.label}</a>)}
    </nav>
    {saveFailed && <p className="save-warning" role="alert">Az automatikus mentés nem működik ebben a böngészőben. Exportáld a karaktert, mielőtt bezárod az oldalt.</p>}
    <main id="content" ref={main} tabIndex={-1}>
      {activeTab === 'build' && <Builder c={c} update={update} onFinish={() => goTo('sheet')} />}
      {activeTab === 'sheet' && <Sheet c={c} update={update} goTo={goTo} />}
      {activeTab === 'gear' && <Gear c={c} update={update} />}
      {activeTab === 'spells' && <Spells c={c} update={update} />}
    </main>
    <footer className="legal">
      <p>A karakter automatikusan mentődik ebben a böngészőben. Más gépre vagy biztonsági mentéshez használd az exportot.</p>
      <p>Nem hivatalos rajongói eszköz; a Dragonbane a Free League Publishing játéka. A leírások rövid saját összefoglalók: vitás esetben a szabálykönyv számít, és a fegyverek, páncélok, abilityk és varázslatok felülírhatók sajátokkal.</p>
    </footer>
    <div className="toast-region" aria-live="polite">
      {toast && <div className={toast.error ? 'toast error' : 'toast'}>
        <span>{toast.message}</span>
        {toast.undo && <button type="button" onClick={() => { const snapshot = toast.undo!; latest.current = snapshot; setCharacter(snapshot); setToast(null); }}>Visszavonás</button>}
        <button type="button" aria-label="Értesítés bezárása" onClick={() => setToast(null)}>×</button>
      </div>}
    </div>
  </>;
}
