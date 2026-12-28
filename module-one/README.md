# Mahon Region (Poké-RP module)

Mahon Region content for the **Poké-RP** system (needs Poké-RP 1.0.4 or later).

## Compendiums (folder "Mahon Region")
- **Mahon Pokémon**: 101 species from the Mahon Region Stats workbook, split into **Mahon Pokémon** and **Mahon Forms** (the Mahonian Forms and Klinklang (Overdrive)). Each has its types, base stats, abilities (Hidden Ability marked), height, weight, Mahon National Dex number, Pokédex category and entry (the Myth entry from the Mahon Myth & Legend Pokédex) and evolutions. Clicking an evolution on the sheet evolves it. 28 have art; the rest show a Poké Ball placeholder for now.
- **Mahon Moves**: Mahon's 24 new moves, from the Mahon Region Index (New Moves & Abilities). Mahon's Smog is the weather move; the old Smog attack is Fumes.
- **Mahon Abilities**: Mahon's 16 new abilities.
- **Mahon Items > Items > TMs**: TM001 to TM215, from the Index's TM LIST. Each TM links to the move it teaches and shows that move's description. TMs for Mahon moves (Debilitate, Star Shot, Smog, Grand Entrance, Shimmering Scales) link to the Mahon versions.

## Rules hooks
- **Mime Jr.** can evolve into **Mr. Mime (Mahonian Form)**, and **Klinklang** can change into **Klinklang (Overdrive)**, which reverts to Klinklang. These links appear on Poké-RP's own Mime Jr. and Klinklang while the module is active.
- **Extraplanar** counts in the Stats tab's type matchups (immune to the Pokémon's own types).

Mahon items are marked so Poké-RP's `game.pokeRP.syncGameData()` never overwrites them with the base game's versions.

## Install
Extract so that `Data/modules/mahon-region/module.json` exists, restart Foundry, and enable **Mahon Region** in a Poké-RP world.

### 1.0.2
- New **Mahon Items** folder in the Items compendium, starting with a placeholder **Cleansing Cloth** (Ducklett (Mahonian Form) levels up holding it to evolve into Scrubbaduck). Its description is still to be written.

### 1.0.3
- Installs and updates from GitHub (dokuyaauric/foundry-files), so Foundry can show an Update button for new versions.

### 1.0.4
- Level-up learnsets for all 101 Mahon Pokémon (from the Mahon Region Stats workbook), so raising one from level 1 teaches its moves (needs Poké-RP 1.0.7). Granboa's "New Move" and Domaze's "Form Move (click)" are placeholders in the workbook and are skipped.

### 1.0.5
- **Cleansing Cloth** is now a real held item: when an encounter ends, a Pokémon holding it is cured of poisoning, paralysis, sleep and burns (a chat message says who was cleansed). It's still what Ducklett (Mahonian Form) holds to evolve into Scrubbaduck.

### 1.0.6
- Cleansing Cloth also cures freezing, so it now clears every non-volatile status condition when an encounter ends.

### 1.0.7
- Mahon Pokémon carry the new Mint and Ribbon-title fields from Poké-RP 1.0.14.

### 1.0.8
- Updated art: new art for Posformer, refreshed Chardinal, Chirpice and Impossum (36 of 101 Pokémon now have art).
- Female Chardinal art: setting a Chardinal's gender to Female switches its portrait and tokens to the female art (and back), unless it uses custom art.

### 1.0.9
- Update links use the release files module-one.json / module-one.zip.

### 1.0.10
- Updated from the Mahon Region Index and Stats sheets:
  - **Domaze** now has both forms: Domaze (Showtime Form stats, ability Main Event, form move Surprise Party) and **Domaze (Closing Time Form)** (its own stats, ability Lights Out, form move Dull Edge), switching back and forth like other temporary forms.
  - Abilities renamed: Jack of All Traits → **Main Event**, Master of None → **Lights Out**.
  - New move **Dirty Trick** (Ground, special, 75 BP / 100% / 10 PP, lowers the target's Speed); Granboa learns it at Lv. 35.
  - **Cleansing Cloth** uses the Index's description and rules, with its price (4,000) and where to find it.

### 1.0.11
- Updated from the Mahon Region Index and Stats sheets:
  - Moves: Detain 50 BP, Devious Lick 80 BP, Sap Spit 65 BP, Surprise Party 110 BP with a 10% flinch chance; Shimmering Scales now harshly lowers Sp. Def; Debilitate, Premonition, Smog and Torrential Scream spell out their effects.
  - Abilities: Main Event boosts Attack, Sp. Atk and Speed; Slippery Suds *may* lower accuracy (30%); Anger Rem's swap happens once.
  - Pokémon: new base stats for Isolake, Posformer and Sturzerker; ability changes for Brawlynx (Sheer Force), Chateaust and Shabode (Pressure, hidden Arena Trap), Dodominous (adds Unaware) and Verdune (Stakeout); updated level-up moves for Aukward, Brawlynx, Broocada, Goobear, Greendel, Lupinyx, Mosslin, Sagidepths, Scareturne, Shellock, Tuffin and Verdune.

### 1.0.12
- Premonition is +4 priority.
- Play Dead: Pretend only ends when the Pokémon is hit by a damaging move (Impossum and Posformer pick this up too).
- Klinklang (Overdrive) is now read from the new "Mahon Forms" sheet; nothing about it changed.
