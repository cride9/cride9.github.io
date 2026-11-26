export type Attr = 'STR' | 'CON' | 'AGL' | 'INT' | 'WIL' | 'CHA';
export type DamageType = 'bludgeoning' | 'slashing' | 'piercing';

export type Weapon = {
  id: string; name: string; skill: string; grip: '1H' | '2H'; str: number | null; range: string; damage: string;
  durability: number | null; tags: string[]; note: string; damaged?: boolean;
};
export type Armor = {
  id: string; slot: 'armor' | 'helmet'; name: string; rating: number; banes: string[];
  vs: Partial<Record<DamageType, number>>; note: string;
};
export type SpellInfo = {
  id: string; name: string; school: string; rank: number; req: string; cast: string; range: string; duration: string; desc: string;
};
export type SpellEntry = { id: string; prepared: boolean; custom?: Omit<SpellInfo, 'id'> };
export type AbilityEntry = { key: string; id: string; school: string; name?: string; wp?: string; desc?: string };
export type HeroicAbility = {
  key: string; id: string; name: string; wp: string; req: string; desc: string; starting: boolean; school: string; magic?: boolean;
};
export type Item = { id: string; name: string; slots: number };
export type TinyItem = { id: string; name: string };
export type Injury = { id: string; name: string; effect: string; days: string };

export type Character = {
  format: string; version: number;
  name: string; weakness: string; memento: string; appearance: string; notes: string;
  kin: string; profession: string; school: string; age: 'young' | 'adult' | 'old';
  customStart: boolean; startAbility: string; startSchool: string;
  attributes: Record<Attr, number | null>;
  pool: number[]; poolAssign: Partial<Record<Attr, number>>;
  professionPicks: string[]; freePicks: string[];
  skillLevels: Record<string, number>; marks: Record<string, boolean>;
  conditions: Partial<Record<Attr, boolean>>;
  hp: number | null; wp: number | null; deathSuccess: number; deathFail: number; injuries: Injury[];
  abilities: AbilityEntry[];
  weapons: (Weapon | null)[]; armor: Armor | null; helmet: Armor | null;
  inventory: Item[]; tiny: TinyItem[]; backpack: boolean; coins: { gold: number; silver: number; copper: number };
  spells: SpellEntry[];
};

/** Apply an edit. Pass `undoLabel` for destructive edits so the user can take them back. */
export type Update = (edit: (c: Character) => Character, undoLabel?: string) => void;
export type ViewProps = { c: Character; update: Update };
