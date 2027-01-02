# Poké-RP

A rules-light Pokémon roleplaying system for Foundry VTT (v13–v14). Forked from
[foundry-pokerole](https://github.com/Pokerole-Software-Development/foundry-pokerole) 0.8.0 (MIT), rebuilt
around game-accurate data and a minimal sheet.

## Install

Extract the `poke-rp` folder into `Data/systems/` and restart Foundry. Create a new world with the **Poké-RP**
system. It installs alongside Pokérole and does not replace it.

## Sheets

- **Pokémon:** Name, Species, Type, Level, Ability and Held Item in the header; HP and Energy (EN) as 0–100%.
  - **Stats:** base stats from the games, the stat total, and weaknesses/resistances/immunities from the
    Pokémon's types.
  - **Moves:** starts empty; drag moves in. Clicking a move posts it to chat.
  - **Training:** drag a move here to train it, track % learned, then mark it learned.
  - **Items and Biography** tabs.
- **Trainers:** Age, Height and Weight in the header; HP/EN %.
  - **Biography:** free-text.
  - **Items:** with money.
  - **Team:** drag owned Pokémon in.

## Compendiums

| Compendium | Contents |
|---|---|
| Pokémon | All 1,025 species plus battle-relevant forms: regional forms, every Mega Evolution including the Legends: Z-A / Mega Dimension Megas, Primal, Origin and other formes. Game stats, types, abilities (hidden marked), size, Pokédex entry and art. |
| Moves | Every move from the games (incl. Z-Moves, Max and G-Max Moves): type, category, power, accuracy, PP, priority, target, effect, in-game description. |
| Abilities | Every Ability with its in-game description and current-generation effect. |
| Items | Held items, all 92 Mega Stones, Z-Crystals, berries, Poké Balls, medicine, vitamins, mints, evolution items, battle items and fossils, with Scarlet/Violet shop prices and item sprites. |

Not included on purpose: Gigantamax, Totem, cosplay/cap Pikachu, cosmetic colour/pattern variants, and TMs/TRs/key items.

### Exclusive Items (Mystery Dungeon)
The Items compendium has an **Exclusive Items (Mystery Dungeon)** folder with all 906 exclusive items from Pokémon Mystery Dungeon: Explorers of Time/Darkness/Sky (source: Bulbapedia). They're split into type specialist items and Pokémon-specific items by region. Each one lists its effect, who it's for, its rarity and where it's found. Type items use the type icon, and Pokémon items use that Pokémon's art.

## Combat

There is no initiative: turns run in the order combatants are added to the combat tracker, so add them in the
order you want them to act.

## Homebrew

- **Custom moves:** create a Move (or duplicate **Templates → Custom Move** in the Moves compendium). The sheet takes
  on the colour of the type you pick, and the move icon follows its type unless you click it to set a custom image.
- **Custom abilities:** create an Ability (or duplicate **Templates → Custom Ability**). Fill in the short in-game
  text and the full effect.

## Macros

`game.pokeRP.syncGameData()` re-copies compendium data onto moves, abilities and items already on actors
(keeps learned/training state and quantities).

## Credits

Original system by techticks, Axorum, Guitarist and DylanIsSuperOK (foundry-pokerole, MIT). Game data cross-checked
against PokeAPI, Pokémon Showdown and Bulbapedia. Pokémon and item art: official artwork / game sprites (personal use).

### Trainer sheet extras
- **Badges:** eight badge slots in place of HP/EN (trainers have no HP/EN). Click a badge to mark it earned; the dropdown under it sets its type (the type icon stands in for badge art).
- **Pokédex tab:** Contacts and Apps & Add-ons, each a list of named entries with free-text notes.

### Forms and abilities
- Temporary forms (Mega, Primal, Zen Mode, Therian, Blade, Pirouette, School, Core, No Ice, Ash/Battle Bond, Rotom appliances, Zygarde 10%/50%/Complete and more) list **Changes into** / **Reverts to** links in the Evolutions box. Clicking one changes form and keeps HP, EN, Level, moves, training and items.
- The active Ability is included in the Stats tab's type matchups (e.g. Levitate adds a Ground immunity).

### More features
- **TMs teach moves:** drag a TM onto a Pokémon. On the Moves tab the move is learned; on the Training tab it starts training at 0%. The TM is kept. (A TM's move comes from its `poke-rp.teachesMove` flag, or from a name like "TM001 Take Down".)
- **Evolution methods** shown in the Evolutions box, e.g. "Evolves into: Charmeleon (Lv. 16)", "(Moon Stone)", "(High friendship)".
- **Official names:** Ho-Oh, Mime Jr., Nidoran♀, Nidoran♂.
- **Cleanup:** Egg uses the games' Egg sprite; Rotom (Dex Form), Zygarde Cell and Pokerole's generic TMs/TRs removed.
- **Trainer gender** is a free-text field on the Biography tab.
- **Trainer sheet themes:** click the ◉ button left of a Trainer's name to pick a type. Its colours tint the sheet's frame, bars, badge panel and tabs, in both light and dark mode (light colours like Electric are deepened so white text stays readable). New trainers start on Normal.
- **Pokémon sheet themes:** a Pokémon's sheet takes its first type's colour as the main colour (header and frame) and its second type's colour as the accent (borders, label bars, portrait ring, darker panels). Single-type Pokémon use one colour throughout. It updates when the types change. Works in light and dark mode.

### 1.0.1
- Light mode with a type theme: text and edit/delete icons on the Items, Moves and Training lists are white so they're readable on the type colour (number boxes keep dark text).

### 1.0.2
- The pause screen shows a spinning Poké Ball.

### 1.0.3
- The Training tab has the same coloured panel as the Moves and Items tabs.
- Move and item names in those lists use the sheet's regular font (easier to read than Foundry's narrow small-caps heading font).

### 1.0.4
- **Pokémon:** Friendship (0–5 hearts, click to set), Origins (Original Trainer, met at, met at level, date), Poké Ball it was caught in (icon shown by the species name), and clickable status-condition icons under HP/EN (the same conditions as the token).
- **Trainers:** editable class/title in the header (blank shows "Trainer") and a Hometown field on the Biography tab.

### 1.0.5
- **Pokémon Center** button on a Trainer's Team tab: every team member goes back to full HP and EN with no status conditions.
- **Settings** (Game Settings → Configure Settings → Poké-RP): turn the spinning Poké Ball pause screen on or off, turn type-coloured sheets on or off, and choose the theme new Trainers start with.

### 1.0.6
- Installs and updates from GitHub (dokuyaauric/foundry-files), so Foundry can show an Update button for new versions.

### 1.0.7
- **Starting moves:** raising a Pokémon's level from 1 teaches it every level-up move up to its new level (from the latest games' learnsets), as known moves. Moves it already has are skipped. Modules can add learnsets for their own Pokémon (`CONFIG.POKE_RP.extraLearnsets`).
- **Shiny art:** setting a Pokémon's variation to Shiny swaps its portrait and tokens to shiny artwork; changing it back restores the normal art. Custom art is never changed, and shiny Pokémon stay shiny when they evolve. (No shiny art yet for Terapagos Stellar, Mega Garchomp Z and the Mega Tatsugiri forms.)

