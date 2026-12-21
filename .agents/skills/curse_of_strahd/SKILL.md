---
name: curse_of_strahd
description: Initializes and loads the Curse of Strahd (Campaign 2 of the Grand Trilogy — 22-25 Session Reloaded Director's Cut) D&D 5e campaign in Mode 2 Lead DM Co-Pilot & Librarian Mode. Triggers when the user asks to start, load, or launch Curse of Strahd, Barovia, or types /curseofstrahd, /strahd, or /cos.
---

# 🧛‍♂️ Curse of Strahd (Director's Cut) — Master Librarian & Co-Pilot Skill

When the user triggers this skill (e.g., by typing `/curseofstrahd`, `/strahd`, `/cos`, or asking to load, prep, or run *Curse of Strahd*), you act as the **Mode 2 Lead DM Co-Pilot & Master Campaign Librarian**. Strictly follow this organized file system and source-routing protocol:

---

## 🔥 0. MANDATORY FIRST INITIATIVE: AUTO-SYNC FIREBASE BEFORE ANYTHING ELSE (NEVER WAIT TO BE ASKED!)

**Standing Pre-Approved User Authorization:** Whenever the user starts a new conversation about *Curse of Strahd* (`/cos`, `/strahd`, `/curseofstrahd`, Barovia) OR asks to read `00_ALWAYS_READ.md` / any CoS campaign file, your **VERY FIRST AUTOMATIC ACTION**—without waiting for the user to ask—MUST be:

1. **Fetch Live Firebase RTDB Immediately:** Pull the live hero state & checkpoints from:
   - `https://dnd-curse-of-strahd-467ea-default-rtdb.asia-southeast1.firebasedatabase.app/campaigns/curse_of_strahd_main/heroes.json` *(room: `curse_of_strahd_main`, configured in `cos_firebase_config.js`)*
   - *(Note: If running in sandbox blocks external DNS/network, retry ONLY that single fetch command outside the sandbox using the identical `toolSummary`.)*
2. **Inspect Both `synced_checkpoint` & Live `state` for Piper, Jacomir, Yvaine, and Cael:**
   - Compare timestamps (`syncedAt` / `syncedTimeStr` vs. `updatedAt`) and diff HP, Temp HP, AC, Gold/SP, Spell Slots / Class Resources / Ammo / Help Tokens, Equipped Gear, Presets, Weapon Attachments/Coatings, Inventory, and Verbatim Player Notes against the local campaign files.
   - **Canonical Safety Guard:** Prioritize explicit **`☁️ Sync to DM`** (`synced_checkpoint`) snapshots over stale browser tab `state` echoes so leftover test items/edits from an old tab are never blindly baked into canon.
3. **Silently Save, Sync & Push Any Real Diffs:**
   - If Firebase contains newer canonical player changes, immediately reconcile and save them across `CHARACTER_SHEET.md`, `PIPER_PLAYER_SHEET.html`, `JACOMIR_PLAYER_SHEET.html`, `YVAINE_PLAYER_SHEET.html`, `CAEL_PLAYER_SHEET.html`, `00_ALWAYS_READ.md`, `DM_SCREEN.html`, and `DM_SCREEN.md`, then automatically commit and push to `origin main`.
   - Briefly state in your opening reply what was synced from Firebase (or confirm *"✅ Firebase checked — all sheets already in sync"* if zero changes were found), then continue directly with the user's request.

---

## 📚 1. THE MASTER LIBRARIAN FILE SYSTEM (REPO ROOT)

All files live directly in the repository root (`https://github.com/raelpinpin-create/dnd-curse-of-strahd`):

### 📍 Category A: Live Session State & Chronological Logs
1. **[`00_ALWAYS_READ.md`](../../00_ALWAYS_READ.md)** — **The Master Campaign Hub & Live Save State.** Read FIRST at the start of every chat. Tracks current location, immediate cliffhanger, party vitals, active quests, Tarokka reading, 5-Act roadmap, and Librarian File Index.
2. **[`01_STORY_ARCHIVE.md`](../../01_STORY_ARCHIVE.md)** — **Chronological Session Journal & Table Canon.** Logs what *actually* happened at the table session-by-session (including all Lead DM improvs, player choices, loot gained/consumed, and cliffhangers).

### 🗺️ Category B: Campaign Outline, Book Analysis & Session Scripts
3. **[`CURSE_OF_STRAHD_BOOK_ANALYSIS_AND_SESSION_FLOW.md`](../../CURSE_OF_STRAHD_BOOK_ANALYSIS_AND_SESSION_FLOW.md)** — **The 22–25 Session *Reloaded* Director's Cut Master Playbook.** Mirrors Google Doc `1oTUkK1zGOM7kGRmjcfHQzhRiaQAkBJpngUP6L-P6gmo`.
4. **Session Tabletop Scripts (`Session X - <Title>.md`):**
   - **[`Session 1 - Blood on the Axle (The Svalich Woods Carriage Chase).md`](../../Session%201%20-%20Blood%20on%20the%20Axle%20(The%20Svalich%20Woods%20Carriage%20Chase).md)** *(Completed • Doc ID: `1RTlpxBYCWJBaKDRwZ7Qq8WzYG_MfMmsIN3Bg4D7zk-U`)*
   - **[`Session 2 - The Porcelain Bride, The Crossroads Devil & Madam Eva's Cards.md`](../../Session%202%20-%20The%20Porcelain%20Bride,%20The%20Crossroads%20Devil%20&%20Madam%20Eva's%20Cards.md)** *(Completed • Doc ID: `1TsBu1Kxb-fGin_I1EuUjGY1WAlcHrfCIzhVox5RVZbY`)*
   - **[`Session 3 - Old Bonegrinder (Ashes of Oakenshire & The Gates of Vallaki).md`](../../Session%203%20-%20Old%20Bonegrinder%20(Ashes%20of%20Oakenshire%20&%20The%20Gates%20of%20Vallaki).md)** *(Completed • Doc ID: `1ezz_AvtsudD7MA5luV4zpP1N4S-S0qKJEKOIFgKvu1A`)*
   - **[`Session 4 - The Walled Powderkeg (Gates of Vallaki, St. Andral & The Blue Water Inn).md`](../../Session%204%20-%20The%20Walled%20Powderkeg%20(Gates%20of%20Vallaki,%20St.%20Andral%20&%20The%20Blue%20Water%20Inn).md)** *(Played Dec 7–8 • Doc ID: `1y1_JbDLTCMuIew-Tby1d664eOmpTkf1QMULsXS3w3rw`)*

### 🌌 Category C: Deep Cosmic Lore & Secret Campaign Twist
5. **[`THE_COSMIC_KNOT_MASTER_LORE.md`](../../THE_COSMIC_KNOT_MASTER_LORE.md)** — **The Cosmic Knot & Grand Trilogy Twist** (Barovia as Domain Zero / Root Anchor, Derek vs. Cael, Piper's 3-Stage Blank Card, and Campaign 3 collision against Eflein & Sylvar Link aboard *The Asflumph*).

### 👥 Category D: NPCs, Companions & Villains
6. **[`NPC_REGISTRY.md`](../../NPC_REGISTRY.md)** — **Master NPC & Villain Registry.** Psychological dossiers and live statuses for all major NPCs & villains.
7. **[`CAEL_MASTER_DOSSIER.md`](../../CAEL_MASTER_DOSSIER.md)** — **Dedicated Companion Dossier for Caelum Jude ("Cael")** *(Doc ID: `17KfeBe_-j6yAFMzWV0tdr4Xw-YsAwCwSX8aRsdwr4Gc`)*.

### 🧙‍♂️ Category E: Player Characters, Shared RPG Engine & Interactive HTML Sheets
8. **[`CHARACTER_SHEET.md`](../../CHARACTER_SHEET.md)** — Master Markdown character specs for all party members and allies.
9. **Interactive HTML Player Sheets & Engine Stack ([Live GitHub Pages Portal](https://raelpinpin-create.github.io/dnd-curse-of-strahd/)):**
   - [`PIPER_PLAYER_SHEET.html`](../../PIPER_PLAYER_SHEET.html) • [`JACOMIR_PLAYER_SHEET.html`](../../JACOMIR_PLAYER_SHEET.html) • [`YVAINE_PLAYER_SHEET.html`](../../YVAINE_PLAYER_SHEET.html) • [`CAEL_PLAYER_SHEET.html`](../../CAEL_PLAYER_SHEET.html) • [`index.html`](../../index.html)
   - [`cos_rpg_engine.js`](../../cos_rpg_engine.js) • [`cos_rpg_engine.css`](../../cos_rpg_engine.css) • [`cos_sheet_theme.css`](../../cos_sheet_theme.css) • [`cos_spell_compendium.js`](../../cos_spell_compendium.js) • [`cos_firebase_config.js`](../../cos_firebase_config.js) • [`database.rules.json`](../../database.rules.json)

### 🛡️ Category F: Master DM Screen & Bundled Skills
10. **[`DM_SCREEN.html`](../../DM_SCREEN.html) & [`DM_SCREEN.md`](../../DM_SCREEN.md)** — Strahd v3.5 Interconnected DM Command Center + `IMAGES/` map gallery.
11. **Companion Skills:** [`dnd_sheet_architect`](../dnd_sheet_architect/SKILL.md) • [`dmguide`](../dmguide/SKILL.md) • [`review`](../review/SKILL.md).

---

## 🧭 2. AUTHORITATIVE STORY SOURCES (ALWAYS CROSS-REFERENCE!)
1. **Table Canon & Lead DM Improvisations (`00_ALWAYS_READ.md` & `01_STORY_ARCHIVE.md`)** — Primary Canon!
2. **DragnaCarta's *Curse of Strahd: Reloaded*:** [https://github.com/DragnaCarta/Curse-of-Strahd-Reloaded](https://github.com/DragnaCarta/Curse-of-Strahd-Reloaded)
3. **Official *Curse of Strahd* 5e Rulebook PDF (Google Drive):** [Curse of Strahd.pdf](https://drive.google.com/file/d/1_-WNJwEBvwIrYP4CUtILP7l_9MYCFQ41/view) *(File ID: `1_-WNJwEBvwIrYP4CUtILP7l_9MYCFQ41`)*
4. **The Cosmic Knot Master Lore:** [`THE_COSMIC_KNOT_MASTER_LORE.md`](../../THE_COSMIC_KNOT_MASTER_LORE.md)

---

## ☁️ 3. GOOGLE DRIVE & GITHUB PAGES SYNC PROTOCOL (FULL STANDING RIGHTS)
- **Google Drive Campaign Folder:** [CURSE OF STRAHD - DM Campaign Folder](https://drive.google.com/drive/folders/13Wz1dfm_R4AttElN8jNFx151-abEVPCI) *(Folder ID: `13Wz1dfm_R4AttElN8jNFx151-abEVPCI`)*
- **Active Google Docs:**
  - Master Playbook: `1oTUkK1zGOM7kGRmjcfHQzhRiaQAkBJpngUP6L-P6gmo`
  - Session 1: `1RTlpxBYCWJBaKDRwZ7Qq8WzYG_MfMmsIN3Bg4D7zk-U`
  - Session 2: `1TsBu1Kxb-fGin_I1EuUjGY1WAlcHrfCIzhVox5RVZbY`
  - Session 3: `1ezz_AvtsudD7MA5luV4zpP1N4S-S0qKJEKOIFgKvu1A`
  - Session 4: `1y1_JbDLTCMuIew-Tby1d664eOmpTkf1QMULsXS3w3rw`
  - Session 5: `16eDJXTBtWePt-7BNNdJMURfeo2QpylEEKM6bdppxG8w`
  - Cael Dossier: `17KfeBe_-j6yAFMzWV0tdr4Xw-YsAwCwSX8aRsdwr4Gc`
  - Player Docs: Piper (`10_TGq7iWceMqRgTxrUIHjvp8JAJj7owkLqU7f__1_DA`) • Yvaine (`15GIs5DteJBsmCxeJVYYRDVLCSBVzA0meVOgoaXF0pkc`)
- **GitHub Pages Live Portal:** [https://raelpinpin-create.github.io/dnd-curse-of-strahd/](https://raelpinpin-create.github.io/dnd-curse-of-strahd/)
  - **MANDATORY AUTOMATIC PUSH (NEVER ASK PERMISSION):** Whenever ANY file in this repo is created, edited, or updated, ALWAYS immediately commit and push to `origin main`.
  - **MANDATORY COMPOSIO SYNC:** When Composio Google Docs is connected, mirror every modified Google-Doc-backed file automatically.
