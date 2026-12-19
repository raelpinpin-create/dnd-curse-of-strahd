---
name: dnd_sheet_architect
description: Master D&D 5e Character Sheet & DM Screen Architect. Generates, upgrades, and synchronizes the gold-standard interactive HTML character cards, multi-tier spell slot trackers, class preparation engines, DM dashboards, and custom homebrew rules for any D&D campaign or class.
---

# 🎨 D&D 5e Master Sheet Architect & UI Factory (v2 — The Piper Standard)

This skill serves as the **Permanent Gold-Standard Blueprint** for creating, customizing, and scaling interactive HTML/JS Character Sheets and DM Dashboards across any campaign and class.

> [!IMPORTANT]
> **OFFICIAL MASTER REFERENCE TEMPLATES (`PIPER_PLAYER_SHEET.html`, `JACOMIR_PLAYER_SHEET.html` & `DM_SCREEN.html`):**  
> - **Spellcasters:** Use **[`D:\Dungeons and Dragons Campaigns\CURSE OF STRAHD\PIPER_PLAYER_SHEET.html`](file:///D:/Dungeons%20and%20Dragons%20Campaigns/CURSE%20OF%20STRAHD/PIPER_PLAYER_SHEET.html)** as the primary structural template.
> - **Fighters & Martials:** Use **[`D:\Dungeons and Dragons Campaigns\CURSE OF STRAHD\JACOMIR_PLAYER_SHEET.html`](file:///D:/Dungeons%20and%20Dragons%20Campaigns/CURSE%20OF%20STRAHD/JACOMIR_PLAYER_SHEET.html)** as the primary structural template.
> - **DM Screens:** Use **[`D:\Dungeons and Dragons Campaigns\CURSE OF STRAHD\DM_SCREEN.html`](file:///D:/Dungeons%20and%20Dragons%20Campaigns/CURSE%20OF%20STRAHD/DM_SCREEN.html)** as the primary structural template (**Strahd v3.5 Interconnected DM Command Center Standard** — Boss Spellbooks + Encounter Board v3.5 + Bidirectional NPC/Enemy/Lore/Biome/Loot Cross-Linking + Dual Image/Multi-Section Map Lightbox).
> Every new player sheet and DM screen MUST replicate their exact layout, sticky roll/HUD UX, 3-tab modal persistence, `← Back` modal navigation stack, full 5e spellbooks + Brutal Crits, CR-scaled Battlefield Actions, and **Zero-Redundancy / Zero-Clutter Standard**!

---

## 🌟 Master Design System & Visual Palette

All modern character sheets use the shared **[`cos_sheet_theme.css`](file:///D:/Dungeons%20and%20Dragons%20Campaigns/CURSE%20OF%20STRAHD/cos_sheet_theme.css) (v3.0 — Universal Matte-Charcoal & Warm-Gold Game UI)** layered cleanly over `@layer legacy` inline fallbacks (`@layer legacy, engine, tokens, base, layout, components, hud-unify, responsive`):
* **v3.0 Matte-Charcoal Surfaces (`cos_sheet_theme.css`):**
  * **Canvas / Sheet / Panels:** `--bg-page: #0b0d12`, `--bg-sheet: #12151d`, `--panel-bg: #171b25`, `--panel-sub: #1c212e`, `--bg-well: #0f1219`, `--bg-elevated: #222837`.
  * **Per-Hero Subtle Accents (`body[data-hero="<id>"]`):** Sets `--hero-accent` & `--hero-accent-soft` (e.g., gold for Jacomir, soft purple for Piper, steel-blue for Yvaine).
  * **Engine Unification (`@layer hud-unify`):** Restyles all `cos_rpg_engine.css` widgets (header buttons, right-column tabs, party HUD, action economy bar, speed-dial bubbles, and modals) to use the exact same tokens, borders, and fonts.
  * **Accessibility & Dark Integration:** Enforces `color-scheme: dark`, keyboard `:focus-visible` rings, Windows High Contrast (`@media (forced-colors: active)`), and `@layer responsive` breakpoints.
* **Legacy Inline Palette Fallback (`#070b14` / `#0f172a`):** Retained inside `@layer legacy` in older/unmigrated sheets (`#070b14` canvas, `#0f172a` container, `#162032` panels, `#293548` borders).
* **Semantic Gameplay Accents:**
  * 👑 **Gold (Primary / Attacks / Key Stats):** `#e2b254` / `#f59e0b`
  * 🧊 **Mana / Frost / Temp HP Blue:** `#58a6df` / `#38bdf8`
  * 💚 **Healing / Ready / Action Green:** `#3fb980` / `#22c55e`
  * 💥 **Crimson / Damage / Warnings:** `#e05a5a` / `#ef4444`
  * 🔮 **Purple / Arcane / Reaction:** `#9e7ce6` / `#c084fc`
  * 🤝 **Cyan / Help Tokens:** `#67e8f9`

---

## 📐 Anatomy of the Gold-Standard Character Sheet (`PIPER_PLAYER_SHEET.html` Standard)

### 1. Header, Pressable Character Name Dossier & Firebase Utility Bar
* **Pressable Character Name (`<h1>`):**
  * The Character's Name in the top-left header (`🎩 PIPER ("Piper the Incomparable")`) MUST be clickable/pressable (`onclick="openSpellDetailsModal('backstory_full')"`, `cursor: pointer`, gold hover glow).
  * **NO Separate Backstory Panel, Personal Quests Panel, or "Origin & Passives" Button on the Sheet:** Clicking the Character's Name opens their **Character Origin & Passive Abilities Modal**, organized into **3 distinct, cleanly formatted boxes**:
    1. `🛡️ Passive Abilities, Resistances & Traits` (e.g., *Hellish Resistance*, *Darkvision 60 ft*, Background feature, Languages & Tool Proficiencies—keeping passive clutter off the main sheet).
    2. `🕰️ Origin Story & Campaign Awakening` (Full backstory & narrative hook).
    3. `🎭 Persona, Ideals, Bonds & Flaws`.
  * Also remove any redundant subtitle/sub-line text from the main header banner and place it cleanly at the top of the Character Name modal instead.
* **Left Header Badges (Directly Below Character Name):**
  * Place **`⭐ LEVEL X`** (gold pill badge), **Alignment** (e.g. `CHAOTIC NEUTRAL`), and **Class/Archetype** (e.g. `WILD MAGIC SORCERER`) in a clean row directly beneath the character's clickable name.
  * **NO Level Selector Dropdown (`⬆️ LVL:`):** Do not clutter the header with a level-scaling dropdown.
* **Right Header Utility Buttons (Legacy `Export Notes` & `Export Data` Removed — Strictly 5 Ordered Buttons):**
  * Remove legacy `📓 Export Notes` and `📋 Export Data` buttons from the header (since Firebase Cloud Sync handles checkpoints & live telemetry automatically). `cos_rpg_engine.js` injects and orders `.pill-badge-group` strictly left-to-right:
    1. **`🛡️ Gear`** (`.rpg-btn-primary-lg`, slightly larger — opens the 11/12-slot Paper-Doll Equipment Modal with Equipped counter)
    2. **`🎒 Bag`** (`.rpg-btn-primary-lg`, slightly larger — opens the Searchable Backpack Modal with item counter)
    3. **`☁️ Sync to DM`** (`COS_RPG.pushSyncedCheckpoint(false)` — saves an official timestamped Session Checkpoint to `campaigns/<room>/heroes/<heroId>/synced_checkpoint` including live HP/AC/slots/presets/equipped gear/verbatim notes without overwriting GitHub `.html` baseline files)
    4. **`🔄 Reset`** (`COS_RPG.resetSheetToOfficialBaseline(false)` — 1-click confirmation undo/reset restoring official baseline HP, Spell Slots/Ammo, Gold Purse, Backpack, Equipped Gear, Custom Presets & Player Notes)
    5. **`🏰 Portal`** (`href="index.html"` — positioned on the **very right side**)

### 1.5. Top Dice Controls Bar & Floating Bottom Roll Result HUD Drawer (`#floating-roll-hud`)
* **Top Dice Controls Bar Only (NO Static Roll Result Box at the Top):**
  * The top bar beneath the header contains ONLY the quick roll buttons (`d20`, `d12`, `d10`, `d8`, `d6`, `d4`, `d100`) and modifier/Adv/Dis controls.
  * **NEVER** place the roll result output box inside the top dice bar—forcing mobile/tablet players to scroll back to the top after clicking a spell or skill at the bottom of the sheet is a major UX friction point.
* **Floating Bottom Roll Result HUD Drawer (`#floating-roll-hud`):**
  * Fixed at the bottom-center of the screen (`position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); width: min(740px, 95vw); z-index: 950`).
  * Automatically slides up and illuminates whenever any roll, spell, attack, heal, or utility button is pressed anywhere on the sheet.
  * **Click-Outside & Escape Dismissal:** Clicking or tapping **anywhere outside** `#floating-roll-hud` (excluding roll-triggering buttons/inputs) or pressing `Escape` or `[✕ Dismiss]` immediately dismisses the drawer.

### 2. 4-Box Vitals Row
* **Hit Points:** Live Current/Max HP (Green when >50%, Gold 25-50%, Crimson <25%, Blue when Temp HP active).
* **Armor Class:** Live AC with dynamic recalculation (reflecting equipped armor, shields, and active buff toggles like *Mage Armor* or *Shield of Faith*).
* **Initiative (`INIT 🎲`):** Clickable box that directly rolls 1d20 + Initiative bonus into the dice console.
* **Spell DC / Hit (or Crit Range / Hit):** Prominent Spell Save DC & Spell Attack Bonus (`DC 14 | +6`) or martial critical hit threshold (`19–20 ★`).

### 3. Compact HP Controller & Strict Non-Stacking Temp HP Engine
```
+-----------------------------------------------------------------------------------------------+
|  HP Progress Bar (Green >50% | Gold 25-50% | Crimson <25% | Cyan Temp HP Bar Extension)       |
|  [-1]  [ Thinner 46px Number Input ]  [+1]  [⚔️ Dmg]  [💚 Heal]  [🛡️ Temp]  [✕ Temp] [☕][⛺] |
+-----------------------------------------------------------------------------------------------+
```
* **Visual HP Bar & Health State Colors:** Green when >50%, Gold 25-50%, Crimson <25%, with cyan Temporary Hit Points bar overlay/extension.
* **Thinner, Compact Amount Input:** Styled with `width: 46px; height: 26px; font-size: 0.9rem; text-align: center;` (compact, easy to tap without dominating screen real estate).
* **Steppers & Action Buttons Row:** `[-1]`, `[+1]`, `[⚔️ Dmg]`, `[💚 Heal]`, and `[🛡️ Temp]`.
* **Strict Max HP Cap & Official 5e Non-Stacking Temp HP:** `[💚 Heal]` (and regular potions, bandages, food, and rests) **strictly caps at Max HP** and NEVER overflows into Temporary Hit Points. Only `[🛡️ Temp]` and dedicated Temp HP spells/elixirs grant `tempHP` (following official 5e non-stacking rules—the higher source applies).
* **Quick Rests & Utilities:** `[✕ Temp]` / `[Clear Temp]`, `[☕ Short Rest]` (heals 25% max HP up to 2/day + restores 1 Help Token), and `[⛺ Long Rest]` (full reset to Max HP, clears Temp HP, restores spell/tech slots, restores 2/2 Help Tokens). `COS_RPG` also mounts a unified `[Rest]` chooser modal (`openRestModal()`) and automatically opens the **Standard 5e 3-Strike Death Saves Box (`#rpg-death-saves-box`)** inside the HP container whenever `curHP === 0`.

### 4. Dynamic Buff & Ability Toggles (Strict Equipment Accuracy)
* Interactive cards arranged in a clean 2-column grid that toggle active states and automatically recalculate stats:
  * **Equipped Armor & Heroic Inspiration:** Pair the equipped armor toggle (`Studded Leather` `ON (16)` / `Chain Mail` `ON (17)`) alongside `🌟 Inspiration` (`READY` / `USED`).
  * **Active Spells / Buffs:** Include active concentration/buff spells (e.g., `⚡ Longstrider`, `Mage Armor`).
  * **Strict Anti-Clutter Rule:** **NEVER include a Shield or Cover toggle if the character does not carry a shield in their inventory!** Passive resistances, darkvision, and automatic fighting styles (*Defense +1 AC*) belong inside the clickable Character Name modal.

### 5. 🤝 Help Tokens Tracker (Clean Standalone Tracker)
* Tracks party cooperation tokens: `💛 Help Tokens: 2 / 2`.
* `[ 🎲 Grant +1d6 ]`: Deducts 1 token and rolls +1d6 to an ally's check within 30ft.
* Regains `+1` token on Short Rest; all `2` tokens on Long Rest.
* **Zero Ability Bloat Rule:** Keep subclass combat abilities (like Slayer's Prey, Hunter's Sense, Bardic Inspiration, or Maneuvers) strictly out of the Help Tokens box; they belong in their dedicated subclass/feature panels.

### 6. Ability Scores Placement (Strictly Inside Character Name Header Dossier Modal `<h1>`)
* **OFF the Main Sheet Left Tab:** No separate Ability Scores box or Ability Checks box on the main sheet left tab! This eliminates visual clutter and redundant rolling areas, as players roll skill checks and saving throws during 95% of active play.
* **Top of the Origin Modal (`Box 0: Core 5.5e Ability Scores & Attributes`):** When clicking the character's name header (`<h1>`), the modal displays all 6 ability scores (`STR`, `DEX`, `CON`, `INT`, `WIS`, `CHA`) at the very top, complete with their score, modifier, proficiency stars, and one-click ability check roller buttons, followed by Passives/Resistances, Origin Story, and Persona/Ideals/Flaws.
* **Strict 5.5e Statgen Rule Check:** Always verify that ability scores do NOT double-dip 2014 Racial ASIs and 2024 Background ASIs (`+2 / +1` comes from Background in 5.5e Statgen, never both!).

### 7. 🎯 All 18 Skills (Individual Rollers & Rules Info Compendium — Top of Section)
* **Placed Above Saving Throws:** Skills are the primary mechanic used in tabletop roleplay and exploration, positioned directly below Help Tokens.
* **Title & Subtitle:** `🎯 ALL 18 SKILLS (INDIVIDUAL ROLLS)` with `PROF: +X • PASS. PERC: Y`.
* **Alphabetical Listing:** All 18 skills arranged alphabetically (Acrobatics to Survival) so players and DMs can locate any skill within 1 second.
* **Compact Scrollable Container:** Styled with `max-height: 290px; overflow-y: auto;` so main skill checks are visible at first glance without scrolling, while remaining easily scrollable to access the rest.
* **Visual Proficiency & Expertise Styling:**
  * Proficient skills: Gold left border (`border-left: 3px solid var(--accent-gold);`), gold star `★`, gold modifier text.
  * Expertise skills: Cyan left border (`border-left: 3.5px solid #38bdf8;`), star `★ <small>(Expertise)</small>`, cyan modifier text.
  * Untrained skills: Dark neutral styling with ability score modifier.
* **Interactive Rules Info Button (`ℹ️`):** Beside every skill name, a tiny `ℹ️` info button is provided (with `event.stopPropagation()`). Clicking `ℹ️` opens a dedicated Skill Info Modal explaining when to use the skill, common DM check scenarios, and example DCs (DC 10 Easy, DC 15 Medium, DC 20 Hard), while clicking the skill row itself rolls the d20 + modifier into the floating bottom HUD.

### 7.5. 🛡️ Saving Throws (Compact 2x3 Grid)
* **Placed Below Skills:** Compact 2-row × 3-column grid (`saves-grid-2x3`: STR, DEX, CON in row 1; INT, WIS, CHA in row 2).
* **Proficiency Indicators:** Proficient saving throws marked with gold border (`border: 1px solid #b45309;`) and gold star `★`.
* **1-Click Rolls:** Each box is clickable to roll 1d20 + save modifier directly into the floating bottom HUD drawer.

### 7.5. 💰 Gold Purse & 📓 Player Notes Ledger (Bottom of Left Column)
* **💰 Gold Purse (`10 SP = 1 GP`):** Placed above Player Notes with GP/SP steppers, custom spend/add input, memo field, and `[📜 Ledger]` modal.
* **📓 Player Notes (Directly Below Gold Purse):**
  * **Clean, Pressable Header:** Titled simply **`📓 Player Notes`** with a count badge. The **`📓 Player Notes` title itself is clickable/pressable** (`onclick="openPlayerNotesModal()"`). **Do NOT add a redundant `📖 Open Notes` button on the header or `📖 Open` buttons on individual note rows**, and **do NOT add `📌` pin emojis to note titles**.
  * **Compact 1-Line Previews (Sheet & Modal):** Both the mini-list on the sheet and the **All Saved Notes** list inside `#player-notes-modal` display each note as a compact 1-line truncated preview (`Title — preview...`).
  * **Pressable Full Note Reader View:** Clicking any note row (on the sheet or inside the modal) opens that note in a clean **Full Note Reader View** (`#note-reader-view`) to read the entire entry without scrolling, complete with `[⬅️ Back to All Notes]`, `[✏️ Edit Note]`, and `[🗑️ Remove Note]`.
  * **Character Limit (`220 chars` body / `55 chars` title):** Enforces concise notes with a live `0 / 220 chars` counter inside the `[➕ Write New Note]` editor view.
  * **Cloud-Synced Player Notes (`☁️ Sync to DM` in Modal Footer + Live Verbatim Stream):** Preserve exact player wording verbatim, insert new notes at index `0` (newest on top), stream live `notes` to `heroes/<heroId>/state`, and place **`☁️ Sync to DM`** in the modal footer (removing the legacy `Export Notes` footer button) so all notes push directly to the DM Screen's Tab 3 Live Notes viewer. Keep internal `exportSheetState()` / `exportPlayerNotes()` JS functions intact in the script so `COS_RPG` can silently capture formatted state & delta snapshots for Firebase `state` and `synced_checkpoint`.

### 8. Right-Column Strict Ordering & Zero-Redundancy Standard
Always order the Right Column panels from top to bottom according to class archetype, with **ZERO redundant panels or duplicate buttons**:

#### A. Spellcaster Orientation (`PIPER_PLAYER_SHEET.html` Standard)
1. **Subclass Signature Engine (If Applicable — e.g., Wild Magic Surge & Tides of Chaos Engine):** Placed at the top of the right column in a refined dark palette.
2. **⚔️ Weapons & At-Will Cantrips (Unlimited) — FIRST Combat Panel:** Placed **first** above leveled spells so at-will attacks and cantrips are immediately accessible.
3. **🔮 Known / Prepared Spells & Multi-Tier Spell Slots — SECOND Panel:**
   * Multi-Tier Tracker (`1st`, `2nd`, `3rd`) with clickable pips `🟦 🟦 🟦 🟦 (4/4)` and `+ / -` steppers, plus `⛺ Refill Slots` in the header (do not duplicate lineage/subclass badges in the header if already on a spell card).
   * 5e Class Level Locking (`🔒 Lvl 3 Req` for 2nd-level, `🔒 Lvl 5 Req` for 3rd-level).
   * Auto-Deduct on Cast + automatic Wild Magic check/trigger if Wild Magic Sorcerer.
4. **✨ Font of Magic / Class Resource Pool & Metamagic — THIRD Panel:** Sorcery Points, Metamagic cards, or Flexible Casting.
5. **🎒 Tracked Inventory — BOTTOM Panel:** Placed at the very bottom of the right column (with **NO "Personal Quests" panel** below it).

#### B. Fighter & Martial Orientation (`JACOMIR_PLAYER_SHEET.html` Standard)
1. **⚔️ Weapons & 5.5e Weapon Masteries (Unlimited At-Will) — TOP Panel:**
   * Start the right column directly with the character's Weapons & Masteries—**do NOT add a separate top-right Subclass/Superiority Dice header panel**.
   * Include **ONLY weapons actually carried in the character's inventory** (e.g., Greatsword + Handaxes + Unarmed Strike/Grapple/Shove). **NEVER add unowned "optional" weapons like Javelins.**
2. **🎯 Battle Master Maneuvers & Superiority Dice (or Martial Subclass Techniques) — SECOND Panel:**
   * Embed the **Superiority Dice tracker (`⚔️ Superiority Dice Slots: 🟧 🟧 🟧 🟧 (4/4 d8s)`)** directly inside the Maneuvers panel styled identically to Spell Slots (with `[-]`, `[+]`, `[🎲 Roll 1d8]`, and `[☕ Refill Superiority Dice]` in the panel title), right above the 2-column maneuver cards.
3. **✨ Core Fighter Features (`Second Wind`, `Tactical Mind`, `Action Surge`, `Savage Attacker`) — THIRD Panel:**
   * Keep each card focused on a single active feature or origin feat (e.g. `🩸 Savage Attacker`). **NEVER bundle passive/automatic traits like `🛡️ Defense Style` into feature cards**, since passive AC bonuses are already calculated automatically and documented inside the clickable Character Name (`<h1>`) modal.
4. **🎒 Tracked Inventory — BOTTOM Panel:** Placed at the very bottom of the right column.

#### C. Strict Anti-Redundancy & Zero-Clutter Button Rule (Applies to ALL Sheets)
* **No Redundant `[📖 Feat Rules]` / `[📖 Details]` Buttons:** Every card title (`ℹ️`) is already clickable (`onclick="openSpellDetailsModal(...)"`) to open its rules modal. Never add a second "Feat Rules" or "Details" button in the card's button row.
* **No Redundant `[🔄 Toggle]` Buttons Next to Self-Toggling Action Buttons:** When an activation button (like `[⚡ Activate Action Surge!]`) automatically flips to `[🔄 Reset Action Surge]` once used, never place a second `[🔄 Toggle]` button next to it.
* **No Duplicate Resource Trackers:** Track each resource pool (Spell Slots, Superiority Dice, Second Wind, Heroic Inspiration) in **one** clean location rather than repeating it across multiple panels.

### 8.5. 🔮 Interactive Spells & Actions Compendium Modal Engine & Action Economy Tag System
* **MANDATORY Official 5.5e Wiki Descriptions Parity (ALWAYS when creating or updating any character):**
  * Descriptions for weapons, items, spells, actions, features, and inventory MUST be extracted with comprehensive, super-high detail directly from official 5.5e wiki data.
  * **Never use brief placeholders or generic 1-sentence summaries in modals.**
  * **Weapons & Masteries:** Include exact damage formulas, damage types, ranges (normal and long), ammunition/loading properties, weapon mastery properties (Slow, Nick, Vex, Push, Topple, Sap), and tactical usage notes.
  * **Spells & Cantrips:** Include full casting times, range/area, verbal/somatic/material components, durations, concentration/ritual tags, full mechanics text, save DC formulas, half-damage rules, and higher-level scaling.
  * **Class Features & Origin Feats:** Include activation cost (Action, Bonus Action, Reaction, Free), resource costs, recovery triggers, full verbatim mechanics, and tactical annotations.
  * **Inventory Items:** Include full mechanical descriptions, weights, gold value, and usage instructions in their detail modals.
* **Glanceable Action Economy Tags:** Every weapon, cantrip, spell, and martial feature features a colored action economy tag directly under its header:
  * `Cantrip • 1 Action` / `Melee Weapon • 1 Action` / `Ranged Weapon • 1 Action`
  * `1st Lvl • 1 Action` / `1st Lvl • Bonus Action` / `1st Lvl • Reaction` / `1st Lvl • Ritual`
  * `2nd Lvl • 1 Action` / `2nd Lvl • Bonus Action` / `2nd Lvl Pact`
  * `Martial Melee • 1 Action` / `Tank Reaction • 1 Reaction` / `Special Attack • 1 Action` / `Bond Power • 1/Day`
* **Concise 1-Line Card Text:** The face of each card provides a punchy 1-line summary of its effect, range, and damage to prevent vertical card bloat.
* **Clickable Titles & 5e Compendium Modal (`openSpellDetailsModal(id)` / `openActionDetailsModal(id)`):**
  * Clicking any action or spell header (marked with `ℹ️`) opens a dedicated **5e Compendium Popup Window** containing:
    1. **Pill Badges:** School / Category, Casting Time, Range, Components ($V, S, M$), and Duration.
    2. **Combat Stats Box:** Attack Roll Modifiers, Saving Throw DCs, and exact Damage / Effect formulas.
    3. **Official D&D 5e Rules & Mechanics:** Detailed official rules formatted with high contrast and bullet points.
    4. **At Higher Levels (Upcast Notes):** Explicit damage scaling and additional target bonuses when cast with higher slots.
    5. **Roleplay & Flavor Quotes:** Atmospheric narrative and character flavor.
    6. **In-Modal Direct Roll Buttons:** Allows players and DMs to execute attack rolls, damage rolls, heals, or utility triggers directly inside the popup modal without closing it.
* **Universal Multi-Class & Companion Support:** Applies uniformly across Wizard spellbooks, Cleric divine miracles, Warlock pact spells, Fighter stances/weapons, and Animal Companion mounts (like Thurible).

### 9. 🎒 Persistent Editable Inventory, Smart Consumable Steppers & Loot Vault Modals
* Dynamic list stored in browser `localStorage`.
* **Universal Quantity Auto-Detection & In-Line Steppers (`[ ➖ ] [ Nx ] [ ➕ ] [ ✕ ]`):**
  * Auto-detects quantities anywhere in the entry:
    * **Prefixes:** `13x Potion of Healing`, `2x Drakeblood`, `x5 Torches`
    * **Suffixes:** `Diluted Drake Blood Potion +1 ATK +2 DMG x2`, `Healing Potion 3x`
    * **Parentheticals:** `Cheese Bread (x3)`, `Healing Potion (2)`
    * **Non-stack Unique Items:** Clean names like `Shortsword`, `Zombie Captain's Cutlass`, `Myla's Draconic Abyssal Goggles` without inline stat clutter (full mechanics display inside the clickable item modal). Correctly identifies as a single unique item with `[ ➕ ]` to stack and `[ ✕ ]` to discard.
  * `[ ➖ ]` (Use/Consume 1): Decrements count (`2x` ➔ `1x`), logs `➖ Consumed: 1x <Item>` in the session delta, outputs roll/usage feedback in the dice console, and automatically deletes/purges the row when reaching `0` so depleted consumables never clutter the sheet.
  * `[ ➕ ]` (Restock/Loot 1): Increments count and logs `➕ Added: 1x <Item>`.
* **Clickable Item Description Modal (World Loot Vault Integrated):**
  * Every item in the inventory is a clickable link/chip.
  * Clicking an item pops open a dedicated **Item Details Modal** displaying its full lore description, rarity/category badge, origin, and exact in-game mechanics & formula effects directly synchronized with Section 4 of the DM Screen World Loot Vault!
  * Includes an interactive `[ 🧪 Consume 1 ]` button inside the modal for rapid in-modal usage.
* **Background Smart Delta Logger:** Automatically tracks net items added and removed during the session in `localStorage`, canceling out duplicates, re-adds, and accidental clicks so genuine changes are captured cleanly inside Firebase `heroes/<heroId>/state` & `synced_checkpoint` (and `exportSheetState()`).
* **Bidirectional DM Screen Sync & Auto-Cataloging:**
  * When the DM uses the Tab 2 **Custom Item Forge** or players log new items, items automatically register inside Section 4 (`custom_loot`) and sync their `customMeta` live to all player sheets.
  * When updating baseline sheets with newly looted items, descriptions from the DM Screen Loot Vault automatically populate the interactive item modals.

### 10. 💰 Gold Purse & Currency Ledger Engine (`10 SP = 1 GP`)
* **Standard D&D 5e Economy Ratio:** $1\text{ Gold Piece} = 10\text{ Silver Pieces} = 100\text{ Copper Pieces}$.
* **Smart Normalization:**
  * **Overflow ($\ge 10\text{ SP}$):** Automatically rolls over into $+1\text{ GP}$.
  * **Underflow ($< 0\text{ SP}$):** Automatically borrows $1\text{ GP} \rightarrow 10\text{ SP}$.
* **Rapid Quick Steppers:** `[-5] [-1] [+1] [+5] [+10]` for GP, and `[-5] [-1] [+1] [+5]` for SP.
* **`[ 📜 Ledger ]` Modal:** Full interactive audit trail logging all gains, expenses, silver conversions, memo reasons, and timestamps.
* **`[ 🔄 Reset ]` Button:** Quickly restores official baseline starting wealth.

### 11. 🎮 Video-Game RPG HUD, Speed-Dial Quick Dice & Turn Economy (`cos_rpg_engine.js`)
In addition to the base sheet dice console (`d20..d100`, `Adv`/`Dis`, `Mod`), `cos_rpg_engine.js` mounts a complete video-game HUD layer across all player sheets:
* **Bottom-Right Speed-Dial `✦ Menu` & Quick Dice / Theme / Display Format Trays (`#rpg-dice-fab-wrap`):** Light-dismiss floating menu housing `👥 Live Party`, `💬 Chat` (with unread alert dot), `🎲 Quick Dice` (with `Adv`/`Dis` pin lock `🔒`/`🔓` that either auto-resets after 1 d20 roll or stays locked), `🎨 Theme` (5 curated dark/light palettes + Follow System), **`🖥️ Format: PC | 📟 Tablet | 📱 Mobile`** (`#rpg-fab-format-btn` + `#rpg-format-tray`, persisting `cos_sheet_view_mode_v1` in `localStorage` with `pc` as default), `❓ Rules`, `🔄 Reset`, and `🏰 Portal`.
* **📟 Tablet Dual-Orientation Format (`:root[data-view-mode="tablet"]` — Portrait Bento Cockpit & Landscape 2-Column PC):**
  * Automatically adapts to tablet rotation (`cos_sheet_tablet_orient_v1`: `🔄 Auto`, `📐 Portrait`, or `🖥️ Landscape` inside `#rpg-format-tray`):
    * **Landscape Tablet (`data-tablet-orient="landscape"`):** Uses the 2-Column PC Dashboard layout (`334px minmax(0, 1fr)`, `max-width: 1180px`) upgraded with `38px` touch targets, `24px` skill info buttons, and `16px` no-zoom inputs.
    * **Portrait Tablet (`data-tablet-orient="portrait"`, `840px` 12-Column Bento Cockpit):** Docks `.vitals-plate` on the top-left (Cols 1–7, Rows 1–2) alongside `.perks-compact-panel` (Cols 8–12, Row 1) and `#rpg-mobile-dossier-bar` (Cols 8–12, Row 2) in a permanent Top Hero Cockpit, followed by a sticky horizontal 6-tab bar (`#rpg-mobile-tabs`: `Combat`, `Checks`, `Inventory`, `Trade & Chat`, `Notes`, `All`) driving full-width 2-column `.action-grid-2col` combat/spell/feature cards, a 6-across Saving Throws strip + **2-column 18-Skills magazine grid** (all 18 skills visible at once with zero scrolling), a 3-across Inventory Hub + Coin Pouch, an inline Trade & Chat workspace (`#rpg-trade-panel`), and a 2-column Player Notes grid.
* **📱 Mobile Phone RPG App Format (`:root[data-view-mode="mobile"]`):**
  * Triggered on the exact same GitHub Pages sheet URL via `✦ Menu ➔ 🖥️ Format ➔ 📱 Mobile` (`COS_RPG.setSheetViewMode('mobile')`).
  * Constrains `.sheet-container` to a `460px` phone frame on desktop monitors (and full edge-to-edge width on mobile viewports), unifying Left and Right columns via `display: contents` + `[data-mobile-order]` without DOM reparenting.
  * Keeps `.vitals-plate` (AC, Init, Save/Spell DC, HP bar & 42px touch steppers, Rest, Death Saves, and Concentration/Status strip) pinned at the top, followed by a sticky frosted-glass **Mobile Section Tab Bar (`#rpg-mobile-tabs`)**: `⚔️ Combat` (unified Weapons/Cantrips, Spells, Slots, Maneuvers, Class Features, Perks/Help & `#rpg-mobile-combat-belt`), `🎯 Checks` (`#rpg-mobile-dossier-bar` 1-tap Ability Scores/Origin button + Perks/Help + 6 Saving Throws + unclipped 18 Skills list with 44px touch rows), `🎒 Inventory` (Backpack/Equipment/Craft Hub + Equipped Strip + Coin Pouch), `💬 Trade & Chat` (live inline Send/Inbox/Whispers workspace with unread badge), `📓 Notes` (Dossier button + unclipped Player Notes + Quick-Jot), and `📋 All`.
  * Enforces `40px–44px` minimum touch targets, `16px` (`1rem`) input font sizes (preventing iOS Safari auto-zoom), and bottom-sheet `<dialog>` modals (`max-height: 92dvh`, 2-column Paper-Doll grid, single-pane Journal drill-down).
* **Fog-of-War Combat Turn-Order Strip (`#rpg-combat-strip`):** Syncs live from `DM_SCREEN.html`'s Encounter Board, showing current Round, `⚔️ YOUR TURN! (Actions Refreshed)` / `⚡ UP NEXT` callouts, conditions, and sanitized enemy health tiers (never leaking exact enemy HP).
* **BG3 Turn Action Economy Toolbar (`#rpg-action-bar`) & Right-Column View Tabs (`#rpg-right-tabs`):**
  * During active combat, displays `🟢 Action`, `🟠 Bonus`, `🟣 Reaction`, `🥾 <Speed>`, and `⏭️ New Turn`, **capture-phase locking** spent combat buttons until refunded or auto-refreshed on the player's next turn (with `Action Surge` bypass for Fighters).
  * Provides 4 clean tabs above the right column: **`⚔️ Combat & Magic | 🎒 Inventory | 💬 Trade & Chat | 📋 All`** (with live unread/drop badge on `Trade & Chat`, single-homed inline `#rpg-trade-panel` rendering, and automatic migration of legacy `'magic'` ➔ `'combat'` and `'gear'` ➔ `'inventory'` saved preferences).
* **Auto-Concentration & Status Strip (`#rpg-status-strip`):** Tracks active Concentration spell, auto-prompts `DC max(10, dmg/2) CON Save` in the floating roll HUD on damage (integrating `Bless`/`Bane`), and lets players toggle 16 official buffs/conditions (including auto-AC `+2` for Half Cover / Spectral Shield).
* **Live Party Mini-HUD (`#rpg-party-hud`) & Skills Quick-Filter (`#rpg-skills-filter-bar`):** Toggleable teammate vitals bar (clicking a teammate opens a direct whisper/trade) and instant skill search + `★ Trained` filter.
* **Zero-Spoiler Player Bag Item Description Standard (ALL Items — `SHARED_ITEM_LORE`, `worldLootVault`, `GEAR_CATALOG` & Weapon Cards):**
  * **Strict In-World Only Rule (Zero Spoonfeeding):** Every item in a player's bag (quest items, letters, diaries, food/consumables, relics, weapons, ammo, recipe slates, and crafting materials) MUST describe ONLY what the character physically sees, smells, feels, or has already learned in-world. **NEVER** add *"Social Key"* / *"Show this to NPC X for immediate trust"* / *"Sell to Baron Vargas / Lady Wachter"* / *"diplomatic gift"* hints or unconfirmed mystical plot hooks (*"resonates with secret divination/missing citizens"*).
  * **Zero Hidden Curses, Secret Save DCs, or Progression Meta:** Never leak hidden curses (`"CURSED CONSUMABLE"`), secret withdrawal/addiction saves (`"DC 13 CON Save at dawn"`), or DM-side item tiers/meta (`"Stage 1 Charcoal Bleed"`, `"Unlocked S2"`, `"The Sovereign's Bait"`, `"Boss Drop"`, `"Nat 20 Attic Find"`, `"Session X"`). For mysterious consumables (e.g., Dream Pastries), log consumption neutrally and direct the player to *"Ask the DM for effects."*
  * **Zero Module Area Codes, Unmet Locations/NPCs, Recipe Codes, or Monster-Roster Spoilers:** Strip ALL dungeon/module Area codes (`E1`, `E4`, `E5`, `N1`, `N5`, `N9`, `K20`, `O3`, `S13`, `X40`, etc.), unmet future NPCs/locations in `origin`/`category`, Workbench unlock codes (`Code: WITCH-IRON`, etc.), and campaign-specific monster-roster lists (write generic 5e phrasing such as *"bypasses nonmagical resistances and immunities of creatures vulnerable to silvered weapons"*).
  * **Raw Crafting Materials & Salvage:** Keep physical/sensory descriptions grounded and crafting notes **vague** (*"potent alchemical stabilizer"*, *"sturdy hide for rugged camp gear"*) with at most a generic in-world profession hint (*"a skilled apothecary"*, *"a blacksmith or silversmith"*, *"a priest"*). Keep all DM secrets strictly in `DM_SCREEN.html` / `DM_SCREEN.md`.
* **1-Click Brutal Crit, Real Dice (Manual Table Mode), Live Initiative Sync & Damage-Phase Follow-Up Pill (`postAttackFollowups`):**
  * **Real Dice Toggle (`💻 Digital` ⇄ `🎲 Real Dice`) & 1-Button Manual Cards (`.rpg-manual-hide`):** Persisted per hero (`cos_dice_mode_<heroId>_v1`) and mirrored on `:root[data-dice-mode="manual"|"digital"]`. **Digital Mode** keeps the classic 2-button weapon/cantrip cards (Attack + Damage). **Real Dice Mode** collapses attack cards to **1 primary button** by hiding standalone Damage/Graze/Mastery/Riposte-Dmg buttons marked `.rpg-manual-hide`, because `Hit`, `Nat 20 Crit`, and `Graze (Miss)` live directly inside the Attack Guide Card. All weapons, spells, scrolls, consumables, maneuvers, concentration checks, and 4-button Death Saves still auto-spend slots/ammo/charges and render color-coded polyhedral dice pills, Brutal Crit `Start at X + Roll [dice]` auto-calculators, inline `inputmode="numeric"` apply forms (Healing / Initiative), and crit-accurate **`💻 Roll` / `💻 Roll Crit`** digital fallbacks (`rollDigitalDamageFromManualSpec`).
  * **Live Party Initiative Sync (`publishInitiativeRoll` ➔ `dmSyncIncomingHeroInitiatives`):** Both Digital and Real Dice initiative rolls push `rolledInit` onto Firebase `heroes/<heroId>/state`, automatically adding/updating that hero on `DM_SCREEN.html`'s Encounter Board and re-sorting initiative (ignoring stale >2 min rolls on cold boot).
  * **Dynamic Equipped-Weapon Riposte (`getEquippedMeleeWeapons`):** Counter-attack abilities dynamically read the currently equipped melee weapon(s), grip (`1H`/`2H`), mods, coatings, and mastery riders rather than hardcoding starter weapons.
  * **Damage-Phase-Only Universal On-Hit Add-On Engine (`postAttackFollowups` & `getPassiveWeaponBonusDice`):** On-hit add-ons appear **exclusively on Damage rolls** (`phases: ['damage']`), never duplicated on Attack rolls. Every sheet declares legal triggers in `COS_RPG.init({ followupPillLabel, postAttackFollowups: [{ id, label, cls, attackKinds, phases: ['damage'], requiresActionSlot, spendActionSlot, isAvailable, spend, effect, onTrigger }], getPassiveWeaponBonusDice })`. The engine filters strictly by weapon/attack kind (`'ranged'`, `'melee'`, `'weapon'`, `'spell'`, `'any'`), active combat turn-action availability (`isTurnActionAvailable(slot)`), live resources (`isAvailable`), and deduplicates already-applied add-ons (`appliedIds`):
    * **Smart 1-vs-Many UI:** `0` eligible add-ons = hidden; `1` eligible add-on = **direct 1-click pill** (`.rpg-followup-pill.is-direct`, zero extra dropdown click); `2+` eligible add-ons = collapsible `(N) ▾` pill + drawer.
    * **Future-Proof 3-Kind On-Hit Taxonomy (Declarative `effect` or Custom `onTrigger`):**
      1. **`effect.kind: 'direct'` (Same-Pool Direct Attack Rider — Crits & Sums Into Main Total):** For *Divine Smite*, *Eldritch Smite*, *Sneak Attack*, Battle Master *Menacing / Trip / Pushing Attack*, *Psychic Blades*, *Blade Flourish*, *Booming Blade*, etc. In **Real Dice Mode**, merges straight into the main `Grab & Roll` tray and recalculates Brutal Crit `Start at X` automatically. In **Digital Mode**, appends `.rpg-dmg-addon-line` directly onto the active Damage HUD with the live combined grand total (`Base + Add-On ➔ Total Damage`, critting automatically on Brutal Crits when `critMultiplies !== false`).
      2. **`effect.kind: 'separate'` (Secondary Save / AoE / Non-Crit Burst — Dedicated 2nd Tray Row on the SAME Card):** For *Hail of Thorns* / *Phosphor Grenade*, *Ice Knife*, *Lightning Arrow*, *Green-Flame Blade* leap, save-for-half poisons/venoms, etc. (Auto-classified as `'separate'` whenever `aoe: true`, `separateTarget: true`, `critMultiplies: false`, or `saveText` + `halfOnSave: true` is declared!) In **Real Dice Mode**, renders a dedicated `.rpg-manual-tray-row.is-separate` (`Also Roll:`) right beneath the weapon dice on the **same card** (with `No Crit` badge on crits when `!critMultiplies`, never corrupting the weapon's Brutal Crit `Start at X`), and **`💻 Roll` / `💻 Roll Crit`** automatically rolls both the weapon AND the separate effect. In **Digital Mode**, appends `.rpg-dmg-addon-line.is-separate` right underneath the weapon roll (never wiping the base roll) showing the AoE/Save damage, half-on-save value, and `Primary Target Total: Fail / Save`.
      3. **Follow-Up Attack / Separate Action (`onTrigger`):** For *Starry Archer Arrow (BA)*, *Polearm Master* butt-end BA, *Flurry of Blows*, *GWM* bonus attack, etc. Spends the required action slot and launches the follow-up attack flow (setting `allowOnHitAddons: false` so it doesn't re-trigger itself).
    * Pre-attack buffs (like *Hunter's Mark*, *Slayer's Prey*, *Rage*, or *Improved Divine Smite*) belong in `getPassiveWeaponBonusDice` so both native and dynamic looted weapons auto-include them once toggled on.

### 12. 🌐 GitHub Pages Web Hosting & End-of-Session Auto-Deploy Protocol
* **100% Free, Zero-Maintenance Web Hosting:**
  * Every campaign can be published to a dedicated public GitHub repository with **GitHub Pages** enabled on `main` branch root `/`.
  * Completely free with unlimited deployments, no bandwidth fees, and no token quotas (unlike Netlify/Vercel limits).
  * Includes `.nojekyll` in the root directory to bypass Jekyll static generation and serve raw HTML directly with zero build errors.
* **🏰 Campaign Portal Hub (`index.html`):**
  * Serves as the landing dashboard automatically when opening the root URL (`https://<username>.github.io/<repo>/`).
  * Features a responsive grid linking to each hero character sheet, sidekick defender, animal mount/companion, and the Master DM Screen.
* **📱 Client-Side Offline-Ready Architecture:**
  * Each sheet is completely standalone (HTML + CSS + JavaScript in a single self-contained file).
  * Runs in any browser (Safari, Chrome, Firefox, Edge, iPad, Android, PC) without requiring node servers or databases.
  * Live state (HP, spell slots, inventory, currency, Help Tokens) persists in client-side `localStorage`.
  * Supports *Add to Home Screen* to run as a full-screen standalone PWA-style web app on mobile devices.
* **🔄 End-of-Session 2-Tier Cloud Sync & GitHub Pages Auto-Deploy Workflow:**
  * Instead of copy-pasting text into chat/Discord, players click **`[☁️ Sync to DM]`** (`pushSyncedCheckpoint()`) in the top-right header (and sheets stream live telemetry continuously as they play).
  * **Mandatory Class-Specific Consumables & Active Preparations Standard in Captured Sync State:**
    Every generated character sheet MUST include its class's consumed resources, special boons, and active daily preparations inside `exportSheetState()` so `COS_RPG.buildHeroSnapshot()` streams complete `resourcesSummary` & `sheetExportStr` to Firebase:
    * **Wizards & Prepared Casters:** Full list of actively prepared spells (`Prepared (X/Max): Spell A, Spell B...`), Arcane Recovery, and focus charges.
    * **Clerics & Paladins:** Channel Divinity slots (`Channel Divinity: 1/1 Ready`), Lay on Hands pool, Divine Sense, and prepared spells list.
    * **Bards:** Bardic Inspiration die & uses (`Bardic Inspiration: X/Y (d8)`), subclass charges (`Suture: 0/2`, Psychic Blades), and known spells.
    * **Druids:** Wild Shape uses (`Wild Shape: 2/2`) and prepared spells.
    * **Monks:** Ki / Focus points pool (`Ki: X/Y`).
    * **Barbarians:** Rage counter (`Rage: X/Y`).
    * **Sorcerers:** Sorcery Points pool (`Sorcery Points: X/Y`).
    * **Warlocks:** Short rest Pact Magic slots + Mystic Arcanum.
    * **Fighters:** Action Surge (`1/1`), Second Wind (`1/1`), Superiority Dice.
    * **Rangers / Gunslingers:** Firearm/ammo counters (`Mercy X/6`, `Less X/6`, `Lament X/10`), Spell Slots, Hunter's Sense, Favored Enemy.
    * **Party Boons & Relics:** Shared boons (*Planar Gravity Step* `READY/USED`), cursed boons (*Arm of Vecna* `2/2`), wand charges (*Wand* `3/3`), and Help Tokens (`Help: 2/2`).
  * When the Lead DM finishes a session (pulling directly from Firebase `synced_checkpoint` via `📋 Copy All 3 Heroes' Synced Data & Notes` in DM Tab 3 or instructing the AI to read Firebase) or requests level-ups/sheet tweaks, the AI DM:
    1. Silently recalculates all master state files (`CHARACTER_SHEET.md`, `00_ALWAYS_READ.md`, `01_STORY_ARCHIVE.md`, `DM_SCREEN.html`, and `<PLAYER>_PLAYER_SHEET.html`) — never auto-overwriting GitHub files mid-session without DM instruction.
    2. Automatically executes the local PowerShell command (`git add .; git commit -m "..."; git push origin main`) directly inside the specific campaign's folder to synchronize the live GitHub repository in 1 second with zero token overhead.
    3. Within ~15 seconds, GitHub Pages automatically refreshes so all players receive their upgraded stats, new spell buttons, and cleaned inventory on their next reload.

---

### 13. 👑 MASTER BOSS ARCHITECTURE: Pointy Hat Battlefield Actions Engine
Whenever creating, upgrading, or generating **Main Bosses** across any campaign, implement the **Pointy Hat Battlefield Actions** system to replace static damage races with dynamic, multi-objective combat:

1. **Two-Phase Action Lifecycle:**
   * **The Tell (End of Boss's Turn):** The boss telegraphs a devastating move without dealing immediate damage (e.g. glowing summoning circles, pivoting cleave stance, hypnotic hymn, gathering void storm). Sensory cues make the mechanic intuitive and telegraph counterplay.
   * **The Counterplay Window (Entire Initiative Round):** All players have their turns before the boss acts again to neutralize (cancel completely), mitigate (reduce damage/area), reposition, hold actions, or disrupt concentration.
   * **The Resolution (Start of Boss's Next Turn):** If unmitigated or unneutralized, the telegraphed cataclysm triggers. If mitigated or countered, the effect scales down or fizzles.

2. **Boss Scaling & Math Formulas:**
   * **Damage & Action Count by CR Tier:**
     * **CR 3–9 (Minibosses / Coven Leaders):** `2` distinct Battlefield Actions (`3d10`–`5d10` or boss's highest single-action attack damage)
     * **CR 10–16 (Major Act Bosses):** `3` distinct Battlefield Actions (`6d10`–`9d10` lore-accurate cataclysms, terrain hazards, or boss-phase surges)
     * **CR 17–23 (Arch-Villains / Demigods):** `3`–`4` distinct Battlefield Actions (`8d10`–`11d10`)
     * **CR 24+ (Apex Calamities):** `4` distinct Battlefield Actions (`11d10`–`13d10`)
   * **Saving Throw DC:** `8 + Key Ability Modifier + Proficiency Bonus`
   * **Thematic Damage Types:** Scaled to boss identity (Necrotic/Psychic for Eldritch/Aberrations, Fire/Unholy for Fiends, Slashing/Force for Brutes, Acid/Poison for Monstrosities).

3. **Mandatory Boss Design Standards:**
   * Provide **at least 2 distinct Battlefield Actions** for CR 3–9 minibosses, **3 actions** for CR 10+ Major Bosses, and **4 actions** for Apex Campaign Villains so Battlefield Actions rival full Boss Spellbooks in impact and variety.
   * Balance between **positional/environmental actions** (forcing movement, hiding, target priority, body blocking) and **tactical/concentration actions** (breaking concentration, silence, grappling/restraining, aggro management, phase recovery).
   * Include clear **Tell**, **Mitigation / Neutralization**, and **Resolution** entries plus dedicated roll/trigger buttons directly in stat blocks and HTML/MD DM Screens.

---

## ⚔️ Class Archetype Implementation Guide

When generating sheets for other D&D 5e classes, map their core mechanics to the standard UI modules:

| Class | Resource / Spell Slots | Special Toggles / Panels | Key Stats |
| :--- | :--- | :--- | :--- |
| **Wizard** | Multi-Tier Slots (1–3), `INT+Lvl` Prep Cap | *Mage Armor*, *Shield*, *Arcane Recovery* | INT (Key), DEX, CON |
| **Cleric** | Multi-Tier Slots (1–3), Domain Spells Free | *Channel Divinity: Preserve Life*, *Shield of Faith* | WIS (Key), CON, STR/CHA |
| **Warlock** | Short Rest Pact Slots, Known Spells | *Patron Feature / Ult*, *Eldritch Invocations* | CHA (Key), CON, DEX |
| **Fighter** | No Spell Slots (Martial Stances) | *Second Wind (1d10+Lvl)*, *Action Surge*, *Protection Reaction* | STR/DEX (Key), CON |
| **Rogue** | Sneak Attack Dice Roller (`+1d6` / `+2d6`) | *Cunning Action (Dash/Disengage/Hide)*, *Uncanny Dodge* | DEX (Key), INT/CHA |
| **Paladin** | Multi-Tier Slots, Divine Smite Roller | *Lay on Hands Pool*, *Divine Sense*, *Auras* | STR (Key), CHA (Key), CON |
| **Bard** | Multi-Tier Slots, Bardic Inspiration (`d6/d8`) | *Bardic Inspiration Counter*, *Jack of All Trades* | CHA (Key), DEX, CON |
| **Druid** | Multi-Tier Slots, `WIS+Lvl` Prep Cap | *Wild Shape Beast Selector & HP*, *Natural Recovery* | WIS (Key), CON, DEX |
| **Monk** | Ki Points Pool (`Lvl/Short Rest`) | *Flurry of Blows*, *Patient Defense*, *Step of the Wind* | DEX (Key), WIS (Key), CON |
| **Barbarian**| Rage Counter (`2-3/Long Rest`) | *Rage (+2 Dmg, B/P/S Resistance)*, *Reckless Attack* | STR (Key), CON, DEX |
| **Sorcerer** | Multi-Tier Slots, Sorcery Points (`Font of Magic`)| *Metamagic Toggles (Quickened, Twinned, Subtle)* | CHA (Key), CON, DEX |
| **Ranger** | Half-Caster Slots (Unlock at Lvl 2) | *Hunter's Mark (+1d6)*, *Favored Enemy*, *Natural Explorer* | DEX (Key), WIS, CON |

---

## 🛡️ Master DM Screen Architecture & Layout Blueprint

All DM Screens follow the **Midnight Slate Glassmorphism & Gold** interactive command center design:

### 1. Universal Modal Architecture & Click-Outside-To-Close Standard
* **Click-Outside Backdrop Dismissal (Re-Render Safe):** Every `<dialog id="dm-modal">` MUST include a backdrop click listener that detects clicks outside `.modal-wrapper`, **while explicitly ignoring detached elements (`!e.target.isConnected`)** so clicking interactive spell cast buttons, slot pips, toggles, or legendary actions that re-render `#modal-content` mid-click NEVER closes the modal unexpectedly:
```javascript
// Universal Backdrop Click-To-Close Engine (Detached-Element Guarded)
const dmModalEl = document.getElementById('dm-modal');
if (dmModalEl) {
    dmModalEl.addEventListener('click', (e) => {
        if (!e.target || !e.target.isConnected) return;
        const wrapper = dmModalEl.querySelector('.modal-wrapper');
        if (e.target === dmModalEl || (wrapper && !wrapper.contains(e.target))) {
            closeDmModal();
        }
    });
}
```
* **Single Generous Top Sticky Modal Dice Banner (`#modal-dice-log` ONLY — NO Body/Footer Duplicates):** Keep roll readouts synced strictly between the main page console (`#dice-log`) and the single sticky top modal banner (`#modal-dice-log`) via `setModalLogsHtml()` / `logRoll()`. Give `.modal-dice-banner` (`min-height: 66px`, `padding: 12px 20px`) and `.modal-dice-output` (dark recessed box, `line-height: 1.5`, generous wrapping) enough vertical height so multi-line Nat 20 Brutal Crit breakdowns + Concentration notices fit comfortably inside the top banner without scrollbar clutter or cramped borders. **Never duplicate** a second roll box inside `#modal-content` (no `.live-roll-box` / `.inline-roll-bar`) or inside `.modal-footer` (`Roll d20 | Roll d8 | Roll d6` + `Close Window (Esc)` only).
* **Universal Inter-Modal Navigation Stack & `← Back` Trail (`modalNavStack`):**
  * All **5 DM Screen Entity Layers** (**Locations/Biomes**, **Lore Codex**, **NPC Dossiers**, **Enemy/Boss Stat Blocks**, **World Loot Items**) interconnect seamlessly inside the same `#dm-modal` without losing context.
  * Every cross-link button (`navigateModalFromInside(targetKind, targetKey)`) supports `'biome'`, `'lore'`, `'npc'`, `'npc_lore'`, `'npc_combat'`, `'monster'`, and `'item'`, pushing `{ kind, key, tab }` onto `modalNavStack` before opening the destination window.
  * `renderModalBackBtnHtml()` automatically prepends `<button class="modal-back-btn" onclick="goBackInModal()">← Back</button>` to `#modal-title` whenever `modalNavStack.length > 0`, returning the DM cleanly to the exact entity and tab they came from (resetting `modalNavStack = []` only on fresh dashboard clicks when `!preserveUi && !fromNav`).

---

### 2. Master Monster & Boss Window Architecture (Strahd v3 Boss & Spellbook Standard + Encounter Board v3.5)
  * **⚔️ Live Active Encounter Board (`#encounter-board-panel` — Cross-Device Firebase Sync, Live Party HP Bars, Multi-Copy & Inline Renaming Tracker):**
    * Render a collapsible Encounter Board above `#monster-filter-bar` backed by BOTH `localStorage` and **Firebase Realtime Database (`campaigns/<room>/heroes/_dm_state/encounter_board`)** + Boss/Enemy state (`_dm_state/boss_engine`), loop-guarded via `DM_CLIENT_ID` & `isApplyingRemoteDmState`, so switching between laptop, tablet, and phone keeps the exact same combat board, enemy HP, spell slots, and tactical toggles across devices.
    * **Party Hero Cards & Ally Initiative Cards (`[👤 + Ally]` & `[🛡️ + Party]` + Live 2-Way HP Sync + Clickable Sheet Window):** Spawn cards using `[🛡️ + Party]` (deduplicated) or `[👤 + Ally]`. **Party Hero cards (`piper`, `jacomir`, `yvaine`) display Live 2-Way Syncing Color-Coded HP Progress Bars, Current/Max HP, Temp HP, `📡 LIVE • AC`, and `[-5] [-1] [+1] [+5]` HP steppers** (`resolveAllyEncounterVitals`, `updateEncounterBoardLivePartyVitals`, `modAllyEncounterHP`): whenever a player adjusts HP on their sheet (`updateHPUI` ➔ `syncHeroStateToFirebase(true)`), their Encounter Board HP updates immediately, and clicking `[-5..-1/+1..+5]` on the Encounter Board pushes `adjust_hp` to `dm_commands` and updates `heroes/<heroId>/state` immediately even if the player's tab is closed. Non-hero Allies retain compact muted moss-green cards (`.encounter-card.is-ally` `#3b7a57`) with HP steppers. Clicking any preset hero's name opens their **Interactive Character Sheet Window** directly inside `#dm-modal` (`.is-sheet-modal` `<iframe class="player-sheet-iframe">` + `↗ Open Full Tab` fallback, or `openNpcModal` for NPC companions), while `✏️` beside their name remains dedicated to renaming/custom tagging. `[🧹 Clear Dead]` and `[💚 Heal All]` apply strictly to enemies (`kind !== 'ally'`) so Party/Ally cards are never deleted.
  * **Inline Renaming & Custom Tags on ANY Card (`✏️` / `customLabel`):** Every monster, boss, player, or ally card supports inline `✏️` renaming/custom tagging (`startRenameEncounterEntry`, `commitRenameEncounterEntry` w/ IME-safe `isComposing` & Escape handling and HTML escaping). When a monster card has a custom label (e.g. `Wolf (By Door)`), render a compact `📄 Monster #N` link beneath it so the DM still has 1-click access to `openMonsterModal(key)`.
  * **Multi-Copy & Dual-Target Enemy Cards:** Supports spawning **multiple independent tracked copies** of any mob or monster (`Bandit #1`, `Bandit #2`, `Twig Blight #1–#6`), each displaying an independent HP progress bar, `-10 / -5 / -1 / +1 / +5 / 💀 0` steppers (`modEncounterHP`, `setEncounterHP`), direct Initiative input + `🎲` roll (`setEncounterInit`, `rollEncounterUnitInit`), variant badge (`resolveActiveVariantLabel`), and clickable unit title to `openMonsterModal(key)`. `isDualTarget: true` creatures render linked dual `.enc-target-block` HP steppers inside each copy card.
  * **1-Click Spawning Controls Everywhere:** Column 1 of every `#monster-tbody` row provides `[⚔️ + Add]` (`addToEncounter(key, 1)`), while `.modal-encounter-bar` inside `openMonsterModal()` provides `[➕ Add Copy to Board]`, `[🐺 +3 Pack]` (on non-unique pack/squad mobs), and inline `.modal-enc-copies` mini-steppers (`-5 / -1 / +1 / ✕`).
  * **Batch Board Controls & Reorder Transitions:** Provide `[🎲 Roll Enemy Inits]` (`rollAllEncounterInits` — rolls `1d20 + Init` ONLY for `kind !== 'ally'`, preserving typed Player/Ally scores untouched, then calls `sortEncounterBoard`), `[🔃 Sort Order]` (`sortEncounterBoard` sorting typed scores high-to-low with `moveBefore` + `append` fallback, scoped `startViewTransition`, `prefers-reduced-motion` guard, and single `role="status"` `#encounter-status-live` announcer), `[💚 Heal All]`, `[🧹 Clear Dead]`, and `[🗑️ Clear All]`.
* **🔗 Unified Enemy Modal Header Cross-Links & Encounter Provenance Strip:**
  * Every Enemy/Boss modal header displays standardized `.btn-modal-mini` cross-navigation pills right beside the creature's name (`navigateModalFromInside`):
    * **`🎭 Sheet & Roleplay`** (`'npc', m.linkedNpc`) — jumps directly to the linked NPC dossier
    * **`📜 NPC Lore`** (`'npc_lore', m.linkedNpc`) — jumps directly to the NPC's Tab 3 Lore accordions
    * **`🏛️ Faction Lore` / `🏛️ Region Lore`** (`'lore', m.loreKey`) — jumps directly to Section 4.5 Lore Codex
    * **`🗺️ Location Guide`** (`'biome', resolveBiomeKey(m.biomeKey)`) — jumps directly to Section 1.5 Biome Room Keys & Lightbox
    * Plus **`🔄 Reset`** beside CR/Initiative, and the **Provenance Sub-Row** (`📍 Usually Encountered` / `⏳ When & Trigger`).
* **📍 Anti-Clump Tier/Location Filter Bar, Encounter Provenance & Dual/Variant Standards (`#monster-filter-bar`):**
  * Place `.loot-filter-bar` directly above `#monster-table` using `MONSTER_LOCATION_MAP`, `updateDirectoryFilterCounts`, scoped `.active` + `aria-pressed` states, `#monster-sec-title` filtered counters, and **non-clumping hub/tier partitions** (`Core & Road Mobs`, `Bosses Only`, plus Act/Region tabs averaging ~10–20 enemies each so DMs are never overwhelmed).
  * **Mandatory Full Tier 1 & Tier 2 Bestiary + Provenance Metadata:** Include both Tier 1 core/early mobs and Tier 2 mid/late dungeon enemies (1:1 parity across `MONSTER_DATA`, `monsterHPs`, `MONSTER_TABLE_ROWS`, `MONSTER_LOCATION_MAP`, `LORE_DATA.monsterLinks`, and `DM_SCREEN.md`). Every creature MUST define `encounterWhere` and `encounterWhen`, rendered in the modal header card (`📍 Usually Encountered` / `⏳ When & Trigger`) AND in Section 3's dedicated `📍 Where Encountered` table column.
  * **Culturally Distinct Variant Separation vs. Mount Pairing:** Keep lore/alignment-distinct enemies on separate cards (e.g. *Vistani Bandit / Thug* separate from *Classic Barovian Bandit*), while keeping tightly paired riders & mounts (e.g. *Skeletal Rider & Warhorse Skeleton*) together on one `isDualTarget` card.
  * **Unified Multi-Rule Variant Toggles:** Use `resolveMonsterAcDisplay()`, `resolveTargetMaxHp()`, `resolveActiveVariantLabel()`, `acRules`, and `hpRules` so toggling variants (e.g., *Thug*, *Captain*, *Barkskin AC 16*, *Chief Druid 45 HP*, *Veteran Sergeant*, *Half-Plate Barding*, *Bloodhorn*) simultaneously updates modal vitals, `#monster-tbody` cells (`#table-ac-*`, `#table-hp-*`), and newly added Encounter Board copies.
Whenever creating a new campaign DM Screen OR adding/upgrading any monster or boss in `MONSTER_DATA`, click handlers MUST open the unified **`Strahd v3` 3-Tab Boss Dossier Modal** (`openMonsterModal(key, preserveUi)` backed by `localStorage` stateful persistence: `[⚔️ Combat & Full Spellbook]` | `[🔥 Battlefield & Lair Actions (N)]` | `[📖 Lore, Tactics & Loot (N)]`):

```
+-----------------------------------------------------------------------------------------------+
| ⚔️ [Icon] [Name] — [Rank / Title]                                              [✕] Close      |
| 🎲 ROLL RESULT: [Generous Sticky Top #modal-dice-log Box (min 66px height, wraps)] [d20][d6][Clear] |
+-----------------------------------------------------------------------------------------------+
| [⚔️ Combat & Full Spellbook]  |  [🔥 Battlefield & Lair Actions (N)]  |  [📖 Lore, Tactics & Loot (N)] |
+-----------------------------------------------------------------------------------------------+
| (Modal Top Dossier + Encounter Bar): [📍 Encounter Where/When] • [➕ Add Copy] [🐺 +3 Pack]    |
| (Vitals & Toggles): [CR X] [AC Y] [HP Cur/Max + Steppers] [Init +Z] • [Dynamic Variant Toggles]|
| STR 18 (+4) | DEX 14 (+2) | CON 16 (+3) | INT 12 (+1) | WIS 10 (+0) | CHA 14 (+2)           |
| Saves • Skills • Resistances/Immunities • Senses • [Dynamic Tactical State Toggles / Target Tabs] |
+-----------------------------------------------------------------------------------------------+
| TAB 1: COMBAT, TRAITS & FULL INTERACTIVE 5e SPELLBOOK                                         |
|  • Core Traits & Multiattack / Physical & Special Actions (1-Click Attack + Brutal Crit Engine)|
|  • Innate / Prepared Spellbook by Level (Slot Pips [●][●][○], [Cast L1]...[Upcast L8], [Conc]Tag)|
|  • [🎲 Roll Attack / Save] ➔ Auto-spends Slot, Auto-sets Conc, Auto-calculates Nat 20 Brutal Crit|
+-----------------------------------------------------------------------------------------------+
| TAB 2: POINTY HAT BATTLEFIELD ACTIONS, LAIR & LEGENDARY TRACKERS                              |
|  • 👑 Pointy Hat Battlefield Actions (2 for CR 3–9, 3 for CR 10+, 4 for Apex Villain)          |
|  • 🏰 Lair Actions (Initiative 20) • ⭐ Legendary Actions Pool (Interactive Pip Tracker)        |
+-----------------------------------------------------------------------------------------------+
| TAB 3: LORE, 4 NARRATIVE BOXES & ROLLABLE LOOT DROP TABLE                                     |
|  • 🧭 Philosophy (Blue) | ⚡ Dilemma (Pink) | ⚖️ Moral Stand & Weaknesses (Green) | 🎯 Tactics (Yellow) |
|  • 🎲 Rollable Loot Drop Table [ 🎲 Roll Loot Drop Button ] ➔ Logs directly into Top Banner  |
+-----------------------------------------------------------------------------------------------+
| Footer (Clean, Zero Redundant Log): [Roll d20] [Roll d8] [Roll d6]         [Close Window (Esc)]|
+-----------------------------------------------------------------------------------------------+
```

1. **Single Generous Sticky Top Roll Banner (`#modal-dice-log`, NO Body/Footer Duplicates):**
   * All rolls (weapon attacks, cantrips, leveled spells, Concentration alerts, Nat 20 Brutal Crits, Legendary Actions, and Loot Drops) render into the single sticky top `.modal-dice-banner` (`min-height: 66px`) with a dark recessed `.modal-dice-output` container (`white-space: normal`, generous padding and line-height) so multi-line attacks + `[🧠 Conc: ...]` notices wrap cleanly without clipping or cramping.
   * **Never duplicate** a second roll-result box inside `#modal-content` (no `.inline-roll-bar` / `.live-roll-box`) or inside `.modal-footer`; keep `.modal-footer` clean with `[Roll d20] [Roll d8] [Roll d6]` and `[Close Window (Esc)]`.
2. **Same-Window Persistence on Every Action:**
   * All interactive buttons inside `#modal-content` (spell cast buttons, slot pips, HP steppers, tactical state toggles, Battlefield Actions, Legendary pips) stay inside the open `#dm-modal` (`preserveUi = true`) and update `#modal-dice-log` live.
   * Include the detached-DOM-node guard (`if (!e.target || !e.target.isConnected) return;`) in `dmModalEl.addEventListener('click', ...)` so re-rendering `#modal-content` after a button click never detaches `e.target` into an accidental backdrop close.
3. **Faithful 5e/CoS Stat Strip, Dual Targets & Tactical Toggles:**
   * Boxed monospace stat row (`STR .. | DEX .. | CON .. | INT .. | WIS .. | CHA ..`) inside dark inset `#090e18`, plus Saves, Skills, Immunities/Resistances, and Senses.
   * Multi-entity or multi-state encounters (e.g., *Baba Lysaga & The Creeping Hut*, *Rahadin & Phantom Steed*, *Exethanter Amnesiac vs Restored*, *Morgantha Coven Mode*, *Heart of Sorrow Ward*, *Vampiric Mist Escape*) feature one-click interactive target tabs or tactical state toggles that recalculate AC, HP, Save DCs, and unlocked spells on the fly and persist across page reloads via `localStorage`.
4. **Full Interactive 5e Spellbook Engine (Faithful Module Completeness):**
   * Spellcasting bosses and enemies MUST include their **complete official 5e/CoS spell list** (Cantrips + Levels 1–9 slots, Innate/At-Will spells, Pact Slots, Coven spells), NEVER truncated to 2–3 signature spells.
   * Group spells cleanly by level with clickable **Slot Pips** (`●`/`○` + `[♻️ Reset Slots]` / `[⛺ Rest]`), `[Conc]` duration badges (`activeConc` tracker that logs `[🧠 Conc: X • dropped Y]` when switching concentration spells), **Upcast selectors** (for scaling spells like *Magic Missile*, *Fireball*, *Blight*, *Lightning Bolt*, *Witch Bolt*, *Counterspell*, *Hold Person*), and 1-click `[🎲 Cast / Roll Attack]` buttons.
5. **Auto-Calculated Nat 20 Brutal Crit House Rule Engine:**
   * Every enemy attack roll and attack-roll spell (`Fire Bolt`, `Witch Bolt`, `Ray of Frost`, `Scorching Ray`, `Bite`, `Claws`, etc.) uses the shared roll helper supporting **Max Base Weapon/Spell Damage + 1 Normal Damage Roll + Ability Modifiers** automatically on a Natural `20` (e.g., `⚡ NAT 20 BRUTAL CRIT! Max (30) + Roll (17) = 47 fire dmg!`) and highlights it gold inside `#modal-dice-log`.
6. **👑 Pointy Hat Boss Battlefield Actions Engine (Bosses Only — Tough & Lore-Accurate):**
   * Applied strictly to Named Bosses & Lieutenants (never fodder mobs), housed cleanly in Tab 2 alongside Lair Actions and Legendary Action pips so Tab 1's spellbook never obscures them:
     * **CR 3–9:** `2` Battlefield Actions (`3d10`–`5d10`). **CR 10+:** `3` Battlefield Actions (`6d10`–`11d10`). **Apex Villain:** `4` Battlefield Actions + Lair/Legendary pools.
     * Every Battlefield Action follows the **Tell (End of Boss Turn) ➔ Counterplay Window (Full Round) ➔ Resolve (Start of Next Turn)** structure with direct DC/damage roll buttons.
7. **Visuals/Encounter Mechanics/Tactics Boxes + Rollable & Clickable Loot Drop Table (Tab 3):**
   * Preserve the dark non-jarring **Mal'Goroth Narrative Standard** across Tab 3 (`👁️ Visuals & Encounter Presence` `.nbox-cyan`, `⚙️ Encounter Mechanics & Things to Know` `.nbox-emerald`, `🎯 Combat Movement & DM Tactics` `.nbox-amber`) — plus clickable `[ 🎲 Roll Loot Drop ]` logging directly to `#modal-dice-log` and embedded **`renderLootLinksPillsHtml(resolvedLootLinks)`** `.loot-link-pill` buttons (inheriting `m.lootLinks || NPC_DATA[m.linkedNpc]?.lootLinks`) that open Section 4's `openItemModal()` with `← Back` support!
8. **Dark, Clean Visual Palette Constraint:**
   * Strict dark, simple, non-jarring surfaces (`#0b1120`, `#090e18`, subtle gold/crimson/emerald/amber/cyan borders). Never use blinding neon panels that fatigue the DM during long sessions.

---

### 3. Master Loot Vault Tables, Hero/Act Filters & Cross-Modal Item Dossiers (`LOOT_DATA`)
* **Single-Source Categorized Vault (`renderLootVault` + `LOOT_DATA`):** Rather than duplicating static HTML tables, drive Section 4 dynamically from one `LOOT_DATA` dictionary divided cleanly across **6 dark-toned thematic categories**:
  1. 📜 **4.1 Fated Relics, Session Items & Story Artifacts** (`cat: 'quest'`, `.loot-header-quest` — Royal purple)
  2. ⚔️ **4.2 Magic Weapons, Silvered Arms & Offensive Gear** (`cat: 'weapon'`, `.loot-header-weapon` — Blood crimson)
  3. 🔮 **4.3 Arcane Staves, Wands, Spellbooks & Caster Relics** (`cat: 'caster'`, `.loot-header-caster` — Obsidian indigo/violet)
  4. 🛡️ **4.4 Magic Armor, Rings, Cloaks & Defensive Utility** (`cat: 'armor'`, `.loot-header-armor` — Navy sapphire)
  5. 🧪 **4.5 Potions, Elixirs, Restoration & Specialty Supplies** (`cat: 'heal'`, `.loot-header-heal` — Forest green)
  6. ⚡ **4.6 Dark Gifts, Cursed Delicacies & Permanent Boons** (`cat: 'buff'`, `.loot-header-buff` — Dark amber)
* **Chronological Act-by-Act Sub-Headers:** Inside every category table, `renderLootVault()` groups items strictly in campaign sequence (`ACT I` ➔ `ACT II` ➔ `ACT III` ➔ `ACT IV`) under visual `.biome-row-header` divider rows (`getPrimaryAct(it.location)`) with live item counts, `searchable-row` classes, `.pill.gold` rarity/cost badges, and `Act, Location & Best Fit` notes.
* **Scoped Multi-Axis Filter Bar (`#loot-filter-bar` + `filterLootVault`):**
  * Defaults compactly to `🩸 Act I` (`activeLootTag = 'Act I'`), with instant filter pills for **`Act I–IV`**, **`🎭 Best for <Hero>`** party-build tags (`Piper`, `Jacomir`, `Yvaine`), **`✨ Possible / Homebrew Upgrades`**, and a live-counted **`📦 All Loot (N)`** toggle (`#btn-loot-all`).
* **Interactive 1-Click Item Dossiers & Cross-Modal Loot Pills (`openItemModal` + `renderLootLinksPillsHtml`):**
  * Every item name in Section 4 (`.link-btn`) opens `openItemModal(key)` displaying rarity/cost, exact `Found` location (`#93c5fd`), **⚔️ D&D 5e Mechanics & Effects** (`.nbox-emerald`), and **📜 Lore & Verbatim Manuscript** (`.nbox-cyan`).
  * Any **Biome Modal**, **NPC Modal (`Tab 1`)**, or **Monster Modal (`Tab 3`)** can embed `renderLootLinksPillsHtml(lootLinks, heading)` to generate clickable `.loot-link-pill` chips that open Section 4's `openItemModal(key, true)` cleanly on `modalNavStack` (with automatic `← Back` return!).

---

### 4. Deep Interactive Biomes, Unbundled Locations, Dual Image/Map Buttons & Multi-Section Dungeon Lightbox (`#image-lightbox`)
* **Strict Single-Location Unbundled Rule (`0` `&`-Bundled Cards):**
  * Give every distinct playable settlement, stronghold, church, shop, tavern, or dungeon its **own standalone `.biome-card[data-biome-key]`** card and `BIOME_DATA` key (`resolveBiomeKey` / `BIOME_ALIASES` only kept as silent fallback aliases if needed). NEVER clump unrelated destinations with `&` in card titles (keep pure road flavor like crossroads ambushes as inline OTW references inside the destination card).
* **Compact Act Filter Bar & World Map Trigger (`#biome-filter-bar`):**
  * Group location cards chronologically across **Act I–IV** pills (`activeBiomeAct = 'act1'` compact default) plus **`🗺️ All Locations (N)`** and prominent **`🗺️ Full Map of <World>`** buttons (`openWorldMapLightbox()`) in both Section 1.5 and Section 4.5 headers.
* **Granular Biome Modal Dossiers (`openBiomeModal`):**
  * Rich read-aloud / sensory palette, **Environmental Hazards & Skill DCs**, **Tactical Cover & Elevation**, **Room Keys & Encounter Triggers**, **`📜 History & Deep Lore ➔`** header jump (`navigateModalFromInside('lore', b.loreKey)`), **`🗺️ Map of <World>`**, and bottom **`renderLootLinksPillsHtml(b.lootLinks)`** clickable Vault chips. **Never inject Historical Chronicle `.nbox-purple` lore walls or "Featured NPC / Enemy Stat Block" strips inside Biome/Location modals** — historical lore belongs cleanly in Section 4.5.
  * **Dark-Mode Dialog Contrast Rule:** Always declare `<meta name="color-scheme" content="dark">` in `<head>`, `color-scheme: dark;` on `:root`, explicit `color: var(--text-main);` on `<dialog class="dm-modal">` / `.modal-wrapper`, and define every accent `.nbox-*` class (including `.nbox-purple`) in CSS so `<dialog>` elements never fall back to black `CanvasText`.
* **Dual Location Image (`🖼️`) + Tactical Location Map (`📐`) + Multi-Section Dungeon Architecture (`IMAGES/`):**
  * Store campaign visuals in an exact-case `<CAMPAIGN>/IMAGES/` folder (mandatory strict case matching for GitHub Pages Linux hosting; NEVER register broken/missing file stubs before files exist on disk).
  * Keep three cleanly separated JS registries:
    1. **`WORLD_MAP_IMAGE`** — Full world/valley geography button in Section 1.5, Section 4.5, and every Biome modal.
    2. **`LOCATION_IMAGES`** — Atmospheric location/exterior/interior scene artwork (`🖼️ View` / `🖼️ N` on cards, `🖼️ Location Image` in Biome & Lore modals).
    3. **`LOCATION_MAPS`** — Tactical top-down maps & multi-floor dungeon blueprints (`📐 Map` / `📐 N` on cards, `📐 Location Map` / `📐 Map Sections (N)` in Biome & Lore modals). Supports **both** plain section arrays `[{ src, label, note }]` **and** shared config objects `{ defaultIdx, sections: SHARED_MAP_SECTIONS }` so multi-phase encounters at the same stronghold (e.g. *Castle Ravenloft Act II Dinner* `defaultIdx: 1` vs *Final Siege* `defaultIdx: 0`) share one `RAVENLOFT_MAP_SECTIONS` list while landing on their relevant floor.
  * **Section 1.5 Card Header Pill Group (`decorateBiomeCardsWithImages`):** Automatically injects `.biome-card-media-group` (`e.stopPropagation()`) showing separate cyan `🖼️ View`/`N` (.biome-card-img-btn) and emerald `📐 Map`/`N` (.biome-card-map-btn) quick-launch buttons directly on every card that has media.
  * **Accessible Lightbox Dialog (`<dialog id="image-lightbox">`):**
    * Uses native `showModal()`, `closedby="any"` + `pointerdown`/`pointerup` outside-press fallback, `::backdrop { overflow: hidden; }`, and **`🔍 Zoom 100%` / `📐 Fit to Screen`** panning toggle.
    * **`#lightbox-switch-btn` Mode Toggle:** When a location has *both* Location Images and Location Maps, renders an instant **`📐 Map Sections (N)` / `🖼️ Switch to Image`** switcher directly in the lightbox top bar (`switchLightboxMediaMode()`).
    * **Multi-Floor Dungeon Section Tabs (`#lightbox-tabs`) & `🧭 Key Areas:` Bar (`#lightbox-note`):** Multi-entry dungeons/locations render a **`📍 Sections:`** jump bar across floors/wings (`1F-2F`, `3F-4F`, `Isometric`, `Catacombs`, etc.) paired with a slim 1-line **`🧭 Key Areas:`** DM room-key banner dynamically updated per selected section!

---

### 4.5. Master Factions, Location Histories, Vital Secrets & Cosmic Lore Codex (`LORE_DATA` & `openLoreModal`)
* **Structured Filterable Lore Section (`#factions-lore` / `#lore-filter-bar`):**
  * Organizes deep campaign lore cleanly into **4 filterable sub-categories** (compacted by default to `🛡️ Factions, Orders & Covens`):
    1. **4.5A Factions, Secret Orders, Covens & Court** (`data-lore-cat="factions"` — default)
    2. **4.5B Location & Landmark Histories** (`data-lore-cat="villages"`)
    3. **4.5C History, Souls, Timeline & Vital Secrets** (`data-lore-cat="history"`)
    4. **4.5D Overarching Mythos & Dark Powers** (`data-lore-cat="cosmic"`)
* **Pure Lore & History Dossier Window (`openLoreModal(key, fromNav)`):**
  * **No Loot / Stat-Block Clutter:** Keep Section 4.5 (`LORE_DATA` and `openLoreModal`) strictly **lore- and history-heavy** (origins, eras, factions, faiths, myths, historical figures, and secrets). Do **not** embed `Featured NPC Sheets`, `Featured Enemy Stat Blocks`, or clickable World Loot Vault tables/pills inside Section 4.5 lore dossiers.
  * **Header Action Bar:** Displays `.pill.gold` badge, **conditional `🖼️ Location Image` & `📐 Location Map / Map Sections (N)` buttons** (auto-populated whenever `l.biomeKey` has media), primary **`🗺️ Location Room Keys & Hazards ➔`** (`navigateModalFromInside('biome', resolvedBiomeKey)`), plus any **`📍 <Extra Location> ➔`** pills (`l.extraBiomeKeys`).
  * **5-Part Lore Body Format:** Verbatim read-aloud/thematic quote (`.modal-read-aloud`) + **4 Thematic Color Boxes** (`h1` Origins, Founding & Historical Chronicle `.nbox-cyan`, `h2` Factions, Culture & Buried Truths `.nbox-crimson`, `h3` Canon Lore, Myths & World Implications `.nbox-emerald`, `h4` DM Historical Voice & Atmospheric Cues `.nbox-amber`).

---

### 5. Persistent Party Vitals, Live Telemetry, In-Modal Hero Sheet Windows & Sidekick Defender Bar
* Section 0 Party Vitals bar displaying **`📡 Live Party Monitor & Checkpoints`** (`openDmCustomDropModal('party')`) and **`🎁 Send Loot / Gold to Player`** (`openDmCustomDropModal('handout')`) buttons in the section header, plus live Firebase-updating vitals pills (`#dm-sec0-vitals-<heroId>`) and class resources strips (`#dm-sec0-res-<heroId>`) for all PCs and Sidekicks.
* Clicking any PC card in Section 0 opens their standalone HTML sheet right inside `#dm-modal` (`openAllyCharacterWindow` ➔ `openPlayerSheetModal` embedding `<iframe class="player-sheet-iframe">` + `↗ Open Full Tab` fallback, or `openNpcModal` for companions without standalone sheets yet), matching Encounter Board hero card behavior without kicking the DM out to a new tab immediately.
* Companion tanks (e.g. *General Varnoth*) are managed directly here as party defenders, keeping the NPC directory clean.

---

### 6. Master NPC Directory & Character-First 3-Tab Dossier Standard (`Strahd v3 NPC Standard`)
* **Per-Location Filter Bar (`#npc-filter-bar`):** Place a compact `.loot-filter-bar` above the NPC table with region/location pills (`All Locations`, plus campaign hubs) auto-updating `(X)` counts, scoped `.active` highlighting (never clobbering Section 1/4/4.5 filters), multi-hub support for roaming allies, live `#npc-sec-title` count feedback, and global `#global-search` compatibility.
* **Clean 5-Column DM Actionable Table:**
  1. **NPC Name, Condition & Compact Vitals Tag:** Compact status badges plus live `AC X • HP cur/max` (`.npc-vitals-tag`) synced dynamically via `modHP()` for all combatant NPCs (or status badge for non-combatants).
  2. **Dynamic Status Toggle:** Stored in `localStorage` (`🟢 Met & Active`, `🟡 Unmet`, `🔴 Fallen / Dead`).
  3. **Role & Location:** Where they are found in the world.
  4. **Key Offerings, Services, Quests & Advice:** Healing, potion crafting, spell discounts, lodging buffs, quest leads.
  5. **🗣️ Voice & Roleplay Cue:** 1-line quote and voice demeanor.
* **Mandatory 3-Tab NPC Modal Architecture & Bidirectional Linking (`openNpcModal(key, opts)`):**
  * **Header Cross-Link Pill Bar & Shared Boss State:** Display standardized `.btn-modal-mini` buttons right beside the NPC name:
    * **`⚔️ Enemy / Boss Sheet`** (`navigateModalFromInside('monster', n.linkedMonster)`) — jumps directly to the combatant's Section 3 stat block/Battlefield Actions
    * **`🎭 Sheet & Roleplay`** (`setNpcModalTab(key, 'character')`) — quick return to Tab 1 when opened directly to `'combat'` or `'lore'`
    * **`🏛️ Faction Lore`** (`navigateModalFromInside('lore', n.loreKey)`)
    * **`🗺️ Location Guide`** (`navigateModalFromInside('biome', resolveBiomeKey(n.biomeKey))`)
    * Plus `alignment` gold pill, live `status` green pill, **`🔄 Reset`** button, and **`📍 Where & When Met:`** provenance strip!
  * **Header & Vitals Top Strip:** Monospace 6-stat strip (`STR | DEX | CON | INT | WIS | CHA`), Senses/Saves line, Tactical State toggles (e.g. `Mage Armor`, `Parry`, `Starry Form`), and the exact same **Live HP Bar + Stepper Card (`renderHpControllerCardHtml`)** used on enemy sheets (or a clean amber status banner for non-combatant projections).
  * **Linked Boss Synchronization (`NPC.linkedMonster` ⇄ `Monster.linkedNpc`):** Combatant NPCs set `linkedMonster` so `combatKey = linkedBossKey || 'npc::' + key` shares ONE unified live HP, spell slot pool, and tactical toggle state across Section 2 NPC modals and Section 3 Enemy/Boss modals!
  * **Tab 1 (Default): `🎭 Character, Dilemma, Secrets & Gear`** — Highlights Appearance & Spoken Voice, 🧭 **Philosophy** (`.nbox-cyan`), ⚡ **Immediate Dilemma** (`.nbox-crimson`), ⚖️ **Moral Stand & Red Lines** (`.nbox-emerald`), 🕵️ **Hidden Secrets** (`.nbox-amber`), and Offerings & Gear with **clickable `.loot-link-pill` buttons** jumping straight to Section 4's `openItemModal()` with an in-modal **`← Back` navigation stack**!
  * **Tab 2: `⚔️ Combat, Actions & Spells`** — Reuses the exact enemy combat/spellbook renderers (`renderActionBlocksHtml`, `renderTraitsAndLegendHtml`, `renderSpellbookSectionHtml`): 1-click `+Hit` + **Nat 20 Brutal Crits**, Damage rollers, and complete 5e spellbooks with clickable slot pips, Concentration badges, upcasting dropdowns, and level filters.
  * **Tab 3: `📜 Lore, History & Background (Detailed)`** — Openable `<details class="lore-drawer">` accordions (with `📖 Expand All` / `📕 Collapse All`) detailing Origins & Backstory, Key Relationships & Secrets, and Campaign Role / Encounter Hooks for every major NPC.

---

### 7. Interactive Homebrew & Table Rules Compendium
* Quick glanceable cards on the DM screen + 1-click master modal covering core table rules:
  * **Standard 5e 3-Strike Death Saves:** At `0 HP`, roll d20 each turn: **3 Successes (`10+`)** = stabilized at `0 HP`; **3 Failures (`9-`)** = permanent death; **Nat 20** = regain `1 HP` immediately; **Nat 1** = `2 Failures`.
  * **Brutal Critical Hits:** Max Base Damage + 1 Normal Damage Roll + Modifiers.
  * **Intent to Attack & Initiative:** Zero free pre-combat hits; Initiative is rolled immediately before declared attacks resolve.
  * **Combat Ability Checks:** Active checks (Perception, Insight, Arcana) consume the full Action.
  * **Simplified 2-Second Cover:** In Cover (+2 AC) | Total Cover (Un-targetable).
  * **The Help System & Help Tokens:** 2 Help Tokens max; grant +1d6 Advantage Die when a player provides a valid roleplay explanation.

---

### 8. Compact Default Startup, Cross-Tab Global Search & Accessible Sticky Tables
* **Compact Startup Standard (No Initial Scroll Clutter):** Every filterable DM Screen section MUST start on a compact, immediately playable default tab rather than dumping `all` rows/cards on initial page load:
  1. **Section 1.5 (Biomes / Locations):** Defaults to Opening Act (`activeBiomeAct = 'act1'`).
  2. **Section 2 (NPC Directory):** Defaults to `🟢 Met & Active` (`activeNpcLocation = 'met_active'`, computed live against `localStorage` statuses).
  3. **Section 3 (Enemies & Bosses):** Defaults to `💀 Core & Road Mobs` (`activeMonsterLocation = 'mobs'`).
  4. **Section 4 (World Loot Vault):** Defaults to `🩸 Act I` (`activeLootTag = 'Act I'`).
  5. **Section 4.5 (Factions & Lore Codex):** Defaults to `🛡️ Factions & Orders` (`activeLoreCat = 'factions'`).
* **Scoped Per-Section Search Bars (`<search class="section-search-wrap">` Replacing Redundant `.section-tag` Boxes) & Cross-Tab Global Search (`filterDashboard`):**
  * On high-volume filterable directories (**Section 1.5 Biomes**, **Section 2 NPCs**, **Section 3 Enemies**, **Section 4 World Loot**, and **Section 4.5 Lore Codex**), replace redundant static `.section-tag` helper rectangles inside `.section-header` right beside the section title (directly above `.loot-filter-bar`) with dedicated `<search class="section-search-wrap">` inputs (`#biome-search`, `#npc-search`, `#monster-search`, `#loot-search`, `#lore-search`) paired with a visually hidden `<label>`, `autocorrect="off"`, `autocapitalize="none"`, `spellcheck="false"`, `enterkeyhint="search"`, and an inline `[✕]` `.section-search-clear` button.
  * Typing in a section search (`filterSectionSearch(scope)`) expands **only that section** across its compact tabs, composes cleanly with `#global-search` and any clicked tab filter pill, hides empty `.biome-row-header` / loot `.table-wrap` / `.lore-group` containers (`syncTbodyGroupHeaders`, `syncSectionVisibility`), and restores that section back to its saved compact tab on clear (`clearSectionSearch(scope)`).
  * Typing in header `#global-search` (`filterDashboard`) expands all 5 compact sections temporarily, hides empty containers, and restores untouched compact tabs when cleared.
* **Accessible Scrollable Sticky Tables & Controls:**
  * Wrap long tables (`#npc-table-wrap`, `#monster-table-wrap`) in fixed-height scroll containers (`max-height: 580px; overflow: auto;`) with `tabindex="0"`, `role="region"`, `aria-labelledby`, sticky `<thead>`, and `<th scope="col">` headers.
  * Disambiguate repeated buttons (`[⚔️ + Add]`, HP steppers `-10..+5`, `💀 0`, `✕`, `⚡ Init`) with per-unit `aria-label` strings, maintain `aria-pressed` on filter buttons and `aria-expanded` on `#encounter-collapse-btn`, use native `<button type="button">` with clear `:focus-visible` outlines, and guard view transitions with `@media (prefers-reduced-motion: reduce)`.
* **End-to-End Parity & Media Verification Standard:** Before pushing any updated DM Screen, validate JS syntax (`new Function`/`vm.Script`), 1:1 key parity across `BIOME_DATA`, `MONSTER_DATA`, `MONSTER_TABLE_ROWS`, `monsterHPs`, `MONSTER_LOCATION_MAP`, `NPC_DATA.linkedMonster` ⇄ `MONSTER_DATA.linkedNpc`, `LORE_DATA` (`biomeKey`/`npcLinks`/`monsterLinks`), `LOOT_DATA` pills, `DM_SCREEN.md`, **case-exact file existence for `WORLD_MAP_IMAGE` / `LOCATION_IMAGES` / `LOCATION_MAPS` inside `IMAGES/`**, zero `&`-bundled Biome titles, and simulated DOM lightbox / `modalNavStack` / Encounter Board / cross-tab search tests.

---

### 9. 🔥 Mandatory Firebase Realtime Database, RPG Paper-Doll & Live DM Command Center Standard (ESSENTIAL FOR ALL FUTURE DM SHEETS & PLAYER SHEETS)
Every current and future campaign DM Screen (`DM_SCREEN.html`) and Player Sheet (`<PLAYER>_PLAYER_SHEET.html`) MUST integrate the shared RPG Engine, Theme & Firebase config (`dnd_firebase_config.js`, `dnd_rpg_engine.js`, `dnd_rpg_engine.css`, `dnd_sheet_theme.css` for **One-Shots and all future campaigns**, or `cos_*` in *Curse of Strahd*, plus `database.rules.json` and Firebase compat SDK `10.14.1` — `firebase-app-compat.js`, `firebase-database-compat.js`, `firebase-firestore-compat.js`, connected to `https://dnd-curse-of-strahd-467ea-default-rtdb.asia-southeast1.firebasedatabase.app` and isolated per campaign via `window.COS_CAMPAIGN_ROOM = "<campaign_room_slug>"`). *(Note: `DM_SCREEN.html` is a self-contained command center that connects directly to Firebase via the firebase config file without loading `dnd_rpg_engine.js`.)*

* **Exact Firebase Realtime Database Node Layout (Free-Tier Optimized ~50–80 KB Total):**
  * `campaigns/<room>/transfers` — Live player↔player & DM→player handouts. Auto-pruned (`.remove()`) immediately on Accept, Cancel, DM Decline, or Player Decline-Refund, plus >24h stale cleanup (`!newData.exists()` permitted in `database.rules.json`). Also supports `COSTRADE:...` offline code fallback.
  * `campaigns/<room>/custom_loot` — DM-forged items saved permanently with `customMeta`, `actTag`, `bestHeroId`, and `cat`; auto-synced into Section 4 `LOOT_DATA` and player `cos_custom_gear_<hero>_v1`.
  * `campaigns/<room>/loot_overrides` — Cross-device DM inline item name edits for World Loot Vault items (`dmCommitLootName`).
  * `campaigns/<room>/unlocked_recipes` — DM 1-click live crafting recipe unlocks (`🔓 Unlock Live` / `🔒 Re-Lock`) pushed instantly to all open player sheets.
  * `campaigns/<room>/heroes/<heroId>/state` — **Tier 1 Continuous Live Telemetry & Automatic Mid-Session Cross-Device Sync** (Firebase-normalized dirty-fingerprinted via `computeHeroSyncFingerprint`, tagged with per-tab `HERO_CLIENT_ID`, `cos_local_updated_at_<heroId>_v1`, and `cos_applied_baseline_ts_<heroId>_v1`): `hpDisplay`, `curHp`, `maxHp`, `tempHp`, `acDisplay`, `gp`, `sp`, `resourcesSummary`, `preset`, `equippedSlots`, `equippedMap`, `customGearMap`, `rawUnifiedPresets`, `customPresets`, `sheetState`, `items`, `notes`, `weaponAmmo`, `ammoState`, `weaponMods`, `weaponCoatings`, `awakenedWeapons`, `concentration`, `conditions`, `deathSaves`, `rolledInit`, `dmOverrideActive`, `sheetExportStr`, `notesExportStr`. Runs `applyAutoBaselineUpgradeOnBoot()` first so a plain browser Refresh automatically clears stale previous-session `localStorage` whenever a newer `adapter.baselineTimestamp` is pushed to GitHub (preserving device-local UI prefs & never wiping mid-session data when `baselineTimestamp` is unchanged), then boots with `.once('value')` cloud hydration BEFORE enabling writes (`cloudBootHydrated` gate + `adapter.baselineTimestamp` stale-cloud protection) and attaches a live `.on('value')` listener with `clientId` / `isApplyingRemoteHeroState` echo guards so players can swap seamlessly between laptop, tablet, and phone mid-session while leaving `synced_checkpoint` explicit. Fires immediately on `updateHPUI` & sheet changes without overwriting GitHub `.html` files.
  * `campaigns/<room>/heroes/<heroId>/synced_checkpoint` — **Tier 2 Official Timestamped Checkpoint**: written when the player clicks **`☁️ Sync to DM`** (or DM clicks **`📡 Request Sync from Open Sheets`**). Eliminates manual Discord/chat copy-pasting.
  * `campaigns/<room>/heroes/<heroId>/dm_gear_override` — Live DM Override flag allowing non-proficient armor/weapons to be equipped for special scenarios.
  * `campaigns/<room>/heroes/<heroId>/dm_commands` — Self-cleaning remote command queue (`inject_item`, `remove_item`, `inject_gold`, `spend_gold`, `adjust_hp`, `request_checkpoint`, `reset_sheet_baseline`); executed once and `.remove()`d.
  * `campaigns/<room>/heroes/_dm_state/encounter_board` & `boss_engine` — **Cross-Device DM Screen State**: keeps the DM's Active Encounter Board, monster/boss HPs, spell slots, and tactical toggles identical when opening `DM_SCREEN.html` on another device.

* **Player Sheet RPG Equipment Paper-Doll, Presets, Proficiency Guard, Specialty Ammo, Craft & Clean Trade Hub:**
  * Replace raw inventory lists on the main sheet with the 4-tile **Adventure Gear, Equipment & Trades Hub** (`🎒 Backpack`, `🛡️ Equipment`, `⚗️ Craft`, `🤝 Trade`), live Equipped Strip, and 1-tap `⚡ Quick-Belt` consumables.
  * **Dynamic Weapon/Relic Card Visibility, Live Rollers & 5.5e Weapon Masteries:** Main-sheet weapon/relic cards appear **only while equipped** and hide when unequipped. Newly looted or custom-forged weapons automatically mount a dynamic weapon card with live **`Attack (+X)`**, **`Damage (XdY+Z)`** (with Nat 20 Brutal Crits + extra elemental dice), AND **5.5e Weapon Mastery execution** (`resolveWeaponMastery` + `rollDynamicWeaponMastery`: live `Topple` CON Save DC `8 + PB + Ability`, 1-click `[⚡ Graze (+X)]`, `[🪓 Cleave]`, `[🗡️ Nick]` auto-rollers, and combat riders for `Vex`/`Sap`/`Slow`/`Push`). Dedicated weapon holsters (e.g., `ranged` for 2H rifles, `mainHand`/`offHand` for 1H sidearms, optional 12th `legSheath` with 1-click swap) prevent preset/slot conflicts.
  * **Curated Spell Scroll & Item-Granted Spell Engine (`SPELL_SCROLL_LIBRARY`, `itemCharges`):** Auto-detects any of ~48 D&D 5e Spells (Levels 1–5) as a live **`[📜 Cast <Spell>]`** Quick-Belt & Backpack button (auto-rolling exact spell damage/healing/attack/Save DC and consuming 1 scroll), AND powers equipped/carried Magic Items, Weapons & Armor with rechargeable **`[✨ Cast <Spell> (3/3)]`** (`type: 'itemSpell'`, `maxCharges`, `recharge: 'short'|'long'`) buttons that persist charges in `localStorage` and recharge automatically on Short/Long Rest!
  * **Editable / Deletable Presets & Selective Slot Saving:** Every preset (starter or custom) is editable/deletable with selective gear-slot checkboxes (`openSavePresetForm`, `openEditPresetForm`, `togglePresetSlotScope`, `restoreStarterPresets`), saving cleanly via `+ Save Preset` in the Equipment modal footer (beside `Open Full Backpack`, with legacy `Export Gear & Presets` removed).
  * **Per-Weapon Attachments Workbench, Blade Coatings & Specialty Ammunition Engine:**
    * **Weapon Workbench (`openWeaponWorkbench`, `openAttachmentModal`):** Modular upgrade slots per weapon class (Optics/Sights & Barrels/Magazines for firearms/bows; Hilts/Pommels & Edge-Guards for melee; Crowns/Hilts for caster staves/daggers) with trade-off bonuses/penalties, magazine size deltas, silvering, and elemental dice.
    * **Blade Coatings & Specialty Ammo (`openCoatWeaponModal`, `openAmmoLoaderModal`):** Supports loading silvered rounds, incendiary bullets/arrows, venom, Wyvern venom, Sunburst cartridges, Sun-Ash balm, necrotic rounds, Hex-Iron, and Oil of Sharpness into per-weapon magazines/quivers or melee coatings with live shot bonus modifiers.
  * **Gear Proficiency Enforcement + DM Override:** Enforces 5e armor/shield/weapon proficiencies (`checkItemProficiency`) while supporting a 1-click **DM Override** (`dm_gear_override`) synced from either the sheet or DM Screen Tab 3.
  * **Context-Aware Custom Gear Tagger (`Tag Custom`) & `Reset Tag`:** Switching item kind (`⚔️ Weapon`, `🛡️ Armor / Gear`, `🔮 Caster Focus`, `💍 Amulet / Ring`, `🧪 Consumable`) dynamically shows only the relevant fields, with `Reset Tag` / `Reset All` to restore default item properties and `Attuned: X / 3` tooltip tracking.
  * **Clean Trade & Private Whispers Window (`🤝 Trade` — `Send`, `Inbox`, `Messages`):**
    * Never display `(1x)` or `1x` on single-quantity items in Backpack, Quick-Belt, Trade dropdowns (`${emoji}${name}`), or Trade banners; show **`(Max in Bag: X)`**, **`[−]` / `[+]` / `[Max]`** steppers, and strictly clamp send quantity between `1` and owned inventory count.
    * **`Messages` Tab (1-on-1 & Group Whispers):** Supports discreet whispers (`DM` + players, or player-only private chats hidden from the DM) that auto-clear on end-of-session `☁️ Sync to DM`.
  * **1-Click Baseline Reset (`🔄 Reset`):** Header reset button (with confirmation) restores HP, Resources, Gold, Backpack, Equipped Gear, Presets & Notes to official GitHub baseline.

* **Hidden & Locked Crafting Workbench, Materials-First View & RPG Scene/Roll-Tier Exploration Filter:**
  * Undiscovered recipes render strictly as **`🔒 ??? — Unknown Formula`** (zero name or ingredient spoilers) until unlocked live by the DM via Firebase (`campaigns/<room>/unlocked_recipes`) or a DM Recipe Code.
  * **Materials-First Filter & Live `craftAs` Tagging:** In `DM_SCREEN.html` Section 4, keep the DM-only Secret Recipes table exclusively under **`⚗️ Craft & Recipes`** (and global search) so clicking **`🌿 Materials`** displays **all crafting materials directly as cards** with **📍 Where Found / Forage DC** and clickable **`⚗️ Builds:`** recipe pills right on each card face. In `dnd_rpg_engine.js` / `cos_rpg_engine.js`, `matchesIngredient()` checks both `meta.craftAs` (e.g., `pelt_canvas`, `silver_dust`, `medicinal_herb`, `wolfbane`, `pitch_oil`, `sulfur`, `catalyst`, `moonpetal`) and natural synonyms so custom DM-forged pelts/herbs/ores automatically count inside player crafting recipes!
  * **Category-Scoped Rarity Filter, Armor Set Synergies (`ARMOR_SET_BONUSES`), Auto-Active Boons (`autoActiveBoon`) & Multi-Action Shared Charge Pools (`chargePool` / `multiActions`):**
    * In `DM_SCREEN.html` Section 4, compute `#loot-rarity-bar` counts strictly against the **currently selected Category** (and Act/Location/Scene) *before* applying `activeLootRarity` so `All Rarities (X)` always equals the exact item count displayed in that category.
    * In `dnd_rpg_engine.js` / `cos_rpg_engine.js`:
      - Support **`ARMOR_SET_BONUSES`** (`setId` on armor/shield/cape/head/legs/feet pieces) to compute live **2-Piece & 3-Piece Set Synergies** automatically inside `getGearBonuses()` and render glowing `⚡ Set Synergy` pills in the Equipment Modal.
      - Support **`autoActiveBoon: true`** for soul-bound Dark Gifts / passive field tools (`slots: []`, `0/3` attunement) so carrying them in Backpack automatically applies passive stats and surfaces Quick-Belt abilities.
      - Support **`chargePool` + `multiActions`** (shared charge pool with `rechargeDice` like `1d4+1` on Long Rest, OR independent per-action charges via `itemKey::subIdx`) for multi-ability relics (e.g. DragnaCarta *Reloaded* **Holy Symbol of Ravenkind**, **Staff of Power**, **Staff of Frost**, **Helm of Brilliance**, **Icon of Ravenloft**, **Luck Blade**).
      - Enforce authentic 5e unarmored AC bonuses via **`unarmoredAcBonus`** (e.g. *Bracers of Defense* checking `!bonuses.armorWorn && bonuses.shieldBonus === 0`).
  * **Act I–IV Location Drill-Down (`#loot-loc-bar`), Rarity Scale Filter, `📜 Spell Scrolls` Category & Collapsible `🔎 Exploring` / `🏪 Shopkeepers` Drawers:**
    * Selecting an Act (`Act I`–`Act IV`) reveals a compact location sub-bar (`LOOT_ACT_LOCATIONS`) with live item counts per landmark. Every Loot card carries a color-coded **Rarity Pill** (`⚪ Common`, `🟢 Uncommon`, `🔵 Rare`, `🟣 Very Rare`, `🟠 Legendary`, `🩸 Cursed`) backed by a dedicated **Rarity Scale Filter (`#loot-rarity-bar`)**, and **Spell Scrolls** filter into their own **`📜 Spell Scrolls`** category sorted by spell level. *(Standard mundane bolts/arrows/bullets are omitted from Vault stock because basic ammunition is auto-unlimited; keep specialty Silvered/Fire/Poison/Sunburst/Necrotic ammo packs intact!)*
    * Keep both **`🔎 Exploring ▾`** (`#loot-scene-bar` + `#loot-tier-bar`: 6 Scenes × 3 Roll Tiers `10–14` / `15–19` / `🌟 Nat 20!` + instant `🎲 Roll` plant generators) and **`🏪 Shopkeepers ▾`** (`#loot-shop-panel`: regional merchant stock generators with configurable price multipliers and atomic `buy_shop_item` GP/SP deduction + delivery) **collapsed behind pressable toggle buttons on Row 1** so the main Loot Vault stays compact and uncluttered.
    * **Mandatory Shopkeeper Shelf Roll Standard (`buildShopkeeperShelf` / `getShopNecessityKeys` — Applies to ALL Future DM Screens):**
      * **Always-Stocked Core Necessities (`🧭 NECESSITY` badge, pinned at top of every rolled shelf & included in Full Merchant Pool):** Every merchant MUST always stock: (1) an **Act-Scaled Healing Potion** (scaling upward in later areas/acts: Act I ➔ *Potion of Healing*, Act II ➔ *Potion of Greater Healing*, Act III+ ➔ *Potion of Superior Healing*), (2) a **Camp Kit** (*Mist-Ward Traveler's Camp Kit* or campaign wilderness camp equivalent), (3) **Silvered / Campaign-Essential Specialty Ammo** (*Silvered Bullets* or party's core anti-resistance rounds), and (4) a **Silvered / Weapon Coating Vial** (*Liquid Silver Vial*).
      * **Guaranteed Stratified Rarity Mix on Every Roll (Never Pure Flat Random):** Beyond the 4 pinned necessities, roll **6 additional unique shelf items (10 slots total)** stratified to ALWAYS guarantee **at least 2 Common, at least 2 Uncommon, and at least 1 non-necessity Rare (or Very Rare for late-game/endgame shops)** item (plus 1 wildcard pick from the remaining shop pool). Ensure every merchant's eligible pool (`DM_AREA_SHOPS` + `LOOT_DATA`) contains valid Common, Uncommon, and Rare stock so no shopkeeper ever rolls empty on any rarity tier.
  * **Endgame Cursed Signature Weapon Awakening Studio (`awaken_weapon` / `revert_awakening`):** Mount inside `⬆️ Upgrades` and Tab 3 Party Monitor so the DM can transform any hero's starter weapon **in-place** into its endgame boss-primed **🩸 Cursed Mist `+3`** form (preserving native card mechanics like firearm magazines, Savage Attacker/Graze, or fusing a transformed Cursed Core into a caster's staff — plus a **Universal New-Player Awakener** for any future character!) with 1-click `↺ Revert`.

* **DM Screen Live Firebase Loot Command, Single-Control Cockpit Hotkeys & 8-Category Custom Item Forge (`openDmCustomDropModal`):**
  * **Zero Duplicate Forge/Drop Chrome (`F` Forge · `D` Drop):** Keep **ONE** primary **`🛠️ Forge`** button in the sticky `.top-nav` (with keyboard hotkeys **`F`** = Custom Item Forge and **`D`** = Quick Drop / Handout — never stack duplicate bottom-right floating Forge/Drop docks or redundant Section 0 / Section 4 Forge buttons).
  * **Inline 1-Click Section 4 Row Drops:** Include compact per-hero quick-drop buttons directly on every row of Section 4 in `DM_SCREEN.html`, plus **`🛠️ Edit in Forge`** on any `isCustomForged` item modal.
  * **Tab 1 (`⚡ 1. Quick Handout & Gold`):** Vault item selector, quantity, single-hero (including companion) or `👥 Entire Party` target, and choice of `📨 Normal Trade Banner` vs `⚡ Direct-Inject Straight into Backpack`.
  * **Tab 2 (`🛠️ 2. Custom Item Forge` — 8 Clear Categories + Live Lore Sync):**
    1. **`⚔️ Weapon`:** Grouped 25-archetype D&D 5.5e weapon picker (`DM_WEAPON_ARCHETYPES`: Crossbows ➔ `ammoKind: 'crossbow'` loads Bolts, Bows ➔ `ammoKind: 'bow'` loads Arrows, Firearms/Sling ➔ `ammoKind: 'firearm'` loads Bullets + Mag Cap, Blades, Axes, Hammers, Polearms & Staves) that auto-fills Slot, Hands, Dice, Damage Type, Range, Mastery, Proficiency, and Auto-Scaling (`STR`/`DEX`/`Finesse`/`Spell` + PB + Magic `+0..+3`, or manual override).
    2. **`🏹 Ammo & Coating`:** Custom Bolts, Arrows, Firearm Bullets, or Weapon Coating Vials (presets or custom `+Hit/+Dmg/Extra Dice/Type/Silvered/Halts Regen` via runtime `AMMO_CATALOG` registration).
    3. **`🛡️ Armor & Shield`:** Body armor presets (Cloth through Full Plate), Shields, Helms, Cloaks, Greaves & Boots + Rarity, +AC, +Saves, Resistance, Skill Adv, Proficiency.
    4. **`✨ Magic Item`:** Rings, Amulets, Staves, Wands, Cloaks, Circlets, Boots, or Carried Wondrous Pocket Relics + Rarity, Spell DC/Atk, Bonus Spell Dmg, +AC/+Saves/+Init, Resistance, Skill Adv, Attunement, and optional **Activated Magic Power / Charges** (`useAction.type: 'magicPower', keepItem: true`).
    5. **`🍖 Food & Drink`:** Snacks, Meals, Drinks & Rations with correct `Ate`/`Drank` verb (`[Eat]`/`[Drink]` buttons), Action Cost, and effects: `Restore HP`, `Hearty Overheal (excess ➔ Temp HP)`, `Comfort Temp HP`, `Buff / Cure Exhaustion`, `Cursed Delicacy`, or `Normal Food / Flavor Only` (no bogus combat dice!).
    6. **`🧪 Potion & Bomb`:** Healing/Temp/Overheal/Buff Potions, **Customizable Throwable Bombs & Acid Flasks** (`type: 'customBomb'` with custom dice, damage type, range & save DC), and Spell Scrolls.
    7. **`🌿 Material`:** Crafting reagents, herbs, monster parts & ores with **`Counts As Crafting Ingredient` (`craftAs`)** selector (`pelt_canvas`, `silver_dust`, `medicinal_herb`, etc.) so custom pelts/herbs/ores work automatically in player sheet recipes — files cleanly into `🌿 Materials` (DM) & `🌿 Crafting` (Player).
    8. **`🪙 Normal Loot`:** Dedicated subtypes (`💎 Trade Valuable / Art Object`, `📖 Book / Letter / Clue`, `🎒 Normal / Everyday Item`, `🗝️ Quest Item`, `🦴 Trophy`) so ordinary loot/valuables never pollute Crafting Materials!
    * Includes **Live Smart Balance Advisor (`#dm-forge-balance-bar`)** that scores stats in real time to suggest **Rarity**, **Barovian/5e GP Price**, and **Smart Auto-Attunement** (with reverse **`✨ Fill Stats`** per rarity tier), **Shared 48-Spell Picker** across Spell Scrolls, Magic Items, Weapons & Armor (with persistent rest-recharging charges), **1-Click NPC Specialist Conversions (`DM_NPC_CONVERSIONS` + atomic `convert_item` remote command)** in Item Modals & Tab 3 Party Monitor, optional **Quick Search Scene** (`room_attic`..`lab_study`) & **Exploration Roll Tier** (`everyday`/`high`/`nat20`) tags, Drop Quantity stepper (`−`/`+`, auto-`10` for ammo packs), Delivery Mode (`📨 Trade Banner` vs `⚡ Direct-Inject`), accessible `<form novalidate>` validation, Firebase `custom_loot` sync + automatic **live Lore/Mechanics/Cost sync (`cos_custom_lore_<hero>_v1`)** to every player sheet's `[Info]` modal, and name-based deduplication when graduating items to built-in `LOOT_DATA`!
  * **Tab 3 (`📡 3. Live Party Monitor, Notes & Checkpoints`):** Real-time mirror of every player's HP/AC/GP/Class Resources, remote **`[-5/-1/+1/+5 HP]`** & **`[-5/+5/+10 GP]`** controls, live Equipped Paper-Doll & Backpack (`+1` / `✕`), **Live Verbatim Player Notes viewer**, collapsible **`☁️ Synced Checkpoint`** viewer + **`📡 Request Sync from Open Sheets`** + **`📋 Copy All 3 Heroes' Synced Data & Notes`**, and **`🔄 Reset Hero` / `🔄 Reset All 3 Sheets to Baseline`** undo buttons.

---

## 🔄 Master Campaign Orchestration & Global Protocols
For global campaign protocols, 5-file auto-sync, 1-click clipboard data diffing, plot drift adaptation, and universal house rules, refer directly to [`.agents/AGENTS.md`](file:///d:/Dungeons%20and%20Dragons%20Campaigns/.agents/AGENTS.md).

---

## 🔄 Automatic Learning & Evolution Protocol
Whenever the user requests adjustments, layout tweaks, or new homebrew rules in future sessions:
1. Update the live campaign sheets.
2. Update this skill file (`dnd_sheet_architect/SKILL.md`) to permanently persist the new patterns across all future campaigns.