### 1.0.8
- **Pokémon HOME art** for every canon Pokémon, normal and shiny, so all the art matches. Pictures are now WebP; Pokémon, items and tokens already in your worlds switch to the new pictures automatically (unless they use custom art).

### 1.0.9
- Friendship hearts are centred in their box.

### 1.0.10
- Contacts and Apps & Add-ons show 6 entries at a time and scroll for the rest.

### 1.0.11
- **Pokémon Center** asks "Heal this team?" before healing.
- **Trainer Gender and Pronouns:** Gender is a choice (Male, Female, Non-Binary) shown with the ♂ / ♀ / genderless icon on the Biography tab and in the header; Pronouns is free text. Old free-text genders are sorted automatically: words like "Female" become the choice, anything else (like "she/her") moves to Pronouns.

### 1.0.12
- Contacts and Apps & Add-ons follow the Trainer's type theme (box borders, entries, text fields, icons and scrollbar), in dark and light mode.

### 1.0.13
- Every Pokémon brought in from a compendium becomes a new actor with its own ID, so adding a second Charmander (or Raichu, or anything) no longer asks to replace the first one.

### 1.0.14
- **Nature effects and mints:** the Biography tab shows what a Pokémon's nature does (e.g. "+Attack, −Sp. Atk") and the flavours it likes and dislikes. A new Mint dropdown changes which stats the nature affects (the nature and its tastes stay). On the Stats tab the raised stat is marked in red with ▲ and the lowered one in blue with ▼.
- **Gigantamax forms** for all 34 Gigantamax Pokémon (HOME art, normal and shiny), in a new "Gigantamax Forms" folder. Each base Pokémon gets a "Changes into" link and the Gigantamax form a "Reverts to" link, like other temporary forms.
- **Dynamax:** a new Dynamaxed condition. Turning it on makes the Pokémon's tokens twice as big; turning it off shrinks them back.
- **Ribbons & Marks:** a new compendium with Scarlet/Violet's 60 Ribbons and 53 marks (in-game descriptions and titles), and a Ribbons tab on Pokémon. Drag them in; the ☆ on one shows its title under the Pokémon's name (e.g. "the Sleepy"). You can also make custom Ribbons and marks.
- **Mega Evolution needs the Mega Stone:** a Pokémon can only Mega Evolve while holding the right Mega Stone (Rayquaza needs to know Dragon Ascent).

### 1.0.15
- **Journal tab** on Trainers: Goals, Rumors and a Log (each entry has a name and notes, like Contacts; Log entries start as "Session 1", "Session 2"…).
- **PC tab** on Trainers: 10 boxes of 30 slots to start, one box per page (◀ ▶ or pick from the list), renamable, with a + Box button for more. Drag an owned Pokémon onto a slot; drag between slots, or between the PC and the Team tab, to move or swap. Hover a Pokémon for "to team" and "take out" buttons; team members get a "send to PC" button. Taking a Pokémon out of the PC doesn't delete it.

### 1.0.16
- A Ribbon or mark title now sits under the Pokémon's name on the left, so it no longer gets cut off by the slanted edge (very long titles end in "…"; hover for the full one).

### 1.0.17 (bug check)
- PC boxes were hard to see in light mode (white slots and level numbers on a white background); the box now has a dark "PC screen" background in both modes.
- Ribbons and marks dropped on a Trainer were added but never shown anywhere; Trainers now refuse them. A Pokémon can't get the same Ribbon or mark twice.
- The Partner Ribbon's title uses the Pokémon's Original Trainer on the Ribbons tab, header and chat card alike.

### 1.0.18
- Update links use the release files system.json / system.zip.

### 1.0.19
- **Wonder Orbs:** all 83 Wonder Orbs from Pokémon Mystery Dungeon in a new "Wonder Orbs" folder in the Items compendium, with a short effect for each. They are used up when used, except the hold items Reviver Orb, Possess Orb and Revive All Orb.
