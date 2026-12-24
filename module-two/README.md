# Talynia Region

A companion module for the **Poké-RP** system (Foundry VTT 13–14): Talynia's Pokémon and regional forms, items, moves and abilities.

## Contents (1.0.0)
The module's structure is in place and its compendiums are empty, ready for content:

- **Talynia Pokémon**: 40 Pokémon in three folders: Talynia Forms (31 regional variants), Talynia Pokémon (Sludgema, Muckargo) and Paradox Pokémon (7 Iron Pokémon)
- **Talynia Moves**: Spore Cannon, Igneous Shot
- **Talynia Abilities**: 10 new abilities (Counting Sheep, Cannonade, Herbalist, Temerity, Jet Propulsion, Sealing Aura, Flame Dancer, Magma Core, High Roller, Noxious Brood)
- **Talynia Items** (folders: Talynia Items, TMs, HMs): 182 TMs and 11 HMs from the Talynia TM List, each teaching its Poké-RP move

`scripts/talynia-region.mjs` has the Poké-RP hooks ready to fill in: ability type-matchup changes, evolution links from existing Pokémon, and level-up learnsets (`data/learnsets.json`).

## Install
Manifest URL: `https://github.com/dokuyaauric/foundry-files/releases/latest/download/module-two.json`

Requires Poké-RP 1.0.17 or later.

## Changes
### 1.0.0
- Module skeleton: empty Pokémon, Moves, Abilities and Items compendiums with their folders, and the Poké-RP hooks.

### 1.0.1
- Update links use the release files module-two.json / module-two.zip.

### 1.0.2
- 182 TMs (TM001–TM182, with TM135 as Charge) and 11 HMs (HM01–HM11) from the Talynia TM List, in the TMs and HMs folders. Each one teaches its move (drop on the Moves tab to learn it, or on Training to start training it).

### 1.0.3
- 40 Pokémon from the Talynia Region Stats (Variants) workbook: 31 Talynian forms, the convergent species Sludgema and Muckargo, and 7 Paradox Pokémon (Iron Reactor β and Iron Reactor are forms of one Pokémon that switch back and forth). Ordered as on the Talynia Region Index. Stats, types, abilities, evolutions (including from Galarian Ponyta, Dragonair, Golett and Magikarp) and level-up learnsets.
- 10 new abilities and 2 new moves from the workbook's notes. Flame Dancer and Magma Core show their immunities in the type matchups.
