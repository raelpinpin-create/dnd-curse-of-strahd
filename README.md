# 🧛‍♂️ Curse of Strahd: Reloaded (Director's Cut) — Complete Campaign Hub & Portable Antigravity Workspace

> **Live Web Portal (GitHub Pages):** [https://raelpinpin-create.github.io/dnd-curse-of-strahd/](https://raelpinpin-create.github.io/dnd-curse-of-strahd/)  
> **GitHub Repository:** [https://github.com/raelpinpin-create/dnd-curse-of-strahd](https://github.com/raelpinpin-create/dnd-curse-of-strahd)  
> **Live Firebase RTDB Endpoint:** `https://dnd-curse-of-strahd-467ea-default-rtdb.asia-southeast1.firebasedatabase.app/campaigns/curse_of_strahd_main/heroes.json`

---

## ✈️ How to Pick Up Where You Left Off in Another Antigravity Account (Portable Handoff)

This repository is **100% self-contained** — it includes all campaign memory files, all Session 1–4 scripts, the interactive HTML sheets & DM Screen, the RPG Engine, all 14 Barovia battlemaps (`IMAGES/`), **AND** the complete `.agents/` rules & skills pack (`.agents/AGENTS.md` + `/cos`, `dnd_sheet_architect`, `/dmguide`, `/review`).

### Option 1 — Clone/Open This Repo as Your Antigravity Workspace (Best!)
1. Clone `https://github.com/raelpinpin-create/dnd-curse-of-strahd.git` and open the folder in Antigravity.
2. Antigravity will **automatically load** [`.agents/AGENTS.md`](./.agents/AGENTS.md) and all bundled skills in [`.agents/skills/`](./.agents/skills/).
3. *(Optional)* Connect Google Drive / Google Docs in Composio if you also want automatic Google Docs syncing (all Doc IDs are already saved below).
4. Start your chat with:
   > `/cos — Load Curse of Strahd, pull live Firebase first, and let's pick up where we left off!`

### Option 2 — Paste the GitHub Link Into Any Fresh Antigravity Chat
Paste this starter prompt directly into a new Antigravity account:
> `Load my Curse of Strahd campaign from https://github.com/raelpinpin-create/dnd-curse-of-strahd — read README.md, .agents/AGENTS.md, .agents/skills/curse_of_strahd/SKILL.md, 00_ALWAYS_READ.md, 01_STORY_ARCHIVE.md, CHARACTER_SHEET.md, and NPC_REGISTRY.md. Pull live Firebase RTDB first (URL in 00_ALWAYS_READ.md), then stand by in Mode 2 Lead DM Co-Pilot mode.`

---

## 📚 Complete Repository File Map

### 🧠 Core Campaign Memory Suite
- **[`00_ALWAYS_READ.md`](./00_ALWAYS_READ.md)** — Master live campaign hub, current scene, Level 4 party vitals, Tarokka reading, 5-Act 22–25 session roadmap, and file index.
- **[`01_STORY_ARCHIVE.md`](./01_STORY_ARCHIVE.md)** — Chronological table canon & session chronicle (Prologue + Sessions 1–3; Session 4 player notes synced in Firebase/sheets awaiting Lead DM recap).
- **[`CHARACTER_SHEET.md`](./CHARACTER_SHEET.md)** — Master Markdown party roster (Piper, Jacomir, Yvaine, Cael, Ireena, Ezmerelda).
- **[`NPC_REGISTRY.md`](./NPC_REGISTRY.md)** — Master NPC & villain psychological dossiers and live statuses.
- **[`THE_COSMIC_KNOT_MASTER_LORE.md`](./THE_COSMIC_KNOT_MASTER_LORE.md)** — Grand Trilogy secret lore (Domain Zero, Root Anchor, Derek vs. Cael, Piper's Blank Card, Campaign 3 crossover with *The Asflumph*).
- **[`CAEL_MASTER_DOSSIER.md`](./CAEL_MASTER_DOSSIER.md)** — Dedicated Circle of the Stars Druid companion dossier.
- **[`CURSE_OF_STRAHD_BOOK_ANALYSIS_AND_SESSION_FLOW.md`](./CURSE_OF_STRAHD_BOOK_ANALYSIS_AND_SESSION_FLOW.md)** — 22–25 Session *Reloaded* Director's Cut Master Playbook.

### 📜 Session Tabletop Scripts (10-Part Master Standard)
- **[`Session 1 - Blood on the Axle (The Svalich Woods Carriage Chase).md`](./Session%201%20-%20Blood%20on%20the%20Axle%20(The%20Svalich%20Woods%20Carriage%20Chase).md)** *(Completed)*
- **[`Session 2 - The Porcelain Bride, The Crossroads Devil & Madam Eva's Cards.md`](./Session%202%20-%20The%20Porcelain%20Bride,%20The%20Crossroads%20Devil%20&%20Madam%20Eva's%20Cards.md)** *(Completed)*
- **[`Session 3 - Old Bonegrinder (Ashes of Oakenshire & The Gates of Vallaki).md`](./Session%203%20-%20Old%20Bonegrinder%20(Ashes%20of%20Oakenshire%20&%20The%20Gates%20of%20Vallaki).md)** *(Completed — Act I Finale ➔ Level 4)*
- **[`Session 4 - The Walled Powderkeg (Gates of Vallaki, St. Andral & The Blue Water Inn).md`](./Session%204%20-%20The%20Walled%20Powderkeg%20(Gates%20of%20Vallaki,%20St.%20Andral%20&%20The%20Blue%20Water%20Inn).md)** *(Act II Opener — Played Dec 7–8!)*

### 🛡️ Interactive DM Screen, Player Sheets & RPG Engine
- **[`index.html`](./index.html)** — Campaign Landing Portal Hub
- **[`DM_SCREEN.html`](./DM_SCREEN.html)** & **[`DM_SCREEN.md`](./DM_SCREEN.md)** — Strahd v3.5 Interconnected DM Command Center (Live Firebase Telemetry, Encounter Board v3.5, 3-Tab Boss Modals, World Loot Vault, Custom Item Forge)
- **Interactive Player Sheets (Level 4, 5.5e):** [`PIPER_PLAYER_SHEET.html`](./PIPER_PLAYER_SHEET.html) • [`JACOMIR_PLAYER_SHEET.html`](./JACOMIR_PLAYER_SHEET.html) • [`YVAINE_PLAYER_SHEET.html`](./YVAINE_PLAYER_SHEET.html) • [`CAEL_PLAYER_SHEET.html`](./CAEL_PLAYER_SHEET.html)
- **Shared Engine & Firebase Layer:** [`cos_rpg_engine.js`](./cos_rpg_engine.js) • [`cos_rpg_engine.css`](./cos_rpg_engine.css) • [`cos_sheet_theme.css`](./cos_sheet_theme.css) • [`cos_spell_compendium.js`](./cos_spell_compendium.js) • [`cos_firebase_config.js`](./cos_firebase_config.js) • [`database.rules.json`](./database.rules.json) • [`firebase.json`](./firebase.json)
- **Maps & Locations (`IMAGES/`):** 14 high-resolution maps & scenes (Barovia, Svalich Woods, Gates, Village, Church, Indirovich Manor, Tser Pool, Tser Falls, Old Bonegrinder, Vallaki, St. Andral's, Blue Water Inn, Henrik's Coffin Shop, Van Richten's Tower).

### 🤖 Bundled Antigravity Rules & Skills (`.agents/`)
- **[`.agents/AGENTS.md`](./.agents/AGENTS.md)** — Full Mode 2 Co-Pilot rules, Firebase auto-sync, Zero-Spoiler player bag rules, 10-Part Session Doc architecture, Composio Google Docs hygiene, and auto-git-push rules.
- **[`.agents/skills/curse_of_strahd/SKILL.md`](./.agents/skills/curse_of_strahd/SKILL.md)** — `/cos` campaign librarian skill & source routing.
- **[`.agents/skills/dnd_sheet_architect/SKILL.md`](./.agents/skills/dnd_sheet_architect/SKILL.md)** — Full HTML character sheet, DM Screen & RPG Engine architecture bible.
- **[`.agents/skills/dmguide/SKILL.md`](./.agents/skills/dmguide/SKILL.md)** — `/dmguide` live table playbook.
- **[`.agents/skills/review/SKILL.md`](./.agents/skills/review/SKILL.md)** — `/review` full system refresher.

---

## ☁️ External Cloud Links (Google Drive, Docs & Reloaded Reference)
- **Google Drive Campaign Folder:** [CURSE OF STRAHD - DM Campaign Folder](https://drive.google.com/drive/folders/13Wz1dfm_R4AttElN8jNFx151-abEVPCI) (`13Wz1dfm_R4AttElN8jNFx151-abEVPCI`)
- **Official 5e Module PDF (on Google Drive, too large for GitHub):** [Curse of Strahd.pdf](https://drive.google.com/file/d/1_-WNJwEBvwIrYP4CUtILP7l_9MYCFQ41/view) (`1_-WNJwEBvwIrYP4CUtILP7l_9MYCFQ41`)
- **Google Docs Mirrors:**
  - Master Playbook: `1oTUkK1zGOM7kGRmjcfHQzhRiaQAkBJpngUP6L-P6gmo`
  - Session 1: `1RTlpxBYCWJBaKDRwZ7Qq8WzYG_MfMmsIN3Bg4D7zk-U`
  - Session 2: `1TsBu1Kxb-fGin_I1EuUjGY1WAlcHrfCIzhVox5RVZbY`
  - Session 3: `1ezz_AvtsudD7MA5luV4zpP1N4S-S0qKJEKOIFgKvu1A`
  - Session 4: `1y1_JbDLTCMuIew-Tby1d664eOmpTkf1QMULsXS3w3rw`
  - Cael Dossier: `17KfeBe_-j6yAFMzWV0tdr4Xw-YsAwCwSX8aRsdwr4Gc`
  - Player Docs: Piper (`10_TGq7iWceMqRgTxrUIHjvp8JAJj7owkLqU7f__1_DA`) • Yvaine (`15GIs5DteJBsmCxeJVYYRDVLCSBVzA0meVOgoaXF0pkc`)
- **DragnaCarta's *Curse of Strahd: Reloaded*:** [https://github.com/DragnaCarta/Curse-of-Strahd-Reloaded](https://github.com/DragnaCarta/Curse-of-Strahd-Reloaded)
