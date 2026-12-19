---
name: dmguide
description: Master Lead DM Playbook and interactive guide on how to run D&D sessions using the 3-Tier System, Live RPG HUD, Firebase DM Command Center, and AI Co-Pilot. Triggers when the user asks for DM guidance, forgotten session flow, or types /dmguide or /howtodm.
---

# 🎲 The Master Lead DM & AI Co-Pilot Playbook (`/dmguide`)

> **Welcome back to the DM Screen!**  
> This guide is your quick, practical refresher on how to run a smooth session at the table using the **3-Tier System**, your **Live Firebase DM Screen**, and your **AI Co-Pilot**. *(For the deep technical refresher of every file, skill, engine, and process in the workspace, type `/review`.)*

---

## 🏛️ The 3-Tier Campaign System (How Your Tools Work Together)

```mermaid
graph TD
    A["Tier 1: Google Docs (Private Scripts & Outlines)"] -->|Read-Alouds & Dialogue| B["You at the Table"]
    C["Tier 2: DM_SCREEN.html (Encounter Board, Stats, Live Drops)"] -->|Stats, Combat & Live Firebase| B
    D["Player HTML Sheets (cos_rpg_engine + cos_sheet_theme)"] <-->|Live HP, Turn Strip, Trade & Sync| C
    B -->|Post-Session Sync or 1-Line Updates| E["Tier 3: AI Co-Pilot & Librarian"]
    E -->|Auto-Reconcile & Git Push| F["5-Part Memory Suite + GitHub Pages"]
```

### 1. 📝 Tier 1: Google Docs — Creative Sandbox & Session Scripts
* **Your Private Playbook:** Holds your session pacing, read-alouds, NPC psychological dossiers, dialogue branches, peaceful alternatives, and props using the **10-Part "Mal'Goroth / Session 10" Tabletop Master Format** (clean encounter lineups only—monster mechanics stay on the DM Screen).

### 2. 🛡️ Tier 2: `DM_SCREEN.html` + Live Player Sheets (`cos_rpg_engine.js`)
* **Your Live Table Command Center:**
  * **Active Encounter Board (`#encounter-board-panel`):** Add Party heroes (`[🛡️ + Party]`) with **2-way live syncing HP bars**, spawn multi-copy enemies (`[⚔️ + Add]`), click `[🎲 Roll Enemy Inits]` & `[🔃 Sort Order]`, and broadcast a **Fog-of-War Turn-Order Strip** directly to players' sheets so everyone sees whose turn it is (`⚔️ YOUR TURN!`, `⚡ UP NEXT`) without seeing raw enemy HP.
  * **3-Tab Boss & NPC Dossiers:** Full 5e spellbooks with clickable slot pips, Concentration alerts, auto-calculated **Nat 20 Brutal Crits**, CR-scaled **Pointy Hat Battlefield Actions** (`Tell ➔ Counterplay ➔ Resolve`), and universal `← Back` modal cross-links.
  * **Live DM Command Center (`🎁 Send Loot / Gold to Player` & `📡 Live Party Monitor`):**
    * **Tab 1:** Send gold or any Vault item straight to a hero or the whole party (`Offer` banner or `Direct-Inject`).
    * **Tab 2:** Forge brand-new **Custom Items** live and auto-file them into Section 4.
    * **Tab 3:** Watch live HP, AC, Gear, Backpacks, and **Verbatim Player Notes**, tweak HP/GP remotely, toggle **DM Gear Override**, unlock secret crafting recipes (`🔓 Unlock Live`), or pull **`☁️ Synced Checkpoints`**.
* **On Players' Phones/Tablets (`cos_rpg_engine.js` + `cos_sheet_theme.css`):**
  * Players equip gear in the **Paper-Doll (`🛡️ Gear`)**, manage items in **`🎒 Bag`**, craft unlocked formulas in **`⚗️ Craft`**, trade or send private whispers in **`🤝 Trade`**, use the **BG3 Action Economy bar** (`Action / Bonus / Reaction / Movement`) in combat, and press **`☁️ Sync to DM`** at the end of the session.

### 3. 🤖 Tier 3: The AI Co-Pilot & Librarian
* **Before the Game:** Automatically pulls live Firebase data (`heroes.json`) when opening *Curse of Strahd* (`/cos`) so sheets, markdowns, and notes start 100% synced.
* **During the Game (Zero File Lag):** Provides on-demand sensory descriptions, NPC voices, monster tactics, or fail-forward twists without touching `.html`/`.md` files mid-turn.
* **After the Game:** Pulls players' **`☁️ Synced Checkpoints`** from Firebase (or your 1-line table recap), updates the 5-Part Memory Suite (`00_ALWAYS_READ.md`, `01_STORY_ARCHIVE.md`, `CHARACTER_SHEET.md` + HTML sheets, `NPC_REGISTRY.md`, `DM_SCREEN.html` & `DM_SCREEN.md`), and pushes to GitHub Pages so players get clean updated sheets on reload.

---

## 🔄 The 4-Step Table Loop

1. **Set the Scene (1–2 Sentences):** 1 visual detail, 1 sound/smell, and the immediate hook.
2. **Ask the Magic DM Question:** *"What do you do?"* (Never force choices or move players without their say.)
3. **Call for Rolls Only When Stakes Exist:**
   * **DC 10:** Easy | **DC 15:** Moderate | **DC 20:** Hard / Heroic
   * Players add their own sheet modifiers and give you the total.
4. **Sync at Breaks or Session End:**
   * Have players tap **`☁️ Sync to DM`** (top-right of their sheet), or drop a 1-line update in chat (e.g., *"Combat done: Piper spent one L1 slot, Jacomir took 6 dmg, party looted 25 GP and Silvered Bolts."*).

---

## ⚡ Shorthand AI Prompts During Live Play

| Shorthand / Prompt | What the AI Delivers |
| :--- | :--- |
| **`[SENSE]`** | 3 punchy sensory details (sight, sound, smell) + 1 hidden anomaly. |
| **`[NPC] Name`** | Glanceable NPC card (Appearance, Voice cadence, Motive, Secrets). |
| **`[TWIST]`** | 2 dynamic complications or fail-forward consequences for player actions. |
| **`[REACT]`** | Immediate monster or NPC emotional/tactical reaction to a player's move. |
| **`[LOOT]`** | 3 thematic loot options (trinkets, gold, or harvesting). |
| **`[FINISHER]`** | Visceral, cinematic 1-line execution description for a killing blow. |
| **`"Spawn [Monster]"`** | Full glanceable stat block (AC, HP, Attacks, Save DCs) + tactics. |

---

## 🧠 3 Golden DM Mindsets
1. **You Are the Director, Not the Rulebook:** Make an intuitive ruling (`"Roll DC 14..."`), keep momentum moving, and check edge-case rules after the scene.
2. **Fail Forward:** A failed roll creates tension or cost—not a dead end.
3. **Pacing is King:** When energy dips, drop a sensory shift or ticking clock; when chaos peaks, let the party breathe and celebrate.
