---
name: review
description: Delivers a comprehensive, deep-dive master refresher of all D&D campaign folders, the 5-part file architecture, the HTML/CSS/JS RPG Engine & Theme stack, Firebase live sync, GitHub Pages deployment, all rules/skills/agents, and end-to-end table workflows. Triggers whenever the user types /review or asks for a full system/process refresher.
---

# 🧭 Master System, Process & Architecture Reviewer (`/review`)

When the user types `/review` (or asks for a full refresher of all files, folders, agents, skills, and processes), your goal is to give them a **thorough, crystal-clear, comprehensive walkthrough** so they never feel lost about how any part of their D&D setup works.

---

## Step 1: Quick Live Workspace Verification (Do This Silently First)
Before writing the review, quickly check the current workspace so every file path, skill, and folder you cite is 100% up-to-date:
1. List `.agents/skills/` and read [`.agents/AGENTS.md`](file:///D:/Dungeons%20and%20Dragons%20Campaigns/.agents/AGENTS.md) (plus check any newly added skills or rules).
2. List the campaign directories in `D:\Dungeons and Dragons Campaigns\` so any new campaigns are included.
3. If the user is actively working inside a specific campaign (e.g., `CURSE OF STRAHD`), verify its key shared files (`cos_rpg_engine.js`, `cos_rpg_engine.css`, `cos_sheet_theme.css`, `cos_firebase_config.js`, `DM_SCREEN.html`, `00_ALWAYS_READ.md`). *(Do NOT edit any files or push anything—`/review` is a pure read-and-explain refresher unless the user asks for changes.)*

---

## Step 2: Deliver the Complete, Long-Form Master Review
Write a **thorough, well-organized, easy-to-scan master guide** covering **all 7 pillars** below. Explain technical concepts (HTML/CSS/JS, Firebase nodes, CSS layers, GitHub Pages) in plain, intuitive language alongside the exact file names and clickable `file://` links:

### 1. 🗺️ Workspace Map & Campaign Folders (Mode 1 vs. Mode 2)
* List every campaign folder under `D:\Dungeons and Dragons Campaigns\`, its slash command (if any), and whether it runs in:
  * **Mode 1 (AI Lead DM Mode):** AI drives pacing, story beats, and rolls all damage (`ASTERION ACADEMY`, `THE HOLLOW ARCHITECT`, `FAERUN GOTHIC`), using each folder's `MODE1_RULES.md` + scripts (`load_party.py`, `daemon_runner.py`, etc.).
  * **Mode 2 (Lead DM Co-Pilot & Librarian Mode):** You are the Lead DM at the table; the AI acts as co-pilot, lore/mechanics assistant, and silent record-keeper (`CURSE OF STRAHD`, `DRAGONS OF STORMWRECK ISLE`, `SECTOR 4546`, `MAL'GOROTH`, and new Co-DM campaigns).

### 2. 📚 The 5-Part Campaign Memory Suite + Media & Shortcuts
Explain what each file in a campaign folder does and when it gets read/updated:
* **`00_ALWAYS_READ.md`**: The master save state & entry point read **FIRST** in every new chat (current scene, party vitals, active quests, roadmap, file index, and house rules).
* **`01_STORY_ARCHIVE.md`**: Chronological canon journal of what actually happened at the table session by session.
* **`CHARACTER_SHEET.md` & `<PLAYER>_PLAYER_SHEET.html`**: Markdown master specs + standalone interactive web player sheets.
* **`NPC_REGISTRY.md`**: NPC & villain dossiers (motives, secrets, voice cues, stat blocks, live status).
* **`DM_SCREEN.md` & `DM_SCREEN.html`**: Your interactive Strahd v3.5 Command Center (Party Telemetry, Roadmap, Unbundled Biomes + `IMAGES/` Dual Lightbox, 3-Tab NPCs, Encounter Board v3.5 + 3-Tab Bosses with Pointy Hat Battlefield Actions, World Loot Vault, Lore Codex, Table Rules).
* **`index.html`, `IMAGES/`, `.nojekyll`, & Desktop `.lnk` shortcuts**: How the Landing Portal, case-exact map/art assets, and local shortcuts fit in.

### 3. 🎨 The Web Tech Stack (HTML vs. CSS vs. JS) & Shared Files
Explain clearly how the 4 shared web layers snap together on player sheets vs. the self-contained DM Screen:
* **Base `.html` Sheets** (`PIPER_PLAYER_SHEET.html`, `JACOMIR_PLAYER_SHEET.html`, `YVAINE_PLAYER_SHEET.html`): Hold the character's stats, 18 skills, 2×3 saves, spells/maneuvers, 5.5e compendium modals, and `COS_RPG.init({...})` adapter.
* **`cos_sheet_theme.css` (v3.0 Design System):** The universal Matte-Charcoal & Warm-Gold theme, `data-hero` accent tints, and `@layer hud-unify` that unifies both the base sheet and engine widgets (noting which sheets currently load it vs. legacy inline CSS).
* **`cos_rpg_engine.css`:** Default styling for the RPG Engine's injected HUD widgets and modals.
* **`cos_rpg_engine.js` (The RPG & Sync Brain):** Detail every system it powers:
  * Header bar (`🛡️ Gear`, `🎒 Bag`, `☁️ Sync to DM`, `🔄 Reset`, `🏰 Portal`)
  * 11/12-slot Paper-Doll Equipment, Proficiency Guard + DM Override, Custom Presets, Dynamic Weapon Card Visibility
  * Weapon Attachment Workbench, Blade Coatings, Specialty Ammo Loader
  * Searchable Backpack, Quick-Belt, & Hidden/Locked Crafting Workbench (`🔒 ???`)
  * Trade & Private Whispers (`Send`, `Inbox`, `Messages` + `COSTRADE:...` offline fallback)
  * Video-Game Combat HUD: Fog-of-War Turn-Order Strip, BG3 Action Economy Toolbar + Action Locking, Right-Column View Tabs (`Combat | Magic | Gear | All`), Auto-Concentration checks, 16 Status/Condition chips, 3-Strike Death Saves at `0 HP`, Skills Filter Bar, Live Party Mini-HUD, and Bottom-Right `✦ Menu` Speed-Dial + Quick Dice Tray (`Adv`/`Dis` pin lock `🔒`/`🔓`).
* **`DM_SCREEN.html`:** Explain that it is self-contained (doesn't load `cos_rpg_engine.js`/`css`), connects straight to Firebase via `cos_firebase_config.js`, and runs the Encounter Board v3.5, Tab 1 Quick Handouts, Tab 2 Custom Item Forge, Tab 3 Live Party Monitor, and Live Recipe Unlocks.

### 4. 🔥 Live Firebase Sync & GitHub Pages Deployment Pipeline
Walk through the data flow step-by-step:
* **`cos_firebase_config.js` & `database.rules.json`:** Shared Firebase RTDB (`dnd-curse-of-strahd-467ea`), isolated per campaign via `window.COS_CAMPAIGN_ROOM`.
* **Live Database Paths (`campaigns/<room>/...`):**
  * `heroes/<heroId>/state` (Tier 1 continuous live telemetry)
  * `heroes/<heroId>/synced_checkpoint` (Tier 2 official `☁️ Sync to DM` snapshot)
  * `heroes/<heroId>/dm_commands` (self-cleaning remote HP/GP/item/reset queue)
  * `heroes/<heroId>/dm_gear_override` (proficiency bypass flag)
  * `heroes/_dm_state/encounter_board` & `boss_engine` (cross-device DM Screen persistence + Fog-of-War combat broadcast)
  * `transfers`, `custom_loot`, `loot_overrides`, `unlocked_recipes`
* **GitHub Pages Auto-Deploy:** Local `git add -A; git commit; git push origin main` ➔ `.nojekyll` static serving ➔ live URLs refresh in ~15 seconds.

### 5. 🤖 Your AI Rules, Skills, Slash Commands, Subagents & MCP Tools
Give a complete directory of what is installed and when each triggers:
* **Workspace Rules:** [`.agents/AGENTS.md`](file:///D:/Dungeons%20and%20Dragons%20Campaigns/.agents/AGENTS.md) (Global routing, CoS Step 0 Firebase Auto-Sync, DM Modes, Universal House Rules—including Brutal Crits, 3-Strike Death Saves, strict Max-HP Healing cap, Battlemap rules, 10-Part Session Docs, Composio & Git standing rights).
* **Utility & Architecture Skills:** `dnd_sheet_architect`, `new_campaign`, `oneshot` (`/oneshot`), `dmguide` (`/dmguide`), `review` (`/review`), `stateful_architecture_patterns`.
* **One-Shot Vault Architecture (`ONESHOT CAMPAIGNS/` ➔ `dnd-oneshots`):** Explain how `shared/` hosts one shared party-agnostic copy of `dnd_rpg_engine.js`, `dnd_rpg_engine.css`, `dnd_sheet_theme.css`, and `dnd_firebase_config.js` (while *Curse of Strahd* keeps its `cos_*` filenames), and how `_template/` and `<slug>/` subfolders spin up fast one-shots that can be deleted or archived anytime.
* **Campaign Skills:** `/cos` (`/strahd`, `/curseofstrahd`), `/stormwreck`, `/abyssal_protocol` (`/sector4546`), `/animeacademy`, `/hollow_architect`, `/ashwalker`.
* **Subagents & External Integrations:** Explain how `research`, `browser`, `image-generator`, and **Composio MCP** (Google Docs/Drive automation) fit into the workflow.

### 6. 🔄 End-to-End Session Lifecycle (Before / During / After)
Summarize the exact chronological rhythm so it's effortless to follow:
1. **Before Session (Prep & Auto-Sync):** Start chat (`/cos`, etc.) ➔ AI reads `00_ALWAYS_READ.md` + pulls Firebase `heroes.json` ➔ reconciles any newer player notes/checkpoints ➔ preps Google Docs in 10-Part format.
2. **During Session (Zero File Lag):** Players use live sheets + `cos_rpg_engine.js`; DM runs `DM_SCREEN.html` Encounter Board, Live Loot Drops, Custom Forge, and Recipe Unlocks; AI provides `[SENSE]`/`[NPC]`/`[TWIST]`/tactics without touching files mid-combat.
3. **After Session (Bake & Deploy):** Players click `☁️ Sync to DM` ➔ AI reads Firebase checkpoints + DM recap ➔ updates all 5 Memory Suite files + `DM_SCREEN.html` (cleaning consumed items, polishing new items with 5.5e stats) ➔ runs `git push origin main` so GitHub Pages updates live.

### 7. 💡 Current Health Notes (Optional Quick Observations)
Include any tiny live discrepancies noticed during Step 1 (e.g., if one player sheet isn't linked to `cos_sheet_theme.css` yet, or if a campaign hasn't migrated to the RPG Engine yet), phrased strictly as informational notes—never changing files without permission.
