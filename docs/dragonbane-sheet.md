# Dragonbane character sheet (`/dragonbane/`)

A static, Hungarian-language character creator and play sheet. No backend: the character autosaves to `localStorage` and moves between devices as a `.dragonbane.json` export.

- Rules and calculations: `src/dragonbane/rules/character.mjs` (tested by `tests/dragonbane.test.mjs`)
- Game data: `src/dragonbane/rules/data.mjs`
- Imports go through `sanitizeCharacter`; bump `VERSION` and migrate there if the saved shape changes.

## How reliable the game data is

None of it was checked against the official rulebook. Sources used:

- Character creation, kins, professions, ages, skill table, movement, damage bonus, tricks and rank 1 spells: fan cheat sheets by "tangobreaker" ([chargen](https://cheatography.com/tangobreaker/cheat-sheets/dragonbane-chargen/), [spells](https://cheatography.com/tangobreaker/cheat-sheets/dragonbane-spells/)).
- Melee weapons and the optional armour bonus against damage types: a [fan blog](https://simonyrpgs.blogspot.com/2023/03/sword-sorcery-cultures-for-dragonbane.html) that mixes in house rules. The Short Bow row also comes from it.

## Check these against the rulebook

Written from the assistant's general knowledge or only partly confirmed:

- Heroic ability WP costs, requirements and effects (sources disagree on Backstabbing, 3 or 5 WP), and the list may be incomplete.
- Ranged weapons other than the Short Bow, the Trident, and the numeric melee ranges.
- Halberd durability and damage types, light mace damage.
- Armour: base ratings and banes for studded leather and plate.
- Wolfkin Hunting Instincts WP cost.
- Spell WP cost (2 per power level) and the prepared-spell limit (INT base chance).
- Encumbrance from coins (1 slot per full 100).
- Crossbows currently receive the AGL damage bonus like other ranged weapons.

Anything wrong can be fixed in `data.mjs`. Players can also edit weapon and armour stats in the app and add their own abilities and spells. Spells above rank 1 are not bundled.
