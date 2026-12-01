// =========================================================================
// 🛡️ CURSE OF STRAHD — UNIFIED RPG EQUIPMENT, BACKPACK, CRAFT & TRADE ENGINE
// =========================================================================
(function () {
    'use strict';

    const BASE_SLOTS = [
        { id: 'head',     label: 'Head',       icon: '🪖', group: 'body' },
        { id: 'cape',     label: 'Cape',       icon: '🧥', group: 'body' },
        { id: 'body',     label: 'Body',       icon: '🛡️', group: 'body' },
        { id: 'legs',     label: 'Legs',       icon: '👖', group: 'body' },
        { id: 'feet',     label: 'Feet',       icon: '🥾', group: 'body' },
        { id: 'amulet',   label: 'Amulet',     icon: '📿', group: 'acc'  },
        { id: 'ring1',    label: 'Ring 1',     icon: '💍', group: 'ring' },
        { id: 'ring2',    label: 'Ring 2',     icon: '💍', group: 'ring' },
        { id: 'mainHand', label: 'Main Hand',  icon: '⚔️', group: 'hand' },
        { id: 'offHand',  label: 'Off-Hand',   icon: '🛡️', group: 'hand' },
        { id: 'ranged',   label: 'Ranged',     icon: '🏹', group: 'hand' }
    ];

    function getActiveSlots() {
        const list = [...BASE_SLOTS];
        if (adapter && Array.isArray(adapter.extraSlots) && adapter.extraSlots.length > 0) {
            adapter.extraSlots.forEach(es => {
                if (list.some(s => s.id === es.id)) return;
                if (es.group === 'hand') {
                    const rIdx = list.findIndex(s => s.id === 'ranged');
                    if (rIdx !== -1) list.splice(rIdx, 0, es);
                    else list.push(es);
                } else {
                    list.push(es);
                }
            });
        }
        return list;
    }

    const PARTY_MEMBERS = [
        { id: 'piper',   name: 'Piper',   emoji: '🎩', label: '🎩 Piper' },
        { id: 'jacomir', name: 'Jacomir', emoji: '👑', label: '👑 Jacomir' },
        { id: 'yvaine',  name: 'Yvaine',  emoji: '🔫', label: '🔫 Yvaine' },
        { id: 'cael',    name: 'Cael',    emoji: '🌟', label: '🌟 Cael' },
        { id: 'dm',      name: 'DM Vault', emoji: '🛡️', label: '🛡️ Return to DM' }
    ];

    // =========================================================================
    // ⚡ ARMOR SET SYNERGY ENGINE (2-PIECE & 3-PIECE LIVE BUILD BONUSES)
    // =========================================================================
    const ARMOR_SET_BONUSES = {
        shadow_stalker: {
            name: '🐺 Svalich Shadow-Stalker',
            tiers: {
                2: { acBonus: 1, initBonus: 1, summary: '+1 AC • +1 Initiative' },
                3: { acBonus: 1, initBonus: 2, summary: '+1 AC • +2 Initiative • Ambush Strike (+1d6 dmg on 1st hit each combat!)' }
            }
        },
        silver_vanguard: {
            name: '🐉 Order of the Silver Vanguard',
            tiers: {
                2: { acBonus: 1, resistance: 'Cold', summary: '+1 AC • Cold Resistance' },
                3: { acBonus: 1, saveBonus: 1, resistance: 'Cold', summary: '+1 AC • +1 All Saves • Cold Resist • 10-ft Courage Aura (Adv vs Frightened)' }
            }
        },
        mist_weaver: {
            name: '🔮 Vistani Mist-Weaver Regalia',
            tiers: {
                2: { acBonus: 1, spellDcBonus: 1, summary: '+1 AC • +1 Spell Save DC' },
                3: { acBonus: 1, spellDcBonus: 1, spellAtkBonus: 1, saveBonus: 1, summary: '+1 AC • +1 Spell DC/Atk • +1 All Saves' }
            }
        }
    };

    // Comprehensive Barovian + Starting Gear Auto-Recognition Catalog
    const GEAR_CATALOG = [
        // --- KOLYAN'S 3 ENCHANTED ROBES ---
        {
            match: ['black robe'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'robe',
            acBonus: 1,
            saveBonus: 1,
            robeKey: 'black',
            setId: 'mist_weaver',
            summary: '+1 AC • +1 All Saves • [🔮 Mist-Weaver Set]'
        },
        {
            match: ['red robe'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'robe',
            spellFireBonus: '1d4+1',
            robeKey: 'red',
            summary: '+1d4+1 Fire Dmg on Spells'
        },
        {
            match: ['green robe'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'robe',
            skillAdv: ['Arcana'],
            robeKey: 'green',
            summary: 'Adv on Arcana Checks'
        },
        {
            match: ['robe of useful items'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'robe',
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 8, recharge: 'never', actionCost: 'action', label: '🧥 Pull Magic Patch', effect: 'Peel off a patch to conjure Daggers, Bullseye Lantern, 10-ft Pit, Iron Door, 2 Riding Horses, 500 GP Coffer, or 4th-Lvl Scroll!' },
            summary: 'Detachable Magic Patches (8 Patches)'
        },

        // --- BODY ARMOR (HEAVY / MEDIUM / LIGHT / UNARMORED SETS) ---
        {
            match: ['chain mail'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'heavy',
            baseAC: 16,
            armorWorn: true,
            heavyArmor: true,
            stealthDisadv: true,
            summary: 'Base AC 16 (Heavy • Stealth Disadv)'
        },
        {
            match: ['adamantine splint'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'heavy',
            baseAC: 17,
            armorWorn: true,
            heavyArmor: true,
            stealthDisadv: true,
            summary: 'Base AC 17 (Heavy) • Immune to Critical Hits!'
        },
        {
            match: ['reforged silvered dragonplate', 'dragonplate +2'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'heavy',
            baseAC: 20,
            armorWorn: true,
            heavyArmor: true,
            stealthDisadv: true,
            resistance: 'Cold',
            setId: 'silver_vanguard',
            summary: 'Base AC 20 (+2 Heavy • Cold Resist) • [🐉 Silver Vanguard Set]'
        },
        {
            match: ['silvered dragonplate'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'heavy',
            baseAC: 19,
            armorWorn: true,
            heavyArmor: true,
            stealthDisadv: true,
            resistance: 'Cold',
            setId: 'silver_vanguard',
            summary: 'Base AC 19 (+1 Heavy • Cold Resist) • [🐉 Silver Vanguard Set]'
        },
        {
            match: ['strahd\'s +2 plate armor', '+2 plate armor'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'heavy',
            baseAC: 20,
            armorWorn: true,
            heavyArmor: true,
            stealthDisadv: true,
            summary: 'Base AC 20 (+2 Plate Armor • Heavy)'
        },
        {
            match: ['dragonplate', 'plate armor', 'full plate'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'heavy',
            baseAC: 18,
            armorWorn: true,
            heavyArmor: true,
            stealthDisadv: true,
            summary: 'Base AC 18 (Heavy Armor)'
        },
        {
            match: ['mithral half plate'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'medium',
            baseAC: 15,
            maxDex: 2,
            armorWorn: true,
            stealthDisadv: false,
            summary: 'Base AC 15 + DEX (max 2) • NO Stealth Disadv!'
        },
        {
            match: ['half plate'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'medium',
            baseAC: 15,
            maxDex: 2,
            armorWorn: true,
            stealthDisadv: true,
            summary: 'Base AC 15 + DEX (max 2 • Stealth Disadv)'
        },
        {
            match: ['elven chain shirt', 'elven chain'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'any',
            baseAC: 14,
            maxDex: 2,
            armorWorn: true,
            summary: 'Base AC 14 + DEX (max 2) • Proficient for ANY Class!'
        },
        {
            match: ['breastplate'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'medium',
            baseAC: 14,
            maxDex: 2,
            armorWorn: true,
            summary: 'Base AC 14 + DEX (max 2)'
        },
        {
            match: ['barovian chain shirt', 'chain shirt'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'medium',
            baseAC: 13,
            maxDex: 2,
            armorWorn: true,
            summary: 'Base AC 13 + DEX (max 2 • Quiet Medium)'
        },
        {
            match: ['shadow-stalker studded coat', 'stalker\'s studded coat', 'shadow-stalker coat'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'light',
            baseAC: 13,
            addDex: true,
            armorWorn: true,
            setId: 'shadow_stalker',
            summary: 'AC 13 + Full DEX (+1 Light) • [🐺 Shadow-Stalker Set]'
        },
        {
            match: ['studded leather'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'light',
            baseAC: 12,
            addDex: true,
            armorWorn: true,
            summary: 'AC 12 + Full DEX (Light Armor)'
        },
        {
            match: ['leather armor'],
            category: 'armor',
            slots: ['body'],
            reqArmor: 'light',
            baseAC: 11,
            addDex: true,
            armorWorn: true,
            summary: 'AC 11 + Full DEX (Light Armor)'
        },

        // --- BRACERS & WRIST GUARDS ---
        {
            match: ['bracers of defense'],
            category: 'armor',
            slots: ['offHand', 'ring1', 'ring2'],
            attune: true,
            unarmoredAcBonus: 2,
            summary: '+2 AC if Unarmored & No Shield (Attune)'
        },

        // --- CLOAKS & MANTLES ---
        {
            match: ['animated cloak of ravenloft'],
            category: 'armor',
            slots: ['cape'],
            acBonus: 2,
            attune: true,
            summary: '+2 AC • 30ft Fly (Attune)'
        },
        {
            match: ['mantle of spell resistance'],
            category: 'armor',
            slots: ['cape'],
            saveBonus: 1,
            attune: true,
            summary: 'Adv on Saves vs Spells • +1 All Saves (Attune)'
        },
        {
            match: ['silver vanguard war mantle', 'vanguard war mantle'],
            category: 'armor',
            slots: ['cape'],
            saveBonus: 1,
            setId: 'silver_vanguard',
            summary: '+1 All Saves • [🐉 Silver Vanguard Set]'
        },
        {
            match: ['mist-weaver starlight shawl', 'mist-weaver shawl'],
            category: 'armor',
            slots: ['cape'],
            acBonus: 1,
            setId: 'mist_weaver',
            summary: '+1 AC • [🔮 Mist-Weaver Set]'
        },
        {
            match: ['wereraven', 'cloak of protection'],
            category: 'armor',
            slots: ['cape'],
            acBonus: 1,
            saveBonus: 1,
            attune: true,
            summary: '+1 AC • +1 All Saves (Attune)'
        },
        {
            match: ['bloodhorn', 'mountain pelt'],
            category: 'armor',
            slots: ['cape'],
            acBonus: 1,
            resistance: 'Cold',
            skillAdv: ['Stealth', 'Athletics'],
            summary: '+1 AC • Cold Resist • Mountain Adv'
        },
        {
            match: ['moth-eaten winter wool cloak', 'winter wool cloak'],
            category: 'armor',
            slots: ['cape'],
            skillAdv: ['Survival'],
            summary: 'Warm Wool Cloak • Adv vs Mountain Cold'
        },
        {
            match: ['traveling cloak', 'royal cloak', 'fur mantle', 'cloak'],
            category: 'armor',
            slots: ['cape'],
            summary: 'Weather-Worn Cloak'
        },

        // --- HEADGEAR & HELMS ---
        {
            match: ['hat of disguise'],
            category: 'armor',
            slots: ['head'],
            attune: true,
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellId: 'disguise_self', spellName: 'Disguise Self (At-Will)', spellLevel: 1, actionCost: 'action', label: '🎭 Disguise Self', effect: 'Transform your face, voice-vibe, clothing & silhouette at will for 1 hour (no concentration)!' },
            summary: 'At-Will Disguise Self (Quick-Belt • Attune)'
        },
        {
            match: ['helm of brilliance'],
            category: 'armor',
            slots: ['head'],
            attune: true,
            resistance: 'Fire',
            quickBelt: true,
            chargePool: { max: 10, recharge: 'long', rechargeDice: '1d4+1' },
            multiActions: [
                { label: '🔥 Gem Fireball (2 Chg)', cost: 2, type: 'itemSpell', spellId: 'fireball', spellName: 'Helm Fireball', spellLevel: 3, customDc: 18, actionCost: 'action', effect: '8d6 Fire in 20-ft sphere (DC 18 DEX Save half)!' },
                { label: '☀️ Gem Daylight (1 Chg)', cost: 1, type: 'itemSpell', spellId: 'daylight', spellName: 'Helm Daylight', spellLevel: 3, actionCost: 'action', effect: '60-ft bright light dispelling magical darkness (1 hr)!' },
                { label: '⚔️ Flame Blade (+1d6 Fire)', cost: 0, type: 'magicPower', actionCost: 'bonus', effect: 'Ignite your held weapon (+1d6 Fire per hit) & emit 30-ft Undead Burn Aura (1d6 Radiant/turn)!' }
            ],
            summary: 'Fire Resist • +1d6 Fire Wpn • 30-ft Undead Burn • 10 Gem Chg (Attune)'
        },
        {
            match: ['shadow-stalker wolf hood', 'wolf-pelt scout hood'],
            category: 'armor',
            slots: ['head'],
            initBonus: 1,
            skillAdv: ['Perception'],
            setId: 'shadow_stalker',
            summary: '+1 Init • Adv Perception • [🐺 Shadow-Stalker Set]'
        },
        {
            match: ['silver vanguard helm', 'vanguard silvered barbute', 'vanguard barbute'],
            category: 'armor',
            slots: ['head'],
            acBonus: 1,
            setId: 'silver_vanguard',
            summary: '+1 AC • Adv vs Frightened • [🐉 Silver Vanguard Set]'
        },
        {
            match: ['mist-weaver silver circlet', 'mist-weaver circlet'],
            category: 'armor',
            slots: ['head'],
            spellAtkBonus: 1,
            skillAdv: ['Arcana'],
            setId: 'mist_weaver',
            summary: '+1 Spell Atk • Adv Arcana • [🔮 Mist-Weaver Set]'
        },
        {
            match: ['dented bandit iron helm', 'bandit iron sallet', 'iron sallet'],
            category: 'armor',
            slots: ['head'],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'short', actionCost: 'reaction', label: '🪖 Brace Helm (-2 Dmg)', effect: 'Deflect a glancing blow — reduce incoming nonmagical Bludgeoning or Slashing damage by 2 (1/Short Rest)!' },
            summary: 'Common Iron Helm • 1/SR Reaction: -2 Nonmagic Dmg'
        },
        {
            match: ['obsidian barovian crown', 'barovian crown', 'royal crown'],
            category: 'armor',
            slots: ['head'],
            saveBonus: 1,
            skillAdv: ['Intimidation', 'Persuasion'],
            summary: '+1 All Saves • Adv Intimidation & Persuasion (Royal Regalia)'
        },
        {
            match: ['magician\'s hat', 'false-bottom stage'],
            category: 'armor',
            slots: ['head'],
            summary: 'Stage Magician Hat & Props'
        },

        // --- FOOTWEAR & BOOTS ---
        {
            match: ['winged boots'],
            category: 'armor',
            slots: ['feet'],
            attune: true,
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 4, recharge: 'long', actionCost: 'none', label: '🪽 Winged Flight (1 hr)', effect: 'Gain a Magical Flying Speed equal to your walking speed (4 hrs/day total)!' },
            summary: 'Fly Speed (4 hrs/day • Quick-Belt • Attune)'
        },
        {
            match: ['boots of speed'],
            category: 'armor',
            slots: ['feet'],
            attune: true,
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'bonus', label: '⚡ Click Heels (2x Speed)', effect: 'Double your walking speed & Opportunity Attacks against you have Disadvantage (up to 10 min)!' },
            summary: 'Bonus Action: 2x Speed & OA Disadv (Attune)'
        },
        {
            match: ['shadow-stalker silent boots', 'silent-tread stalker boots', 'shadow-stalker boots'],
            category: 'armor',
            slots: ['feet'],
            skillAdv: ['Stealth'],
            setId: 'shadow_stalker',
            summary: 'Adv Stealth • Silent Footsteps • [🐺 Shadow-Stalker Set]'
        },
        {
            match: ['silver vanguard sabatons', 'vanguard frost-ward sabatons', 'vanguard sabatons'],
            category: 'armor',
            slots: ['feet'],
            resistance: 'Cold',
            setId: 'silver_vanguard',
            summary: 'Cold Resist • Sure-Footed on Ice • [🐉 Silver Vanguard Set]'
        },
        {
            match: ['mist-weaver shadow slippers', 'mist-weaver slippers'],
            category: 'armor',
            slots: ['feet'],
            skillAdv: ['Acrobatics'],
            setId: 'mist_weaver',
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'short', actionCost: 'bonus', label: '🌫️ Mist-Hop (15 ft)', effect: 'Dissolve into silver fog and teleport 15 ft without provoking Opportunity Attacks (1/Short Rest)!' },
            summary: 'Adv Acrobatics • 1/SR 15-ft Mist-Hop • [🔮 Mist-Weaver Set]'
        },
        {
            match: ['hobnailed svalich road boots', 'svalich road boots'],
            category: 'armor',
            slots: ['feet'],
            skillAdv: ['Survival'],
            summary: 'Ignores Mud/Snow Terrain • Adv Trail Survival'
        },

        // --- LEG ARMOR & GREAVES ---
        {
            match: ['shadow-stalker strider trousers', 'strider\'s leather trousers', 'shadow-stalker trousers'],
            category: 'armor',
            slots: ['legs'],
            initBonus: 1,
            setId: 'shadow_stalker',
            summary: '+5 ft Speed • +1 Init • [🐺 Shadow-Stalker Set]'
        },
        {
            match: ['silver vanguard greaves', 'vanguard plate greaves'],
            category: 'armor',
            slots: ['legs'],
            acBonus: 1,
            setId: 'silver_vanguard',
            summary: '+1 AC • Adv vs Prone/Shove • [🐉 Silver Vanguard Set]'
        },
        {
            match: ['mist-weaver silk leggings', 'mist-weaver leggings'],
            category: 'armor',
            slots: ['legs'],
            saveBonus: 1,
            setId: 'mist_weaver',
            summary: '+1 All Saves • [🔮 Mist-Weaver Set]'
        },
        {
            match: ['patrolman\'s riveted greaves', 'riveted iron greaves'],
            category: 'armor',
            slots: ['legs'],
            skillAdv: ['Athletics'],
            summary: 'Common Iron Greaves • Adv on Athletics Footing'
        },
        {
            match: ['boots', 'slippers', 'sabatons'],
            category: 'armor',
            slots: ['feet'],
            summary: 'Footwear'
        },
        {
            match: ['leggings', 'trousers', 'cuisses', 'greaves'],
            category: 'armor',
            slots: ['legs'],
            summary: 'Leg Armor / Attire'
        },

        // --- AMULETS, RELICS & RINGS ---
        {
            match: ['whispering grave'],
            category: 'accessory',
            slots: ['amulet'],
            grantsAbility: 'speak_with_dead',
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellName: 'Speak with Dead', spellLevel: 3, spellKind: 'utility', maxCharges: 1, recharge: 'long', actionCost: 'action', label: '💀 Speak with Dead', effect: 'Ask up to 5 questions of a corpse with a mouth (1/Long Rest)!' },
            summary: 'Speak with Dead (1/Long Rest)'
        },
        {
            match: ['holy symbol of ravenkind'],
            category: 'accessory',
            slots: ['amulet'],
            attune: true,
            spellDcBonus: 1,
            spellAtkBonus: 1,
            quickBelt: true,
            chargePool: { max: 5, recharge: 'long', rechargeDice: '1d4+1' },
            multiActions: [
                { label: "🛡️ Dawn's Embrace (2 Chg)", cost: 2, type: 'magicPower', actionCost: 'reaction', effect: "REACTION (Ally within 30 ft reduced to 0 HP): They drop to 1 HP instead AND gain Immunity to ALL damage until the start of their next turn!" },
                { label: "✨ Light of Hope (1 Chg)", cost: 1, type: 'magicPower', actionCost: 'action', effect: "ACTION (Ally within 30 ft): Immediately ends Blinded, Charmed, Deafened, Frightened, Paralyzed, Poisoned, & Stunned!" },
                { label: "☀️ Sun's Blessing (2 Chg)", cost: 2, type: 'magicPower', actionCost: 'action', effect: "ACTION (30-ft aura, 1 min): Nonhostile allies within 30 ft deal +1d4 Radiant damage on weapon attacks!" }
            ],
            summary: '+1 Spell DC/Atk • 5 Chg Reloaded (Dawn\'s Embrace / Light of Hope / Sun\'s Blessing • Attune)'
        },
        {
            match: ['icon of ravenloft'],
            category: 'accessory',
            slots: ['offHand', 'amulet'],
            attune: true,
            saveBonus: 1,
            quickBelt: true,
            multiActions: [
                { label: '💚 Icon Cure (3d8+3)', maxCharges: 1, recharge: 'long', type: 'itemSpell', spellName: 'Icon Cure Wounds', spellLevel: 3, spellKind: 'heal', spellDice: '3d8', spellBonus: 3, actionCost: 'action', effect: 'Restores 3d8+3 HP and cures all diseases, poisons, and blindness/deafness!' },
                { label: '🔮 Icon Augury', maxCharges: 1, recharge: 'long', type: 'itemSpell', spellName: 'Augury', spellLevel: 2, spellKind: 'utility', actionCost: 'action', effect: 'Divine weal/woe omen for an action within the next 30 minutes (no components)!' }
            ],
            summary: '15-ft Sanctuary Aura (+1 Saves) • 1/LR Cure 3d8+3 & Augury (Attune)'
        },
        {
            match: ['shield guardian control amulet', 'shield guardian amulet'],
            category: 'accessory',
            slots: ['amulet'],
            attune: true,
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, actionCost: 'none', label: '🤖 Guardian Half-Dmg Ward', effect: 'While within 60 ft of your Shield Guardian, halve ALL damage taken (transferred to Guardian) & unleash its stored 4th-Lvl Spell!' },
            summary: 'Commands Shield Guardian • Halves Damage Within 60 ft (Attune)'
        },
        {
            match: ['donavich', 'sun-rosary', 'rosary'],
            category: 'accessory',
            slots: ['amulet'],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'bonus', label: '☀️ Sun-Rosary (+1d4)', effect: 'Whisper a Morninglord prayer — add +1d4 to a Saving Throw vs Undead or Fear (1/Long Rest)!' },
            summary: 'Consecrated Morninglord Rosary • 1/LR +1d4 Save vs Undead/Fear'
        },
        {
            match: ['starlit bone star chart', 'bone star chart'],
            category: 'accessory',
            slots: ['amulet'],
            summary: '2024 Druidic Star Map (3/LR Free Guiding Bolt)'
        },
        {
            match: ['skull-mask charm', 'porcelain skull-mask'],
            category: 'accessory',
            slots: ['amulet'],
            skillAdv: ['Intimidation'],
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellId: 'false_life', spellName: 'False Life (2nd-Lvl)', spellLevel: 2, spellKind: 'tempHp', spellDice: '1d4', spellBonus: 9, maxCharges: 1, recharge: 'long', actionCost: 'bonus', label: '💀 False Life (+1d4+9 Temp)', effect: 'Gain 1d4+9 Temporary HP for 1 hour (1/Long Rest)!' },
            summary: 'Adv Intimidation • 1/LR False Life (+1d4+9 Temp HP)'
        },
        {
            match: ['gold statuette of saint markovia', 'gold statuette'],
            category: 'accessory',
            slots: ['amulet', 'offHand'],
            saveBonus: 1,
            summary: '+1 All Saving Throws (Good PCs • No Attunement)'
        },
        {
            match: ['consecrated silver prayer medallion', 'prayer medallion'],
            category: 'accessory',
            slots: ['amulet'],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'none', label: '🙏 Prayer (+1d4)', effect: 'Add +1d4 to a Religion check or Death Saving Throw (1/Long Rest • No Attunement)!' },
            summary: '1/LR: +1d4 to Religion Check or Death Save'
        },
        {
            match: ['karelova ruby', 'ruby engagement'],
            category: 'accessory',
            slots: ['ring1', 'ring2'],
            summary: 'Royal Engagement Ruby Band (25 GP)'
        },
        {
            match: ['bloodstone', 'pendant', 'amulet', 'necklace', 'medallion'],
            category: 'accessory',
            slots: ['amulet'],
            summary: 'Neck Keepsake / Amulet'
        },
        {
            match: ['ring of protection'],
            category: 'accessory',
            slots: ['ring1', 'ring2'],
            acBonus: 1,
            saveBonus: 1,
            attune: true,
            summary: '+1 AC • +1 All Saves (Attune)'
        },
        {
            match: ['ring of mind shielding'],
            category: 'accessory',
            slots: ['ring1', 'ring2'],
            attune: true,
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, actionCost: 'none', label: '🧠 Mind Shield', effect: 'Immune to telepathy, thought-reading, lie detection, and alignment/type divination!' },
            summary: 'Blocks Mind Reading, Lies & Alignment Divination (Attune)'
        },
        {
            match: ['ring of regeneration'],
            category: 'accessory',
            slots: ['ring1', 'ring2'],
            attune: true,
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellName: 'Ring of Regeneration', spellKind: 'heal', spellDice: '1d6', spellBonus: 0, actionCost: 'none', label: '💍 Regen (+1d6 HP)', effect: 'Regain 1d6 HP every 10 minutes out of combat (requires at least 1 HP)!' },
            summary: '1d6 HP / 10 min • Quick-Belt Roll (Attune)'
        },
        {
            match: ['ring of warmth'],
            category: 'accessory',
            slots: ['ring1', 'ring2'],
            resistance: 'Cold',
            attune: true,
            summary: 'Cold Resist & Extreme Freeze Immunity (Attune)'
        },
        {
            match: ['ring of spell storing', 'amber-inlaid spell ring'],
            category: 'accessory',
            slots: ['ring1', 'ring2'],
            attune: true,
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 3, recharge: 'long', actionCost: 'action', label: '💍 Cast Stored Spell', effect: 'Release a spell stored inside the ring (up to 3–5 total spell levels: e.g. Shield, Misty Step, Counterspell)!' },
            summary: 'Stores & Casts Stored Spells (3–5 Lvls • Attune)'
        },
        {
            match: ['signet ring', /\bring\b/],
            category: 'accessory',
            slots: ['ring1', 'ring2'],
            summary: 'Signet / Worn Ring'
        },
        {
            match: ['awakened vistani bloodwell', 'awakened bloodwell', 'bloodwell vial +2'],
            category: 'accessory',
            slots: ['amulet', 'offHand'],
            spellDcBonus: 2,
            spellAtkBonus: 2,
            attune: true,
            summary: '+2 Spell DC & Hit • +5 SP/SR (Attune)'
        },
        {
            match: ['bloodwell vial'],
            category: 'accessory',
            slots: ['amulet', 'offHand'],
            spellDcBonus: 1,
            spellAtkBonus: 1,
            attune: true,
            summary: '+1 Spell DC & Hit • +5 SP/SR (Attune)'
        },
        {
            match: ['luckstone', 'stone of good luck'],
            category: 'accessory',
            slots: ['amulet'],
            saveBonus: 1,
            attune: true,
            summary: '+1 Ability Checks & Saves (Attune)'
        },

        // --- AMMUNITION PACKS (Match BEFORE weapons/vials so bolts/arrows/coated rounds parse accurately!) ---
        {
            match: ['sunburst rounds', 'sunburst cartridges', 'sunburst bullets', 'dawn-powder'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'sunburst', ammoKind: 'firearm', packSizeDefault: 10 },
            summary: '+1/+1 & +1d6 Radiant Firearm Rounds (Silvered, Halts Regen)'
        },
        {
            match: ['sunburst arrows', 'morninglord sunburst arrows'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'sunburst', ammoKind: 'bow', packSizeDefault: 10 },
            summary: '+1/+1 & +1d6 Radiant Arrows (Silvered, Halts Regen)'
        },
        {
            match: ['sunburst bolts', 'sunburst crossbow bolts', 'morninglord sunburst bolts'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'sunburst', ammoKind: 'crossbow', packSizeDefault: 10 },
            summary: '+1/+1 & +1d6 Radiant Bolts (Silvered, Halts Regen)'
        },
        {
            match: ['hex-iron bullets', 'witch-iron bullets', 'baba lysaga\'s hex-iron', '+1 magical sling', '+1 firearm bullets', '+1 bullets'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'plus1', ammoKind: 'firearm', packSizeDefault: 10 },
            summary: '+1 Hit & +1 Magical Firearm/Sling Rounds'
        },
        {
            match: ['hex-iron arrows', 'witch-iron arrows'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'plus1', ammoKind: 'bow', packSizeDefault: 10 },
            summary: '+1 Hit & +1 Magical Bow Arrows'
        },
        {
            match: ['hex-iron bolts', 'witch-iron bolts'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'plus1', ammoKind: 'crossbow', packSizeDefault: 10 },
            summary: '+1 Hit & +1 Magical Crossbow Bolts'
        },
        {
            match: ['incendiary rounds', 'incendiary bullets', 'brimstone bullets', 'fire bullets'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'incendiary', ammoKind: 'firearm', packSizeDefault: 10 },
            summary: '+1d4 Fire Firearm/Sling Rounds'
        },
        {
            match: ['fire arrows', 'pitch-tipped fire arrows', 'incendiary arrows'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'incendiary', ammoKind: 'bow', packSizeDefault: 10 },
            summary: '+1d4 Fire Bow Arrows'
        },
        {
            match: ['fire bolts', 'fire crossbow bolts', 'brimstone fire crossbow bolts', 'incendiary bolts', 'incendiary crossbow bolts'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'incendiary', ammoKind: 'crossbow', packSizeDefault: 10 },
            summary: '+1d4 Fire Crossbow Bolts'
        },
        {
            match: ['poisoned bullets', 'pale tincture poisoned bullets', 'poison bullets'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'poison', ammoKind: 'firearm', packSizeDefault: 10 },
            summary: '+1d6 Poison + DC 12 CON Save Bullets'
        },
        {
            match: ['poisoned arrows', 'venom arrows', 'poison arrows', 'nightshade venom arrows'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'poison', ammoKind: 'bow', packSizeDefault: 10 },
            summary: '+1d6 Poison + DC 12 CON Save Arrows'
        },
        {
            match: ['poisoned bolts', 'poisoned crossbow bolts', 'venom-dipped', 'venom bolts', 'poison bolts'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'poison', ammoKind: 'crossbow', packSizeDefault: 10 },
            summary: '+1d6 Poison + DC 12 CON Save Bolts'
        },
        {
            match: ['necrotic bullets', 'grave-salt necrotic bullets'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'necrotic', ammoKind: 'firearm', packSizeDefault: 10 },
            summary: '+1d6 Necrotic Bullets (Blocks Healing Until Next Turn)'
        },
        {
            match: ['necrotic arrows', 'shadow-bone necrotic arrows'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'necrotic', ammoKind: 'bow', packSizeDefault: 10 },
            summary: '+1d6 Necrotic Arrows (Blocks Healing)'
        },
        {
            match: ['necrotic bolts', 'necrotic crossbow bolts', 'grave-salt necrotic bolts'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'necrotic', ammoKind: 'crossbow', packSizeDefault: 10 },
            summary: '+1d6 Necrotic Bolts (Blocks Healing)'
        },
        {
            match: ['silvered bullets', 'silvered firearm', 'silver bullets', 'silver slugs'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'silvered', ammoKind: 'firearm', packSizeDefault: 10 },
            summary: 'Silvered Firearm/Sling Rounds (Bypasses Resist)'
        },
        {
            match: ['silvered arrows', 'silver arrows'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'silvered', ammoKind: 'bow', packSizeDefault: 10 },
            summary: 'Silvered Bow Arrows (Bypasses Resist)'
        },
        {
            match: ['silvered bolts', 'silvered crossbow bolts', 'silver bolts'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'silvered', ammoKind: 'crossbow', packSizeDefault: 10 },
            summary: 'Silvered Crossbow Bolts (Bypasses Resist)'
        },
        {
            match: ['sun-ash bullets', 'sun-ash coated bullets'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'sun_ash', ammoKind: 'firearm', packSizeDefault: 1 },
            summary: '+1d4 Radiant Coated Bullets'
        },
        {
            match: ['sun-ash arrows', 'sun-ash coated arrows'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'sun_ash', ammoKind: 'bow', packSizeDefault: 1 },
            summary: '+1d4 Radiant Coated Arrows'
        },
        {
            match: ['sun-ash bolts', 'sun-ash coated crossbow bolts', 'sun-ash coated bolts'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'sun_ash', ammoKind: 'crossbow', packSizeDefault: 1 },
            summary: '+1d4 Radiant Coated Bolts'
        },
        {
            match: ['sharpened bullets', 'oil of sharpness (+3) bullets'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'sharpness', ammoKind: 'firearm', packSizeDefault: 1 },
            summary: '+3 Hit / +3 Dmg Sharpened Bullets'
        },
        {
            match: ['sharpened arrows', 'oil of sharpness (+3) arrows'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'sharpness', ammoKind: 'bow', packSizeDefault: 1 },
            summary: '+3 Hit / +3 Dmg Sharpened Arrows'
        },
        {
            match: ['sharpened bolts', 'oil of sharpness (+3) crossbow bolts', 'oil of sharpness (+3) bolts'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'sharpness', ammoKind: 'crossbow', packSizeDefault: 1 },
            summary: '+3 Hit / +3 Dmg Sharpened Bolts'
        },
        {
            match: ['wyvern-venom bullets', 'wyvern-venom tipped bullets'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'wyvern_venom', ammoKind: 'firearm', packSizeDefault: 1 },
            summary: '+7d6 Poison (DC 15 CON) Bullets'
        },
        {
            match: ['wyvern-venom arrows', 'wyvern-venom tipped arrows'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'wyvern_venom', ammoKind: 'bow', packSizeDefault: 1 },
            summary: '+7d6 Poison (DC 15 CON) Arrows'
        },
        {
            match: ['wyvern-venom bolts', 'wyvern-venom tipped crossbow bolts', 'wyvern-venom tipped bolts'],
            category: 'gear',
            slots: [],
            ammoMeta: { ammoId: 'wyvern_venom', ammoKind: 'crossbow', packSizeDefault: 1 },
            summary: '+7d6 Poison (DC 15 CON) Bolts'
        },
        {
            match: ['crossbow bolts', 'arrows', 'bullets'],
            category: 'gear',
            slots: [],
            summary: 'Standard Ammunition Bundle'
        },
        {
            match: ['specialty bullet sling', 'bullet sling', 'specialty cartridge rig', 'cartridge rig', 'munitions sling', 'specialty bullet', 'ammo rig', 'cartridge case', 'munitions belt'],
            category: 'gear',
            slots: [],
            isBulletContainer: true,
            summary: 'Stores Multiple Specialty Bullet Types (Unlocks Firearm Load)'
        },

        // --- WEAPON ATTACHMENTS (2 Non-Overlapping Dedicated Slots per Weapon • Legendary Artifacts = 0 Slots!) ---
        // DM-Upgraded Enhanced Attachments (Must appear BEFORE base matchers!)
        {
            match: ['enhanced van richten\'s silver-runed scope', 'enhanced silver-runed scope'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'van_richten_scope_plus2',
                slotType: 'optic',
                targetClasses: ['firearm', 'crossbow', 'bow'],
                atkBonus: 2,
                dmgBonus: 0,
                initBonus: -1,
                mistSight: true,
                debuffNote: '-1 Initiative (heavy masterwork sighting tube)',
                badgeLabel: 'Enhanced Scope (+2 Hit • Mist/Ethereal Sight / -1 Init)'
            },
            summary: 'Optic Slot (Ranged): +2 Attack, Mist & 30-ft Ethereal Sight; Debuff: -1 Init'
        },
        {
            match: ['enhanced clockwork rifled barrel', 'enhanced van richten\'s clockwork'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'van_richten_barrel_plus2',
                slotType: 'barrel',
                targetClasses: ['firearm'],
                atkBonus: 0,
                dmgBonus: 2,
                magCapDelta: -1,
                isSilvered: true,
                isMagical: true,
                debuffNote: '-1 Max Magazine Capacity (thick silver-rifled sleeve)',
                badgeLabel: 'Enhanced Barrel (+2 Dmg • Silvered / -1 Mag)'
            },
            summary: 'Barrel Slot (Firearm): +2 Damage, Silvered & Magical; Debuff: -1 Max Mag'
        },
        {
            match: ['enhanced amber-inlaid focusing collar', 'enhanced focusing collar'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'amber_focus_collar_plus2',
                slotType: 'crown',
                slotTypes: ['crown', 'hilt'],
                targetClasses: ['caster_weapon'],
                atkBonus: 2,
                dmgBonus: 0,
                spellAtkBonus: 2,
                badgeLabel: 'Enhanced Amber Collar (+2 Spell Atk / +2 Wpn Hit)'
            },
            summary: 'Arcane Core/Crown Slot (Staff/Dagger): +2 Spell Attack & +2 Weapon Hit'
        },
        {
            match: ['masterwork silver-runed hilt', 'masterwork hilt counterweight'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'silver_runed_pommel_plus2',
                slotType: 'hilt',
                targetClasses: ['melee'],
                atkBonus: 1,
                dmgBonus: 0,
                initBonus: 1,
                isSilvered: true,
                badgeLabel: 'Masterwork Silver Hilt (+1 Hit/+1 Init • Silvered)'
            },
            summary: 'Hilt Slot (Melee): +1 Attack, +1 Initiative & Silvered Handling'
        },
        {
            match: ['reforged counterbalance edge-guard', 'reforged edge-guard'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'serrated_bloodgroove_edge_plus2',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: 0,
                dmgBonus: 2,
                acBonus: 1,
                isMagical: true,
                badgeLabel: 'Reforged Edge-Guard (+2 Dmg/+1 AC • Magical)'
            },
            summary: 'Edge/Guard Slot (Blade): +2 Damage, +1 AC & Magical'
        },

        // --- SLOT 1 RANGED: OPTIC / SIGHT (6 Choices — Accuracy, Initiative & Vision ONLY) ---
        {
            match: ['solmere hair-line iron sights', 'hair-line iron sights', 'iron sights'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'duelist_iron_sights',
                slotType: 'optic',
                targetClasses: ['firearm', 'crossbow'],
                atkBonus: 1,
                dmgBonus: -1,
                debuffNote: '-1 Damage (light precision sight calibration)',
                badgeLabel: 'Iron Sights (+1 Hit / -1 Dmg)'
            },
            summary: 'Optic Slot (Firearm/Crossbow): +1 Attack; Debuff: -1 Damage'
        },
        {
            match: ['vistani quick-snap bead sight', 'quick-snap bead', 'snap bead sight'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'vistani_snap_sight',
                slotType: 'optic',
                targetClasses: ['firearm', 'crossbow', 'bow'],
                atkBonus: 0,
                dmgBonus: -1,
                initBonus: 2,
                debuffNote: '-1 Damage (close-range snap aiming)',
                badgeLabel: 'Snap Bead (+2 Init / -1 Dmg)'
            },
            summary: 'Optic Slot (Ranged): +2 Initiative (Fast Draw); Debuff: -1 Damage'
        },
        {
            match: ['dusk-quartz night scope', 'dusk-quartz'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'dusk_prism_lens',
                slotType: 'optic',
                targetClasses: ['firearm', 'crossbow', 'bow'],
                atkBonus: 0,
                dmgBonus: 0,
                mistSight: true,
                debuffNote: '-1 Attack if firing in Bright Sunlight',
                badgeLabel: 'Dusk Scope (Mist/60-ft Dark Sight / -1 in Sun)'
            },
            summary: 'Optic Slot (Ranged): Mist & 60-ft Dark Sight; Debuff: -1 Hit in Bright Sun'
        },
        {
            match: ['balinok frost-lens hunter\'s sight', 'frost-lens hunter', 'frost-lens'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'balinok_frost_sight',
                slotType: 'optic',
                targetClasses: ['firearm', 'crossbow', 'bow'],
                atkBonus: 1,
                dmgBonus: 0,
                initBonus: -1,
                mistSight: true,
                debuffNote: '-1 Initiative (slow frost-thermal lock)',
                badgeLabel: 'Frost-Lens Sight (+1 Hit • Thermal/Dark Sight / -1 Init)'
            },
            summary: 'Optic Slot (Ranged): +1 Attack & 60-ft Thermal/Dark Sight; Debuff: -1 Init'
        },
        {
            match: ['van richten\'s silver-runed scope', 'silver-runed scope'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'van_richten_scope',
                slotType: 'optic',
                targetClasses: ['firearm', 'crossbow', 'bow'],
                atkBonus: 1,
                dmgBonus: 0,
                initBonus: -1,
                mistSight: true,
                debuffNote: '-1 Initiative (heavy telescopic sighting tube)',
                badgeLabel: 'Silver Scope (+1 Hit • Mist Sight / -1 Init)'
            },
            summary: 'Optic Slot (Ranged): +1 Attack & Mist-Piercing Sight; Debuff: -1 Init'
        },
        {
            match: ['amber temple astral-prism scope', 'astral-prism scope', 'astral-prism'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'amber_astral_scope',
                slotType: 'optic',
                targetClasses: ['firearm', 'crossbow', 'bow'],
                atkBonus: 1,
                dmgBonus: 0,
                initBonus: 2,
                acBonus: -1,
                mistSight: true,
                debuffNote: '-1 AC (narrow arcane tunnel-vision)',
                badgeLabel: 'Astral Scope (+1 Hit/+2 Init • Mist Sight / -1 AC)'
            },
            summary: 'Optic Slot (Endgame Ranged): +1 Attack, +2 Init & Mist Sight; Debuff: -1 AC'
        },

        // --- SLOT 2 RANGED: BARREL / MAGAZINE / MECHANISM (7 Choices — Damage, Elemental Dice, Mag & Silencer) ---
        {
            match: ['extended brass speed-cylinder', 'speed-cylinder', 'extended magazine'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'extended_speed_clip',
                slotType: 'barrel',
                targetClasses: ['firearm'],
                atkBonus: -1,
                dmgBonus: 0,
                magCapDelta: 2,
                debuffNote: '-1 Attack (heavy front balance)',
                badgeLabel: 'Speed-Cylinder (+2 Mag / -1 Hit)'
            },
            summary: 'Barrel/Mag Slot (Firearm): +2 Max Mag Capacity; Debuff: -1 Attack'
        },
        {
            match: ['clockwork draw-cam', 'draw-cam', 'hair trigger'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'quick_release_crossbow_cam',
                slotType: 'barrel',
                targetClasses: ['bow', 'crossbow', 'firearm'],
                atkBonus: -1,
                dmgBonus: 2,
                debuffNote: '-1 Attack (heavy trigger/draw tension)',
                badgeLabel: 'Draw-Cam (+2 Dmg / -1 Hit)'
            },
            summary: 'Barrel/Mechanism Slot (Ranged): +2 Damage; Debuff: -1 Attack'
        },
        {
            match: ['overbore siege barrel', 'siege barrel'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'heavy_bore_barrel',
                slotType: 'barrel',
                targetClasses: ['firearm'],
                atkBonus: 0,
                dmgBonus: 2,
                magCapDelta: -2,
                debuffNote: '-2 Max Magazine Capacity',
                badgeLabel: 'Siege Barrel (+2 Dmg / -2 Mag)'
            },
            summary: 'Barrel Slot (Firearm): +2 Damage; Debuff: -2 Max Magazine Capacity'
        },
        {
            match: ['ash-steel silencer shroud', 'silencer shroud'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'whisper_muzzle_shroud',
                slotType: 'barrel',
                targetClasses: ['firearm'],
                atkBonus: 0,
                dmgBonus: -1,
                isSilvered: true,
                silenced: true,
                debuffNote: '-1 Damage (baffled muzzle velocity)',
                badgeLabel: 'Silencer Shroud (Silent • Silvered / -1 Dmg)'
            },
            summary: 'Barrel Slot (Firearm): Silenced Gunfire & Silvered; Debuff: -1 Damage'
        },
        {
            match: ['clockwork rifled barrel', 'van richten\'s clockwork barrel', 'clockwork barrel'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'van_richten_barrel',
                slotType: 'barrel',
                targetClasses: ['firearm'],
                atkBonus: 0,
                dmgBonus: 1,
                magCapDelta: -1,
                isSilvered: true,
                isMagical: true,
                debuffNote: '-1 Max Magazine Capacity (heavy silver-rifled sleeve)',
                badgeLabel: 'Clockwork Barrel (+1 Dmg • Silvered / -1 Mag)'
            },
            summary: 'Barrel Slot (Firearm): +1 Dmg, Silvered & Magical; Debuff: -1 Max Mag'
        },
        {
            match: ['storm-coil arc barrel', 'storm-coil', 'arc barrel'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'storm_coil_barrel',
                slotType: 'barrel',
                targetClasses: ['firearm'],
                atkBonus: 0,
                dmgBonus: 0,
                extraDice: '1d4',
                extraType: 'Lightning',
                isMagical: true,
                stealthDisadv: true,
                debuffNote: 'Static Crack (Stealth Disadvantage)',
                badgeLabel: 'Storm-Coil Barrel (+1d4 Lightning • Magical / Loud)'
            },
            summary: 'Barrel Slot (Firearm): +1d4 Lightning & Magical; Debuff: Loud Static (Stealth Disadv)'
        },
        {
            match: ['consecrated dawn-forged rifled barrel', 'dawn-forged rifled barrel', 'dawn-forged barrel'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'dawnforged_rifled_barrel',
                slotType: 'barrel',
                targetClasses: ['firearm'],
                atkBonus: 0,
                dmgBonus: 0,
                magCapDelta: -1,
                extraDice: '1d6',
                extraType: 'Radiant',
                isSilvered: true,
                isMagical: true,
                stealthDisadv: true,
                debuffNote: '-1 Max Mag & Muzzle Flash (Stealth Disadvantage)',
                badgeLabel: 'Dawn-Forged Barrel (+1d6 Rad • Silvered / -1 Mag)'
            },
            summary: 'Barrel Slot (Endgame Firearm): +1d6 Radiant, Silvered & Magical; Debuff: -1 Mag & Flash'
        },

        // --- SLOT 1 MELEE: HILT / POMMEL (6 Choices — Handling, Speed, Initiative & Attack Accuracy ONLY!) ---
        {
            match: ['vistani suede counter-grip', 'suede counter-grip'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'duelist_feather_wrap',
                slotType: 'hilt',
                targetClasses: ['melee'],
                atkBonus: 1,
                dmgBonus: -1,
                debuffNote: '-1 Damage (light agile balance)',
                badgeLabel: 'Suede Grip (+1 Hit / -1 Dmg)'
            },
            summary: 'Hilt Slot (Melee): +1 Attack (Handling); Debuff: -1 Damage'
        },
        {
            match: ['quicksilver quick-draw pommel', 'quicksilver pommel', 'quick-draw pommel'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'quicksilver_quickdraw_pommel',
                slotType: 'hilt',
                targetClasses: ['melee'],
                atkBonus: 0,
                dmgBonus: -1,
                initBonus: 2,
                debuffNote: '-1 Damage (feather-light draw balance)',
                badgeLabel: 'Quicksilver Pommel (+2 Init / -1 Dmg)'
            },
            summary: 'Hilt Slot (Melee): +2 Initiative (Fast Draw); Debuff: -1 Damage'
        },
        {
            match: ['silver-runed hilt', 'hilt counterweight'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'silver_runed_pommel',
                slotType: 'hilt',
                targetClasses: ['melee'],
                atkBonus: 1,
                dmgBonus: 0,
                isSilvered: true,
                badgeLabel: 'Silvered Hilt (+1 Hit • Silvered)'
            },
            summary: 'Hilt Slot (Melee): +1 Attack & Silvered Handling'
        },
        {
            match: ['sunstone pommel', 'pommel gem'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'sun_ruby_pommel_stone',
                slotType: 'hilt',
                targetClasses: ['melee'],
                atkBonus: 1,
                dmgBonus: 0,
                initBonus: 1,
                stealthDisadv: true,
                debuffNote: '10-ft Golden Glow (Stealth Disadvantage)',
                badgeLabel: 'Sunstone Pommel (+1 Hit/+1 Init • 10-ft Light)'
            },
            summary: 'Hilt Slot (Melee): +1 Attack, +1 Initiative & 10-ft Light; Debuff: Stealth Disadv'
        },
        {
            match: ['blood-thorn barbed hilt', 'barbed hilt'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'vampiric_thorn_grip',
                slotType: 'hilt',
                targetClasses: ['melee'],
                atkBonus: 2,
                dmgBonus: 0,
                debuffNote: 'Self-Bite: lose 1 HP if attack rolls natural 1-3',
                badgeLabel: 'Blood-Thorn Hilt (+2 Hit / Bite on Nat 1-3)'
            },
            summary: 'Hilt Slot (Melee): +2 Attack (Blood Precision); Debuff: 1 HP bite on Nat 1-3'
        },
        {
            match: ['argynvost vanguard sovereign pommel', 'vanguard sovereign pommel', 'vanguard pommel'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'argynvost_vanguard_pommel',
                slotType: 'hilt',
                targetClasses: ['melee'],
                atkBonus: 2,
                dmgBonus: 0,
                initBonus: 2,
                acBonus: -1,
                isSilvered: true,
                debuffNote: '-1 AC (aggressive vanguard stance)',
                badgeLabel: 'Vanguard Pommel (+2 Hit/+2 Init • Silvered / -1 AC)'
            },
            summary: 'Hilt Slot (Endgame Melee): +2 Attack, +2 Init & Silvered; Debuff: -1 AC'
        },

        // --- SLOT 2 MELEE: EDGE / GUARD (10 Choices — Damage, Elemental Dice, AC & Penetration ONLY!) ---
        {
            match: ['heavy cleaver spine-weight', 'cleaver spine-weight', 'lead-core breaker pommel', 'breaker pommel'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'lead_breaker_pommel',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: -1,
                dmgBonus: 2,
                debuffNote: '-1 Attack (heavy forward momentum)',
                badgeLabel: 'Cleaver Spine (+2 Dmg / -1 Hit)'
            },
            summary: 'Edge/Guard Slot (Blade): +2 Damage; Debuff: -1 Attack'
        },
        {
            match: ['counterbalance edge-guard', 'honed counterbalance', 'edge-guard'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'serrated_bloodgroove_edge',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: 0,
                dmgBonus: 1,
                isMagical: true,
                badgeLabel: 'Honed Edge-Guard (+1 Dmg • Magical)'
            },
            summary: 'Edge/Guard Slot (Blade): +1 Damage & Magical'
        },
        {
            match: ['argynvost bastion crossguard', 'bastion crossguard'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'iron_bastion_crossguard',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: -1,
                dmgBonus: 0,
                acBonus: 1,
                debuffNote: '-1 Attack (heavy steel basket-guard)',
                badgeLabel: 'Bastion Guard (+1 AC / -1 Hit)'
            },
            summary: 'Edge/Guard Slot (Blade): +1 AC while equipped; Debuff: -1 Attack'
        },
        {
            match: ['barbed wolf-tooth edge spine', 'wolf-tooth edge spine', 'edge spine'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'jagged_hook_spine',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: -1,
                dmgBonus: 0,
                extraDice: '1d4',
                extraType: 'Piercing',
                debuffNote: '-1 Attack (snagging hooks)',
                badgeLabel: 'Wolf-Tooth Spine (+1d4 Prc / -1 Hit)'
            },
            summary: 'Edge/Guard Slot (Blade): +1d4 Piercing Damage; Debuff: -1 Attack'
        },
        {
            match: ['rime-etched balinok edge-fuller', 'balinok edge-fuller', 'edge-fuller'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'frostbite_silver_fuller',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: 0,
                dmgBonus: 0,
                extraDice: '1d4',
                extraType: 'Cold',
                isMagical: true,
                debuffNote: 'Brittle Chill: Nat 1 attack locks wrist (-1 AC until next turn)',
                badgeLabel: 'Rime Fuller (+1d4 Cold • Magical)'
            },
            summary: 'Edge/Guard Slot (Blade): +1d4 Cold & Magical; Debuff: Frost-lock on Nat 1'
        },
        {
            match: ['cinder-forged hearthguard', 'hearthguard'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'ashen_cinder_guard',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: 0,
                dmgBonus: 0,
                extraDice: '1d4',
                extraType: 'Fire',
                isMagical: true,
                stealthDisadv: true,
                debuffNote: 'Ember Glow (10-ft light • Stealth Disadvantage)',
                badgeLabel: 'Cinder Guard (+1d4 Fire • Magical / Glows)'
            },
            summary: 'Edge/Guard Slot (Blade): +1d4 Fire & Magical; Debuff: Glowing Stealth Disadv'
        },
        {
            match: ['argynvost frostfire dragon-wing guard', 'frostfire dragon-wing', 'dragon-wing guard'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'silver_dragon_crossguard',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: 0,
                dmgBonus: 0,
                acBonus: 1,
                extraDice: '1d4',
                extraType: 'Radiant',
                isSilvered: true,
                isMagical: true,
                initBonus: -1,
                debuffNote: '-1 Initiative (ornate silver dragon-wing weight)',
                badgeLabel: 'Dragon-Wing Guard (+1 AC +1d4 Rad • Silvered / -1 Init)'
            },
            summary: 'Edge/Guard Slot (Blade): +1 AC, +1d4 Radiant & Silvered; Debuff: -1 Init'
        },
        {
            match: ['mourning-iron soul-serrated edge', 'soul-serrated edge', 'mourning-iron'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'grave_marrow_edge',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: 0,
                dmgBonus: 0,
                extraDice: '1d6',
                extraType: 'Necrotic',
                isMagical: true,
                saveBonus: -1,
                debuffNote: '-1 to All Saving Throws (grave chill curse)',
                badgeLabel: 'Soul-Serrated Edge (+1d6 Nec / -1 Saves)'
            },
            summary: 'Edge/Guard Slot (Blade): +1d6 Necrotic & Magical; Debuff: -1 All Saves'
        },
        {
            match: ['amber temple eclipse-rune crossguard', 'eclipse-rune crossguard', 'eclipse-rune'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'amber_eclipse_guard',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: 0,
                dmgBonus: 2,
                extraDice: '1d6',
                extraType: 'Force',
                isMagical: true,
                acBonus: -1,
                debuffNote: '-1 AC while wielding (dark amber drains wards)',
                badgeLabel: 'Eclipse Guard (+2 Dmg +1d6 Force / -1 AC)'
            },
            summary: 'Edge/Guard Slot (Endgame Blade): +2 Dmg & +1d6 Force; Debuff: -1 AC'
        },
        {
            match: ['consecrated dawn-glass edge rail', 'dawn-glass edge rail', 'dawn-glass'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'dawnshard_blade_rail',
                slotType: 'guard',
                targetClasses: ['slashing_piercing'],
                atkBonus: 0,
                dmgBonus: 1,
                extraDice: '1d6',
                extraType: 'Radiant',
                isSilvered: true,
                isMagical: true,
                stealthDisadv: true,
                debuffNote: 'Blazing Beacon (20-ft Bright Light • Stealth Disadvantage)',
                badgeLabel: 'Dawn-Glass Rail (+1 Dmg +1d6 Rad • Silvered / Bright)'
            },
            summary: 'Edge/Guard Slot (Endgame Blade): +1 Dmg, +1d6 Rad & Silvered; Debuff: Bright Light'
        },

        // --- SLOT 1 CASTER: ARCANE CORE / CROWN (7 Choices — Act II-IV Spell DC/Atk & Elemental Cores!) ---
        {
            match: ['amber-inlaid focusing collar', 'focusing collar'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'amber_focus_collar',
                slotType: 'crown',
                slotTypes: ['crown', 'hilt'],
                targetClasses: ['caster_weapon'],
                atkBonus: 1,
                dmgBonus: 0,
                spellAtkBonus: 1,
                badgeLabel: 'Amber Collar (+1 Spell Atk / +1 Wpn Hit)'
            },
            summary: 'Arcane Core/Crown Slot (Staff/Dagger): +1 Spell Attack & +1 Weapon Hit'
        },
        {
            match: ['cracked chaos-quartz core', 'cracked chaos-quartz staff crown', 'chaos-quartz'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'volatile_wild_prism',
                slotType: 'crown',
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: 0,
                spellAtkBonus: 1,
                extraDice: '1d4',
                extraType: 'Force',
                acBonus: -1,
                debuffNote: '-1 AC while equipped (unstable wild arcana)',
                badgeLabel: 'Chaos Core (+1 Spell Atk +1d4 Force / -1 AC)'
            },
            summary: 'Arcane Core Slot (Staff): +1 Spell Atk & +1d4 Force; Debuff: -1 AC'
        },
        {
            match: ['storm-glass fulgurite core', 'storm-glass fulgurite staff core', 'fulgurite'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'lightning_fulgurite_core',
                slotType: 'crown',
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: 0,
                spellAtkBonus: 1,
                extraDice: '1d4',
                extraType: 'Lightning',
                stealthDisadv: true,
                debuffNote: 'Static Hum (Stealth Disadvantage)',
                badgeLabel: 'Fulgurite Core (+1 Spell Atk +1d4 Lightn / Loud)'
            },
            summary: 'Arcane Core Slot (Staff): +1 Spell Atk & +1d4 Lightning; Debuff: Stealth Disadv'
        },
        {
            match: ['balinok frostveil resonator crown', 'frostveil resonator', 'frostveil'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'frostveil_crystal_crown',
                slotType: 'crown',
                targetClasses: ['caster_weapon'],
                atkBonus: -1,
                dmgBonus: 0,
                spellDcBonus: 1,
                extraDice: '1d4',
                extraType: 'Cold',
                debuffNote: '-1 Weapon Attack (numbing frost aura)',
                badgeLabel: 'Frostveil Crown (+1 Spell DC +1d4 Cold / -1 Wpn Hit)'
            },
            summary: 'Arcane Core/Crown Slot (Staff): +1 Spell Save DC & +1d4 Cold; Debuff: -1 Wpn Hit'
        },
        {
            match: ['cinder-heart phoenix core', 'cinder-heart', 'phoenix core'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'cinder_phoenix_core',
                slotType: 'crown',
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: 0,
                spellAtkBonus: 1,
                extraDice: '1d6',
                extraType: 'Fire',
                stealthDisadv: true,
                debuffNote: '10-ft Ember Glow (Stealth Disadvantage)',
                badgeLabel: 'Phoenix Core (+1 Spell Atk +1d6 Fire / Glows)'
            },
            summary: 'Arcane Core Slot (Staff): +1 Spell Atk & +1d6 Fire; Debuff: Glowing Stealth Disadv'
        },
        {
            match: ['crimson bloodmoon conduit crown', 'bloodmoon conduit', 'bloodmoon'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'bloodmoon_ruby_crown',
                slotType: 'crown',
                slotTypes: ['crown', 'hilt'],
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: 0,
                spellDcBonus: 1,
                spellAtkBonus: 1,
                extraDice: '1d4',
                extraType: 'Necrotic',
                acBonus: -1,
                debuffNote: '-1 AC while equipped (blood tithe siphons wards)',
                badgeLabel: 'Bloodmoon Crown (+1 DC/+1 Spell +1d4 Nec / -1 AC)'
            },
            summary: 'Arcane Core/Crown Slot (Staff/Dagger): +1 Spell DC/Atk & +1d4 Nec; Debuff: -1 AC'
        },
        {
            match: ['amber temple sovereign halo core', 'amber temple sovereign halo crown', 'sovereign halo'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'amber_sovereign_crown',
                slotType: 'crown',
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: 0,
                spellDcBonus: 2,
                spellAtkBonus: 1,
                extraDice: '1d6',
                extraType: 'Force',
                acBonus: -2,
                debuffNote: '-2 AC while equipped (glass-cannon arcane overcharge)',
                badgeLabel: 'Sovereign Halo (+2 DC/+1 Spell +1d6 Force / -2 AC)'
            },
            summary: 'Arcane Core Slot (Endgame Staff): +2 Spell DC, +1 Spell Atk & +1d6 Force; Debuff: -2 AC'
        },

        // --- SLOT 2 CASTER: SHAFT GRIP / WARDING WRAP (6 Choices — Concentration, Saves, AC, Init & Sight ONLY!) ---
        {
            match: ['weighted brass stage-cane ferrule', 'weighted brass stage-cane core', 'brass stage-cane', 'cane ferrule', 'cane core'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'ironwood_brass_core',
                slotType: 'grip',
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: 2,
                isSilvered: true,
                stealthDisadv: true,
                debuffNote: 'Stealth Disadvantage (audible brass rattle)',
                badgeLabel: 'Brass Ferrule (+2 Melee Dmg • Silvered / Loud)'
            },
            summary: 'Shaft Grip Slot (Staff): +2 Melee Self-Defense Dmg & Silvered; Debuff: Stealth Disadv'
        },
        {
            match: ['warding silk grip wrap', 'warding silk grip', 'silk grip wrap'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'warding_silk_grip',
                slotType: 'grip',
                slotTypes: ['grip', 'hilt'],
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: 0,
                saveBonus: 1,
                badgeLabel: 'Warding Grip (+1 All Saves / Conc)'
            },
            summary: 'Shaft Grip Slot (Staff/Dagger): +1 to Saving Throws (incl. Concentration)'
        },
        {
            match: ['vistani tarokka star-prism grip-charm', 'vistani tarokka star-prism finial', 'star-prism'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'starlight_tarokka_finial',
                slotType: 'grip',
                slotTypes: ['grip', 'hilt'],
                targetClasses: ['caster_weapon'],
                atkBonus: -1,
                dmgBonus: 0,
                initBonus: 2,
                debuffNote: '-1 Melee Attack (delicate orbiting brass rings)',
                badgeLabel: 'Star-Prism Charm (+2 Init / -1 Melee)'
            },
            summary: 'Shaft Grip Slot (Staff/Dagger): +2 Initiative; Debuff: -1 Melee Attack'
        },
        {
            match: ['sanctified raven-feather concentration wrap', 'raven-feather concentration', 'concentration wrap'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'raven_conc_wrap',
                slotType: 'grip',
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: 0,
                saveBonus: 2,
                initBonus: -1,
                debuffNote: '-1 Initiative (calming trance grip)',
                badgeLabel: 'Raven-Feather Wrap (+2 Saves & Conc / -1 Init)'
            },
            summary: 'Shaft Grip Slot (Staff): +2 Saving Throws & Concentration; Debuff: -1 Init'
        },
        {
            match: ['argynvost silver-soul resonance wrap', 'argynvost silver-soul resonance core', 'silver-soul'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'silver_dragon_heartcore',
                slotType: 'grip',
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: 0,
                acBonus: 1,
                saveBonus: 1,
                isSilvered: true,
                initBonus: -1,
                debuffNote: '-1 Initiative (heavy silver-dragon resonance wrap)',
                badgeLabel: 'Silver-Soul Wrap (+1 AC/+1 Saves • Silvered / -1 Init)'
            },
            summary: 'Shaft Grip Slot (Staff): +1 AC, +1 All Saves & Silvered; Debuff: -1 Init'
        },
        {
            match: ['svalich mist-heart warding grip', 'svalich mist-heart hollow core', 'mist-heart'],
            category: 'gear',
            slots: [],
            attachMeta: {
                modKey: 'fey_mistweave_core',
                slotType: 'grip',
                targetClasses: ['caster_weapon'],
                atkBonus: 0,
                dmgBonus: -2,
                acBonus: 1,
                saveBonus: 2,
                mistSight: true,
                debuffNote: '-2 Melee Damage (delicate mist-woven glass wrap)',
                badgeLabel: 'Mist-Heart Grip (+1 AC/+2 Saves • Mist Sight / -2 Dmg)'
            },
            summary: 'Shaft Grip Slot (Endgame Staff): +1 AC, +2 Saves/Conc & Mist Sight; Debuff: -2 Melee Dmg'
        },

        // --- WEAPONS & SHIELDS ---
        {
            match: ['+2 heraldic shield', 'heraldic shield'],
            category: 'weapon',
            slots: ['offHand'],
            reqArmor: 'shield',
            acBonus: 4,
            initBonus: 2,
            isShield: true,
            setId: 'silver_vanguard',
            summary: '+4 AC • +2 Init (Shield) • [🐉 Silver Vanguard Set]'
        },
        {
            match: ['sentinel shield'],
            category: 'weapon',
            slots: ['offHand'],
            reqArmor: 'shield',
            acBonus: 2,
            isShield: true,
            skillAdv: ['Initiative', 'Perception'],
            summary: '+2 AC • Adv on Initiative & Perception (Shield)'
        },
        {
            match: ['shield'],
            category: 'weapon',
            slots: ['offHand'],
            reqArmor: 'shield',
            acBonus: 2,
            isShield: true,
            summary: '+2 AC (Off-Hand Shield)'
        },
        {
            match: ['luck blade'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'martial',
            hands: 1,
            versatile: true,
            attune: true,
            saveBonus: 1,
            quickBelt: true,
            weaponStats: { autoScale: true, abilityMode: 'finesse', magicBonus: 1, dmgDice: '1d8', versatileDice: '1d10', dmgType: 'Slashing', mastery: 'Sap' },
            multiActions: [
                { label: '🍀 Luck Re-Roll (1/LR)', maxCharges: 1, recharge: 'long', type: 'magicPower', actionCost: 'none', effect: 'Re-roll any failed Attack Roll, Ability Check, or Saving Throw!' },
                { label: '🌠 Cast WISH (1 Chg)', maxCharges: 1, recharge: 'never', type: 'itemSpell', spellName: 'Wish', spellLevel: 9, spellKind: 'utility', actionCost: 'action', effect: 'Reshape reality, duplicate any 8th-level or lower spell, or break a Dark Gift pact!' }
            ],
            summary: '+1 Longsword • +1 All Saves • 1/LR Luck Reroll • 1x Wish (Attune)'
        },
        {
            match: ['rahadin\'s poisoned darts', 'poisoned darts'],
            category: 'weapon',
            slots: ['ranged', 'offHand', 'mainHand'],
            reqWeapon: 'simple',
            hands: 1,
            weaponStats: { autoScale: true, abilityMode: 'finesse', magicBonus: 0, dmgDice: '1d4', dmgType: 'Piercing', extraDice: '1d4', extraType: 'Poison', mastery: 'Vex' },
            summary: 'Thrown 20/60 Finesse • 1d4 Piercing + 1d4 Poison • Vex'
        },
        {
            match: ['silvered greatsword'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'martial',
            hands: 2,
            summary: '2H Heavy • 2d6 Silvered • Graze'
        },
        {
            match: ['ancestral greatsword', 'vladimir', 'greatsword'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'martial',
            hands: 2,
            weaponTag: 'greatsword',
            summary: '2H Heavy • 2d6+STR • Graze'
        },
        {
            match: ['ismark\'s silvered longsword', 'silvered longsword'],
            category: 'weapon',
            slots: ['mainHand', 'offHand'],
            reqWeapon: 'martial',
            hands: 1,
            versatile: true,
            weaponTag: 'silvered_longsword',
            summary: 'Versatile 1d8/1d10 • Silvered • Sap'
        },
        {
            match: ['sunsword'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'martial',
            hands: 1,
            versatile: true,
            attune: true,
            summary: '+2 Radiant Sun Blade • True Sunlight (Attune)'
        },
        {
            match: ['blood spear of kavan', 'blood spear'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'simple',
            hands: 1,
            versatile: true,
            attune: true,
            summary: '+2 Spear • +2d6 Temp HP on Kill (Attune)'
        },
        {
            match: ['battleaxe', 'treebane'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'martial',
            hands: 1,
            versatile: true,
            summary: 'Versatile 1d8/1d10 • Topple'
        },
        {
            match: ['silvered handaxe', '+1 throwing handaxe', 'throwing handaxe'],
            category: 'weapon',
            slots: ['mainHand', 'offHand'],
            reqWeapon: 'simple',
            hands: 1,
            summary: '1H Light • Thrown 20/60 • Vex'
        },
        {
            match: ['handaxe'],
            category: 'weapon',
            slots: ['mainHand', 'offHand'],
            reqWeapon: 'simple',
            hands: 1,
            weaponTag: 'handaxe',
            summary: '1H Light / Thrown 20/60 • Vex'
        },
        {
            match: ['kolyan\'s silvered heirloom dagger', 'silvered heirloom dagger'],
            category: 'weapon',
            slots: ['mainHand', 'offHand', 'legSheath'],
            reqWeapon: 'simple',
            hands: 1,
            weaponTag: 'kolyan_dagger',
            isLegDagger: true,
            summary: '1H Silvered 1d4+DEX • 3 Red Gems'
        },
        {
            match: ['baal verzi', 'mirror dagger'],
            category: 'weapon',
            slots: ['mainHand', 'offHand', 'legSheath'],
            reqWeapon: 'simple',
            hands: 1,
            isLegDagger: true,
            summary: '+1 Finesse Light Dagger • 1d4+1'
        },
        {
            match: ['trench knife', 'stiletto'],
            category: 'weapon',
            slots: ['legSheath', 'offHand', 'mainHand'],
            reqWeapon: 'simple',
            hands: 1,
            weaponTag: 'knife',
            isLegDagger: true,
            summary: '1H Finesse Light 1d4+DEX • Nick'
        },
        {
            match: ['volenta\'s bone-spiked', 'returning dagger'],
            category: 'weapon',
            slots: ['mainHand', 'offHand', 'legSheath'],
            reqWeapon: 'simple',
            hands: 1,
            isLegDagger: true,
            weaponStats: { autoScale: true, abilityMode: 'finesse', magicBonus: 1, dmgDice: '1d4', dmgType: 'Piercing', mastery: 'Nick' },
            summary: '+1 Returning Bone Dagger • Thrown 20/60 • Nick'
        },
        {
            match: ['dagger'],
            category: 'weapon',
            slots: ['mainHand', 'offHand', 'legSheath'],
            reqWeapon: 'simple',
            hands: 1,
            weaponTag: 'dagger',
            isLegDagger: true,
            summary: '1H Finesse Light / Thrown 20/60'
        },
        {
            match: ['staff of power'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'simple',
            hands: 1,
            versatile: true,
            acBonus: 2,
            saveBonus: 2,
            spellAtkBonus: 2,
            attune: true,
            quickBelt: true,
            chargePool: { max: 20, recharge: 'long', rechargeDice: '2d8+4' },
            multiActions: [
                { label: '✨ Magic Missile (1 Chg)', cost: 1, type: 'itemSpell', spellId: 'magic_missile', actionCost: 'action' },
                { label: '🔥 Fireball 10d6 (5 Chg)', cost: 5, type: 'itemSpell', spellName: 'Fireball (5th-Lvl)', spellLevel: 5, spellKind: 'dmg', spellDice: '10d6', spellDmgType: 'Fire', spellSave: 'DEX Save (half)', spellRange: '150 ft (20-ft sphere)', actionCost: 'action', effect: 'Upcast 5th-level Fireball dealing 10d6 Fire damage!' },
                { label: '⚡ Lightning 10d6 (5 Chg)', cost: 5, type: 'itemSpell', spellName: 'Lightning Bolt (5th-Lvl)', spellLevel: 5, spellKind: 'dmg', spellDice: '10d6', spellDmgType: 'Lightning', spellSave: 'DEX Save (half)', spellRange: '100-ft line', actionCost: 'action', effect: 'Upcast 5th-level Lightning Bolt dealing 10d6 Lightning damage!' },
                { label: '🛡️ Wall of Force (5 Chg)', cost: 5, type: 'itemSpell', spellName: 'Wall of Force', spellLevel: 5, spellKind: 'utility', spellConc: true, spellRange: '120 ft', actionCost: 'action', effect: 'Conjure an invisible, indestructible force wall or dome (10 min Conc.)!' }
            ],
            summary: '+2 AC/Saves/Spell Atk • 20 Chg Apex Staff (Attune)'
        },
        {
            match: ['staff of frost'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'simple',
            hands: 1,
            versatile: true,
            resistance: 'Cold',
            attune: true,
            quickBelt: true,
            chargePool: { max: 10, recharge: 'long', rechargeDice: '1d6+4' },
            multiActions: [
                { label: '🌫️ Fog Cloud (1 Chg)', cost: 1, type: 'itemSpell', spellName: 'Fog Cloud', spellLevel: 1, spellKind: 'utility', spellConc: true, spellRange: '120 ft (20-ft sphere)', actionCost: 'action', effect: 'Heavily obscures a 20-ft sphere in dense freezing mist!' },
                { label: '❄️ Ice Storm (4 Chg)', cost: 4, type: 'itemSpell', spellName: 'Ice Storm', spellLevel: 4, spellKind: 'dmg', spellDice: '4d6', spellDmgType: 'Cold (+2d8 Bludg)', spellSave: 'DEX Save (half)', spellRange: '300 ft (20-ft cyl)', actionCost: 'action', effect: 'Hailstorm deals 2d8 Bludgeoning + 4d6 Cold and creates difficult terrain!' },
                { label: '🧊 Cone of Cold 8d8 (5 Chg)', cost: 5, type: 'itemSpell', spellName: 'Cone of Cold', spellLevel: 5, spellKind: 'dmg', spellDice: '8d8', spellDmgType: 'Cold', spellSave: 'CON Save (half)', spellRange: '60-ft cone', actionCost: 'action', effect: '60-ft blast of arctic cold dealing 8d8 Cold damage!' }
            ],
            summary: 'Cold Resist • 10 Chg Ice Spells (Attune)'
        },
        {
            match: ['silver-capped quarterstaff', 'silvered quarterstaff'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'simple',
            hands: 1,
            versatile: true,
            summary: 'Versatile 1d6/1d8 Silvered • Topple'
        },
        {
            match: ['quarterstaff', 'magician\'s cane', 'gulthias staff'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'simple',
            hands: 1,
            versatile: true,
            weaponTag: 'staff',
            summary: 'Versatile 1d6/1d8 • Arcane Focus'
        },
        {
            match: ['lament'],
            category: 'weapon',
            slots: ['ranged'],
            reqWeapon: 'firearm',
            ammoKind: 'firearm',
            hands: 2,
            weaponTag: 'lament',
            stance: 'lament',
            summary: '2H Heavy Rifle • 1d12+4 • 80/240ft (Ranged)'
        },
        {
            match: ['"mercy"', 'mercy (main', 'mercy revolver'],
            category: 'weapon',
            slots: ['mainHand', 'offHand'],
            reqWeapon: 'firearm',
            ammoKind: 'firearm',
            hands: 1,
            weaponTag: 'mercy',
            stance: 'revolvers',
            summary: '1H Six-Shooter • 1d6+4 • 6-Cyl'
        },
        {
            match: ['"less"', 'less (off', 'less revolver'],
            category: 'weapon',
            slots: ['offHand', 'mainHand'],
            reqWeapon: 'firearm',
            ammoKind: 'firearm',
            hands: 1,
            weaponTag: 'less',
            stance: 'revolvers',
            summary: '1H Six-Shooter • 1d6 • 6-Cyl'
        },
        {
            match: ['twin revolvers'],
            category: 'weapon',
            slots: ['mainHand'],
            reqWeapon: 'firearm',
            ammoKind: 'firearm',
            hands: 2,
            weaponTag: 'revolvers',
            stance: 'revolvers',
            summary: 'Twin Six-Shooters • 1d6+4 / 1d6'
        },
        {
            match: ['hand crossbow'],
            category: 'weapon',
            slots: ['mainHand', 'offHand', 'ranged'],
            reqWeapon: 'martial',
            ammoKind: 'crossbow',
            hands: 1,
            summary: '1H Light Ranged 30/120ft • 1d6 • Vex'
        },
        {
            match: ['heavy crossbow'],
            category: 'weapon',
            slots: ['ranged'],
            reqWeapon: 'martial',
            ammoKind: 'crossbow',
            hands: 2,
            summary: '2H Heavy Crossbow 100/400ft • 1d10 • Push'
        },
        {
            match: ['father donovich\'s crossbow', 'donovich\'s crossbow', 'old crossbow'],
            category: 'weapon',
            slots: ['ranged'],
            reqWeapon: 'simple',
            ammoKind: 'crossbow',
            hands: 2,
            summary: '2H Old Light Crossbow 80/320ft • 1d8 Piercing • Slow'
        },
        {
            match: ['light crossbow', 'crossbow'],
            category: 'weapon',
            slots: ['ranged'],
            reqWeapon: 'simple',
            ammoKind: 'crossbow',
            hands: 2,
            summary: '2H Light Crossbow 80/320ft • 1d8 • Slow'
        },
        {
            match: ['longbow'],
            category: 'weapon',
            slots: ['ranged'],
            reqWeapon: 'martial',
            ammoKind: 'bow',
            hands: 2,
            summary: '2H Heavy Longbow 150/600ft • 1d8 • Slow'
        },
        {
            match: ['shortbow', /\bbow\b/],
            category: 'weapon',
            slots: ['ranged'],
            reqWeapon: 'simple',
            ammoKind: 'bow',
            hands: 2,
            summary: '2H Shortbow 80/320ft • 1d6 • Vex'
        },
        {
            match: ['musket', 'pistol', 'rifle', 'revolver', 'pepperbox', 'blunderbuss', 'flintlock'],
            category: 'weapon',
            slots: ['ranged', 'mainHand', 'offHand'],
            reqWeapon: 'firearm',
            ammoKind: 'firearm',
            hands: 1,
            summary: 'Firearm Ranged Weapon'
        },
        {
            match: [/\bsling\b/],
            category: 'weapon',
            slots: ['mainHand', 'ranged'],
            reqWeapon: 'simple',
            ammoKind: 'firearm',
            hands: 1,
            summary: '1H Sling 30/120ft • 1d4 Bludgeoning'
        },
        {
            match: ['wand of', 'rod of'],
            category: 'weapon',
            slots: ['mainHand', 'offHand'],
            reqWeapon: 'simple',
            hands: 1,
            summary: 'Arcane Wand / Focus'
        },
        {
            match: ['rapier', 'longsword', 'shortsword', 'scimitar'],
            category: 'weapon',
            slots: ['mainHand', 'offHand'],
            reqWeapon: 'martial',
            hands: 1,
            summary: 'Martial Melee Weapon'
        },
        {
            match: ['mace', 'thighbone', 'spear', /\bfan\b/],
            category: 'weapon',
            slots: ['mainHand', 'offHand'],
            reqWeapon: 'simple',
            hands: 1,
            summary: 'Simple Melee Weapon'
        },

        // --- PHYSICAL CRAFTING RECIPE WRITINGS (Checked before reagents/consumables so titles never collide!) ---
        {
            match: ['apothecary\'s stained distillation folio', 'distillation folio'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_greater_healing', label: 'Study Recipe' },
            summary: 'Crafting Formula: Potion of Greater Healing (GREATER-HEAL)'
        },
        {
            match: ['morninglord sacristan prayer rubric', 'prayer rubric'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_holy_water', label: 'Study Recipe' },
            summary: 'Crafting Formula: Morninglord Holy Water (MORNINGLORD)'
        },
        {
            match: ['wolfbane & marsh-herb herbalist treatise', 'herbalist treatise'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_antitoxin', label: 'Study Recipe' },
            summary: 'Crafting Formula: Barovian Antitoxin Tonic (WOLFBANE)'
        },
        {
            match: ['silver-suspend foundry ledger', 'foundry ledger'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_silver_oil', label: 'Study Recipe' },
            summary: 'Crafting Formula: Liquid Silver Vial (SILVER-COAT)'
        },
        {
            match: ['charred brimstone ignition slate', 'ignition slate'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_incendiary_vial', label: 'Study Recipe' },
            summary: 'Crafting Formula: Incendiary Oil Vial (INCENDIARY-VIAL)'
        },
        {
            match: ['volatile oil & sulfur mixing chart', 'mixing chart'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_fire_flask', label: 'Study Recipe' },
            summary: 'Crafting Formula: Alchemist\'s Fire Flask (BRIMSTONE)'
        },
        {
            match: ['scout shadow-pellet scrap', 'shadow-pellet scrap'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_smoke_bomb', label: 'Study Recipe' },
            summary: 'Crafting Formula: Ash-Cloud Smoke Bomb (ASH-CLOUD)'
        },
        {
            match: ['silver-flash powder diagram', 'powder diagram'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_phosphor_bomb', label: 'Study Recipe' },
            summary: 'Crafting Formula: Phosphor Flash-Bomb (PHOSPHOR)'
        },
        {
            match: ['pitch-ward stitch pattern', 'stitch pattern'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_camp_kit', label: 'Study Recipe' },
            summary: 'Crafting Formula: Mist-Ward Camp Kit (MIST-CAMP)'
        },
        {
            match: ['carved bog-witch runestone', 'bog-witch runestone'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_witch_iron_vial', label: 'Study Recipe' },
            summary: 'Rare Formula: Witch-Iron Oil Vial (WITCH-IRON)'
        },
        {
            match: ['moonpetal infusion vellum', 'infusion vellum'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_superior_healing', label: 'Study Recipe' },
            summary: 'Rare Formula: Potion of Superior Healing (MOONPETAL)'
        },
        {
            match: ['silver dragon consecration scroll', 'consecration scroll'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_vampire_ward', label: 'Study Recipe' },
            summary: 'Rare Formula: Sun-Ash Vial (SUN-ASH)'
        },
        {
            match: ['amber temple heartstone wall-rubbing', 'heartstone wall-rubbing'],
            category: 'quest',
            slots: [],
            useAction: { type: 'learnRecipe', recipeId: 'craft_elixir_of_health', label: 'Study Recipe' },
            summary: 'Legendary Formula: Elixir of Health (HEART-ELIXIR)'
        },

        // --- CONSUMABLES & CRAFTING & QUEST ---
        {
            match: ['medicinal herb'],
            category: 'crafting',
            slots: [],
            summary: 'Crafting Reagent (2x = Potion, 1x = Bandage)'
        },
        {
            match: ['shard of the heart of sorrow', 'sorrow-crystal core', 'sorrow shard', 'heart of sorrow', 'alchemical catalyst', 'catalyst', 'silver dust', 'wolfbane', 'sulfur', 'brimstone', 'pine pitch', 'pitch oil', 'lamp oil', 'moonpetal', 'charcoal', 'vampire ash', 'wolf fang', 'linen wrap', 'treated pelt', 'dire-pelt', 'waxed canvas'],
            category: 'crafting',
            slots: [],
            summary: 'Barovian Crafting Material / Relic Reagent'
        },
        {
            match: ['potion of greater healing'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 4, sides: 4, bonus: 4, verb: 'Drank', label: 'Greater Potion (4d4+4)' },
            summary: 'Heal 4d4+4 HP (Bonus Action • Caps at Max HP)'
        },
        {
            match: ['potion of superior healing'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 8, sides: 4, bonus: 8, verb: 'Drank', label: 'Superior Potion (8d4+8)' },
            summary: 'Heal 8d4+8 HP (Bonus Action • Caps at Max HP)'
        },
        {
            match: ['potion of false vitality', 'false vitality'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'tempHp', dice: 1, sides: 6, bonus: 4, verb: 'Drank', duration: '1 hour', label: 'False Vitality (+1d6+4 Temp)' },
            summary: 'Grant 1d6+4 Temp HP for 1 hr (Bonus Action • Non-Stacking)'
        },
        {
            match: ['vistani stag-blood tonic', 'stag-blood tonic', 'stag blood tonic'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'tempHp', dice: 2, sides: 6, bonus: 4, verb: 'Drank', duration: '1 hour', extraNote: 'Advantage on your next STR or CON Saving Throw within 1 hour!', label: 'Stag-Blood (+2d6+4 Temp)' },
            summary: 'Grant 2d6+4 Temp HP (1 hr) + Adv next STR/CON Save (Bonus Action)'
        },
        {
            match: ["morninglord's overflow elixir", 'morninglord overflow elixir', 'overflow elixir'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'overheal', dice: 2, sides: 6, bonus: 2, verb: 'Drank', duration: '1 hour', label: 'Overflow Elixir (2d6+2➔Temp)' },
            summary: 'Heal 2d6+2 HP; excess over Max HP converts to Temp HP for 1 hr (Bonus Action)'
        },
        {
            match: ['sun-spun aegis draught', 'sun spun aegis draught', 'aegis draught'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'overheal', dice: 4, sides: 4, bonus: 4, verb: 'Drank', duration: '1 hour', label: 'Aegis Draught (4d4+4➔Temp)' },
            summary: 'Heal 4d4+4 HP; excess over Max HP converts to Temp HP for 1 hr (Bonus Action)'
        },
        {
            match: ['potion of healing', 'health potion'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 2, sides: 6, bonus: 1, verb: 'Drank', label: 'Potion (2d6+1)' },
            summary: 'Heal 2d6+1 HP (Bonus Action • Caps at Max HP)'
        },
        {
            match: ['bandage'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 1, sides: 6, bonus: 1, verb: 'Applied', actionCost: 'action', label: 'Bandage (1d6+1)' },
            summary: 'Heal 1d6+1 HP (Action • Caps at Max HP)'
        },
        {
            match: ['croissant'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 1, sides: 4, bonus: 0, verb: 'Ate', actionCost: 'action', label: 'Croissant (1d4)' },
            summary: 'Eat (Action): Heal 1d4 HP (Caps at Max HP)'
        },
        {
            match: ['spiced roast mutton', 'roast mutton'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'overheal', dice: 1, sides: 6, bonus: 1, verb: 'Ate', actionCost: 'action', duration: '1 hour', label: 'Roast Mutton (1d6+1➔Temp)' },
            summary: 'Eat (Action): Heal 1d6+1 HP; excess ➔ Temp HP (1 hr)'
        },
        {
            match: [/\bapples?\b/],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 1, sides: 4, bonus: 1, verb: 'Ate', actionCost: 'action', label: 'Apple (1d4+1)' },
            summary: 'Eat (Action): Heal 1d4+1 HP (Caps at Max HP)'
        },
        {
            match: ['goodberr'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 0, sides: 1, bonus: 1, verb: 'Ate', actionCost: 'action', label: 'Goodberry (+1 HP)', extraNote: 'Provides full nourishment for 1 day.' },
            summary: 'Eat (Action): Restore 1 HP & full day nourishment'
        },
        {
            match: ['holy water', 'blessed by the morninglord', 'morninglord spring water'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'holyWater', label: 'Holy Water (2d6 Rad)' },
            summary: '2d6 Radiant & Halts Vampire Regen'
        },
        {
            match: ['pure spring water', 'mountain spring water'],
            category: 'crafting',
            slots: [],
            summary: 'Foraged Crafting Reagent (Spring Water)'
        },
        {
            match: ['elixir of health', 'elixir of life'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Administered', label: 'Elixir of Health (Legendary)', effect: 'Revives creature dead within 1 minute at 50% Max HP, knits severed limbs, & imposes -2 penalty to attacks, saves & checks until Long Rest!' },
            summary: 'Legendary Revival (50% HP, -2 till Long Rest)'
        },
        {
            match: ['antitoxin'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Drank', label: 'Antitoxin (1 hr)', effect: 'Advantage on Saving Throws against Poison for 1 full hour!' },
            summary: 'Adv vs Poison Saves (1 hr)'
        },
        {
            match: ['witch-iron oil', 'witch-iron vial', 'bog-witch hex', 'witch power vial'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            ammoMeta: { ammoId: 'plus1', ammoKind: 'coating', isCoating: true, coatingFullMag: true, coatingRounds: 10 },
            coatMelee: {
                id: 'plus1',
                label: 'Witch-Iron (+1 Hit/Dmg)',
                atkBonus: 1,
                dmgBonus: 1,
                isSilvered: false,
                isMagical: true,
                targetClasses: ['melee'],
                duration: '1 Hour',
                singleHit: false
            },
            summary: 'Bonus Action: Coat Melee Blade (+1/+1) or Full Magazine'
        },
        {
            match: ['incendiary oil vial', 'brimstone spark-oil', 'incendiary vial'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            ammoMeta: { ammoId: 'incendiary', ammoKind: 'coating', isCoating: true, coatingFullMag: true, coatingRounds: 10 },
            coatMelee: {
                id: 'incendiary',
                label: 'Incendiary (+1d4 Fire)',
                extraDice: '1d4',
                extraType: 'Fire',
                targetClasses: ['melee'],
                duration: '10 Min',
                singleHit: false
            },
            summary: 'Bonus Action: Coat Melee Weapon or Full Magazine (+1d4 Fire)'
        },
        {
            match: ['liquid silver'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            ammoMeta: { ammoId: 'silvered', ammoKind: 'coating', isCoating: true, coatingFullMag: true, coatingRounds: 10 },
            coatMelee: {
                id: 'silvered',
                label: 'Liquid Silver (Silvered)',
                isSilvered: true,
                targetClasses: ['melee'],
                duration: '1 Hour',
                singleHit: false
            },
            summary: 'Bonus Action: Coat Melee Weapon or Full Magazine (Silvered)'
        },
        {
            match: ['sun-ash'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            ammoMeta: { ammoId: 'sun_ash', ammoKind: 'coating', isCoating: true, coatingRounds: 6 },
            coatMelee: {
                id: 'sun_ash',
                label: 'Sun-Ash (+1d4 Radiant)',
                extraDice: '1d4',
                extraType: 'Radiant',
                targetClasses: ['melee'],
                duration: '10 Min',
                singleHit: false
            },
            summary: 'Bonus Action: Coat Melee Weapon or 6 Rounds (+1d4 Radiant)'
        },
        {
            match: ['oil of sharpness'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            ammoMeta: { ammoId: 'sharpness', ammoKind: 'coating', isCoating: true, coatingRounds: 5 },
            coatMelee: {
                id: 'sharpness',
                label: 'Oil of Sharpness (+3/+3)',
                atkBonus: 3,
                dmgBonus: 3,
                isMagical: true,
                targetClasses: ['slashing_piercing'],
                duration: '1 Hour',
                singleHit: false
            },
            summary: '1 Action: Coat Slashing/Piercing Blade or 5 Rounds (+3/+3)'
        },
        {
            match: ['wyvern venom'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            ammoMeta: { ammoId: 'wyvern_venom', ammoKind: 'coating', isCoating: true, coatingRounds: 1 },
            coatMelee: {
                id: 'wyvern_venom',
                label: 'Wyvern Venom (+7d6 Poison)',
                extraDice: '7d6',
                extraType: 'Poison',
                saveNote: 'DC 15 CON Save for half Poison damage',
                targetClasses: ['slashing_piercing'],
                duration: 'Next Hit (1 Min)',
                singleHit: true
            },
            summary: 'Bonus Action: Coat Blade (+7d6 Poison) or 1 Round/Dose'
        },
        {
            match: ['pale tincture'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            ammoMeta: { ammoId: 'poison', ammoKind: 'coating', isCoating: true, coatingRounds: 3 },
            coatMelee: {
                id: 'poison',
                label: 'Pale Tincture (+1d6 Poison)',
                extraDice: '1d6',
                extraType: 'Poison',
                saveNote: 'DC 16 CON Save or Poisoned',
                targetClasses: ['slashing_piercing'],
                duration: '1 Min',
                singleHit: false
            },
            summary: 'Bonus Action: Coat Blade or 3 Rounds (+1d6 Poison + Save)'
        },
        {
            match: ['alchemist\'s fire'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'alchemistsFire', label: 'Alchemist\'s Fire (1d4/turn)' },
            summary: '20 ft Throw • 1d4 Fire/turn (DC 10 DEX)'
        },
        {
            match: ['phosphor'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'phosphorBomb', label: 'Phosphor Bomb (2d6+Blind)' },
            summary: '30 ft Throw • 2d6 Fire/Rad + Blind'
        },
        {
            match: ['smoke bomb'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Threw', label: 'Smoke Bomb (15 ft)', effect: '15-ft radius cloud is Heavily Obscured for 1 minute (blocks sightlines & covers Stealth/Disengage)!' },
            summary: '30 ft Throw • 15-ft Heavily Obscured'
        },
        {
            match: ['mist-ward', 'camp kit', 'traveler\'s camp'],
            category: 'gear',
            slots: [],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, actionCost: 'none', label: '⛺ Pitch Mist-Ward Camp', effect: 'Pitch sheltered wilderness True Long Rest (+5 Group Stealth/Perception, 30-ft silver bell ward, Adv vs mountain cold)!' },
            summary: 'Wilderness True Long Rest • +5 Camp Stealth • Cold Ward'
        },
        {
            match: ['dream pastry'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'dreamPastry', label: 'Dream Pie (+1d6 Temp)' },
            summary: '+1d6 Temp HP • DC 13 CON Save @ Dawn'
        },
        // --- EXPLORATION EVERYDAY / HIGH-ROLL / NAT 20 FOOD, MATERIALS & RELICS ---
        {
            match: ['ambrosia cordial', 'barovian ambrosia'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'overheal', dice: 2, sides: 6, bonus: 4, verb: 'Drank', actionCost: 'bonus', duration: '2 hours', label: 'Ambrosia (2d6+4➔Temp)', extraNote: 'Also cures 1 level of Exhaustion!' },
            summary: 'Bonus Action: Heal 2d6+4 HP (excess ➔ Temp HP 2 hr) & cures 1 Exhaustion!'
        },
        {
            match: ['honey-mead flask', 'spiced honey-mead'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 1, sides: 6, bonus: 2, verb: 'Drank', actionCost: 'action', label: 'Honey-Mead (1d6+2)', extraNote: 'Warms bones & cures 1 level of Exhaustion!' },
            summary: 'Drink (Action): Heal 1d6+2 HP & cures 1 Exhaustion'
        },
        {
            match: ['martikov reserve', 'reserve cask'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'tempHp', dice: 1, sides: 6, bonus: 0, verb: 'Drank', actionCost: 'action', duration: '4 hours', label: 'Reserve (+1d6 Temp)', extraNote: 'Advantage on Saving Throws vs Frightened for 4 hours!' },
            summary: 'Drink: +1d6 Temp HP & Adv vs Frightened (4 hrs)'
        },
        {
            match: ['garlic & turnip stew', 'garlic and turnip stew', 'turnip stew'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 1, sides: 4, bonus: 1, verb: 'Ate', actionCost: 'action', label: 'Garlic Stew (1d4+1)', extraNote: 'Warming tavern meal.' },
            summary: 'Eat (Action): Heal 1d4+1 HP (Caps at Max HP)'
        },
        {
            match: ['dark rye bread', 'rye bread'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 1, sides: 4, bonus: 0, verb: 'Ate', actionCost: 'action', label: 'Rye Bread (1d4)' },
            summary: 'Eat (Action): Heal 1d4 HP (Caps at Max HP)'
        },
        {
            match: ['wolf-jerky', 'smoked wolf-jerky'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 0, sides: 1, bonus: 2, verb: 'Ate', actionCost: 'action', label: 'Wolf-Jerky (+2 HP)' },
            summary: 'Eat (Action): Restore +2 HP (Trail Snack)'
        },
        {
            match: ['goat cheese', 'aged goat cheese'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 1, sides: 4, bonus: 0, verb: 'Ate', actionCost: 'action', label: 'Goat Cheese (1d4)' },
            summary: 'Eat (Action): Heal 1d4 HP (Caps at Max HP)'
        },
        {
            match: ['wild svalich blackberries', 'svalich blackberries', 'blackberries'],
            category: 'food',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 1, sides: 4, bonus: 0, verb: 'Ate', actionCost: 'action', label: 'Blackberries (1d4)' },
            summary: 'Eat (Action): Heal 1d4 HP (Foraged Berries)'
        },
        {
            match: ['mulled wine', 'warm mulled wine'],
            category: 'food',
            slots: [],
            quickBelt: false,
            useAction: { type: 'utilityLog', verb: 'Drank', actionCost: 'action', label: 'Mulled Wine (Cold Adv)', effect: 'Warms the blood: Advantage on saves vs extreme Cold & mountain chill for 2 hours!' },
            summary: 'Drink: Advantage vs Cold (2 hrs)'
        },
        {
            match: ['raw wolf pelt', 'beast pelt', 'smuggler\'s waxed canvas', 'waxed canvas tarp'],
            category: 'crafting',
            craftAs: 'pelt_canvas',
            slots: [],
            summary: 'Heavy Hide / Canvas • Useful for sturdy camp gear or trade'
        },
        {
            match: ['silver-veined quartz'],
            category: 'crafting',
            craftAs: 'silver_dust',
            slots: [],
            summary: 'Raw Silver Ore • Valuable to silversmiths, alchemists, or merchants'
        },
        // --- NEW EXPLORATION CRAFTABLES & NPC CONVERSION ITEMS (Match BEFORE raw reagents!) ---
        {
            match: ['ghost-cap night-sight', 'night-sight brew', 'night-sight elixir'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Drank', actionCost: 'bonus', label: 'Night-Sight (2 hrs)', effect: 'Gain 60-ft Darkvision (or +30 ft if you already have Darkvision) & Advantage on Perception checks in dim light for 2 hours!' },
            summary: 'Drink (Bonus): Darkvision 60 ft (+30 ft) & Adv Dim Perception (2 hrs)'
        },
        {
            match: ['ghost-cap', 'grave-salt ward pouch', 'spider silk gland', 'cold-iron scrap', 'dire wolf fangs'],
            category: 'crafting',
            slots: [],
            summary: 'Barovian Crafting Material / Monster Salvage'
        },

        // --- SOUL-BOUND DARK GIFTS (AUTO-ACTIVE BOONS: 0 EQUIPMENT SLOTS, 0/3 ATTUNEMENT!) ---
        {
            match: ['dark gift of vampyr'],
            category: 'quest',
            slots: [],
            autoActiveBoon: true,
            maxHpBonus: 20,
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'reaction', label: '🩸 Misty Escape (15 HP)', effect: 'When reduced to 0 HP, dissolve into crimson mist and reform 30 ft away at 15 HP! (Passive: +20 Max HP & heal 100% of dmg dealt on Crits/Kills!)' },
            summary: 'SOUL-BOUND BOON (0 Slots) • +20 Max HP • Vampiric Crits/Kills • 1/LR Misty Escape'
        },
        {
            match: ['dark gift of the whispering hand'],
            category: 'quest',
            slots: [],
            autoActiveBoon: true,
            spellDcBonus: 1,
            spellAtkBonus: 1,
            resistance: 'Necrotic (Immune)',
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellName: 'Dread Arcanum (Finger of Death / Disintegrate / Eyebite)', spellLevel: 7, spellKind: 'dmg', spellDice: '7d8', spellBonus: 30, spellDmgType: 'Necrotic', spellSave: 'CON Save (half)', spellRange: '60 ft', actionCost: 'action', maxCharges: 1, recharge: 'long', label: '🟣 Dread Arcanum (1/LR)', effect: 'Cast Finger of Death (7d8+30 Necrotic), Disintegrate (10d6+40 Force), or Eyebite without a spell slot!' },
            summary: 'SOUL-BOUND BOON (0 Slots) • +1 Spell DC/Atk • Necrotic Immunity • 1/LR Dread Arcanum'
        },
        {
            match: ['dark gift of zhudun', 'zhudun & sykane'],
            category: 'quest',
            slots: [],
            autoActiveBoon: true,
            acBonus: 1,
            initBonus: 1,
            quickBelt: true,
            multiActions: [
                { label: '👁️ True Seeing (1/LR)', maxCharges: 1, recharge: 'long', type: 'itemSpell', spellName: 'True Seeing', spellLevel: 6, spellKind: 'utility', actionCost: 'action', effect: '120-ft Truesight for 1 hour (pierces Mist, illusions, invisibility & Ethereal Plane)!' },
                { label: '✨ Corpse Star Revive (1/LR)', maxCharges: 1, recharge: 'long', type: 'itemSpell', spellName: 'Corpse Star Resurrection', spellLevel: 5, spellKind: 'utility', actionCost: 'action', effect: 'Touch a dead creature to cast Revivify / Raise Dead with zero material components!' }
            ],
            summary: 'SOUL-BOUND BOON (0 Slots) • +1 AC & Init • +1d8 1st Hit/Turn • 1/LR True Seeing & Revive'
        },
        {
            match: ['amber temple sarcophagi dark gifts', 'amber sarcophagi dark gifts'],
            category: 'quest',
            slots: [],
            autoActiveBoon: true,
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 3, recharge: 'long', actionCost: 'action', label: '🌑 Invoke Amber Vestige', effect: 'Channel your bound Amber Sarcophagus vestige power (Lightning Bolt, Cone of Cold, Mind Blank, Contagion, or Bat Wings)!' },
            summary: 'SOUL-BOUND BOON (0 Slots) • 3/LR Amber Vestige Invocation'
        },

        // --- WONDROUS RELICS, GRIMOIRES, POTIONS & SPECIAL SCROLLS ---
        {
            match: ['morgantha\'s night hag heartstone', 'night hag heartstone', 'hag heartstone'],
            category: 'accessory',
            slots: [],
            autoActiveBoon: true,
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'action', label: '🖤 Cure Disease/Poison', effect: 'Touch a creature to instantly cure 1 disease, poison, or hag nightmare curse! (Passive: Adv on Death Saves while carried!)' },
            summary: 'Passive Adv Death Saves • 1/LR Purifying Touch'
        },
        {
            match: ['martikov gray bag of tricks', 'gray bag of tricks', 'bag of tricks'],
            category: 'accessory',
            slots: [],
            quickBelt: true,
            useAction: { type: 'bagOfTricks', keepItem: true, maxCharges: 3, recharge: 'long', actionCost: 'action', label: '🐾 Pull Fuzzy Beast', effect: 'Pull a fuzzy ball and toss up to 20 ft to summon a loyal animal companion until dawn!' },
            summary: '3/LR Action: Auto-Roll d8 Beast Summon!'
        },
        {
            match: ['pipes of haunting'],
            category: 'accessory',
            slots: [],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 3, recharge: 'long', actionCost: 'action', label: '🎶 Haunting Dirge (DC 15)', effect: 'Play eerie swamp panpipes — enemies within 30 ft pass DC 15 WIS Save or are Frightened for 1 minute!' },
            summary: '3/LR Action: 30-ft DC 15 WIS Frightened Dirge'
        },
        {
            match: ['doss lute of ravenloft', 'doss lute'],
            category: 'accessory',
            slots: ['offHand'],
            attune: true,
            quickBelt: true,
            multiActions: [
                { label: '🎵 Lute: Fly (1/LR)', maxCharges: 1, recharge: 'long', type: 'itemSpell', spellId: 'fly', actionCost: 'action' },
                { label: '🎵 Lute: Invisibility (1/LR)', maxCharges: 1, recharge: 'long', type: 'itemSpell', spellId: 'invisibility', actionCost: 'action' },
                { label: '🎵 Lute: Prot Evil (1/LR)', maxCharges: 1, recharge: 'long', type: 'itemSpell', spellId: 'protection_from_evil_and_good', actionCost: 'action' }
            ],
            summary: '1/LR Fly, Invisibility & Prot. from Evil (Attune)'
        },
        {
            match: ['tarokka deck of illusions', 'deck of illusions'],
            category: 'accessory',
            slots: [],
            quickBelt: true,
            useAction: { type: 'deckOfIllusions', keepItem: true, maxCharges: 34, recharge: 'never', actionCost: 'action', label: '🃏 Throw Illusion Card', effect: 'Draw a card and conjure a lifelike moving illusion creature up to 30 ft away!' },
            summary: 'Action: Pull Random Lifelike Illusion Creature (34 Cards)'
        },
        {
            match: ['daern\'s instant fortress', 'instant fortress'],
            category: 'gear',
            slots: [],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, actionCost: 'action', label: '🏰 Deploy Fortress', effect: 'Expands into a 20x20x30-ft adamantine siege tower (DC 15 DEX Save or 10d10 Bludg in footprint; 100 HP walls)!' },
            summary: 'Action: Deploy 20x20x30-ft Adamantine Siege Tower'
        },
        {
            match: ['alchemy jug'],
            category: 'gear',
            slots: [],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'action', label: '🏺 Pour Alchemy Jug', effect: 'Pour 2 gal Wine, 8 gal Water, 2 vials Acid, 1 qt Oil, or 1/2 oz Basic Poison (1/Long Rest)!' },
            summary: '1/LR: Pour Acid, Poison, Oil, Wine, or Fresh Water'
        },
        {
            match: ['mist-ward traveler\'s camp kit', 'mist-ward camp kit'],
            category: 'gear',
            slots: [],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, actionCost: 'none', label: '⛺ Pitch Mist-Ward Camp', effect: 'Pitch sheltered wilderness True Long Rest (+5 Group Stealth/Perception, 30-ft silver bell ward, Adv vs mountain cold)!' },
            summary: 'Wilderness True Long Rest • +5 Camp Stealth • Cold Ward'
        },
        {
            match: ['ezmerelda\'s vistani hunter bandolier', 'vistani hunter bandolier'],
            category: 'gear',
            slots: [],
            isBulletContainer: true,
            autoActiveBoon: true,
            initBonus: 1,
            summary: 'Counts as Bullet Sling • +1 Init • 6 Stakes, Mirror & Hunter Tools'
        },
        {
            match: ['hunter\'s silvered bolt & arrow satchel', 'silvered bolt & arrow satchel'],
            category: 'gear',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Opened', actionCost: 'none', label: '🏹 Unpack Silver Satchel', effect: 'Unpacked 10x Silvered Bolts/Arrows ready to load into any bow or crossbow!' },
            summary: 'Action: Unpack 10x Silvered Bolts/Arrows'
        },
        {
            match: ['potion of invulnerability'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Drank', actionCost: 'bonus', label: '🛡️ Invulnerability (1 min)', effect: 'Gain Resistance to ALL damage for 1 full minute (10 rounds)!' },
            summary: 'Bonus Action: Resistance to ALL Damage for 1 Minute!'
        },
        {
            match: ['potion of clairvoyance'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Drank', actionCost: 'action', label: '👁️ Clairvoyance (10 min)', effect: 'Project an invisible seeing/hearing sensor up to 1 mile away for 10 min (no concentration)!' },
            summary: 'Action: Invisible Spy Sensor up to 1 Mile (10 min)'
        },
        {
            match: ['elixir of youth'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Drank', actionCost: 'action', label: '⏳ Elixir of Youth', effect: 'Reverses physical aging by 1d6+6 years (min 13) & restores youthful vigor!' },
            summary: 'Action: Reverses Aging by 1d6+6 Years'
        },
        {
            match: ['fallen angelic feather'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'heal', dice: 4, sides: 8, bonus: 4, verb: 'Snapped', actionCost: 'action', label: '🪶 Angelic Feather (4d8+4)', extraNote: 'OR use as a free 300 GP Revivify catalyst to revive a fallen ally!' },
            summary: 'Action: Heal 4d8+4 Radiant HP OR Free Revivify Catalyst'
        },
        {
            match: ['tome of understanding'],
            category: 'gear',
            slots: [],
            useAction: { type: 'magicPower', keepItem: true, actionCost: 'none', label: '📖 Study (+2 WIS)', effect: 'After 48 hrs of study over 6 days, permanently increases Wisdom & Max Wisdom by +2 (+1 WIS Saves/Perception/DC)!' },
            summary: '48-hr Study: Permanently +2 Wisdom (up to 22)'
        },
        {
            match: ['manual of bodily health'],
            category: 'gear',
            slots: [],
            useAction: { type: 'magicPower', keepItem: true, actionCost: 'none', label: '📕 Study (+2 CON)', effect: 'After 48 hrs of study over 6 days, permanently increases Constitution & Max Constitution by +2 (+Level Max HP & +1 CON Saves)!' },
            summary: '48-hr Study: Permanently +2 Constitution (up to 22)'
        },
        {
            match: ['protection from fiends & undead', 'protection from fiends'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'spellScroll', spellId: 'protection_from_evil_and_good', spellName: 'Protection from Fiends & Undead', spellLevel: 2, spellConc: false, actionCost: 'action', label: '📜 Prot. Fiends & Undead', effect: '10 min (NO Concentration!): Undead & Fiends have Disadvantage on attacks & cannot charm/frighten/possess target!' },
            summary: '1-Use Scroll: 10-min Ward vs Undead & Fiends (No Conc!)'
        },
        {
            match: ['heroes\' feast', 'heroes feast'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'spellScroll', spellName: "Heroes' Feast", spellLevel: 6, spellKind: 'tempHp', spellDice: '2d10', spellBonus: 0, actionCost: 'action', label: "📜 Heroes' Feast (+2d10)", effect: '24 hrs for up to 12 diners: Poison & Frightened Immunity, Adv on ALL WIS Saves, & +2d10 Max HP!' },
            summary: '6th-Lvl Scroll: 24-hr Poison/Fear Immunity, Adv WIS, +2d10 Max HP'
        },
        {
            match: ['amber temple spell scrolls'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'spellScroll', spellName: 'Amber Vault Scroll (Chain Lightning / Wall of Stone)', spellLevel: 6, spellKind: 'dmg', spellDice: '10d8', spellDmgType: 'Lightning', spellSave: 'DEX Save (half)', spellRange: '150 ft (+3 leaps)', actionCost: 'action', label: '📜 Cast Amber Scroll', effect: 'Unleash Chain Lightning (10d8), Wall of Stone, Protection from Energy, or Sending!' },
            summary: 'Amber Temple Scroll Cache (Chain Lightning / Wall of Stone)'
        },
        {
            match: ['death house reliquary spellbook'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'spellScroll', spellName: 'Death House Scroll (Bless / Prot. Poison / Spiritual Wpn)', spellLevel: 2, spellKind: 'utility', actionCost: 'action', label: '📜 Death House Scroll', effect: 'Cast Bless, Protection from Poison, or Spiritual Weapon from the Death House cache!' },
            summary: 'Reliquary Scroll Cache (Bless / Prot. Poison / Spiritual Wpn)'
        },
        {
            match: ['victor vallakovich\'s attic spellbook', 'victor\'s attic spellbook'],
            category: 'accessory',
            slots: ['offHand'],
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellId: 'fireball', spellName: "Victor's Grimoire (Fireball / Misty Step / Fly)", spellLevel: 3, maxCharges: 1, recharge: 'long', actionCost: 'action', label: "📖 Victor's Grimoire", effect: 'Channel Fireball (8d6), Misty Step, or Fly from Victor\'s scorched grimoire (1/Long Rest)!' },
            summary: 'Arcane Grimoire • 1/LR Cast Fireball / Misty Step / Fly'
        },
        {
            match: ['kasimir velikov\'s dusk elf spellbook', 'kasimir\'s dusk elf spellbook'],
            category: 'accessory',
            slots: ['offHand'],
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellId: 'counterspell', spellName: "Kasimir's Grimoire (Counterspell / Ice Storm / Fly)", spellLevel: 3, maxCharges: 1, recharge: 'long', actionCost: 'action', label: "📖 Kasimir's Grimoire", effect: 'Channel Counterspell, Ice Storm, or Fly from Kasimir\'s Dusk Elf tome (1/Long Rest)!' },
            summary: 'Dusk Elf Grimoire • 1/LR Cast Counterspell / Ice Storm / Fly'
        },
        {
            match: ['baba lysaga\'s swamp grimoire', 'lysaga\'s swamp grimoire'],
            category: 'accessory',
            slots: ['offHand'],
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellId: 'blight', spellName: "Lysaga's Grimoire (Blight 8d8 / Polymorph / Dispel)", spellLevel: 4, maxCharges: 1, recharge: 'long', actionCost: 'action', label: "📖 Lysaga's Grimoire", effect: 'Channel Blight (8d8 Necrotic), Polymorph, or Dispel Magic from Lysaga\'s toadskin grimoire (1/Long Rest)!' },
            summary: 'Swamp Grimoire • 1/LR Cast Blight (8d8) / Polymorph'
        },
        {
            match: ['patrina velikovna\'s spellbook', 'patrina\'s spellbook'],
            category: 'accessory',
            slots: ['offHand'],
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellName: "Patrina's Archmage Tome (Wall of Force / Cloudkill / Globe)", spellLevel: 5, spellKind: 'utility', maxCharges: 1, recharge: 'long', actionCost: 'action', label: "📖 Patrina's Tome", effect: 'Channel Wall of Force, Cloudkill, or Globe of Invulnerability from Patrina\'s archmage tome (1/Long Rest)!' },
            summary: 'Archmage Tome • 1/LR Cast Wall of Force / Cloudkill / Globe'
        },
        {
            match: ['count strahd\'s master study spellbook', 'strahd\'s master study spellbook'],
            category: 'accessory',
            slots: ['offHand'],
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellId: 'greater_invisibility', spellName: "Strahd's Master Grimoire (Greater Invis / Scrying)", spellLevel: 4, maxCharges: 1, recharge: 'long', actionCost: 'action', label: "📖 Strahd's Grimoire", effect: 'Channel Greater Invisibility, Scrying, Polymorph, or Animate Objects + Ravenloft Brazier Cipher (1/Long Rest)!' },
            summary: 'Zarovich Masterbook • 1/LR Greater Invis / Scrying + Brazier Cipher'
        },
        {
            match: ['magic mirror of ba\'al verzi'],
            category: 'quest',
            slots: [],
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'action', label: '🪞 Summon Mirror Assassin', effect: 'Recite the assassin rhyme to dispatch a spectral Ba\'al Verzi killer against a named mortal target!' },
            summary: '1/LR: Summon Spectral Ba\'al Verzi Assassin'
        },
        {
            match: ['iron hunter\'s bear trap', 'bear trap'],
            category: 'gear',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Set', actionCost: 'action', label: '🪤 Set Bear Trap', effect: 'Anchored trap: Target makes DC 13 DEX Save or takes 1d4 Piercing & Speed 0 (DC 13 STR Action to break free)!' },
            summary: 'Action: Set Bear Trap (DC 13 DEX, 1d4 Piercing, Speed 0)'
        },
        {
            match: ['annotated barovian herbalist folio', 'herbalist folio'],
            category: 'quest',
            slots: [],
            autoActiveBoon: true,
            skillAdv: ['Nature'],
            summary: 'Field Guide • Passive Adv on Nature Foraging Checks (20 GP)'
        },
        {
            match: ['cracked brass magnifying glass', 'brass magnifying glass'],
            category: 'gear',
            slots: [],
            autoActiveBoon: true,
            skillAdv: ['Investigation'],
            summary: 'Detective Tool • Passive Adv on Fine Investigation Checks (25 GP)'
        },
        {
            match: ['luckstone charm', 'trinket of the forgotten sun'],
            category: 'accessory',
            slots: [],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'none', label: 'Luckstone (+1d4)', charges: '1/Long Rest', effect: 'Add +1d4 to a failed Ability Check or Saving Throw (1/Long Rest • No Attunement)!' },
            summary: '1/LR: Add +1d4 to a failed Check or Save (No Attunement)'
        },
        {
            match: ['mist-compass', 'compass of the old fanes'],
            category: 'accessory',
            slots: [],
            autoActiveBoon: true,
            skillAdv: ['Survival'],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, actionCost: 'none', label: 'Mist-Compass', charges: 'Always Active', effect: 'Points true north through Barovian Mist & grants Advantage on Survival checks to navigate or track!' },
            summary: 'Points True North in Mist • Passive Adv on Survival'
        },
        {
            match: ['gambler\'s bones', 'vistani luck'],
            category: 'accessory',
            slots: [],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'none', label: 'Re-Roll Nat 1', charges: '1/Long Rest', effect: 'Re-roll a Natural 1 on any Ability Check (1/Long Rest • No Attunement)!' },
            summary: '1/LR: Re-roll a Natural 1 on an Ability Check'
        },
        {
            match: ['dawn-touched silver thurible', 'silver thurible charm'],
            category: 'accessory',
            slots: ['amulet'],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'action', label: 'Dawn Light (15 ft)', charges: '1/Long Rest (10 min)', effect: 'Sheds warm 15-ft bright dawn light (10 min): allies inside have Advantage on saves vs Fear & Charm; chimes softly if Undead enter 30 ft!' },
            summary: '1/LR Dawn Light (Adv vs Fear/Charm) • Undead Chime 30 ft'
        },
        {
            match: ['eyeglass of arcane appraisal', 'arcane appraisal'],
            category: 'accessory',
            slots: ['head'],
            quickBelt: true,
            useAction: { type: 'itemSpell', keepItem: true, spellId: 'detect_magic', maxCharges: 1, recharge: 'long', actionCost: 'action', label: 'Identify / Detect Magic', charges: '1/Long Rest', effect: 'Cast Identify or Detect Magic without expending a spell slot or material components (1/Long Rest)!' },
            summary: '1/LR: Free Identify or Detect Magic'
        },
        {
            match: ['grave-salt necrotic coating', 'grave-salt coating', 'consecrated grave-salt'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            ammoMeta: { ammoId: 'necrotic', ammoKind: 'coating', isCoating: true, coatingFullMag: true, coatingRounds: 10 },
            coatMelee: { id: 'necrotic', label: 'Grave-Salt (+1d6 Necro)', extraDice: '1d6', extraType: 'Necrotic', blocksHealing: true, targetClasses: ['melee'], duration: '10 Min', singleHit: false },
            summary: 'Coat Blade/Mag: +1d6 Necrotic & Blocks Target Healing/Regen!'
        },
        {
            match: ['whisper-silk snare', 'whisper-silk grapple', 'silk snare'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'utilityLog', verb: 'Deployed', actionCost: 'action', label: 'Silk Snare (DC 13)', effect: '30-ft whisper-quiet spider-silk snare/grapple cord: Target makes DC 13 DEX Save or becomes Restrained & knocked Prone (DC 13 STR/DEX Action to escape)!' },
            summary: '1 Action: 30-ft Silent Grapple or DC 13 DEX Snare (Restrained)'
        },
        {
            match: ['cold-iron caltrops', 'hag-bane caltrops'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'customBomb', verb: 'Scattered', actionCost: 'action', dice: 1, sides: 4, bonus: 0, dmgType: 'Cold-Iron Piercing', range: '10-ft square', saveNote: 'DC 15 DEX Save or stop moving & take 1d4 (+1d4 bonus vs Fey & Hags!); Speed -10 ft until healed', label: 'Cold-Iron Caltrops' },
            summary: '1 Action (10-ft sq): DC 15 DEX • 1d4 Piercing (+1d4 vs Fey/Hags) & Stop!'
        },
        {
            match: ['predator\'s fang talisman', 'fang talisman'],
            category: 'accessory',
            slots: ['amulet'],
            skillAdv: ['Intimidation'],
            quickBelt: true,
            useAction: { type: 'magicPower', keepItem: true, maxCharges: 1, recharge: 'long', actionCost: 'none', label: 'Predator Courage', charges: '1/Long Rest', effect: 'Gain Advantage on one Saving Throw against being Frightened (1/Long Rest • No Attunement)!' },
            summary: 'Amulet: Adv Intimidation • 1/LR Adv vs Frightened'
        },
        {
            match: ['tarnished silver cutlery', 'silver cutlery'],
            category: 'gear',
            craftAs: 'silver_scrap',
            slots: [],
            summary: 'Old Silverware (10 GP) • Sell for coin, or bring to a smith / Vistani forge'
        },
        {
            match: ['scroll of lesser restoration'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'spellScroll', spellId: 'lesser_restoration', label: '📜 Lesser Restoration' },
            summary: '2nd-Lvl Scroll (Action): Cure Blind/Deaf/Paralyzed/Poisoned/Disease'
        },
        {
            match: ['scroll of misty step'],
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: { type: 'spellScroll', spellId: 'misty_step', label: '📜 Misty Step (30 ft)' },
            summary: '2nd-Lvl Scroll (Bonus Action): Teleport 30 ft'
        },
        {
            match: ['fallen hunter\'s +1 silvered dagger', '+1 silvered dagger'],
            category: 'weapon',
            slots: ['legSheath', 'offHand', 'mainHand'],
            reqWeapon: 'simple',
            hands: 1,
            isLegDagger: true,
            weaponClasses: ['melee', 'slashing_piercing', 'caster_weapon'],
            weaponStats: { autoScale: true, abilityMode: 'finesse', magicBonus: 1, dmgDice: '1d4', dmgType: 'Silvered Piercing' },
            summary: '+1 Magic Silvered Dagger • 1d4+1 • Finesse, Light, Nick'
        },
        {
            match: ['herbalist folio', 'barovian herbalist'],
            category: 'quest',
            slots: [],
            summary: 'Field Guide • Advantage on Nature Foraging Checks (20 GP)'
        },
        {
            match: ['brass magnifying glass', 'magnifying glass'],
            category: 'gear',
            slots: [],
            summary: 'Detective Tool • Advantage on Fine Investigation Checks (25 GP)'
        },
        {
            match: ['holy barovian book'],
            category: 'quest',
            slots: [],
            summary: 'Sacred Morninglord Hymnal • 5 GP Lore & Trade Text'
        },
        {
            match: ['barovian holy chalice', 'holy chalice'],
            category: 'gear',
            slots: [],
            summary: 'Trade Valuable • 5 GP • Morninglord Ritual Vessel'
        },
        {
            match: ['days of rations', 'trail rations', 'salt-pork rations', /\brations?\b/],
            category: 'food',
            slots: [],
            quickBelt: false,
            useAction: { type: 'flavor', verb: 'Ate', actionCost: 'none', label: 'Eat Rations', effect: 'Ate a day\'s trail rations of dried jerky, salted biscuits, and hardtack.' },
            summary: 'Camp Provision • Normal Trail Rations'
        },
        {
            match: ['vintage barovian wine', 'purple grapemash', 'red dragon crush', 'champagne du le stomp', /\bwine\b/, /\bale\b/, /\bmead\b/],
            category: 'food',
            slots: [],
            quickBelt: false,
            useAction: { type: 'flavor', verb: 'Drank', actionCost: 'none', label: 'Drink Vintage', effect: 'Shared a warming pour to steady frayed Barovian nerves.' },
            summary: 'Barovian Drink / Tavern Vintage'
        },
        {
            match: ['tarokka', 'wizard diary', 'pocket watch', 'journal', 'diary', 'letter', 'tome of strahd', 'bones of', 'prayer scroll'],
            category: 'quest',
            slots: [],
            summary: 'Story Clue / Key Relic'
        },
        {
            match: ['lockpick', 'thieves', 'pipe', 'dragonchess', 'bandolier', 'slug', 'cartridge', 'speedloader', 'tinker', 'lantern', 'crowbar', 'pack', 'pouch', 'torch', 'rope', 'waterskin', 'chalice', 'goblet', 'statuette', 'candelabra', 'locket', 'candlestick', 'music box', 'cutlery', 'censer', 'candles', 'whetstone', 'bear trap', 'sewing', 'skeleton key', 'vials', 'ink', 'chalk', 'incense', 'jewelry box'],
            category: 'gear',
            slots: [],
            summary: 'Adventuring / Trade Gear'
        }
    ];

    // =========================================================================
    // CURATED D&D 5e / BAROVIA SPELL SCROLL & MAGIC-ITEM SPELL LIBRARY (48 SPELLS)
    // =========================================================================
    const SCROLL_STATS_BY_LEVEL = {
        1: { dc: 13, atk: 5, cost: '50 GP' },
        2: { dc: 13, atk: 5, cost: '150 GP' },
        3: { dc: 15, atk: 7, cost: '300 GP' },
        4: { dc: 15, atk: 7, cost: '500 GP' },
        5: { dc: 17, atk: 9, cost: '1,000 GP' }
    };

    const SPELL_SCROLL_LIBRARY = {
        // Level 1 (15)
        shield:                 { name: 'Shield', level: 1, actionCost: 'reaction', range: 'Self', conc: false, kind: 'buff', summary: 'Reaction: +5 AC until start of next turn & blocks Magic Missile!' },
        bless:                  { name: 'Bless', level: 1, actionCost: 'action', range: '30 ft', conc: true, kind: 'buff', summary: 'Up to 3 allies add +1d4 to Attack Rolls & Saving Throws (1 min, Conc).' },
        healing_word:           { name: 'Healing Word', level: 1, actionCost: 'bonus', range: '60 ft', conc: false, kind: 'heal', dice: '1d4', bonus: 3, summary: 'Bonus Action (60 ft): Restore 1d4+3 HP to a creature you can see.' },
        cure_wounds:            { name: 'Cure Wounds', level: 1, actionCost: 'action', range: 'Touch', conc: false, kind: 'heal', dice: '1d8', bonus: 3, summary: 'Action (Touch): Restore 1d8+3 HP to a living creature.' },
        guiding_bolt:           { name: 'Guiding Bolt', level: 1, actionCost: 'action', range: '120 ft', conc: false, kind: 'dmg', atkRoll: true, dice: '4d6', dmgType: 'Radiant', summary: 'Spell Attack (120 ft): 4d6 Radiant & next attack vs target has Advantage!' },
        magic_missile:          { name: 'Magic Missile', level: 1, actionCost: 'action', range: '120 ft', conc: false, kind: 'dmg', dice: '3d4', bonus: 3, dmgType: 'Force', summary: '3 auto-hit darts (120 ft): 3d4+3 Force damage (split or focus).' },
        faerie_fire:            { name: 'Faerie Fire', level: 1, actionCost: 'action', range: '60 ft (20-ft cube)', conc: true, kind: 'buff', save: 'DEX Save', summary: 'DEX Save or outlined in light (1 min, Conc): attacks have Advantage, negates Invisibility!' },
        detect_magic:           { name: 'Detect Magic', level: 1, actionCost: 'action', range: 'Self (30 ft)', conc: true, kind: 'utility', summary: 'Sense magical auras & schools of magic within 30 ft (10 min, Conc).' },
        identify:               { name: 'Identify', level: 1, actionCost: 'action', range: 'Touch', conc: false, kind: 'utility', summary: 'Reveal all magical properties, attunement, charges & spells on an object or creature.' },
        fog_cloud:              { name: 'Fog Cloud', level: 1, actionCost: 'action', range: '120 ft (20-ft rad)', conc: true, kind: 'utility', summary: '20-ft radius sphere becomes Heavily Obscured for 1 hour (Conc).' },
        prot_evil_good:         { name: 'Protection from Evil and Good', level: 1, actionCost: 'action', range: 'Touch', conc: true, kind: 'buff', summary: '10 min (Conc): Undead/Fiends/Fey have Disadv on attacks & cannot Charm/Frighten/Possess target!' },
        burning_hands:          { name: 'Burning Hands', level: 1, actionCost: 'action', range: '15-ft cone', conc: false, kind: 'dmg', dice: '3d6', dmgType: 'Fire', save: 'DEX Save (half)', summary: '15-ft cone: 3d6 Fire damage (DEX Save for half; ignites flammables).' },
        thunderwave:            { name: 'Thunderwave', level: 1, actionCost: 'action', range: '15-ft cube', conc: false, kind: 'dmg', dice: '2d8', dmgType: 'Thunder', save: 'CON Save (half)', summary: '15-ft cube: 2d8 Thunder damage & pushed 10 ft (CON Save for half, no push).' },
        false_life:             { name: 'False Life', level: 1, actionCost: 'action', range: 'Self', conc: false, kind: 'tempHp', dice: '1d4', bonus: 4, duration: '1 hour', summary: 'Gain 1d4+4 Temporary HP for 1 hour (Non-Stacking).' },
        absorb_elements:        { name: 'Absorb Elements', level: 1, actionCost: 'reaction', range: 'Self', conc: false, kind: 'buff', summary: 'Reaction: Resistance to triggering Acid/Cold/Fire/Lightning/Thunder + +1d6 on next melee hit!' },
        // Level 2 (13)
        misty_step:             { name: 'Misty Step', level: 2, actionCost: 'bonus', range: 'Self (30 ft)', conc: false, kind: 'utility', summary: 'Bonus Action: Teleport up to 30 ft to an unoccupied space you can see.' },
        lesser_restoration:     { name: 'Lesser Restoration', level: 2, actionCost: 'action', range: 'Touch', conc: false, kind: 'utility', summary: 'Touch: Immediately end Blinded, Deafened, Paralyzed, Poisoned, or 1 Disease!' },
        hold_person:            { name: 'Hold Person', level: 2, actionCost: 'action', range: '60 ft', conc: true, kind: 'buff', save: 'WIS Save', summary: 'Humanoid makes WIS Save or is Paralyzed (1 min, Conc; auto-crits within 5 ft!).' },
        invisibility:           { name: 'Invisibility', level: 2, actionCost: 'action', range: 'Touch', conc: true, kind: 'buff', summary: '1 creature turns Invisible for 1 hour (Conc; ends on attack or cast).' },
        mirror_image:           { name: 'Mirror Image', level: 2, actionCost: 'action', range: 'Self', conc: false, kind: 'buff', summary: '3 illusory duplicates (1 min, no Conc): redirect attacks on 6+/8+/11+ d20!' },
        web:                    { name: 'Web', level: 2, actionCost: 'action', range: '60 ft (20-ft cube)', conc: true, kind: 'utility', save: 'DEX Save', summary: 'Difficult terrain; DEX Save or Restrained in sticky flammable webs (1 hr, Conc).' },
        pass_without_trace:     { name: 'Pass without Trace', level: 2, actionCost: 'action', range: 'Self (30-ft aura)', conc: true, kind: 'buff', summary: 'All allies within 30 ft gain +10 Stealth & leave no tracks (1 hr, Conc)!' },
        scorching_ray:          { name: 'Scorching Ray', level: 2, actionCost: 'action', range: '120 ft', conc: false, kind: 'dmg', atkRoll: true, dice: '6d6', dmgType: 'Fire', summary: '3 rays (2d6 Fire each, total 6d6 Fire) — make separate Spell Attack rolls!' },
        shatter:                { name: 'Shatter', level: 2, actionCost: 'action', range: '60 ft (10-ft rad)', conc: false, kind: 'dmg', dice: '3d8', dmgType: 'Thunder', save: 'CON Save (half)', summary: '10-ft sphere: 3d8 Thunder damage (CON Save half; Disadv for stone/metal constructs).' },
        moonbeam:               { name: 'Moonbeam', level: 2, actionCost: 'action', range: '120 ft (5-ft cyl)', conc: true, kind: 'dmg', dice: '2d10', dmgType: 'Radiant', save: 'CON Save (half)', summary: '5-ft beam (1 min, Conc): 2d10 Radiant; Shapechangers/Werewolves save at Disadv & revert form!' },
        darkness:               { name: 'Darkness', level: 2, actionCost: 'action', range: '60 ft (15-ft rad)', conc: true, kind: 'utility', summary: '15-ft sphere of magical darkness blocking Darkvision (10 min, Conc).' },
        aid:                    { name: 'Aid', level: 2, actionCost: 'action', range: '30 ft', conc: false, kind: 'buff', summary: 'Up to 3 allies gain +5 Current & Maximum HP for 8 hours!' },
        see_invisibility:       { name: 'See Invisibility', level: 2, actionCost: 'action', range: 'Self', conc: false, kind: 'utility', summary: '1 hour: See invisible creatures/objects AND into the Ethereal Plane (spots Night Hags!).' },
        // Level 3 (11)
        fireball:               { name: 'Fireball', level: 3, actionCost: 'action', range: '150 ft (20-ft rad)', conc: false, kind: 'dmg', dice: '8d6', dmgType: 'Fire', save: 'DEX Save (half)', summary: '20-ft explosion: 8d6 Fire damage (DEX Save for half)!' },
        revivify:               { name: 'Revivify', level: 3, actionCost: 'action', range: 'Touch', conc: false, kind: 'utility', summary: 'Touch a creature dead <= 1 minute: returns to life with 1 HP (no diamond needed on scroll)!' },
        counterspell:           { name: 'Counterspell', level: 3, actionCost: 'reaction', range: '60 ft', conc: false, kind: 'utility', summary: 'Reaction: Automatically interrupts a <= 3rd-level spell (or DC 10+Lvl ability check)!' },
        dispel_magic:           { name: 'Dispel Magic', level: 3, actionCost: 'action', range: '120 ft', conc: false, kind: 'utility', summary: 'Automatically ends <= 3rd-level magical effects on target (or DC 10+Lvl check).' },
        remove_curse:           { name: 'Remove Curse', level: 3, actionCost: 'action', range: 'Touch', conc: false, kind: 'utility', summary: 'Touch: Ends all curses, lycanthropy infection, or cursed attunement on 1 creature/object!' },
        fly:                    { name: 'Fly', level: 3, actionCost: 'action', range: 'Touch', conc: true, kind: 'buff', summary: 'Target gains a 60-ft Flying Speed for 10 minutes (Conc).' },
        haste:                  { name: 'Haste', level: 3, actionCost: 'action', range: '30 ft', conc: true, kind: 'buff', summary: '1 min (Conc): Double Speed, +2 AC, Adv DEX Saves & +1 Extra Action per turn!' },
        spirit_guardians:       { name: 'Spirit Guardians', level: 3, actionCost: 'action', range: 'Self (15-ft rad)', conc: true, kind: 'dmg', dice: '3d8', dmgType: 'Radiant', save: 'WIS Save (half)', summary: '15-ft aura (10 min, Conc): Foes halved Speed & 3d8 Radiant on entry/turn start!' },
        daylight:               { name: 'Daylight', level: 3, actionCost: 'action', range: '60 ft (60-ft rad)', conc: false, kind: 'utility', summary: '60-ft bright light + 60-ft dim light for 1 hour; dispels <= 3rd-lvl magical darkness.' },
        lightning_bolt:         { name: 'Lightning Bolt', level: 3, actionCost: 'action', range: '100-ft line', conc: false, kind: 'dmg', dice: '8d6', dmgType: 'Lightning', save: 'DEX Save (half)', summary: '100-ft x 5-ft line: 8d6 Lightning damage (DEX Save for half)!' },
        major_image:            { name: 'Major Image', level: 3, actionCost: 'action', range: '120 ft (20-ft cube)', conc: true, kind: 'utility', summary: 'Create a realistic visual/sound/smell illusion up to 20-ft cube (10 min, Conc).' },
        // Level 4 (5)
        dimension_door:         { name: 'Dimension Door', level: 4, actionCost: 'action', range: '500 ft', conc: false, kind: 'utility', summary: 'Teleport yourself + 1 willing ally up to 500 ft anywhere you can visualize!' },
        death_ward:             { name: 'Death Ward', level: 4, actionCost: 'action', range: 'Touch', conc: false, kind: 'buff', summary: '8 hours (no Conc): First time target drops to 0 HP, drops to 1 HP instead (also blocks instant death)!' },
        greater_invisibility:   { name: 'Greater Invisibility', level: 4, actionCost: 'action', range: 'Touch', conc: true, kind: 'buff', summary: '1 min (Conc): Target stays Invisible EVEN while attacking and casting spells!' },
        polymorph:              { name: 'Polymorph', level: 4, actionCost: 'action', range: '60 ft', conc: true, kind: 'buff', save: 'WIS Save', summary: '1 hr (Conc): Transform ally (Giant Ape/T-Rex!) or foe (WIS Save) into a Beast!' },
        banishment:             { name: 'Banishment', level: 4, actionCost: 'action', range: '60 ft', conc: true, kind: 'utility', save: 'CHA Save', summary: 'CHA Save or banished to harmless demiplane for 1 min (Conc; extraplanar foes stay gone)!' },
        // Level 5 (4)
        greater_restoration:    { name: 'Greater Restoration', level: 5, actionCost: 'action', range: 'Touch', conc: false, kind: 'utility', summary: 'Cure Charm, Petrification, Curse, Stat/Max-HP reduction, or 1 Exhaustion level!' },
        mass_cure_wounds:       { name: 'Mass Cure Wounds', level: 5, actionCost: 'action', range: '60 ft (30-ft rad)', conc: false, kind: 'heal', dice: '3d8', bonus: 5, summary: 'Up to 6 creatures in 30-ft sphere regain 3d8+5 HP!' },
        cone_of_cold:           { name: 'Cone of Cold', level: 5, actionCost: 'action', range: '60-ft cone', conc: false, kind: 'dmg', dice: '8d8', dmgType: 'Cold', save: 'CON Save (half)', summary: '60-ft blast: 8d8 Cold damage (CON Save for half)!' },
        raise_dead:             { name: 'Raise Dead', level: 5, actionCost: 'action', range: 'Touch', conc: false, kind: 'utility', summary: 'Return a creature dead <= 10 days to life with 1 HP (cures poisons/diseases; -4 penalty fading 1/LR).' }
    };

    function getSpellScrollDef(spellIdOrName) {
        if (!spellIdOrName) return null;
        if (SPELL_SCROLL_LIBRARY[spellIdOrName]) return { id: spellIdOrName, ...SPELL_SCROLL_LIBRARY[spellIdOrName] };
        const low = String(spellIdOrName).toLowerCase().trim();
        for (const [id, def] of Object.entries(SPELL_SCROLL_LIBRARY)) {
            if (def.name.toLowerCase() === low || low.includes(def.name.toLowerCase())) {
                return { id, ...def };
            }
        }
        return null;
    }

    function detectSpellScrollMeta(itemStr) {
        const low = String(itemStr || '').toLowerCase();
        if (!low.includes('scroll')) return null;
        const m = low.match(/(?:spell\s+)?scroll(?:\s+of)?\s+([a-z0-9' -]+)/i);
        const query = m ? m[1].replace(/\([^)]*\)/g, '').trim() : low;
        const sp = getSpellScrollDef(query) || getSpellScrollDef(low);
        if (!sp) return null;
        const stats = SCROLL_STATS_BY_LEVEL[sp.level] || SCROLL_STATS_BY_LEVEL[1];
        return {
            category: 'consumable',
            slots: [],
            quickBelt: true,
            useAction: {
                type: 'spellScroll',
                spellId: sp.id,
                spellName: sp.name,
                spellLevel: sp.level,
                actionCost: sp.actionCost,
                label: `📜 ${sp.name}`
            },
            summary: `Lvl ${sp.level} Scroll (DC ${stats.dc} / +${stats.atk}) • ${sp.summary}`
        };
    }

    // Unified Extensible Crafting Recipes (Vials, Potions, Gadgets — NEVER craft bullets directly!)
    const CRAFTING_RECIPES = [
        {
            id: 'craft_healing_potion',
            unlocked: true,
            name: 'Potion of Healing',
            badge: '2d6 + 1 HP',
            desc: 'Steep 2 bundles of Barovian Medicinal Herbs into a restorative ruby draught (Bonus Action self / Action ally).',
            ingredients: [{ keyword: 'medicinal herb', label: 'Medicinal Herbs', qty: 2 }],
            outputRaw: 'Potion of Healing',
            outputMatch: 'potion of healing'
        },
        {
            id: 'craft_field_bandages',
            unlocked: true,
            name: 'Field Healing Bandages',
            badge: '1d6 + 1 HP',
            desc: 'Infuse clean linen strips with crushed medicinal herbs to bind wounds quickly in the field.',
            ingredients: [{ keyword: 'medicinal herb', label: 'Medicinal Herb', qty: 1 }],
            outputRaw: 'Field Healing Bandages',
            outputMatch: 'bandage'
        },
        {
            id: 'craft_greater_healing',
            unlocked: false,
            unlockCode: 'GREATER-HEAL',
            tierHint: 'Apothecary Formula',
            name: 'Potion of Greater Healing',
            badge: '4d4 + 4 HP',
            desc: 'Distill 4 bundles of Medicinal Herbs with 1 Alchemical Catalyst for potent mid-battle recovery.',
            ingredients: [
                { keyword: 'medicinal herb', label: 'Medicinal Herbs', qty: 4 },
                { keyword: 'alchemical catalyst', label: 'Alchemical Catalyst', qty: 1 }
            ],
            outputRaw: 'Potion of Greater Healing',
            outputMatch: 'potion of greater healing'
        },
        {
            id: 'craft_holy_water',
            unlocked: false,
            unlockCode: 'MORNINGLORD',
            tierHint: 'Sacred Rite Formula',
            name: 'Morninglord Holy Water Flask',
            badge: '2d6 Radiant',
            desc: 'Consecrate Pure Mountain Spring Water with Powdered Silver Dust to burn Undead & halt Vampire Regeneration.',
            ingredients: [
                { keyword: 'spring water', label: 'Pure Spring Water', qty: 1 },
                { keyword: 'silver dust', label: 'Powdered Silver Dust', qty: 1 }
            ],
            outputRaw: 'Morninglord Holy Water Flask',
            outputMatch: 'holy water'
        },
        {
            id: 'craft_antitoxin',
            unlocked: false,
            unlockCode: 'WOLFBANE',
            tierHint: 'Wilderness Herbalism',
            name: 'Barovian Antitoxin Tonic',
            badge: 'Adv vs Poison (1 hr)',
            desc: 'Boil Medicinal Herbs with bitter Svalich Wolfbane Root for 1 hour of Advantage on saving throws against poison.',
            ingredients: [
                { keyword: 'medicinal herb', label: 'Medicinal Herbs', qty: 2 },
                { keyword: 'wolfbane', label: 'Svalich Wolfbane Root', qty: 1 }
            ],
            outputRaw: 'Barovian Antitoxin Tonic',
            outputMatch: 'antitoxin'
        },
        {
            id: 'craft_silver_oil',
            unlocked: false,
            unlockCode: 'SILVER-COAT',
            tierHint: 'Investment Foundry Vial',
            name: 'Liquid Silver Vial',
            badge: 'Full Mag / 1h Blade (Silvered)',
            desc: 'Suspend Powdered Silver Dust in Pine Pitch Oil. Press Coat in Backpack to coat a melee weapon (1 hr) or a full weapon magazine (up to 10 rounds) as Silvered.',
            ingredients: [
                { keyword: 'silver dust', label: 'Powdered Silver Dust', qty: 1 },
                { keyword: ['pine pitch', 'pitch oil', 'lamp oil'], label: 'Pine Pitch & Lamp Oil', qty: 1 }
            ],
            outputRaw: 'Liquid Silver Vial',
            outputMatch: 'liquid silver'
        },
        {
            id: 'craft_incendiary_vial',
            unlocked: false,
            unlockCode: 'INCENDIARY-VIAL',
            legacyIds: ['craft_incendiary_bullets'],
            unlockAliases: ['INCENDIARY-ROUNDS'],
            tierHint: 'Investment Gunsmith Vial',
            name: 'Incendiary Oil Vial',
            badge: '+1d4 Fire (Full Mag / Blade)',
            desc: 'Distill brimstone sulfur & pine pitch into an oil coating vial (cannot craft bullets directly). Press Coat to apply +1d4 Fire to a melee blade (10 min) or coat a full magazine/quiver (up to 10 rounds).',
            ingredients: [
                { keyword: 'sulfur', label: 'Brimstone & Pitch Sulfur', qty: 1 },
                { keyword: ['pine pitch', 'pitch oil', 'lamp oil'], label: 'Pine Pitch & Lamp Oil', qty: 1 }
            ],
            outputRaw: 'Incendiary Oil Vial',
            outputMatch: 'incendiary oil vial'
        },
        {
            id: 'craft_witch_iron_vial',
            unlocked: false,
            unlockCode: 'WITCH-IRON',
            tierHint: 'Rare Bog-Witch Formula (Found Only)',
            name: 'Witch-Iron Oil Vial',
            badge: '+1 Hit / +1 Dmg (Full Mag / Blade)',
            desc: 'Boil Powdered Silver Dust, Alchemical Catalyst, and Wolfbane Root over witch-peat fire. Coats an entire firearm magazine/cylinder or a melee blade (+1 Hit & +1 Magical Damage; bypasses nonmagical immunity). Learned only from the Carved Bog-Witch Runestone in Berez.',
            ingredients: [
                { keyword: 'silver dust', label: 'Powdered Silver Dust', qty: 1 },
                { keyword: 'alchemical catalyst', label: 'Alchemical Catalyst', qty: 1 },
                { keyword: 'wolfbane', label: 'Svalich Wolfbane Root', qty: 1 }
            ],
            outputRaw: 'Witch-Iron Oil Vial',
            outputMatch: 'witch-iron oil vial'
        },
        {
            id: 'craft_fire_flask',
            unlocked: false,
            unlockCode: 'BRIMSTONE',
            tierHint: 'Volatile Concoction',
            name: 'Alchemist\'s Fire Flask',
            badge: '1d4 Fire / Turn',
            desc: 'Volatile flask of Brimstone Sulfur suspended in Pine Pitch Oil; ignites on impact (DC 10 DEX Check to extinguish).',
            ingredients: [
                { keyword: 'sulfur', label: 'Brimstone & Pitch Sulfur', qty: 1 },
                { keyword: ['pine pitch', 'pitch oil', 'lamp oil'], label: 'Pine Pitch & Lamp Oil', qty: 1 }
            ],
            outputRaw: 'Alchemist\'s Fire Flask',
            outputMatch: 'alchemist\'s fire'
        },
        {
            id: 'craft_smoke_bomb',
            unlocked: false,
            unlockCode: 'ASH-CLOUD',
            tierHint: 'Tactical Gadget',
            name: 'Ash-Cloud Smoke Bomb',
            badge: '15-ft Obscured',
            desc: 'Compact sulfur-herb sphere that bursts into a 15-ft radius cloud of choking fog for 1 minute.',
            ingredients: [
                { keyword: 'sulfur', label: 'Brimstone & Pitch Sulfur', qty: 1 },
                { keyword: 'medicinal herb', label: 'Dried Herbs / Tinder', qty: 1 }
            ],
            outputRaw: 'Ash-Cloud Smoke Bomb',
            outputMatch: 'smoke bomb'
        },
        {
            id: 'craft_phosphor_bomb',
            unlocked: false,
            unlockCode: 'PHOSPHOR',
            tierHint: 'Monster-Hunter Gadget',
            name: 'Alchemical Phosphor Flash-Bomb',
            badge: '2d6 Fire/Rad + Blind',
            desc: 'Alchemical flash sphere packed with sulfur, silver filings, and alembic salt (30 ft, 10-ft radius, DC 13 DEX/CON Save or 2d6 Fire/Radiant + Blind 1 turn).',
            ingredients: [
                { keyword: 'sulfur', label: 'Brimstone & Pitch Sulfur', qty: 1 },
                { keyword: 'silver dust', label: 'Powdered Silver Dust', qty: 1 },
                { keyword: 'alchemical catalyst', label: 'Alchemical Catalyst', qty: 1 }
            ],
            outputRaw: 'Alchemical Phosphor Flash-Bomb',
            outputMatch: 'phosphor'
        },
        {
            id: 'craft_camp_kit',
            unlocked: false,
            unlockCode: 'MIST-CAMP',
            tierHint: 'Field Survival Craft (DC 14 Survival)',
            name: 'Mist-Ward Traveler\'s Camp Kit',
            badge: 'Wilderness True Long Rest',
            desc: 'Heavy survival shelter build (DC 14 Survival at table): pitch-sealed dire-pelt canvas tent & silver-salt perimeter ward enabling a True Long Rest outdoors.',
            ingredients: [
                { keyword: ['dire-pelt', 'treated pelt', 'waxed canvas'], label: 'Treated Dire-Pelt & Waxed Canvas', qty: 2 },
                { keyword: ['pine pitch', 'pitch oil', 'lamp oil'], label: 'Pine Pitch & Lamp Oil', qty: 2 },
                { keyword: 'wolfbane', label: 'Svalich Wolfbane Root', qty: 1 },
                { keyword: 'silver dust', label: 'Powdered Silver Dust', qty: 1 }
            ],
            outputRaw: 'Mist-Ward Traveler\'s Camp Kit',
            outputMatch: 'mist-ward'
        },
        {
            id: 'craft_superior_healing',
            unlocked: false,
            unlockCode: 'MOONPETAL',
            tierHint: 'Rare Alchemy (Found Only)',
            name: 'Potion of Superior Healing',
            badge: '8d4 + 8 HP',
            desc: 'Rare master-grade Barovian elixir brewed with Svalich Moonpetal and double Alchemical Catalyst.',
            ingredients: [
                { keyword: 'medicinal herb', label: 'Medicinal Herbs', qty: 4 },
                { keyword: 'alchemical catalyst', label: 'Alchemical Catalyst', qty: 2 },
                { keyword: 'moonpetal', label: 'Svalich Moonpetal Blossom', qty: 1 }
            ],
            outputRaw: 'Potion of Superior Healing',
            outputMatch: 'potion of superior healing'
        },
        {
            id: 'craft_vampire_ward',
            unlocked: false,
            unlockCode: 'SUN-ASH',
            tierHint: 'Rare Sacred Vial (Found Only)',
            name: 'Sun-Ash Vial',
            badge: '+1d4 Radiant (6 Rounds / Blade)',
            desc: 'Luminous consecrated unguent of Moonpetal, Silver Dust, and Spring Water; press Coat to apply +1d4 Radiant to 1 melee weapon (10 min) or 6 rounds.',
            ingredients: [
                { keyword: 'moonpetal', label: 'Svalich Moonpetal Blossom', qty: 1 },
                { keyword: 'silver dust', label: 'Powdered Silver Dust', qty: 1 },
                { keyword: 'spring water', label: 'Pure Spring Water', qty: 1 }
            ],
            outputRaw: 'Sun-Ash Vial',
            outputMatch: 'sun-ash'
        },
        {
            id: 'craft_elixir_of_health',
            unlocked: false,
            unlockCode: 'HEART-ELIXIR',
            tierHint: 'Legendary Revival (Found Only)',
            name: 'Elixir of Health',
            badge: '50% HP Revive • Heartstone Ritual',
            desc: 'Distill EITHER Strahd\'s Shard of the Heart of Sorrow (K20) OR Morgantha\'s Night Hag Heartstone into a legendary draught that revives within 1 minute of death (50% Max HP, severed limbs knit, -2 penalty until Long Rest). Sacrifices the Heartstone permanently.',
            ingredients: [
                { keyword: ['shard of the heart of sorrow', 'sorrow-crystal core', 'sorrow shard', 'heart of sorrow', 'hag heartstone', 'night hag heartstone'], label: 'Heart of Sorrow Shard OR Night Hag Heartstone', qty: 1 },
                { keyword: 'alchemical catalyst', label: 'Alchemical Catalyst', qty: 2 },
                { keyword: 'moonpetal', label: 'Svalich Moonpetal Blossom', qty: 1 },
                { keyword: 'spring water', label: 'Pure Spring Water', qty: 1 }
            ],
            outputRaw: 'Elixir of Health',
            outputMatch: 'elixir of health'
        },
        {
            id: 'craft_night_sight_brew',
            unlocked: false,
            unlockCode: 'NIGHT-SIGHT',
            tierHint: 'Herbalist Concoction',
            name: 'Ghost-Cap Night-Sight Brew',
            badge: 'Darkvision 60 ft (2 hrs)',
            desc: 'Steep luminescent Ghost-Cap Forest Mushrooms in Pure Mountain Spring Water to pierce Barovian darkness and fog for 2 hours.',
            ingredients: [
                { keyword: 'ghost-cap', label: 'Ghost-Cap Forest Mushrooms', qty: 2 },
                { keyword: 'spring water', label: 'Pure Mountain Spring Water', qty: 1 }
            ],
            outputRaw: 'Ghost-Cap Night-Sight Brew',
            outputMatch: 'night-sight'
        },
        {
            id: 'craft_grave_salt_coating',
            unlocked: false,
            unlockCode: 'GRAVE-SALT',
            tierHint: 'Sanctified Hunter Vial',
            name: 'Consecrated Grave-Salt Coating',
            badge: '+1d6 Necrotic • Blocks Regen',
            desc: 'Suspend consecrated Grave-Salt in Pine Pitch Oil. Press Coat to apply +1d6 Necrotic & block target healing/regeneration on a blade or full mag.',
            ingredients: [
                { keyword: 'grave-salt', label: 'Grave-Salt Ward Pouch', qty: 1 },
                { keyword: ['pine pitch', 'pitch oil', 'lamp oil'], label: 'Pine Pitch & Lamp Oil', qty: 1 }
            ],
            outputRaw: 'Consecrated Grave-Salt Coating',
            outputMatch: 'grave-salt'
        },
        {
            id: 'craft_whisper_silk_snare',
            unlocked: false,
            unlockCode: 'SILK-SNARE',
            tierHint: 'Trapper Gadget',
            name: 'Whisper-Silk Snare & Grapple Kit',
            badge: '30-ft Grapple / DC 13 Snare',
            desc: 'Weave a Thick Spider Silk Gland around Cold-Iron barbs into a whisper-quiet 30-ft grapple cord or throwable snare (DC 13 DEX or Restrained).',
            ingredients: [
                { keyword: 'spider silk', label: 'Thick Spider Silk Gland', qty: 1 },
                { keyword: 'cold-iron', label: 'Cold-Iron Scrap Shards', qty: 1 }
            ],
            outputRaw: 'Whisper-Silk Snare & Grapple Kit',
            outputMatch: 'whisper-silk'
        },
        {
            id: 'craft_cold_iron_caltrops',
            unlocked: false,
            unlockCode: 'COLD-IRON',
            tierHint: 'Anti-Hag Smithing',
            name: 'Cold-Iron Caltrops',
            badge: '1d4 (+1d4 vs Fey/Hags)',
            desc: 'Hammer raw Cold-Iron Scrap Shards into jagged four-pronged caltrops covering a 10-ft square (DC 15 DEX Save or Speed 0 + bonus damage vs Fey & Hags!).',
            ingredients: [
                { keyword: 'cold-iron', label: 'Cold-Iron Scrap Shards', qty: 2 }
            ],
            outputRaw: 'Cold-Iron Caltrops',
            outputMatch: 'cold-iron caltrops'
        },
        {
            id: 'craft_predator_fang_talisman',
            unlocked: false,
            unlockCode: 'FANG-CHARM',
            tierHint: 'Vistani Hunter Charm',
            name: 'Predator\'s Fang Talisman',
            badge: 'Adv Intimidation • 1/LR vs Fear',
            desc: 'Bind two Dire Wolf Fangs with braided Svalich Wolfbane Root into an amulet granting Advantage on Intimidation and 1/Long Rest Advantage vs Frightened.',
            ingredients: [
                { keyword: 'wolf fang', label: 'Dire Wolf Fangs', qty: 2 },
                { keyword: 'wolfbane', label: 'Svalich Wolfbane Root', qty: 1 }
            ],
            outputRaw: 'Predator\'s Fang Talisman',
            outputMatch: 'fang talisman'
        },
        {
            id: 'craft_silver_smelt',
            unlocked: false,
            unlockCode: 'SILVER-SMELT',
            tierHint: 'Camp Crucible Refining',
            name: 'Powdered Silver Dust',
            badge: 'Refine Silverware / Quartz',
            desc: 'File down Tarnished Silver Cutlery or crush Ancient Silver-Veined Quartz into 1 pure pouch of Powdered Silver Dust for Holy Water or Silver Coatings.',
            ingredients: [
                { keyword: ['silver cutlery', 'silverware', 'silver-veined quartz', 'silver scrap'], label: 'Silver Cutlery or Silver-Veined Quartz', qty: 1 }
            ],
            outputRaw: 'Powdered Silver Dust',
            outputMatch: 'powdered silver dust'
        }
    ];

    // Shared 5e Item & Crafting Material Lore Dictionary (fallback across all 3 Player Sheets!)
    const SHARED_ITEM_LORE = [
        {
            match: ['mist-ward', 'camp kit', 'traveler\'s camp'],
            name: "Mist-Ward Traveler's Camp Kit",
            category: "PERMANENT SURVIVAL GEAR • Wilderness Long Rest Shelter",
            origin: "Barovian Expedition Gear",
            desc: "A rugged expedition shelter woven from pitch-sealed Dire Wolf hides, heavy waxed canvas, cedar perimeter stakes, a smokeless trench brazier, and silver-salt wolfbane cord.",
            effect: "• <strong>True Wilderness Long Rest (10 Min Setup • 4–6 Travelers):</strong> Allows the party to complete a <strong>full uninterrupted True Long Rest</strong> outdoors in the Svalich Woods or on the road (restoring 100% HP, Spell Slots, Sorcery Points, Superiority Dice, Help Tokens, &amp; clearing 1 Exhaustion level).<br>• <strong>Perimeter Ward &amp; Storm Cover:</strong> Grants <strong>+5 Group Stealth / Passive Perception</strong> against road patrols, chimes softly if beasts/undead cross within 30 ft, and grants <strong>Advantage on CON Saves</strong> vs freezing mountain weather.<br>• <em>Reusable permanent gear (must pitch on dry ground outside active dungeon rooms).</em>"
        },
        {
            match: ['silvered greatsword'],
            name: "Silvered Greatsword",
            category: "UNCOMMON SILVERED MARTIAL WEAPON • Heavy • Two-Handed",
            origin: "Vistani Silver Forge (Tser Pool G — 150 GP / +100 GP Plating) / Barovian Vaults",
            desc: "A massive two-handed steel greatsword whose beveled edges have been alchemically bonded with pure Barovian silver.",
            effect: "• <strong>Damage:</strong> <code>2d6 + STR</code> <strong>Silvered Slashing</strong> (Two-Handed, Heavy).<br>• <strong>Silvered Bane:</strong> Bypasses the nonmagical B/P/S damage resistances and immunities of <strong>Werewolves, Vampire Spawn, Wights, and Night Hags</strong>.<br>• <strong>5.5e Graze Mastery:</strong> If your attack roll misses a creature, you still deal damage equal to your <strong>STR modifier</strong>!"
        },
        {
            match: ['silvered rapier'],
            name: "Silvered Rapier",
            category: "UNCOMMON SILVERED MARTIAL WEAPON • Finesse • Vex",
            origin: "Amber Temple Treasury (X40), Vistani Forge (125 GP) or Ezmerelda (+1 Variant)",
            desc: "A balanced duelist's thrusting blade laminated in bright mirror-silver down the fuller.",
            effect: "• <strong>Damage:</strong> <code>1d8 + DEX/STR</code> <strong>Silvered Piercing</strong> (Finesse).<br>• <strong>Silvered Bane:</strong> Bypasses the nonmagical B/P/S damage resistances and immunities of Werewolves, Vampire Spawn, and Night Hags.<br>• <strong>5.5e Vex Mastery:</strong> Hitting grants you <strong>Advantage on your next attack roll</strong> against that creature before the end of your next turn!"
        },
        {
            match: ['silvered shortsword'],
            name: "Silvered Shortsword",
            category: "UNCOMMON SILVERED MARTIAL WEAPON • Finesse • Light • Vex",
            origin: "Ismark's Cellar Armory (E4), Rictavio's Wagon (N5) or Vistani Forge (110 GP)",
            desc: "A quick, close-quarters silver-plated short blade ideal for off-hand pairing or agile strikes.",
            effect: "• <strong>Damage:</strong> <code>1d6 + DEX/STR</code> <strong>Silvered Piercing</strong> (Finesse, Light).<br>• <strong>Silvered Bane:</strong> Bypasses Werewolf, Vampire Spawn &amp; Night Hag nonmagical resistances.<br>• <strong>5.5e Vex Mastery:</strong> Hitting grants <strong>Advantage on your next attack</strong> against that target before the end of your next turn!"
        },
        {
            match: ['silvered handaxe'],
            name: "Silvered Handaxe",
            category: "UNCOMMON SILVERED MARTIAL WEAPON • Light • Thrown • Vex",
            origin: "Tser Pool Vistani Forge (G — 105 GP) or Arasek Stockyard (N5)",
            desc: "A keen, silver-edged boarding hatchet balanced cleanly for dual-wielding or hurled strikes at fleeing wolves.",
            effect: "• <strong>Damage:</strong> <code>1d6 + STR</code> <strong>Silvered Slashing</strong> (Light, Thrown <code>20/60 ft</code>).<br>• <strong>Silvered Bane &amp; Vex Mastery:</strong> Bypasses Werewolf/Vampire/Hag nonmagical resistances and grants <strong>Advantage on your next attack</strong> after hitting!"
        },
        {
            match: ['silvered mace'],
            name: "Silvered Mace of the Morninglord",
            category: "UNCOMMON SILVERED SIMPLE WEAPON • Sap Mastery",
            origin: "Barovia Church (E5) or Vistani Silver Forge (105 GP)",
            desc: "A flanged war-mace crowned with sun-stamped silver flanges for crushing undead ribs.",
            effect: "• <strong>Damage:</strong> <code>1d6 + STR</code> <strong>Silvered Bludgeoning</strong> (Simple, 1H).<br>• <strong>Silvered Bane &amp; Sap Mastery:</strong> Bypasses Werewolf/Undead nonmagical resistances and imposes <strong>Disadvantage on the target's next attack roll</strong>!"
        },
        {
            match: ['silver-capped quarterstaff', 'silvered quarterstaff'],
            name: "Silver-Capped Quarterstaff",
            category: "UNCOMMON SILVERED SIMPLE WEAPON • Versatile • Topple",
            origin: "Vistani Forge (102 GP) or Barovian Scholar Stash",
            desc: "An ironwood mage's staff bound at both ferrules with heavy bands of stamped silver.",
            effect: "• <strong>Damage:</strong> <code>1d6</code> (1H) / <code>1d8</code> (2H) <strong>Silvered Bludgeoning</strong>.<br>• <strong>Silvered Bane &amp; Topple Mastery:</strong> Bypasses nonmagical resistances and forces targets hit to pass a <strong>CON Save or fall Prone</strong>!"
        },
        {
            match: ['father donovich\'s crossbow', 'donovich\'s crossbow', 'old crossbow'],
            name: "Father Donovich's Crossbow",
            category: "SIMPLE RANGED WEAPON • Two-Handed • Loading • Slow",
            origin: "Father Donovich's Rectory Quarters — Barovia Church (E5)",
            desc: "An old, oil-darkened ashwood light crossbow etched with a faded Morninglord sunburst along the stock, kept behind the priest's vestry door.",
            effect: "• <strong>Damage &amp; Range:</strong> <code>1d8 + DEX</code> Piercing (<code>80/320 ft</code>, Two-Handed, Ammunition: <strong>Crossbow Bolts</strong>).<br>• <strong>5.5e Slow Mastery:</strong> Hitting a creature reduces its Speed by <strong>10 ft</strong> until the start of your next turn.<br>• <strong>Loading Bolts:</strong> Fires standard bolts by default; click <strong>[Load]</strong> on the weapon card (or on <em>Silvered / Specialty Crossbow Bolts</em> in Backpack) to load special bolts."
        },
        {
            match: ['heavy crossbow'],
            name: "Heavy Crossbow",
            category: "MARTIAL RANGED WEAPON • Heavy • Two-Handed • Push",
            origin: "Ismark's Armory (E4), Arasek Stockyard (N5 — 50 GP) & Vallaki Guard",
            desc: "A steel-prodded arbalest cranked by stirrup and windlass for punching through heavy armor.",
            effect: "• <strong>Damage &amp; Range:</strong> <code>1d10 + DEX</code> Piercing (<code>100/400 ft</code>, Heavy, Two-Handed, Ammunition: <strong>Crossbow Bolts</strong>).<br>• <strong>5.5e Push Mastery:</strong> On a hit, you can push a Large or smaller target up to <strong>10 ft</strong> straight away from you!"
        },
        {
            match: ['hand crossbow'],
            name: "Hand Crossbow",
            category: "MARTIAL RANGED WEAPON • Light • One-Handed • Vex",
            origin: "Arasek Stockyard (N5 — 75 GP), Tser Pool Vistani (G) & Wereraven Caches",
            desc: "A compact, walnut-stocked one-handed crossbow favored by scouts, assassins, and Keepers of the Feather.",
            effect: "• <strong>Damage &amp; Range:</strong> <code>1d6 + DEX</code> Piercing (<code>30/120 ft</code>, Light, 1H, Ammunition: <strong>Crossbow Bolts</strong>).<br>• <strong>5.5e Vex Mastery:</strong> Hitting grants <strong>Advantage on your next attack roll</strong> against that creature before the end of your next turn!"
        },
        {
            match: ['light crossbow', 'crossbow'],
            name: "Light Crossbow",
            category: "SIMPLE RANGED WEAPON • Two-Handed • Loading • Slow",
            origin: "Bildrath's Mercantile (E1 — 25 GP+), Ismark's Armory (E4) & Arasek Stockyard (N5)",
            desc: "A reliable wooden crossbow with a latched iron trigger and horn-tipped prod.",
            effect: "• <strong>Damage &amp; Range:</strong> <code>1d8 + DEX</code> Piercing (<code>80/320 ft</code>, Two-Handed, Ammunition: <strong>Crossbow Bolts</strong>).<br>• <strong>5.5e Slow Mastery:</strong> Hitting a creature reduces its Speed by <strong>10 ft</strong> until the start of your next turn."
        },
        {
            match: ['longbow'],
            name: "Longbow",
            category: "MARTIAL RANGED WEAPON • Heavy • Two-Handed • Slow",
            origin: "Ismark's Armory (E4 — 50 GP), Arasek Stockyard (N5) & Vallaki Armory",
            desc: "A tall six-foot yew warbow strung with waxed linen for long-range sentry work.",
            effect: "• <strong>Damage &amp; Range:</strong> <code>1d8 + DEX</code> Piercing (<code>150/600 ft</code>, Heavy, Two-Handed, Ammunition: <strong>Arrows</strong>).<br>• <strong>5.5e Slow Mastery:</strong> Hitting a creature reduces its Speed by <strong>10 ft</strong> until the start of your next turn."
        },
        {
            match: ['shortbow', /\bbow\b/],
            name: "Shortbow",
            category: "SIMPLE RANGED WEAPON • Two-Handed • Vex",
            origin: "Bildrath's Mercantile (E1 — 25 GP+), Tser Pool Vistani (G) & Arasek Stockyard (N5)",
            desc: "A curved hunting bow suited for quick skirmishes through dense Svalich timber.",
            effect: "• <strong>Damage &amp; Range:</strong> <code>1d6 + DEX</code> Piercing (<code>80/320 ft</code>, Two-Handed, Ammunition: <strong>Arrows</strong>).<br>• <strong>5.5e Vex Mastery:</strong> Hitting grants <strong>Advantage on your next attack roll</strong> against that creature before the end of your next turn!"
        },
        {
            match: ['crossbow bolts'],
            name: "Crossbow Bolts (Standard)",
            category: "STANDARD AMMUNITION • Crossbows",
            origin: "Bildrath's Mercantile (E1 — 1 GP / 20), Arasek Stockyard (N5) & Guard Quivers",
            desc: "Iron-tipped quarrels fletched with stiff goose feathers for Light, Heavy, and Hand Crossbows.",
            effect: "• <strong>Standard Ammo:</strong> Fired automatically whenever a Crossbow is set to <strong>Standard</strong> mode (no Load step required — use <strong>[Load]</strong> only for Silvered or Specialty Bolts)."
        },
        {
            match: [/\barrows\b/],
            name: "Arrows (Standard)",
            category: "STANDARD AMMUNITION • Bows",
            origin: "Bildrath's Mercantile (E1 — 1 GP / 20), Arasek Stockyard (N5) & Hunter Quivers",
            desc: "Ashwood shafts with steel bodkin heads for Shortbows and Longbows.",
            effect: "• <strong>Standard Ammo:</strong> Fired automatically whenever a Bow is set to <strong>Standard</strong> mode (note: Bows fire <strong>Arrows</strong>, while Crossbows fire <strong>Crossbow Bolts</strong>)."
        },
        {
            match: ['silvered firearm', 'silvered bullets'],
            name: "Silvered Bullets",
            category: "UNCOMMON SILVERED AMMUNITION • Vistani Forge / Ismark (E4)",
            origin: "Ismark's Cellar Armory (E4), Tser Pool Vistani (G) & Arasek Stockyard (N5)",
            desc: "Heavy spherical rounds cast from melted silver Barovian coins.",
            effect: "• <strong>Load Into Firearm / Sling (Bonus Action in Combat):</strong> Shots fired bypass Werewolf immunity and Vampire Spawn/Night Hag nonmagical resistance."
        },
        {
            match: ['silvered arrows'],
            name: "Silvered Arrows",
            category: "UNCOMMON SILVERED AMMUNITION • Vistani Forge (G) / Dusk Elves (N9a)",
            origin: "Tser Pool Vistani Caravan (G) & Vallaki Dusk Elf Camp (N9a)",
            desc: "Goose-fletched hunting arrows fitted with razor-edged broadheads of beaten silver.",
            effect: "• <strong>Load Into Bow Quiver (Bonus Action):</strong> Hits bypass Werewolf, Vampire Spawn &amp; Hag nonmagical damage resistance."
        },
        {
            match: ['silvered bolts', 'silvered crossbow bolts', 'rictavio\'s silvered'],
            name: "Silvered Bolts",
            category: "UNCOMMON SILVERED AMMUNITION • Vistani Forge (G) / Rictavio (N5)",
            origin: "Tser Pool Vistani Forge (G), Arasek Stockyard (N5) & Rictavio's Wagon (N5)",
            desc: "Crisp-fletched crossbow bolts plated cleanly in hammered sterling silver.",
            effect: "• <strong>Load Into Crossbow (Bonus Action):</strong> Shots bypass Werewolf, Vampire Spawn &amp; Night Hag nonmagical damage resistances."
        },
        {
            match: ['hand crossbow'],
            name: "Rictavio's Jeweled Hand Crossbow",
            category: "UNIQUE RANGED WEAPON • 1-Handed • Light • Vex",
            origin: "Rictavio's Carnival Wagon Secret Box (Vallaki Area N5)",
            desc: "A compact, silver-inlaid repeating wrist crossbow worth 250 GP to Barovian collectors.",
            effect: "• <strong>Damage:</strong> <code>1d6 + DEX</code> Piercing (<code>30/120 ft</code>, <strong>1-Handed Light</strong> — can be fired off-hand alongside a 1H sword or gun).<br>• <strong>5.5e Vex Mastery:</strong> Hitting gives Advantage on your next attack."
        },
        {
            match: ['sunburst rounds', 'ezmerelda', 'sunburst cartridges', 'sunburst bullets', 'dawn-powder'],
            name: "Sunburst Rounds",
            category: "RARE RADIANT AMMUNITION • Firearms",
            origin: "Ezmerelda's Wagon (V1) or Abbey Barracks (S19)",
            desc: "Brass paper cartridges packed with silver filings and consecrated sunburst quartz.",
            effect: "• <strong>Load Into Specific Firearm (Bonus Action in Combat / Free Pre-Combat):</strong> Grants <strong>+1 Attack &amp; +1 Damage</strong>, deals an extra <strong>+1d6 Radiant</strong> on hit, counts as <strong>Silvered</strong>, and <strong>halts Vampire Regeneration for 1 round</strong>."
        },
        {
            match: ['sunburst arrows', 'morninglord sunburst arrows'],
            name: "Sunburst Arrows",
            category: "RARE RADIANT AMMUNITION • Bows",
            origin: "Shrine of the White Sun (S4) / Ezmerelda (V1)",
            desc: "Ashwood arrows tipped with sun-forged bronze and silvered broadheads.",
            effect: "• <strong>Load Into Bow Quiver (Bonus Action):</strong> Grants <strong>+1 Attack &amp; +1 Damage</strong>, deals an extra <strong>+1d6 Radiant</strong> on hit, counts as <strong>Silvered</strong>, and <strong>halts Vampire Regeneration for 1 round</strong>."
        },
        {
            match: ['sunburst bolts', 'sunburst crossbow bolts', 'morninglord sunburst bolts'],
            name: "Sunburst Bolts",
            category: "RARE RADIANT AMMUNITION • Crossbows",
            origin: "St. Andral Sanctuary (N1) / Van Richten Stockpile (N5)",
            desc: "Heavy oak bolts winged in white swan vanes and blessed sunburst iron.",
            effect: "• <strong>Load Into Crossbow (Bonus Action):</strong> Grants <strong>+1 Attack &amp; +1 Damage</strong>, deals an extra <strong>+1d6 Radiant</strong> on hit, counts as <strong>Silvered</strong>, and <strong>halts Vampire Regeneration for 1 round</strong>."
        },
        {
            match: ['witch-iron oil', 'witch-iron vial', 'bog-witch'],
            name: "Witch-Iron Oil Vial",
            category: "RARE ENHANCEMENT VIAL • Full Magazine / Blade",
            origin: "Barovian Hedge-Alchemy",
            desc: "Viscous swamp-alchemical oil etched with cold hedge-magic shimmer that binds instantly to lead, steel, or brass.",
            effect: "• <strong>Coat Weapon or Full Magazine (Bonus Action / Free Pre-Combat):</strong> Press <strong>Coat</strong> in Backpack to coat either a <strong>full loaded firearm/crossbow/bow magazine</strong> (turning every round inside into +1 Hex-Iron rounds!) OR <strong>1 melee weapon</strong> for 1 hour (<strong>+1 Attack &amp; +1 Magical Damage</strong>, bypassing nonmagical resistance)."
        },
        {
            match: ['hex-iron bullets', 'witch-iron bullets', 'baba lysaga', '+1 magical sling', '+1 firearm bullets', '+1 bullets'],
            name: "Hex-Iron Bullets",
            category: "ENCHANTED AMMUNITION • +1 Hit / +1 Magical Damage",
            origin: "Hedge-Enchanted Munitions",
            desc: "Lead-and-silver rounds shimmering with dark hedge-enchanted witch-iron.",
            effect: "• <strong>Load Into Firearm (Bonus Action):</strong> Grants a <strong>+1 bonus to Attack and Damage rolls</strong> and overcomes nonmagical resistances."
        },
        {
            match: ['incendiary oil vial', 'brimstone spark-oil', 'incendiary vial'],
            name: "Incendiary Oil Vial",
            category: "ALCHEMICAL COATING VIAL • Full Magazine / Blade",
            origin: "Barovian Alchemical Coating",
            desc: "Amber bottle of stabilized liquid brimstone formulated to glaze bullets or steel blades without fouling barrels.",
            effect: "• <strong>Coat Weapon or Magazine (Bonus Action / Free Pre-Combat):</strong> Press <strong>Coat</strong> in Backpack to coat up to <strong>10 loaded rounds</strong> (turning them into Incendiary Rounds/Arrows/Bolts) OR coat <strong>1 melee weapon</strong> for 10 minutes (<strong>+1d4 Fire damage</strong> on hit!)."
        },
        {
            match: ['incendiary rounds', 'incendiary bullets', 'brimstone bullets', 'fire bullets'],
            name: "Incendiary Rounds",
            category: "ALCHEMICAL FIRE AMMUNITION • Bought or Coated via Vial",
            origin: "Arasek Stockyard (N5), Petru Forge (G), or Coated with Incendiary Oil Vial",
            desc: "Hollow-point firearm slugs sealed with yellow brimstone paste that sparks on impact.",
            effect: "• <strong>Load Into Individual Firearm (Bonus Action):</strong> Adds <strong>+1d4 Fire damage</strong> on hit, ignites flammable objects, and disrupts regeneration stopped by flame."
        },
        {
            match: ['fire arrows', 'pitch-tipped fire arrows', 'incendiary arrows'],
            name: "Fire Arrows",
            category: "ALCHEMICAL FIRE AMMUNITION • Bows",
            origin: "Arasek Stockyard (N5), Tser Pool Caravan (G), or Coated via Incendiary Oil Vial",
            desc: "Barbed broadheads wrapped in oil-soaked pitchcloth.",
            effect: "• <strong>Load Into Bow Quiver (Bonus Action):</strong> Adds <strong>+1d4 Fire damage</strong> on hit and ignites flammable webs, thatch, or blight tendrils."
        },
        {
            match: ['fire bolts', 'fire crossbow bolts', 'brimstone fire crossbow bolts', 'incendiary bolts'],
            name: "Fire Bolts",
            category: "ALCHEMICAL FIRE AMMUNITION • Crossbows",
            origin: "Arasek Stockyard (N5), Vallaki Armory, or Coated via Incendiary Oil Vial",
            desc: "Short steel quarrels collared with striker flint and pine-pitch rings.",
            effect: "• <strong>Load Into Crossbow (Bonus Action):</strong> Adds <strong>+1d4 Fire damage</strong> on hit."
        },
        {
            match: ['poisoned bullets', 'pale tincture poisoned bullets', 'poison bullets'],
            name: "Poisoned Bullets",
            category: "TOXIC AMMUNITION • Firearms",
            origin: "Old Bonegrinder (O3), Wachterhaus Cellar, or Arrigal (N9)",
            desc: "Wax-capped bullets housing a bitter toxic serum inside a hollow tip.",
            effect: "• <strong>Load Into Firearm (Bonus Action):</strong> Deals an extra <strong>+1d6 Poison damage</strong> on hit; struck creatures must pass a <strong>DC 12 CON Save or become Poisoned</strong> until the end of their next turn."
        },
        {
            match: ['poisoned arrows', 'venom arrows', 'poison arrows', 'nightshade venom arrows'],
            name: "Poisoned Arrows",
            category: "TOXIC AMMUNITION • Bows",
            origin: "Svalich Woods Scouts / Old Bonegrinder (O3) / Vistani Camp (N9)",
            desc: "Dark green-fletched arrows grooved along the tip to hold belladonna serum.",
            effect: "• <strong>Load Into Bow Quiver (Bonus Action):</strong> Deals an extra <strong>+1d6 Poison damage</strong> on hit; target must pass a <strong>DC 12 CON Save or become Poisoned</strong> until the end of its next turn."
        },
        {
            match: ['poisoned bolts', 'venom-dipped', 'venom bolts', 'poison bolts'],
            name: "Poisoned Bolts",
            category: "TOXIC AMMUNITION • Crossbows",
            origin: "Vallaki Vistani Camp (Arrigal — Area N9)",
            desc: "Blackened iron bolts steeped in serpentine gall by Vistani assassins.",
            effect: "• <strong>Load Into Crossbow (Bonus Action):</strong> Deals an extra <strong>+1d6 Poison damage</strong> on hit; target must pass a <strong>DC 12 CON Save or become Poisoned</strong> until the end of its next turn."
        },
        {
            match: ['necrotic bullets', 'grave-salt necrotic bullets'],
            name: "Necrotic Bullets",
            category: "SHADOW AMMUNITION • Firearms",
            origin: "Ruins of Berez (U3) / Amber Temple Vaults (X40)",
            desc: "Charcoal-gray rounds packed with chilled grave salt and ground crypt bone.",
            effect: "• <strong>Load Into Firearm (Bonus Action):</strong> Deals an extra <strong>+1d6 Necrotic damage</strong> on hit, and the target <strong>cannot regain Hit Points</strong> until the start of your next turn."
        },
        {
            match: ['necrotic arrows', 'shadow-bone necrotic arrows'],
            name: "Necrotic Arrows",
            category: "SHADOW AMMUNITION • Bows",
            origin: "Dusk Elf Sanctuary / Amber Temple Vaults (X40)",
            desc: "Blackened bone-tipped arrows humming with icy Shadowfell stillness.",
            effect: "• <strong>Load Into Bow Quiver (Bonus Action):</strong> Deals an extra <strong>+1d6 Necrotic damage</strong> on hit, and the target <strong>cannot regain Hit Points</strong> until the start of your next turn."
        },
        {
            match: ['necrotic bolts', 'necrotic crossbow bolts', 'grave-salt necrotic bolts'],
            name: "Necrotic Bolts",
            category: "SHADOW AMMUNITION • Crossbows",
            origin: "Amber Temple Treasury (X40) / Ravenloft Crypts",
            desc: "Cold iron quarrels dusted in grave-salt and preserved lich-ash.",
            effect: "• <strong>Load Into Crossbow (Bonus Action):</strong> Deals an extra <strong>+1d6 Necrotic damage</strong> on hit, and the target <strong>cannot regain Hit Points</strong> until the start of your next turn."
        },
        {
            match: ['oil of sharpness'],
            name: "Oil of Sharpness",
            category: "VERY RARE COATING VIAL • Masterwork Alchemy",
            origin: "Rare Barovian Hoard",
            desc: "Clear, gelatinous alchemical oil shimmering with suspended silver diamond-shards.",
            effect: "• <strong>Coat Blade or Magazine (1 Action in Combat / Free Pre-Combat):</strong> Press <strong>Coat</strong> in Backpack to buff a slashing/piercing melee blade (1 hr) OR coat the front <strong>5 rounds</strong> of a ranged weapon for <strong>+3 Attack and +3 Damage</strong>!"
        },
        {
            match: ['wyvern venom', 'wyvern-venom'],
            name: "Wyvern Venom Vial",
            category: "RARE LETHAL VENOM VIAL • Assassin Toxin",
            origin: "Exotic Poisoner's Stock",
            desc: "Concentrated amber mountain-wyvern venom bottled in slender black glass ampoules.",
            effect: "• <strong>Coat Blade or Round (Bonus Action):</strong> Press <strong>Coat</strong> in Backpack to coat a slashing/piercing melee blade (next hit) OR 1 round per dose of a loaded ranged weapon. Forces a <strong>DC 15 CON Save or takes 7d6 Poison damage</strong> (half on success)."
        },
        {
            match: ['pale tincture'],
            name: "Pale Tincture Vial",
            category: "RARE POISON COATING VIAL • Toxic Serum",
            origin: "Alchemical Toxin",
            desc: "Oily translucent poison that clings cleanly to cold steel and lead tips.",
            effect: "• <strong>Coat Blade or Rounds (Bonus Action):</strong> Press <strong>Coat</strong> to coat 1 slashing/piercing melee blade (1 min) OR up to 3 loaded rounds. Target makes a <strong>DC 16 CON Save or takes +1d6 Poison damage and becomes Poisoned</strong>."
        },
        {
            match: ['hag heartstone', 'night hag heartstone'],
            name: "Morgantha's Cracked Night Hag Heartstone",
            category: "RARE WONDROUS GEM • Old Bonegrinder Boss Drop",
            origin: "Old Bonegrinder Windmill (Morgantha — Session 3)",
            desc: "A lustrous jet-black stone veined with deep internal fractures, braided onto blacksinew cord.",
            effect: "• <strong>Purifying Touch (1/Day Action):</strong> Cure any 1 disease, poison, or hag nightmare curse.<br>• <strong>Soul-Tether Ward:</strong> Grants <strong>Advantage on Death Saving Throws</strong> while carried."
        },
        {
            match: ['specialty bullet sling', 'bullet sling', 'specialty cartridge rig', 'cartridge rig', 'munitions sling', 'ammo rig', 'cartridge case', 'munitions belt'],
            name: "Partitioned Bullet Sling & Pouch",
            category: "FIREARM STORAGE GEAR • 15 GP (Any Shop)",
            origin: "Bildrath's (E1), Tser Pool Outfitters (G), Arasek Stockyard (N5), or Krezk Supply (S3)",
            desc: "A rugged oiled-leather cross-body bullet sling fitted with five numbered waterproof brass compartments for storing multiple specialty bullet types safely separated.",
            effect: "• <strong>Unlocks Firearm Specialty Load:</strong> Carrying this sling in your Backpack lets you safely carry multiple specialty bullet types (<em>Silvered, Incendiary, Poisoned, Sunburst, Necrotic</em>) and unlocks the <strong>Load</strong> button on your firearms.<br>• <em>(Standard brass clips &amp; speedloaders still use your starting Gunslinger Bandolier).</em>"
        },
        {
            match: ['rictavio\'s silvered bolts', 'rictavio\'s silvered crossbow bolts'],
            name: "Rictavio's Silvered Bolts",
            category: "UNCOMMON SILVERED AMMUNITION • Area N5",
            origin: "Rictavio's Carnival Wagon Secret Chest (Vallaki Area N5)",
            desc: "Needle-pointed crossbow bolts sheathed cleanly in pure sterling silver.",
            effect: "• <strong>Load Into Crossbow (Bonus Action):</strong> Shots fired bypass Werewolf, Vampire Spawn &amp; Night Hag nonmagical damage resistances."
        },
        {
            match: ['silvered bolts', 'silvered crossbow bolts', 'silver bolts'],
            name: "Silvered Bolts",
            category: "UNCOMMON SILVERED AMMUNITION • Vistani Forge (G) / Arasek (N5)",
            origin: "Tser Pool Vistani Silver Forge (G) & Arasek Stockyard (Vallaki N5)",
            desc: "Crisp-fletched crossbow bolts plated cleanly in hammered Barovian silver.",
            effect: "• <strong>Load Into Crossbow (Bonus Action):</strong> Shots bypass Werewolf, Vampire Spawn &amp; Night Hag nonmagical damage resistances."
        },
        {
            match: ['cloak of protection'],
            name: "Cloak of Protection",
            category: "UNCOMMON WONDROUS CLOAK • Attunement Required",
            origin: "Barovian Vaults / Death House Reliquary (M34)",
            desc: "A heavy, silver-hemmed charcoal wool mantle stitched with abjuration threads.",
            effect: "• <strong>Protective Ward:</strong> Grants <strong>+1 bonus to Armor Class</strong> and <strong>+1 bonus to ALL Saving Throws</strong> while attuned."
        },
        {
            match: ['gold statuette of saint markovia', 'gold statuette'],
            name: "Gold Statuette of Saint Markovia",
            category: "UNCOMMON HOLY RELIC • Abbey of St. Markovia (S13)",
            origin: "Abbey of Saint Markovia Altar Reliquary (Krezk Area S13)",
            desc: "A fist-sized solid gold effigy of the sainted priestess Markovia (250 GP • No Attunement).",
            effect: "• <strong>Saint's Blessing:</strong> Any Good-aligned creature carrying this statuette gains a <strong>+1 bonus to ALL Saving Throws</strong>!"
        },
        {
            match: ['shard of the heart of sorrow', 'sorrow-crystal core', 'sorrow shard', 'heart of sorrow'],
            name: "Shard of the Heart of Sorrow",
            category: "MYSTERIOUS CRIMSON CRYSTAL • Unique Relic Fragment",
            origin: "Shattered Crystal Relic",
            desc: "A cold, fist-sized prism of dark ruby crystal that pulses faintly in the palm like a slowed heartbeat, humming with dense ancient magic.",
            effect: "• <strong>Unusual Relic Core:</strong> Far too potent for ordinary field brewing. Only an ancient arcane scholar, forbidden text, or master alchemist might know how to unlock its true potential.",
            isCraftableReagent: true
        },
        {
            match: ['elixir of health', 'elixir of life'],
            name: "Elixir of Health",
            category: "LEGENDARY REVIVAL POTION • Extra Rare",
            origin: "Ancient Barovian Masterwork Elixir",
            desc: "A glowing golden-crimson draught radiating uncorrupted vitality and divine restoration—an exceedingly rare restorative few in Barovia have ever seen.",
            effect: "• <strong>Action (Within 1 Minute of Death):</strong> Administer to a creature that has died within the last minute. The creature returns to life with <strong>Hit Points equal to half of its maximum HP (50%)</strong>, and any <strong>severed limbs are knit back together</strong>!<br>• <strong>Aftermath Penalty:</strong> The revived creature suffers a <strong>-2 penalty to all attack rolls, saving throws, and ability checks</strong> until finishing a Long Rest."
        },
        {
            match: ['antitoxin'],
            name: "Barovian Antitoxin Tonic",
            category: "ALCHEMICAL CONSUMABLE • Poison Remedy",
            origin: "Barovian Herbal Remedy",
            desc: "A sharp, pine-bitter purple draught brewed to neutralize swamp serpents, spider venom, and hag toxins.",
            effect: "• <strong>Action to Drink (1-Hour Duration):</strong> Grants <strong>Advantage on Saving Throws against Poison</strong> (and against the Poisoned condition) for <strong>1 full hour</strong>."
        },
        {
            match: ['liquid silver'],
            name: "Liquid Silver Vial",
            category: "ALCHEMICAL COATING VIAL • Silvered Treatment",
            origin: "Silversmith's Oil",
            desc: "A swirling glass phial of pure silver filings suspended in amber pine resin oil.",
            effect: "• <strong>Coat Melee Blade or Full Magazine (Bonus Action / Free Pre-Combat):</strong> Press <strong>Coat</strong> in Backpack to coat either <strong>1 melee weapon</strong> (1 hour) OR a <strong>full loaded magazine (up to 10 rounds)</strong>. Coated weapons &amp; rounds count as <strong>Silvered</strong> (remaining coated rounds return as Silvered Bullets/Arrows/Bolts on Reload/Unload)."
        },
        {
            match: ['alchemist\'s fire'],
            name: "Alchemist's Fire Flask",
            category: "TACTICAL ALCHEMICAL FLASK • Incendiary",
            origin: "Volatile Alchemy",
            desc: "A wax-sealed clay flask packed with volatile sulfur pitch that bursts into clinging flame on impact.",
            effect: "• <strong>Action (Ranged Attack, 20 ft):</strong> On a hit, the target takes <strong>1d4 Fire damage at the start of each of its turns</strong> until a creature uses an Action to pass a <strong>DC 10 DEX Check</strong> to extinguish the flames."
        },
        {
            match: ['phosphor'],
            name: "Alchemical Phosphor Flash-Bomb",
            category: "TACTICAL ALCHEMICAL GADGET • Flash-Bomb",
            origin: "Hunter's Munition",
            desc: "A brass-seamed glass sphere packed with white phosphorus, magnesium flakes, and powdered silver.",
            effect: "• <strong>Action (Throw 30 ft, 10-ft Radius):</strong> Targets make a <strong>DC 13 DEX or CON Save</strong> or take <strong>2d6 Fire/Radiant damage</strong> and are <strong>Blinded until the end of their next turn</strong> (also illuminates magical blood-mist &amp; invisible foes!)."
        },
        {
            match: ['smoke bomb'],
            name: "Ash-Cloud Smoke Bomb",
            category: "TACTICAL ALCHEMICAL GADGET • Concealment",
            origin: "Alchemical Munition",
            desc: "A tight gray clay sphere filled with dry herbs and sulfur dust.",
            effect: "• <strong>Action (Throw up to 30 ft):</strong> Bursts into a <strong>15-foot-radius cloud of thick smoke</strong> lasting <strong>1 minute</strong> (or 1 round in strong wind). The area is <strong>Heavily Obscured</strong>, breaking enemy sightlines and covering Stealth or retreats."
        },
        {
            match: ['sun-ash'],
            name: "Sun-Ash Vial",
            category: "SACRED COATING VIAL • Consecrated Salve",
            origin: "Consecrated Alchemy",
            desc: "A luminous pale-gold salve warm to the touch, shimmering faintly like trapped dawnlight.",
            effect: "• <strong>Coat Weapon or Front Rounds (Bonus Action / Pre-Combat):</strong> Press <strong>Coat</strong> to coat <strong>1 melee weapon</strong> (10 min) OR front <strong>6 rounds</strong>. Hits deal an extra <strong>+1d4 Radiant damage</strong> (and halt regeneration on Crit)."
        },
        {
            match: ['potion of superior healing'],
            name: "Potion of Superior Healing",
            category: "RARE HEALING CONSUMABLE • Master Elixir",
            origin: "Rare Apothecary Draught",
            desc: "A glowing scarlet elixir dense with luminous ruby flecks—far stronger than standard apothecary draughts.",
            effect: "• <strong>Bonus Action (Self) / Action (Ally):</strong> Restores <strong>8d4 + 8 Hit Points (Avg 28 HP)</strong> — caps strictly at Max HP (does not grant Temporary HP)."
        },
        {
            match: ['potion of false vitality', 'false vitality'],
            name: "Potion of False Vitality",
            category: "TEMP HP CONSUMABLE • Common/Uncommon (6 GP)",
            origin: "Tser Pool Vistani Apothecary (G) / Vallaki Arasek Stockyard (N5)",
            desc: "A chill cobalt-silver vial swirling with ghostly frost-motes reminiscent of the False Life spell.",
            effect: "• <strong>Bonus Action (Self) / Action (Ally):</strong> Grants <strong>1d6 + 4 Temporary Hit Points (Avg 7.5)</strong> lasting <strong>1 hour</strong>.<br>• <strong>Standard 5e Rule:</strong> Does not restore actual HP and <strong>does not stack</strong> with existing Temporary HP (keeps whichever pool is higher).",
            useViaRpg: true,
            useBtnClass: "btn-act-temp",
            useBtnLabel: "🛡️ Drink 1 (+1d6+4 Temp HP)"
        },
        {
            match: ['vistani stag-blood tonic', 'stag-blood tonic', 'stag blood tonic'],
            name: "Vistani Stag-Blood Tonic",
            category: "TEMP HP CONSUMABLE • Uncommon (18 GP)",
            origin: "Vistani Encampments (G / N9) / Ezmerelda's Wagon (V1)",
            desc: "A hot, spiced crimson-amber cordial brewed from mountain pine resin, wild heart-root, and winter stag vigor.",
            effect: "• <strong>Bonus Action (Self) / Action (Ally):</strong> Grants <strong>2d6 + 4 Temporary Hit Points (Avg 11)</strong> for <strong>1 hour</strong> (5e non-stacking — keeps the higher pool) AND <strong>Advantage on your next Strength or Constitution Saving Throw</strong> within the hour.<br>• Does not restore missing HP.",
            useViaRpg: true,
            useBtnClass: "btn-act-temp",
            useBtnLabel: "🩸 Drink 1 (+2d6+4 Temp HP)"
        },
        {
            match: ["morninglord's overflow elixir", 'morninglord overflow elixir', 'overflow elixir'],
            name: "Morninglord's Overflow Elixir",
            category: "OVERHEAL CONSUMABLE • Uncommon (12 GP)",
            origin: "Church of the Morninglord (E5) / St. Andral's (N1) / Blue Water Inn (N2q)",
            desc: "A warm rose-gold draught flecked with liquid dawn-amber that seals wounds and wraps surplus vitality into a shimmering ward.",
            effect: "• <strong>Bonus Action (Self) / Action (Ally):</strong> Restores <strong>2d6 + 2 Hit Points (Avg 9 HP)</strong>.<br>• <strong>Overheal Ward (1 Hour):</strong> Any healing beyond your Max HP converts into <strong>Temporary Hit Points</strong> lasting <strong>1 hour</strong> (5e non-stacking — replaces lower Temp HP, never stacks).",
            useViaRpg: true,
            useBtnClass: "btn-act-heal",
            useBtnLabel: "✨ Drink 1 (2d6+2 HP ➔ Temp)"
        },
        {
            match: ['sun-spun aegis draught', 'sun spun aegis draught', 'aegis draught'],
            name: "Sun-Spun Aegis Draught",
            category: "OVERHEAL CONSUMABLE • Rare (38 GP)",
            origin: "Abbey of St. Markovia (S13) / Argynvostholt (Q28) / Amber Temple (X)",
            desc: "An iridescent golden-crimson phial infused with consecrated dawn-salts, bottled for sieges against Barovia's apex predators.",
            effect: "• <strong>Bonus Action (Self) / Action (Ally):</strong> Restores <strong>4d4 + 4 Hit Points (Avg 14 HP)</strong>.<br>• <strong>Overheal Aegis (1 Hour):</strong> Any healing beyond your Max HP converts into <strong>Temporary Hit Points</strong> lasting <strong>1 hour</strong> (5e non-stacking — keeps whichever Temp HP pool is higher).",
            useViaRpg: true,
            useBtnClass: "btn-act-heal",
            useBtnLabel: "🌟 Drink 1 (4d4+4 HP ➔ Temp)"
        },
        {
            match: ['carved bog-witch runestone', 'bog-witch runestone'],
            name: "Carved Bog-Witch Runestone",
            category: "RARE RECIPE SLAB • Code: WITCH-IRON",
            origin: "Ruins of Berez Marsh Altar (U) or Hut Strongbox (U3)",
            desc: "A thumb-sized river slate scratched with spiral witch-knots describing how alembic salt, silver dust, and wolfbane bind magic into oil.",
            effect: "• <strong>Study in Backpack:</strong> Unlocks the <strong>Witch-Iron Oil Vial</strong> recipe permanently on your Crafting Workbench (<code>1x Powdered Silver Dust + 1x Alchemical Catalyst + 1x Wolfbane Root</code>)."
        },
        {
            match: ['charred brimstone ignition slate', 'ignition slate'],
            name: "Charred Brimstone Ignition Slate",
            category: "RECIPE FORMULA • Code: INCENDIARY-VIAL",
            origin: "Arasek Stockyard / Petru Forge / Blinsky Bench (180 GP Investment)",
            desc: "Soot-smudged tin-and-slate workshop plate etched with ratios for suspended liquid-fire oil.",
            effect: "• <strong>Study in Backpack:</strong> Unlocks the <strong>Incendiary Oil Vial</strong> recipe permanently on your Crafting Workbench (<code>1x Brimstone Sulfur + 1x Pine Pitch &amp; Lamp Oil</code>)."
        },
        {
            match: ['silver-suspend foundry ledger', 'foundry ledger'],
            name: "Petru's Silver-Suspend Foundry Ledger",
            category: "RECIPE FORMULA • Code: SILVER-COAT",
            origin: "Tser Pool Vistani Forge (G) / Rictavio's Ledger (N5) (200 GP Investment)",
            desc: "Copper-clasp smithing notebook detailing silver filing suspension in clear pine oil.",
            effect: "• <strong>Study in Backpack:</strong> Unlocks the <strong>Liquid Silver Vial</strong> recipe permanently on your Crafting Workbench (<code>1x Powdered Silver Dust + 1x Pine Pitch &amp; Lamp Oil</code>)."
        },
        {
            match: ['amber temple heartstone wall-rubbing', 'heartstone wall-rubbing'],
            name: "Amber Temple Heartstone Wall-Rubbing",
            category: "LEGENDARY RECIPE TRANSCRIPT • Code: HEART-ELIXIR",
            origin: "Amber Temple Library Soot Mural (X30) / Exethanter (X27) / Abbot (S13)",
            desc: "Charcoal-on-parchment rubbing capturing Khazan-era transmutation sigils for shattering a living crystal Heartstone.",
            effect: "• <strong>Study in Backpack:</strong> Unlocks the <strong>Elixir of Health</strong> recipe permanently on your Crafting Workbench."
        },
        {
            match: ['treated pelt', 'dire-pelt', 'waxed canvas'],
            name: "Treated Dire-Pelt & Waxed Canvas Bundle",
            category: "RAW MATERIAL • Weatherproof Hide & Cloth",
            origin: "Barovian Wilderness & Trade Goods",
            desc: "Heavy double-stitched waxed sailcloth rolled tightly with thick, rain-shedding gray wolf hide.",
            effect: "• <strong>Crafting &amp; Trade Material:</strong> Sturdy enough to build rugged wilderness shelter gear if you know the craft, or worth good coin to outfitters, tanners, and traveling Vistani.",
            isCraftableReagent: true
        },
        {
            match: ['alchemical catalyst', 'catalyst'],
            name: "Alchemical Catalyst",
            category: "RARE ALCHEMICAL MATERIAL",
            origin: "Refined Alembic Reagent",
            desc: "A stoppered glass vial of crystalline crimson alembic salts that hum faintly with volatile heat. Even a pinch visibly sharpens ordinary herbal infusions.",
            effect: "• <strong>Alchemical Reagent:</strong> A potent stabilizer capable of elevating ordinary brews, oils, or volatile mixtures into something far stronger once the right formulas are learned—or prized by skilled apothecaries and alchemists.",
            isCraftableReagent: true
        },
        {
            match: ['silver dust'],
            name: "Powdered Silver Dust",
            category: "UNCOMMON MATERIAL • Refined Silver Filings",
            origin: "Silversmith & Hunter Stock",
            desc: "Fine, moon-bright silver filings sealed inside a folded packet of waxed vellum to keep out Barovia's damp.",
            effect: "• <strong>Crafting &amp; Trade Material:</strong> Sought after by monster hunters, priests, and alchemists alike. Can be worked into protective preparations, blade treatments, or consecrated mixtures with the right know-how.",
            isCraftableReagent: true
        },
        {
            match: ['wolfbane'],
            name: "Svalich Wolfbane Root",
            category: "WILD HERB • Barovian Botanical",
            origin: "Svalich Forest Ridge Forage",
            desc: "A gnarled, pungent purple-hooded wildflower root that Barovian villagers hang over barn doors to keep wolves at bay.",
            effect: "• <strong>Herbal Reagent:</strong> Bitter and mildly toxic raw, yet useful in field remedies, warding charms, or specialty brews in trained hands.",
            isCraftableReagent: true
        },
        {
            match: ['sulfur', 'brimstone'],
            name: "Brimstone & Pitch Sulfur",
            category: "ALCHEMICAL MATERIAL • Volatile Mineral",
            origin: "Workshop & Kiln Salvage",
            desc: "Sharp yellow brimstone chunks smelling strongly of struck flint, furnace ash, and acrid smoke.",
            effect: "• <strong>Volatile Reagent:</strong> Burns hot and fast. Useful for fiery, blinding, or smoke-producing concoctions if you learn how to stabilize it—or handy barter for a tinker or smith.",
            isCraftableReagent: true
        },
        {
            match: ['pitch oil', 'lamp oil'],
            name: "Pine Pitch & Lamp Oil Flask",
            category: "COMMON SUPPLY • Resin & Oil",
            origin: "General Supply & Forest Sap",
            desc: "A stoppered tin flask of thick amber pine resin blended smoothly with clear lantern oil.",
            effect: "• <strong>Utility &amp; Crafting Base:</strong> Burns cleanly, waterproofs canvas and leather, and serves as a reliable binding base for alchemical oils and weapon treatments.",
            isCraftableReagent: true
        },
        {
            match: ['moonpetal'],
            name: "Svalich Moonpetal Blossom",
            category: "VERY RARE BOTANICAL • Twilight Flower",
            origin: "Rare Barovian Flora",
            desc: "Delicate ghost-white petals that emit a faint silver luminescence and only unfurl under misty dusk skies.",
            effect: "• <strong>Rare Reagent:</strong> Exceedingly scarce in Barovia. Herbalists, priests of the Morninglord, and master alchemists whisper that its essence can yield extraordinary restorative or dawn-touched work.",
            isCraftableReagent: true
        },
        {
            match: ['spring water', 'mountain spring water'],
            name: "Pure Mountain Spring Water",
            category: "NATURAL SUPPLY • Clean Glacier Melt",
            origin: "Highland Springs",
            desc: "A clear glass bottle of crisp glacier melt, completely free of Barovia's stagnant bog rot.",
            effect: "• <strong>Clean Base &amp; Ritual Supply:</strong> Pure enough for delicate herbal infusions and alchemy—or bring it to a devout priest or shrine to be blessed.",
            isCraftableReagent: true
        },
        {
            match: ['linen wrap', 'salve jar'],
            name: "Clean Linen Wraps & Salve Jar",
            category: "CAMP MEDICAL SUPPLY • 2 SP",
            origin: "Field Medicine Stock",
            desc: "Freshly boiled white cloth strips packed alongside a small clay jar of beeswax salve.",
            effect: "• <strong>Camp Medical Utility:</strong> Lets any ally assist with preparing Field Healing Bandages during a Short Rest, or double bandage yield on a <code>DC 14 Medicine</code> check.",
            isCraftableReagent: true
        },
        {
            match: ['monster trophy', 'spawn ash'],
            name: "Harvested Monster Trophy",
            category: "HUNTER HARVEST • Barter Material",
            desc: "Stoppered vials of dark ichor, silver-charred cinders, or rare beast parts cut cleanly from Barovia's predators.",
            effect: "• <strong>NPC Barter Hint:</strong> Worth coin or favors if brought to local apothecaries, Vistani traders, veteran hunters, or occult collectors.",
            isCraftableReagent: true
        },
        {
            match: ['ghost-cap'],
            name: "Ghost-Cap Forest Mushrooms",
            category: "FORAGED FUNGI • Luminescent Cap",
            desc: "Pale, translucent toadstools with a faint blue-white glow beneath their gills, harvested from damp Barovian hollows.",
            effect: "• <strong>Unusual Botanical:</strong> Too strange to eat raw safely, but a skilled herbalist or brewer might distill their strange twilight glow into a useful tonic.",
            isCraftableReagent: true
        },
        {
            match: ['grave-salt'],
            name: "Grave-Salt Ward Pouch",
            category: "OCCULT MATERIAL • Consecrated Salt",
            desc: "A knotted canvas pouch of coarse gray salt scraped from old Barovian churchyard stones and warded thresholds.",
            effect: "• <strong>Occult Reagent:</strong> Traditionally scattered against the restless dead. Could be worked into grim anti-undead treatments once you know how, or traded to a hunter or priest.",
            isCraftableReagent: true
        },
        {
            match: ['spider silk'],
            name: "Thick Spider Silk Gland",
            category: "MONSTER HARVEST • Tough Filament",
            desc: "A leathery harvest sac oozing pale, feather-light silk strands far stronger than hempen rope.",
            effect: "• <strong>Crafting &amp; Trade Material:</strong> Prized by trappers, weavers, and scouts for silent cordage or snares—or worth coin to a skilled tinker or hunter.",
            isCraftableReagent: true
        },
        {
            match: ['cold-iron'],
            name: "Cold-Iron Scrap Shards",
            category: "UNCOMMON METAL • Unforged Shards",
            desc: "Jagged, dull-gray splinters of cold-worked iron that stay bitingly frigid even beside a campfire.",
            effect: "• <strong>Smithing Material:</strong> Folk tales say cold iron burns fey and hags. Could be hammered into hazards or hardware with the right know-how, or brought to a blacksmith.",
            isCraftableReagent: true
        },
        {
            match: ['wolf fang', 'dire wolf fang'],
            name: "Dire Wolf Fangs",
            category: "HUNTER HARVEST • Trophy & Charm Material",
            desc: "Heavy, ivory-curved predator fangs pulled clean from a Barovian wolf—still faintly scarred from biting iron.",
            effect: "• <strong>Crafting &amp; Barter Hint:</strong> Vistani charm-makers and seasoned hunters fashion fangs like these into protective talismans, or buy them outright for silver.",
            isCraftableReagent: true
        },
        {
            match: ['tarnished silver cutlery', 'silver cutlery'],
            name: "Tarnished Silver Cutlery",
            category: "TRADE VALUABLE • Sterling Silverware (10 GP)",
            desc: "A bundled set of heavy tarnished forks, spoons, and butter knives stamped with a faded Barovian manor crest.",
            effect: "• <strong>Trade or Forge Hint:</strong> Worth around <strong>10 GP</strong> to merchants—or bring it to a village blacksmith or Vistani silversmith who could melt and refine the pure silver into something deadlier.",
            isCraftableReagent: true
        },
        // --- NEW, REBALANCED & SPLIT WEAPON ATTACHMENTS (ZERO LOCATION SPOILERS!) ---
        // DM-Upgraded Enhanced Attachments FIRST so they never match base entries!
        {
            match: ['enhanced van richten\'s silver-runed scope', 'enhanced silver-runed scope'],
            name: "Enhanced Van Richten's Silver-Runed Scope",
            category: "VERY RARE WEAPON ATTACHMENT • Optic / Sight Slot",
            desc: "A masterwork etched brass telescopic sight recalibrated with silver-crystal lenses that pierce mist and reveal hidden ethereal foes.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Attack rolls</strong>, <strong>Mist-Piercing Sight</strong>, and highlights invisible or ethereal creatures within <strong>30 feet</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Initiative</strong> while equipped (heavy masterwork sighting tube)."
        },
        {
            match: ['enhanced clockwork rifled barrel', 'enhanced van richten\'s clockwork'],
            name: "Enhanced Clockwork Rifled Barrel",
            category: "VERY RARE WEAPON ATTACHMENT • Barrel / Magazine Slot",
            desc: "A precision-lapped silver-lined rifled barrel tuned to peak chamber velocity with reinforced silver-steel walls.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Damage rolls</strong> and treats all shots fired as <strong>Magical &amp; Silvered</strong>.<br>• <strong>Trade-Off:</strong> Reduces weapon <strong>Max Magazine Capacity by -1</strong> (thick silver-rifled sleeve)."
        },
        {
            match: ['enhanced amber-inlaid focusing collar', 'enhanced focusing collar'],
            name: "Enhanced Amber-Inlaid Focusing Collar",
            category: "VERY RARE WEAPON ATTACHMENT • Arcane Core / Crown Slot",
            desc: "A masterwork amber-and-brass focusing collar harmonized to channel intense spellcraft.",
            effect: "• <strong>Arcane Core/Crown Slot (Staff / Dagger):</strong> Grants <strong>+2 to Spell Attack rolls</strong> and <strong>+2 to Weapon Attack rolls</strong> while equipped."
        },
        {
            match: ['masterwork silver-runed hilt', 'masterwork hilt counterweight'],
            name: "Masterwork Silver-Runed Hilt Counterweight",
            category: "RARE WEAPON ATTACHMENT • Hilt / Pommel Slot",
            desc: "A perfected sterling counterweight pommel inlaid with wolf-ward silver sigils for razor-fast draw and control.",
            effect: "• <strong>Hilt Slot (Melee):</strong> Grants <strong>+1 to Attack rolls</strong>, <strong>+1 to Initiative</strong>, and treats strikes as <strong>Silvered</strong>."
        },
        {
            match: ['reforged counterbalance edge-guard', 'reforged edge-guard'],
            name: "Reforged Counterbalance Edge-Guard",
            category: "VERY RARE WEAPON ATTACHMENT • Edge / Guard Slot",
            desc: "A master-forged edge guard tempered for devastating follow-through and clean blade parries.",
            effect: "• <strong>Edge/Guard Slot (Blade):</strong> Grants <strong>+2 to Damage rolls</strong>, <strong>+1 to Armor Class</strong> while wielded, and treats strikes as <strong>Magical</strong>."
        },
        {
            match: ['awakened vistani bloodwell', 'awakened bloodwell'],
            name: "Awakened Vistani Bloodwell Vial",
            category: "VERY RARE SORCERER FOCUS • Attunement",
            desc: "An awakened crimson glass vial resonating deeply with innate sorcerous blood.",
            effect: "• <strong>Spellcasting Focus (Attunement):</strong> Grants <strong>+2 to Spell Save DC and Spell Attack rolls</strong>, and restores <strong>5 Sorcery Points</strong> when spending Hit Dice on a Short Rest (1/dawn)."
        },
        // SLOT 1 RANGED: OPTIC / SIGHT (Accuracy, Initiative & Vision)
        {
            match: ['solmere hair-line iron sights', 'hair-line iron sights', 'iron sights'],
            name: "Solmere Hair-Line Iron Sights",
            category: "COMMON WEAPON ATTACHMENT • Optic / Sight Slot",
            desc: "Ultra-fine notched steel iron sights built for deliberate precision marksmanship.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Attack rolls</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Damage rolls</strong> (requires lighter powder loads to hold tight sight alignment)."
        },
        {
            match: ['vistani quick-snap bead sight', 'quick-snap bead', 'snap bead sight'],
            name: "Vistani Quick-Snap Bead Sight",
            category: "COMMON WEAPON ATTACHMENT • Optic / Sight Slot",
            desc: "A bright brass-and-enamel front bead tuned for instantaneous hip-draw target acquisition.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Initiative</strong> while equipped.<br>• <strong>Trade-Off:</strong> <strong>-1 to Damage rolls</strong> (built for quick snap shots rather than braced aim)."
        },
        {
            match: ['dusk-quartz night scope', 'dusk-quartz'],
            name: "Dusk-Quartz Night Scope",
            category: "UNCOMMON WEAPON ATTACHMENT • Optic / Sight Slot",
            desc: "A smoky twilight-quartz lens that amplifies faint starlight through fog and gloom.",
            effect: "• <strong>Bonus:</strong> Grants <strong>Mist-Piercing Sight</strong> and negates Dim Light / Darkness penalties out to <strong>60 feet</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Attack rolls</strong> if firing in Bright Sunlight (lens glare)."
        },
        {
            match: ['balinok frost-lens hunter\'s sight', 'frost-lens hunter', 'frost-lens'],
            name: "Balinok Frost-Lens Hunter's Sight",
            category: "UNCOMMON WEAPON ATTACHMENT • Optic / Sight Slot",
            desc: "A glacial crystal lens etched with alpine tracking marks that outline warm blood and dark silhouettes through blizzard haze.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Attack rolls</strong> and <strong>60-ft Thermal / Mist Sight</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Initiative</strong> while equipped (slow precision reticle calibration)."
        },
        {
            match: ['van richten\'s silver-runed scope', 'silver-runed scope'],
            name: "Van Richten's Silver-Runed Scope",
            category: "RARE WEAPON ATTACHMENT • Optic / Sight Slot",
            desc: "An etched brass telescopic sight ground with silver-dusted lenses designed to pierce thick Barovian fog.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Attack rolls</strong> and <strong>Mist-Piercing Sight</strong> (ignores mist and fog obscurity).<br>• <strong>Trade-Off:</strong> <strong>-1 to Initiative</strong> while equipped (heavy telescopic sighting tube)."
        },
        {
            match: ['amber temple astral-prism scope', 'astral-prism scope', 'astral-prism'],
            name: "Amber Temple Astral-Prism Scope",
            category: "VERY RARE ENDGAME ATTACHMENT • Optic / Sight Slot",
            desc: "A faceted amber-quartz scope floating inside dark brass gimbals that slows perceived motion a heartbeat before you pull the trigger.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Attack rolls</strong>, <strong>+2 to Initiative</strong>, and <strong>Mist / Dark Sight</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Armor Class</strong> while equipped (narrow arcane tunnel-vision)."
        },
        // SLOT 2 RANGED: BARREL / MAGAZINE / MECHANISM (Damage, Elemental Dice, Mag & Silencer)
        {
            match: ['extended brass speed-cylinder', 'speed-cylinder', 'extended magazine'],
            name: "Extended Brass Speed-Cylinder",
            category: "UNCOMMON WEAPON ATTACHMENT • Barrel / Magazine Slot",
            desc: "An oversized machined brass drum/clip assembly that holds extra rounds ready.",
            effect: "• <strong>Bonus:</strong> Increases weapon <strong>Max Magazine Capacity by +2</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Attack rolls</strong> from front-heavy balance."
        },
        {
            match: ['clockwork draw-cam', 'draw-cam', 'hair trigger'],
            name: "Clockwork Draw-Cam & Hair Trigger",
            category: "UNCOMMON WEAPON ATTACHMENT • Barrel / Mechanism Slot",
            desc: "A taut torsion cam and heavy sear assembly engineered for snapping high-impact ranged shots.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Damage rolls</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Attack rolls</strong> (heavy trigger/draw tension)."
        },
        {
            match: ['overbore siege barrel', 'siege barrel'],
            name: "Overbore Siege Barrel",
            category: "UNCOMMON WEAPON ATTACHMENT • Barrel / Magazine Slot",
            desc: "A thick-walled heavy-gauge cannon barrel bored for brutal stopping power.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Damage rolls</strong>.<br>• <strong>Trade-Off:</strong> Reduces weapon <strong>Max Magazine Capacity by -2</strong>."
        },
        {
            match: ['ash-steel silencer shroud', 'silencer shroud'],
            name: "Vistani Ash-Steel Silencer Shroud",
            category: "RARE WEAPON ATTACHMENT • Barrel / Magazine Slot",
            desc: "A baffled dark-steel suppressor tube packed with silver mesh to deaden gunfire.",
            effect: "• <strong>Bonus:</strong> <strong>Silences gunfire</strong> (no 300-ft audible boom) and treats shots as <strong>Silvered</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Damage rolls</strong> from reduced muzzle velocity."
        },
        {
            match: ['clockwork rifled barrel', 'van richten\'s clockwork barrel', 'clockwork barrel'],
            name: "Van Richten's Clockwork Rifled Barrel",
            category: "RARE WEAPON ATTACHMENT • Barrel / Magazine Slot",
            desc: "A fluted cold-steel rifled barrel lined with silver threading to spin heavy slugs cleanly.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Damage rolls</strong> and treats all shots fired as <strong>Magical &amp; Silvered</strong>.<br>• <strong>Trade-Off:</strong> Reduces weapon <strong>Max Magazine Capacity by -1</strong> (heavy silver-rifled sleeve)."
        },
        {
            match: ['storm-coil arc barrel', 'storm-coil', 'arc barrel'],
            name: "Storm-Coil Arc Barrel",
            category: "RARE MAGICAL ATTACHMENT • Barrel / Magazine Slot",
            desc: "Copper lightning coils braided tightly along a blackened rifle shroud that charge every slug with cracking stormfire.",
            effect: "• <strong>Bonus:</strong> Adds <strong>+1d4 Lightning damage</strong> on every hit and treats shots as <strong>Magical</strong>.<br>• <strong>Trade-Off (Static Crack):</strong> Imposes <strong>Disadvantage on Stealth checks</strong> while equipped."
        },
        {
            match: ['consecrated dawn-forged rifled barrel', 'dawn-forged rifled barrel', 'dawn-forged barrel'],
            name: "Consecrated Dawn-Forged Rifled Barrel",
            category: "VERY RARE ENDGAME ATTACHMENT • Barrel / Magazine Slot",
            desc: "A gleaming sun-silver rifled barrel engraved with sacred prayers that ignites rounds into streaks of pale gold dawnlight.",
            effect: "• <strong>Bonus:</strong> Adds <strong>+1d6 Radiant damage</strong> on every hit and treats shots as <strong>Silvered &amp; Magical</strong>.<br>• <strong>Trade-Off:</strong> Reduces weapon <strong>Max Magazine Capacity by -1</strong> and imposes <strong>Disadvantage on Stealth checks</strong> (brilliant muzzle flash)."
        },
        // SLOT 1 MELEE: HILT / POMMEL (Handling, Speed, Initiative & Attack Accuracy)
        {
            match: ['vistani suede counter-grip', 'suede counter-grip'],
            name: "Vistani Suede Counter-Grip",
            category: "COMMON WEAPON ATTACHMENT • Hilt / Pommel Slot",
            desc: "Supple cross-stitched leather grip wrap balanced for lightning-quick blade control.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Attack rolls</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Damage rolls</strong> (lightened finesse leverage)."
        },
        {
            match: ['quicksilver quick-draw pommel', 'quicksilver pommel', 'quick-draw pommel'],
            name: "Quicksilver Quick-Draw Pommel",
            category: "COMMON WEAPON ATTACHMENT • Hilt / Pommel Slot",
            desc: "A sealed hollow silver pommel filled with shifting mercury that snaps the blade instantly out of its scabbard.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Initiative</strong> while equipped.<br>• <strong>Trade-Off:</strong> <strong>-1 to Damage rolls</strong> (feather-light counter-balance)."
        },
        {
            match: ['silver-runed hilt', 'hilt counterweight'],
            name: "Silver-Runed Hilt Counterweight",
            category: "UNCOMMON WEAPON ATTACHMENT • Hilt / Pommel Slot",
            desc: "Stamped sterling-silver pommel collar balanced cleanly for swords, axes, maces, and spears.",
            effect: "• <strong>Hilt Slot (Melee):</strong> Grants <strong>+1 to Attack rolls</strong> and makes the weapon count as <strong>Silvered</strong> (bypassing Werewolf, Vampire Spawn &amp; Hag nonmagical resistances)."
        },
        {
            match: ['sunstone pommel', 'pommel gem'],
            name: "Morninglord Sunstone Pommel Gem",
            category: "RARE SACRED ATTACHMENT • Hilt / Pommel Slot",
            desc: "A warm, facet-cut sunburst ruby set inside a brass pommel socket consecrated with dawn prayers to steady the wielder's hand.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Attack rolls</strong>, <strong>+1 to Initiative</strong>, and sheds 10-ft golden light on command.<br>• <strong>Trade-Off:</strong> Imposes <strong>Disadvantage on Stealth checks</strong> while lit."
        },
        {
            match: ['blood-thorn barbed hilt', 'barbed hilt'],
            name: "Blood-Thorn Barbed Hilt",
            category: "RARE WEAPON ATTACHMENT • Hilt / Pommel Slot",
            desc: "Dark iron brambles coiled around the grip that drink drops of blood to guide every thrust cleanly to vital openings.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Attack rolls</strong>.<br>• <strong>Trade-Off (Self-Bite):</strong> Whenever you roll a natural <strong>1–3</strong> on an attack roll with this weapon, the thorns bite your palm for <strong>1 HP</strong>."
        },
        {
            match: ['argynvost vanguard sovereign pommel', 'vanguard sovereign pommel', 'vanguard pommel'],
            name: "Argynvost Vanguard Sovereign Pommel",
            category: "VERY RARE ENDGAME ATTACHMENT • Hilt / Pommel Slot",
            desc: "A sculpted silver dragon-claw pommel forged for frontline duelists who strike first before monsters can breathe.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Attack rolls</strong>, <strong>+2 to Initiative</strong>, and treats strikes as <strong>Silvered</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Armor Class</strong> while equipped (aggressive forward duelist stance)."
        },
        // SLOT 2 MELEE: EDGE / GUARD (Damage, Elemental Dice, AC & Penetration)
        {
            match: ['heavy cleaver spine-weight', 'cleaver spine-weight', 'lead-core breaker pommel', 'breaker pommel'],
            name: "Heavy Cleaver Spine-Weight",
            category: "COMMON WEAPON ATTACHMENT • Edge / Guard Slot",
            desc: "A dense lead-weighted steel collar clamped along the blade back to turn every swing into a bone-crushing cleave.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Damage rolls</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Attack rolls</strong> (heavier forward swing inertia)."
        },
        {
            match: ['counterbalance edge-guard', 'honed counterbalance', 'edge-guard'],
            name: "Honed Counterbalance Edge-Guard",
            category: "UNCOMMON WEAPON ATTACHMENT • Edge / Guard Slot",
            desc: "Micro-serrated tungsten spine guard and weight-tuned tang clamp engineered for clean cutting bite.",
            effect: "• <strong>Edge/Guard Slot (Blade):</strong> Grants <strong>+1 to Damage rolls</strong> and treats strikes as <strong>Magical</strong>."
        },
        {
            match: ['argynvost bastion crossguard', 'bastion crossguard'],
            name: "Argynvost Bastion Crossguard",
            category: "UNCOMMON WEAPON ATTACHMENT • Edge / Guard Slot",
            desc: "A wide fluted steel basket-guard forged to turn aside vampire claws and warhammers.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Armor Class</strong> while wielding this weapon.<br>• <strong>Trade-Off:</strong> <strong>-1 to Attack rolls</strong> from the bulky guard."
        },
        {
            match: ['barbed wolf-tooth edge spine', 'wolf-tooth edge spine', 'edge spine'],
            name: "Barbed Wolf-Tooth Edge Spine",
            category: "UNCOMMON WEAPON ATTACHMENT • Edge / Guard Slot",
            desc: "A serrated steel spine bolted along the back of a blade with wicked jagged hooks.",
            effect: "• <strong>Bonus:</strong> Adds <strong>+1d4 Piercing damage</strong> on every hit.<br>• <strong>Trade-Off:</strong> <strong>-1 to Attack rolls</strong> (barbs snag on loose swings)."
        },
        {
            match: ['rime-etched balinok edge-fuller', 'balinok edge-fuller', 'edge-fuller'],
            name: "Rime-Etched Balinok Edge-Fuller",
            category: "UNCOMMON MAGICAL ATTACHMENT • Edge / Guard Slot",
            desc: "A pale steel fuller-rail engraved with frost runes that trails icy vapor along the flat of the blade.",
            effect: "• <strong>Bonus:</strong> Adds <strong>+1d4 Cold damage</strong> on every hit and counts as <strong>Magical</strong>.<br>• <strong>Trade-Off (Brittle Chill):</strong> On a <strong>Natural 1</strong> attack roll, rime locks your wrist, imposing <strong>-1 AC</strong> until the start of your next turn."
        },
        {
            match: ['cinder-forged hearthguard', 'hearthguard'],
            name: "Cinder-Forged Hearthguard",
            category: "UNCOMMON MAGICAL ATTACHMENT • Edge / Guard Slot",
            desc: "A blackened iron quillon collar inlaid with slow-burning ember veins that ignite the blade's edge on impact.",
            effect: "• <strong>Bonus:</strong> Adds <strong>+1d4 Fire damage</strong> on every hit and counts as <strong>Magical</strong>.<br>• <strong>Trade-Off (Ember Glow):</strong> Sheds dim fiery light (10 ft) and imposes <strong>Disadvantage on Stealth checks</strong> while equipped."
        },
        {
            match: ['argynvost frostfire dragon-wing guard', 'frostfire dragon-wing', 'dragon-wing guard'],
            name: "Argynvost Frostfire Dragon-Wing Guard",
            category: "RARE MAGICAL ATTACHMENT • Edge / Guard Slot",
            desc: "Swept silver dragon-wing crossguards blazing with pale blue-white starlight forged by paladin bladesmiths.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Armor Class</strong>, adds <strong>+1d4 Radiant damage</strong> on hit, and treats strikes as <strong>Silvered &amp; Magical</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Initiative</strong> while equipped (heavy ornate silver wings)."
        },
        {
            match: ['mourning-iron soul-serrated edge', 'soul-serrated edge', 'mourning-iron'],
            name: "Mourning-Iron Soul-Serrated Edge",
            category: "RARE MAGICAL ATTACHMENT • Edge / Guard Slot",
            desc: "A dark-violet etched edge-clamp humming with shadow-cold necrotic whispers that shear through flesh and spirit.",
            effect: "• <strong>Bonus:</strong> Adds <strong>+1d6 Necrotic damage</strong> on every hit and counts as <strong>Magical</strong>.<br>• <strong>Trade-Off (Grave Chill):</strong> Imposes <strong>-1 to all Saving Throws</strong> while equipped."
        },
        {
            match: ['amber temple eclipse-rune crossguard', 'eclipse-rune crossguard', 'eclipse-rune'],
            name: "Amber Temple Eclipse-Rune Crossguard",
            category: "VERY RARE ENDGAME ATTACHMENT • Edge / Guard Slot",
            desc: "A dark obsidian-and-amber crossguard crowned with a hovering golden eclipse ring that bends gravity around the blade.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Damage rolls</strong>, adds <strong>+1d6 Force damage</strong> on hit, and counts as <strong>Magical</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Armor Class</strong> while equipped (dark amber drains defensive wards)."
        },
        {
            match: ['consecrated dawn-glass edge rail', 'dawn-glass edge rail', 'dawn-glass'],
            name: "Consecrated Dawn-Glass Edge Rail",
            category: "VERY RARE ENDGAME ATTACHMENT • Edge / Guard Slot",
            desc: "A slender lattice of sun-crystal prisms locked along the blade spine, burning with golden dawn radiance.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Damage rolls</strong>, adds <strong>+1d6 Radiant damage</strong> on hit, and treats strikes as <strong>Silvered &amp; Magical</strong>.<br>• <strong>Trade-Off (Blazing Beacon):</strong> Sheds 20-ft Bright Light and imposes <strong>Disadvantage on Stealth checks</strong> while equipped."
        },
        // SLOT 1 CASTER: ARCANE CORE / CROWN (Act II-IV Spell Power & Elemental Cores)
        {
            match: ['amber-inlaid focusing collar', 'focusing collar'],
            name: "Amber-Inlaid Focusing Collar",
            category: "RARE CASTER ATTACHMENT • Arcane Core / Crown Slot",
            desc: "An octagonal bronze ring set with warm amber shards that channel arcane weave cleanly through a staff or dagger.",
            effect: "• <strong>Arcane Core/Crown Slot (Staff / Dagger):</strong> Grants <strong>+1 to Spell Attack rolls</strong> and <strong>+1 to Weapon Attack rolls</strong> while equipped."
        },
        {
            match: ['cracked chaos-quartz core', 'cracked chaos-quartz staff crown', 'chaos-quartz'],
            name: "Cracked Chaos-Quartz Core",
            category: "RARE CASTER ATTACHMENT • Arcane Core / Crown Slot",
            desc: "A humming fractured prism of wild-magic crystal mounted in brass claws.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Spell Attack rolls</strong> and adds <strong>+1d4 Force damage</strong> to channeled strikes.<br>• <strong>Trade-Off:</strong> <strong>-1 to Armor Class</strong> while equipped (volatile arcana disrupts personal wards)."
        },
        {
            match: ['storm-glass fulgurite core', 'storm-glass fulgurite staff core', 'fulgurite'],
            name: "Storm-Glass Fulgurite Core",
            category: "RARE CASTER ATTACHMENT • Arcane Core / Crown Slot",
            desc: "A lightning-fused crystal core threaded into the head of an arcane staff, humming audibly with bottled storm static.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Spell Attack rolls</strong> and adds <strong>+1d4 Lightning damage</strong> to channeled strikes.<br>• <strong>Trade-Off (Static Hum):</strong> Imposes <strong>Disadvantage on Stealth checks</strong> while equipped."
        },
        {
            match: ['balinok frostveil resonator crown', 'frostveil resonator', 'frostveil'],
            name: "Balinok Frostveil Resonator Crown",
            category: "RARE CASTER ATTACHMENT • Arcane Core / Crown Slot",
            desc: "A jagged crown of glacial quartz that sharpens spell geometry and coats strikes in bitter frost.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Spell Save DC</strong> and adds <strong>+1d4 Cold damage</strong> to channeled strikes.<br>• <strong>Trade-Off:</strong> <strong>-1 to Weapon Attack rolls</strong> (numbing frost aura)."
        },
        {
            match: ['cinder-heart phoenix core', 'cinder-heart', 'phoenix core'],
            name: "Cinder-Heart Phoenix Core",
            category: "RARE CASTER ATTACHMENT • Arcane Core / Crown Slot",
            desc: "A glowing heart-coal of alchemical wildfire suspended inside a bronze staff cage.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Spell Attack rolls</strong> and adds <strong>+1d6 Fire damage</strong> to channeled strikes.<br>• <strong>Trade-Off (Ember Glow):</strong> Sheds 10-ft dim fiery light and imposes <strong>Disadvantage on Stealth checks</strong> while equipped."
        },
        {
            match: ['crimson bloodmoon conduit crown', 'bloodmoon conduit', 'bloodmoon'],
            name: "Crimson Bloodmoon Conduit Crown",
            category: "RARE CASTER ATTACHMENT • Arcane Core / Crown Slot",
            desc: "A ruby-veined crescent finial that feeds raw crimson energy into spellcraft at the expense of personal armor.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Spell Save DC</strong>, <strong>+1 to Spell Attack rolls</strong>, and adds <strong>+1d4 Necrotic damage</strong> to channeled strikes.<br>• <strong>Trade-Off:</strong> <strong>-1 to Armor Class</strong> while equipped (blood tithe siphons wards)."
        },
        {
            match: ['amber temple sovereign halo core', 'amber temple sovereign halo crown', 'sovereign halo'],
            name: "Amber Temple Sovereign Halo Core",
            category: "VERY RARE ENDGAME CASTER ATTACHMENT • Arcane Core / Crown Slot",
            desc: "A floating halo of cracked amber runes and violet lightning suspended above the staff head—pure glass-cannon arcane authority.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Spell Save DC</strong>, <strong>+1 to Spell Attack rolls</strong>, and adds <strong>+1d6 Force damage</strong> to channeled strikes.<br>• <strong>Trade-Off:</strong> <strong>-2 to Armor Class</strong> while equipped (intense arcane overcharge shreds personal defenses)."
        },
        // SLOT 2 CASTER: SHAFT GRIP / WARDING WRAP (Concentration, Saves, AC, Init & Sight)
        {
            match: ['weighted brass stage-cane ferrule', 'weighted brass stage-cane core', 'brass stage-cane', 'cane ferrule', 'cane core'],
            name: "Weighted Brass Stage-Cane Ferrule",
            category: "COMMON CASTER ATTACHMENT • Shaft Grip / Wrap Slot",
            desc: "A solid silver-plated brass rod hidden inside a hollow theatrical cane for self-defense.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Melee Damage rolls</strong> and treats strikes as <strong>Silvered</strong>.<br>• <strong>Trade-Off:</strong> Imposes <strong>Disadvantage on Stealth checks</strong> while equipped (audible metallic clink)."
        },
        {
            match: ['warding silk grip wrap', 'warding silk grip', 'silk grip wrap'],
            name: "Warding Silk Grip Wrap",
            category: "UNCOMMON CASTER ATTACHMENT • Shaft Grip / Wrap Slot",
            desc: "Silver-threaded silk ribbons woven tightly around a staff or focus grip.",
            effect: "• <strong>Shaft Grip Slot (Staff / Dagger):</strong> Grants <strong>+1 to all Saving Throws</strong> (including Concentration CON saves) while equipped."
        },
        {
            match: ['vistani tarokka star-prism grip-charm', 'vistani tarokka star-prism finial', 'star-prism'],
            name: "Vistani Tarokka Star-Prism Grip-Charm",
            category: "UNCOMMON CASTER ATTACHMENT • Shaft Grip / Wrap Slot",
            desc: "Miniature brass astrolabe rings dangling from the staff grip that quicken arcane reaction speed.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to Initiative</strong> while equipped.<br>• <strong>Trade-Off:</strong> <strong>-1 to Melee Weapon Attack rolls</strong> (delicate orbiting rings)."
        },
        {
            match: ['sanctified raven-feather concentration wrap', 'raven-feather concentration', 'concentration wrap'],
            name: "Sanctified Raven-Feather Concentration Wrap",
            category: "RARE CASTER ATTACHMENT • Shaft Grip / Wrap Slot",
            desc: "Iridescent black raven plumes braided with incense-cured linen around the caster's palm to anchor spell focus under fire.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+2 to all Saving Throws</strong> (including Concentration CON saves) while equipped.<br>• <strong>Trade-Off:</strong> <strong>-1 to Initiative</strong> while equipped (steady meditative focus)."
        },
        {
            match: ['argynvost silver-soul resonance wrap', 'argynvost silver-soul resonance core', 'silver-soul'],
            name: "Argynvost Silver-Soul Resonance Wrap",
            category: "RARE CASTER ATTACHMENT • Shaft Grip / Wrap Slot",
            desc: "Tempered silver dragon-scale cord woven along the staff shaft, anchoring the caster inside a shimmering bastion aura.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Armor Class</strong>, <strong>+1 to all Saving Throws</strong> (including Concentration), and treats weapon strikes as <strong>Silvered</strong>.<br>• <strong>Trade-Off:</strong> <strong>-1 to Initiative</strong> while equipped (heavy silver cord)."
        },
        {
            match: ['svalich mist-heart warding grip', 'svalich mist-heart hollow core', 'mist-heart'],
            name: "Svalich Mist-Heart Warding Grip",
            category: "VERY RARE ENDGAME CASTER ATTACHMENT • Shaft Grip / Wrap Slot",
            desc: "A translucent blown-glass grip casing swirling with living silver fog that shields the caster and pierces Barovian mist.",
            effect: "• <strong>Bonus:</strong> Grants <strong>+1 to Armor Class</strong>, <strong>+2 to all Saving Throws &amp; Concentration</strong>, and <strong>Mist-Piercing Sight</strong>.<br>• <strong>Trade-Off:</strong> <strong>-2 to Melee Weapon Damage</strong> (fragile mist-glass wrap)."
        },
        {
            match: ['spiced roast mutton', 'roast mutton'],
            name: "Spiced Roast Mutton",
            category: "HEARTY BAROVIAN MEAL • Food & Drink (5 SP)",
            desc: "Slow-turned over applewood embers and basted with wild garlic, peppered tallow, and mountain rosemary—a rare hot meal in Barovia that puts iron back into freezing bones.",
            effect: "• <strong>Eat (1 Action / Camp Meal):</strong> Restores <strong>1d6 + 1 Hit Points</strong>; any healing exceeding your Max HP converts into <strong>Temporary HP</strong> for <strong>1 hour</strong> (5e non-stacking).",
            useViaRpg: true,
            useBtnLabel: "🍖 Eat 1 (1d6+1 ➔ Temp HP)",
            useBtnClass: "btn-act-heal"
        },
        {
            match: [/\bapples?\b/],
            name: "Barovian Orchard Apple",
            category: "BAROVIAN PROVISION • Food & Drink (2 CP)",
            desc: "Small, tart crimson apples plucked from gnarled mist-shadowed orchard trees along the Old Svalich Road—surprisingly crisp and sweet inside despite Barovia's gray skies.",
            effect: "• <strong>Eat (1 Action):</strong> Restores <strong>1d4 + 1 Hit Points</strong> (strictly caps at Max HP — does not overflow into Temporary HP).",
            useViaRpg: true,
            useBtnLabel: "🍎 Eat 1 (1d4+1 HP)",
            useBtnClass: "btn-act-heal"
        },
        {
            match: ['barovian holy chalice', 'holy chalice'],
            name: "Barovian Holy Chalice",
            category: "TRADE VALUABLE & SACRED VESSEL • Art Object (5 GP)",
            desc: "A tarnished silvered-pewter ritual chalice engraved with the rising sunburst of the Morninglord, recovered from the dust-choked nave of Father Donavich's broken church.",
            effect: "• <strong>Trade Value (5 GP):</strong> Worth roughly <strong>5 GP</strong> to merchants, collectors, or faithful Barovians.<br>• <strong>Ceremonial Use:</strong> May hold consecrated spring water or temple offerings."
        },
        {
            match: ['holy barovian book'],
            name: "Holy Barovian Book",
            category: "SACRED HYMNAL & LORE TEXT • Story Valuable (5 GP)",
            desc: "A cracked leather-bound prayer tome stitched with tarnished gold thread, its margins annotated in spidery ink by generations of Barovian priests.",
            effect: "• <strong>Trade Value (5 GP):</strong> Worth roughly <strong>5 GP</strong> to priests or scholars.<br>• <strong>Lore Context:</strong> Contains traditional Barovian hymns, burial rites, and forgotten litanies of the Morninglord."
        },
        {
            match: ['father donovich\'s crossbow', 'donovich\'s crossbow'],
            name: "Father Donovich's Crossbow",
            category: "SIMPLE RANGED WEAPON • Light Crossbow (25 GP)",
            desc: "An old, oil-darkened ashwood light crossbow etched with a faded Morninglord sunburst along the stock, kept behind Father Donovich's vestry door.",
            effect: "• <strong>Two-Handed (80/320 ft):</strong> Deals <strong>1d8 + DEX Piercing</strong> damage (<strong>5.5e Slow Mastery:</strong> target's Speed is reduced by 10 ft until start of your next turn).<br>• <strong>Ammunition:</strong> Fires <strong>Crossbow Bolts</strong> — use <strong>[Load]</strong> to chamber Silvered or Specialty Bolts!"
        },
        {
            match: ['raw wolf pelt', 'beast pelt'],
            name: "Raw Wolf / Beast Pelt",
            category: "RAW MATERIAL • Hunt Salvage (3 GP)",
            desc: "A thick, rain-shedding gray Barovian wolf hide stripped clean of burrs and bound with twine.",
            effect: "• <strong>Crafting &amp; Trade Hint:</strong> Tough enough for heavy wilderness camp gear or winter cloaks—or worth around <strong>3 GP</strong> to tanners, outfitters, and traveling Vistani."
        },
        {
            match: ['smuggler\'s waxed canvas', 'waxed canvas tarp'],
            name: "Smuggler's Waxed Canvas Tarp",
            category: "UNCOMMON MATERIAL • Weatherproof Cloth (8 GP)",
            desc: "Heavy double-waxed sailcloth stitched with brass grommets, built to keep cargo dry through freezing Barovian storms.",
            effect: "• <strong>Crafting &amp; Trade Hint:</strong> Ideal material for sturdy camp shelters if paired with hides and cordage—or easily bartered to traveling merchants and outfitters."
        },
        {
            match: ['silver-veined quartz'],
            name: "Ancient Silver-Veined Quartz",
            category: "UNCOMMON ORE • Raw Mineral (20 GP)",
            desc: "A jagged fist-sized chunk of milky mountain quartz threaded with gleaming ribbons of pure Barovian silver.",
            effect: "• <strong>Refining &amp; Trade Hint:</strong> Worth around <strong>20 GP</strong> to a jeweler or merchant—or bring it to a smith, silversmith, or skilled alchemist to extract fine silver stock."
        },
        {
            match: ['luckstone charm', 'trinket of the forgotten sun'],
            name: "Heirloom Luckstone Charm",
            category: "UNCOMMON MAGIC RELIC • Nat 20 Attic Find (No Attunement)",
            desc: "A smooth, sun-warmed river agate wrapped in tarnished silver wire—tucked inside a forgotten attic wall cavity since before Strahd's curse fell.",
            effect: "• <strong>Flicker of Dawn (1/Long Rest — No Attunement):</strong> Add <strong>+1d4</strong> to a failed Ability Check or Saving Throw before the DM declares the final outcome!",
            useViaRpg: true,
            useBtnLabel: "✨ Activate Luckstone (+1d4)",
            useBtnClass: "btn-act-temp"
        },
        {
            match: ['mist-compass', 'compass of the old fanes'],
            name: "Mist-Compass of the Old Fanes",
            category: "UNCOMMON MAGIC RELIC • Nat 20 Forest Find (No Attunement)",
            desc: "An antique copper-and-horn compass whose needle glows faintly pale green, refusing to spin inside Barovia's disorienting fog banks.",
            effect: "• <strong>True Bearing:</strong> Always points true north through Barovian Mists and grants <strong>Advantage on Wisdom (Survival)</strong> checks to navigate, forage, or track quarry!",
            useViaRpg: true,
            useBtnLabel: "🧭 Consult Mist-Compass",
            useBtnClass: "btn-act-temp"
        },
        {
            match: ['ambrosia cordial', 'barovian ambrosia'],
            name: "Lost Pre-Curse Barovian Ambrosia Cordial",
            category: "RARE CONSUMABLE • Nat 20 Tavern Cellar Find (75 GP)",
            desc: "A tiny wax-sealed crystal bottle of golden spiced honey-brandy brewed before 351 BC—still shimmering like trapped afternoon sunlight.",
            effect: "• <strong>Drink (Bonus Action):</strong> Restores <strong>2d6 + 4 HP</strong>; any healing exceeding Max HP converts into <strong>Temporary HP for 2 hours</strong> (non-stacking) AND <strong>cures 1 level of Exhaustion</strong>!",
            useViaRpg: true,
            useBtnLabel: "🍷 Drink Ambrosia (2d6+4 ➔ Temp)",
            useBtnClass: "btn-act-heal"
        },
        {
            match: ['gambler\'s bones', 'vistani luck'],
            name: "Loaded Ivory Gambler's Bones of Vistani Luck",
            category: "UNCOMMON MAGIC RELIC • Nat 20 Tavern Find (No Attunement)",
            desc: "A pair of carved pale-ivory dice etched with tiny crescent moons that always clatter warmly in the palm.",
            effect: "• <strong>Twist of Fate (1/Long Rest):</strong> Whenever you roll a <strong>Natural 1</strong> on an Ability Check, re-roll the d20 and keep the new roll!",
            useViaRpg: true,
            useBtnLabel: "🎲 Trigger Vistani Luck (Re-Roll 1)",
            useBtnClass: "btn-act-temp"
        },
        {
            match: ['dawn-touched silver thurible', 'silver thurible charm'],
            name: "Dawn-Touched Silver Thurible Charm",
            category: "UNCOMMON MAGIC AMULET • Nat 20 Church/Crypt Find",
            desc: "A miniature silver incense pendant bearing an unbroken Morninglord sunburst that chimes like faint temple bells when undead approach.",
            effect: "• <strong>Warmth of Dawn (1/Long Rest, 10 min):</strong> Sheds 15-ft bright warm light granting allies inside <strong>Advantage on saves vs Fear &amp; Charm</strong>.<br>• <strong>Undead Chime:</strong> Emits a quiet silver chime whenever an Undead creature enters within 30 ft.",
            useViaRpg: true,
            useBtnLabel: "☀️ Ignite Dawn Light (15 ft)",
            useBtnClass: "btn-act-temp"
        },
        {
            match: ['eyeglass of arcane appraisal', 'arcane appraisal'],
            name: "Eyeglass of Arcane Appraisal",
            category: "UNCOMMON MAGIC HEAD/POCKET RELIC • Nat 20 Study Find",
            desc: "A folding brass monocle fitted with a lavender-tinted crystal lens ground by an old Vallakian scholar.",
            effect: "• <strong>Scholar's Lens (1/Long Rest):</strong> Peer through the crystal for 1 Action to cast <strong><em>Identify</em></strong> or <strong><em>Detect Magic</em></strong> without a spell slot or material components!",
            useViaRpg: true,
            useBtnLabel: "🔮 Cast Identify / Detect Magic",
            useBtnClass: "btn-act-temp"
        },
        {
            match: ['fallen hunter\'s +1 silvered dagger', '+1 silvered dagger'],
            name: "Fallen Hunter's +1 Silvered Side-Blade",
            category: "RARE MAGIC SILVERED WEAPON • Nat 20 Corpse/Hunter Find",
            desc: "A razor-balanced silvered trench-dagger stamped with a faded monster-hunter's wolf-and-stake sigil.",
            effect: "• <strong>+1 Magic &amp; Silvered Dagger (Finesse, Light, Thrown 20/60 ft):</strong> Grants <strong>+1 to Attack and Damage rolls</strong> (<code>1d4 + STR/DEX + 1</code> Magic Silvered Piercing; <strong>5.5e Nick Mastery</strong>). Bypasses BOTH nonmagical AND silver immunities!"
        },
        {
            match: ['garlic & turnip stew', 'garlic and turnip stew', 'turnip stew'],
            name: "Spiced Garlic & Turnip Stew",
            category: "BAROVIAN TAVERN MEAL • Food & Drink (2 SP)",
            desc: "A steaming earthenware bowl of thick root-vegetable stew fragrant with wild garlic and cracked black pepper.",
            effect: "• <strong>Eat (1 Action / Camp Meal):</strong> Restores <strong>1d4 + 1 Hit Points</strong> (strictly caps at Max HP).",
            useViaRpg: true,
            useBtnLabel: "🍲 Eat 1 (1d4+1 HP)",
            useBtnClass: "btn-act-heal"
        },
        {
            match: ['honey-mead flask', 'spiced honey-mead'],
            name: "Innkeeper's Spiced Honey-Mead Flask",
            category: "HIGH-ROLL TAVERN PROVISION • Food & Drink (5 GP)",
            desc: "A clay hip-flask of clover honey-mead spiced with cinnamon bark and ginger root—hoarded behind the hearth.",
            effect: "• <strong>Drink (1 Action):</strong> Restores <strong>1d6 + 2 Hit Points</strong> (caps at Max HP) and <strong>cures 1 level of Exhaustion</strong>!",
            useViaRpg: true,
            useBtnLabel: "🍯 Drink 1 (1d6+2 HP + Exhaustion)",
            useBtnClass: "btn-act-heal"
        },
        {
            match: ['ghost-cap night-sight', 'night-sight brew', 'night-sight elixir'],
            name: "Ghost-Cap Night-Sight Brew",
            category: "CRAFTED ALCHEMY • Herbalist Tonic (18 GP)",
            desc: "A pale blue-glowing tincture steeped from bioluminescent Ghost-Cap mushrooms and mountain spring water.",
            effect: "• <strong>Drink (Bonus Action):</strong> Grants <strong>60-ft Darkvision</strong> (or <strong>+30 ft</strong> if you already have Darkvision) and <strong>Advantage on Perception checks in dim light</strong> for 2 hours!",
            useViaRpg: true,
            useBtnLabel: "🍄 Drink 1 (Darkvision 2 hrs)",
            useBtnClass: "btn-act-temp"
        },
        {
            match: ['grave-salt necrotic coating', 'grave-salt coating', 'consecrated grave-salt'],
            name: "Consecrated Grave-Salt Coating",
            category: "CRAFTED WEAPON COATING • Hunter Vial (25 GP)",
            desc: "Pitch-black suspension of chapel grave-salt and pine resin that sizzles against unnatural regeneration.",
            effect: "• <strong>Coat Weapon or Full Mag:</strong> Click <strong>[Coat]</strong> in Backpack to add <strong>+1d6 Necrotic damage</strong> and <strong>prevent the target from regaining HP until the start of your next turn</strong>!"
        },
        {
            match: ['whisper-silk snare', 'whisper-silk grapple', 'silk snare'],
            name: "Whisper-Silk Snare & Grapple Kit",
            category: "CRAFTED GADGET • Tactical Trap (20 GP)",
            desc: "Thirty feet of feather-light spider-silk line weighted with cold-iron hooks—silent as mist when thrown.",
            effect: "• <strong>1 Action:</strong> Use as a silent 30-ft climbing/grapple cord OR hurl as a snare (<code>DC 13 DEX Save</code> or target is <strong>Restrained &amp; knocked Prone</strong>; <code>DC 13 STR/DEX</code> Action to escape).",
            useViaRpg: true,
            useBtnLabel: "🕸️ Deploy Snare (DC 13 DEX)",
            useBtnClass: "btn-act-temp"
        },
        {
            match: ['cold-iron caltrops', 'hag-bane caltrops'],
            name: "Cold-Iron Caltrops",
            category: "CRAFTED ANTI-FEY HAZARD • Tactical Trap (15 GP)",
            desc: "A leather pouch of twenty jagged cold-iron spikes hammered specifically to punish Barovian hags and prowling fey.",
            effect: "• <strong>1 Action (10-ft square):</strong> Creatures entering must pass a <code>DC 15 DEX Save</code> or stop moving and take <strong>1d4 Cold-Iron Piercing</strong> damage (<strong>+1d4 bonus damage vs Fey &amp; Night Hags!</strong>) with Speed -10 ft until healed.",
            useViaRpg: true,
            useBtnLabel: "⛓️ Scatter Caltrops (10-ft sq)",
            useBtnClass: "btn-act-dmg"
        },
        {
            match: ['predator\'s fang talisman', 'fang talisman'],
            name: "Predator's Fang Talisman",
            category: "CRAFTED AMULET • Vistani Hunter Charm (35 GP)",
            desc: "Twin curved dire-wolf fangs bound in dried wolfbane twine—worn openly to stare down Barovian nightmares.",
            effect: "• <strong>Worn Amulet (No Attunement):</strong> Grants <strong>Advantage on Intimidation checks</strong>.<br>• <strong>Predator's Courage (1/Long Rest):</strong> Click <strong>[Activate]</strong> to gain <strong>Advantage on one Saving Throw vs Frightened</strong>!",
            useViaRpg: true,
            useBtnLabel: "🐺 Activate Courage (Adv vs Fear)",
            useBtnClass: "btn-act-temp"
        }
    ];

    function getCustomLoreKey() { return `cos_custom_lore_${adapter ? adapter.heroId : 'hero'}_v1`; }
    function getCustomLoreMap() {
        try {
            const raw = localStorage.getItem(getCustomLoreKey());
            return raw ? JSON.parse(raw) : {};
        } catch (e) { return {}; }
    }
    function saveCustomLoreMap(map) {
        try { localStorage.setItem(getCustomLoreKey(), JSON.stringify(map || {})); } catch (e) {}
    }

    function registerCustomAmmoFromMeta(meta) {
        if (!meta || !meta.ammoMeta) return;
        const am = meta.ammoMeta;
        if (am.ammoId && am.customDef && typeof am.customDef === 'object') {
            AMMO_CATALOG[am.ammoId] = { id: am.ammoId, ...am.customDef };
        }
    }

    function hydrateCustomAmmoDefs() {
        const map = getCustomGearMap();
        Object.values(map).forEach(m => registerCustomAmmoFromMeta(m));
    }

    function buildUseBtnDescriptor(useAction) {
        if (!useAction || !useAction.type) return null;
        if (useAction.type === 'learnRecipe') return { label: `📜 ${useAction.label || 'Study Recipe'}`, cls: 'btn-act-temp' };
        if (useAction.type === 'spellScroll') return { label: `📜 Cast ${useAction.spellName || useAction.label || 'Spell Scroll'}`, cls: 'btn-act-temp' };
        if (useAction.type === 'itemSpell') return { label: `✨ Cast ${useAction.spellName || useAction.label || 'Item Spell'}`, cls: 'btn-act-temp' };
        if (useAction.type === 'magicPower') return { label: `✨ Activate: ${useAction.label || 'Magic Power'}`, cls: 'btn-act-temp' };
        if (useAction.type === 'customBomb' || useAction.type === 'holyWater' || useAction.type === 'alchemistsFire' || useAction.type === 'phosphorBomb') {
            return { label: `💣 Throw / Splash (${useAction.label || '1 Action'})`, cls: 'btn-act-dmg' };
        }
        if (useAction.type === 'flavor') {
            const v = useAction.verb === 'Drank' ? '🍷 Drink 1' : (useAction.verb === 'Ate' ? '🍽️ Eat 1' : '✨ Use 1');
            return { label: v, cls: 'btn-act-pre' };
        }
        if (useAction.type === 'heal' || useAction.type === 'overheal' || useAction.type === 'tempHp') {
            const verbLbl = useAction.verb === 'Ate' ? '🍖 Eat 1' : (useAction.verb === 'Drank' ? '🧪 Drink 1' : (useAction.verb === 'Applied' ? '🩹 Apply 1' : '✨ Use 1'));
            return { label: `${verbLbl} (${useAction.label || 'Roll'})`, cls: useAction.type === 'tempHp' ? 'btn-act-temp' : 'btn-act-heal' };
        }
        return { label: `✨ Use (${useAction.label || 'Effect'})`, cls: 'btn-act-temp' };
    }

    function registerCustomLoreFromMeta(rawName, meta) {
        if (!rawName || !meta) return;
        const k = normKey(rawName);
        if (!k) return;
        if (meta.lore || meta.mechanics || meta.rarity || meta.cost || meta.summary) {
            const lMap = getCustomLoreMap();
            lMap[k] = {
                name: shortLabel(rawName),
                rarity: meta.rarity || (lMap[k] && lMap[k].rarity) || 'Custom Item',
                cost: meta.cost || (lMap[k] && lMap[k].cost) || '',
                location: meta.location || (lMap[k] && lMap[k].location) || '',
                mechanics: meta.mechanics || (meta.summary ? `• ${esc(meta.summary)}` : (lMap[k] && lMap[k].mechanics) || ''),
                lore: meta.lore || (lMap[k] && lMap[k].lore) || '',
                useAction: meta.useAction || (lMap[k] && lMap[k].useAction) || null
            };
            saveCustomLoreMap(lMap);
        }
    }

    function lookupSharedItemLore(rawName) {
        if (!rawName) return null;
        const k = normKey(rawName);
        const customLoreMap = getCustomLoreMap();
        const cl = k ? customLoreMap[k] : null;
        if (cl) {
            const customMeta = getCustomGearMap()[k];
            const uAct = (customMeta && customMeta.useAction) || cl.useAction || null;
            const btnInfo = buildUseBtnDescriptor(uAct);
            const catParts = [cl.rarity || 'CUSTOM ITEM', cl.cost ? `Value: ${cl.cost}` : ''].filter(Boolean);
            return {
                name: cl.name || shortLabel(rawName),
                category: catParts.join(' • ').toUpperCase(),
                origin: cl.location || 'Barovia',
                desc: cl.lore || cl.location || 'Custom item forged in Barovia.',
                effect: cl.mechanics || (customMeta && customMeta.summary ? `• ${esc(customMeta.summary)}` : '• Tracked in Backpack.'),
                useViaRpg: Boolean(uAct),
                useBtnLabel: btnInfo ? btnInfo.label : '✨ Use 1',
                useBtnClass: btnInfo ? btnInfo.cls : 'btn-act-temp'
            };
        }
        const low = String(rawName).toLowerCase();
        for (const entry of SHARED_ITEM_LORE) {
            if (entry.match.some(m => (m instanceof RegExp ? m.test(low) : low.includes(m)))) {
                return { ...entry, origin: entry.origin || '' };
            }
        }
        const scrollMeta = detectSpellScrollMeta(rawName);
        if (scrollMeta && scrollMeta.useAction && scrollMeta.useAction.spellId) {
            const sp = getSpellScrollDef(scrollMeta.useAction.spellId);
            if (sp) {
                const st = SCROLL_STATS_BY_LEVEL[sp.level] || SCROLL_STATS_BY_LEVEL[1];
                const actLbl = sp.actionCost === 'bonus' ? 'Bonus Action' : (sp.actionCost === 'reaction' ? 'Reaction' : '1 Action');
                return {
                    name: `Scroll of ${sp.name}`,
                    category: `LEVEL ${sp.level} SPELL SCROLL • ${st.cost}`,
                    origin: 'Barovian Apothecary, Relic Vault or Treasure Cache',
                    desc: `A tightly rolled parchment inscribed with glowing arcane/divine runes for the Level ${sp.level} spell <strong>${esc(sp.name)}</strong>.`,
                    effect: `• <strong>Cast (${actLbl} • Range: ${esc(sp.range)}${sp.conc ? ' • Concentration' : ''}):</strong> ${esc(sp.summary)}<br>• <strong>Scroll Stats:</strong> Save DC <code>${st.dc}</code> • Spell Attack <code>+${st.atk}</code>. Consumes 1 scroll upon casting.`,
                    useViaRpg: true,
                    useBtnLabel: `📜 Cast ${sp.name} (Lvl ${sp.level})`,
                    useBtnClass: 'btn-act-temp'
                };
            }
        }
        return null;
    }

    // =========================================================================
    // ENGINE INTERNAL STATE
    // =========================================================================
    let adapter = null;
    let selectedSlot = 'body';
    let bpSearchQuery = '';
    let bpCategoryFilter = 'all';
    let tradeActiveTab = 'send';
    let tradeRecipient = null;
    let tradeMode = 'item'; // 'item' | 'gold'
    let showCustomTagger = false;
    let customTagKind = 'weapon'; // 'weapon' | 'armor' | 'caster' | 'accessory' | 'consumable'
    let presetEditor = null; // null | { mode: 'save' | 'edit', targetId: '__new__' | string, draftName: string, slotDrafts: Object, errorMsg: string }
    let lastAppliedPresetId = null;
    let dmRemoteGearOverride = { enabled: false, note: '' };

    // Live Firebase State (Realtime Database primary + Firestore fallback)
    let rtdb = null;
    let firestoreDb = null;
    let firebaseReady = false;
    let incomingTrades = [];
    let outgoingTrades = [];
    let msgThreads = {}; // { [threadId]: { participants: [...], updatedAt, messages: { id: { senderId, senderName, text, ts } } } }
    let msgSelectedRecips = new Set(); // recipient IDs checked in Messages tab
    let msgActiveThreadId = null;
    let unsubRtdbRef = null;
    let unsubRtdbHandler = null;
    let unsubIncoming = null;
    let unsubOutgoing = null;
    let unsubDeclined = null;
    let lastKnownIncomingIds = new Set();

    // Helpers
    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function parseItem(itemStr) {
        if (!itemStr) return { hasQty: false, qty: 1, emoji: '', name: '', raw: '' };
        const emojiMatch = itemStr.match(/^([\p{Extended_Pictographic}\u{FE00}-\u{FE0F}\u{200D}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F300}-\u{1FAFF}\s]+)/u);
        const emoji = emojiMatch ? emojiMatch[1].trim() + ' ' : '';
        let rest = (emojiMatch ? itemStr.slice(emojiMatch[0].length) : itemStr).trim();

        let qty = 1, hasQty = false, name = rest;
        const prefixMatch = rest.match(/^(?:(\d+)\s*[xX]|[xX]\s*(\d+))\s+(.+)$/);
        const suffixMatch = rest.match(/^(.+?)\s+(?:[xX]\s*(\d+)|(\d+)\s*[xX])$/);
        const parenMatch = rest.match(/^(.+?)\s*\(\s*(?:[xX]\s*(\d+)|(\d+)\s*[xX]?)\s*\)$/);

        if (prefixMatch) { hasQty = true; qty = parseInt(prefixMatch[1] || prefixMatch[2]) || 1; name = prefixMatch[3].trim(); }
        else if (suffixMatch) { hasQty = true; qty = parseInt(suffixMatch[2] || suffixMatch[3]) || 1; name = suffixMatch[1].trim(); }
        else if (parenMatch) { hasQty = true; qty = parseInt(parenMatch[2] || parenMatch[3]) || 1; name = parenMatch[1].trim(); }

        return { hasQty, qty, emoji, name, raw: itemStr };
    }

    function normKey(itemStr) {
        return parseItem(itemStr).name.toLowerCase().trim();
    }

    function shortLabel(itemStr) {
        const p = parseItem(itemStr);
        const clean = p.name.replace(/\s*\([^)]*\)\s*/g, '').trim();
        return `${p.emoji}${clean || p.name}`.trim();
    }

    // =========================================================================
    // STORAGE: EQUIPPED SLOTS, PROFICIENCY RESTRICTIONS & SILVERED AMMO RESERVES
    // =========================================================================
    function getEquipStorageKey() { return `cos_equip_${adapter.heroId}_${adapter.equipStorageVersion || 'v1'}`; }
    function getCustomGearKey() { return `cos_custom_gear_${adapter.heroId}_v1`; }
    function getClaimedCodesKey() { return `cos_claimed_codes_${adapter.heroId}_v1`; }
    function getCustomPresetsKey() { return `cos_presets_${adapter.heroId}_v1`; }
    function getUnifiedPresetsKey() { return `cos_presets_${adapter.heroId}_v2`; }
    function getLocalDmOverrideKey() { return `cos_dm_override_${adapter.heroId}_v1`; }
    function getAmmoStorageKey() { return `cos_ammo_${adapter.heroId}_v1`; }
    function getUnlockedRecipesKey() { return `cos_unlocked_recipes_v1`; }
    function getFbUnlockedRecipesKey() { return `cos_fb_unlocked_recipes_v1`; }
    function getCheckpointBackupKey() { return `cos_synced_checkpoint_${adapter ? adapter.heroId : 'hero'}_v1`; }

    function getItemChargesKey() { return `cos_item_charges_${adapter ? adapter.heroId : 'hero'}_v1`; }
    function getItemChargesMap() {
        try {
            const raw = localStorage.getItem(getItemChargesKey());
            return raw ? (JSON.parse(raw) || {}) : {};
        } catch (e) { return {}; }
    }
    function saveItemChargesMap(map) {
        try { localStorage.setItem(getItemChargesKey(), JSON.stringify(map || {})); } catch (e) {}
    }
    function getItemChargeStorageId(itemKey, subIdx, hasPool) {
        if (hasPool || subIdx === null || subIdx === undefined) return itemKey;
        return `${itemKey}::${subIdx}`;
    }
    function getItemRemainingCharges(itemKey, act, subIdx = null, chargePool = null) {
        if (chargePool && chargePool.max > 0) {
            const map = getItemChargesMap();
            if (typeof map[itemKey] === 'number') return Math.max(0, Math.min(chargePool.max, map[itemKey]));
            return chargePool.max;
        }
        if (!act || !act.maxCharges || act.maxCharges <= 0) return null;
        const map = getItemChargesMap();
        const k = getItemChargeStorageId(itemKey, subIdx, false);
        if (typeof map[k] === 'number') return Math.max(0, Math.min(act.maxCharges, map[k]));
        return act.maxCharges;
    }
    function setItemRemainingCharges(itemKey, val, subIdx = null, hasPool = false) {
        const map = getItemChargesMap();
        const k = getItemChargeStorageId(itemKey, subIdx, hasPool);
        map[k] = Math.max(0, parseInt(val, 10) || 0);
        saveItemChargesMap(map);
    }
    function parseAndRollRechargeDice(expr, maxVal) {
        const s = String(expr || '').trim();
        const m = s.match(/^(\d+)d(\d+)(?:\s*\+\s*(\d+))?$/i);
        if (!m) return maxVal;
        const cnt = parseInt(m[1], 10) || 1;
        const sides = parseInt(m[2], 10) || 4;
        const bonus = parseInt(m[3], 10) || 0;
        let sum = bonus;
        for (let i = 0; i < cnt; i++) sum += Math.floor(Math.random() * sides) + 1;
        return sum;
    }
    function rechargeItemCharges(restType = 'long') {
        if (!adapter) return 0;
        const items = adapter.getItems();
        const map = getItemChargesMap();
        let restoredCount = 0;
        items.forEach(raw => {
            const meta = getItemMeta(raw);
            if (!meta) return;
            const k = normKey(raw);
            if (meta.chargePool && meta.chargePool.max > 0) {
                const rec = meta.chargePool.recharge || 'long';
                if (rec !== 'never' && (restType === 'long' || rec === 'short')) {
                    const cur = typeof map[k] === 'number' ? map[k] : meta.chargePool.max;
                    if (cur < meta.chargePool.max) {
                        const add = meta.chargePool.rechargeDice
                            ? parseAndRollRechargeDice(meta.chargePool.rechargeDice, meta.chargePool.max)
                            : meta.chargePool.max;
                        map[k] = Math.min(meta.chargePool.max, cur + add);
                        restoredCount++;
                    }
                }
                return;
            }
            if (Array.isArray(meta.multiActions) && meta.multiActions.length > 0) {
                meta.multiActions.forEach((act, sIdx) => {
                    if (!act || !act.maxCharges || act.maxCharges <= 0 || act.recharge === 'never') return;
                    const rec = act.recharge || 'long';
                    if (restType === 'long' || rec === 'short') {
                        const sk = getItemChargeStorageId(k, sIdx, false);
                        if (typeof map[sk] === 'number' && map[sk] < act.maxCharges) {
                            map[sk] = act.maxCharges;
                            restoredCount++;
                        }
                    }
                });
                return;
            }
            const act = meta.useAction;
            if (!act || !act.maxCharges || act.maxCharges <= 0 || act.recharge === 'never') return;
            const rec = act.recharge || 'long';
            if (restType === 'long' || rec === 'short') {
                if (typeof map[k] === 'number' && map[k] < act.maxCharges) {
                    map[k] = act.maxCharges;
                    restoredCount++;
                }
            }
        });
        saveItemChargesMap(map);
        if (restoredCount > 0) {
            adapter.log(`✨ <strong>Recharged ${restoredCount} Magic Item Power(s)</strong> on ${restType === 'short' ? 'Short' : 'Long'} Rest!`);
        }
        applyEquipmentToSheet(true);
        return restoredCount;
    }

    function getConsumableTurnSlot(useAction) {
        if (!useAction || !useAction.type || useAction.type === 'learnRecipe' || useAction.type === 'flavor') return 'none';
        if (useAction.actionCost === 'none') return 'none';
        if (useAction.actionCost === 'action' || useAction.actionCost === 'bonus' || useAction.actionCost === 'reaction') {
            return useAction.actionCost;
        }
        if ((useAction.type === 'spellScroll' || useAction.type === 'itemSpell') && useAction.spellId) {
            const sp = getSpellScrollDef(useAction.spellId);
            if (sp && sp.actionCost) return sp.actionCost;
        }
        if (['holyWater', 'alchemistsFire', 'phosphorBomb', 'customBomb', 'utilityLog', 'magicPower', 'spellScroll', 'itemSpell'].includes(useAction.type)) return 'action';
        return 'bonus';
    }

    const DEFAULT_HERO_PROFICIENCIES = {
        piper: {
            armor: ['robe'],
            weapons: ['simple'],
            label: 'Wild Magic Sorcerer (Robes & Simple Weapons)'
        },
        jacomir: {
            armor: ['light', 'medium', 'heavy', 'shield'],
            weapons: ['simple', 'martial'],
            label: 'Battle Master Fighter (All Armor, Shields, Simple & Martial Weapons)'
        },
        yvaine: {
            armor: ['light', 'medium', 'shield'],
            weapons: ['simple', 'martial', 'firearm'],
            label: 'Monster Slayer Ranger + Gunner (Light/Medium Armor, Shields, Simple/Martial & Firearms)'
        },
        cael: {
            armor: ['light', 'medium', 'shield'],
            weapons: ['simple'],
            label: 'Circle of the Stars Druid (Light/Medium Armor, Shields & Simple Weapons)'
        }
    };

    const PROF_LABELS = {
        light: 'Light Armor',
        medium: 'Medium Armor',
        heavy: 'Heavy Armor',
        shield: 'Shield Proficiency',
        robe: 'Cloth / Robe',
        simple: 'Simple Weapons',
        martial: 'Martial Weapons',
        firearm: 'Firearms (Gunner Feat)'
    };

    function getHeroProficiencies() {
        if (adapter && adapter.proficiencies) return adapter.proficiencies;
        return (adapter && DEFAULT_HERO_PROFICIENCIES[adapter.heroId])
            || { armor: ['robe', 'light', 'medium', 'heavy', 'shield'], weapons: ['simple', 'martial'] };
    }

    function isDmOverrideActive() {
        if (!adapter) return false;
        if (dmRemoteGearOverride && dmRemoteGearOverride.enabled) return true;
        try { return localStorage.getItem(getLocalDmOverrideKey()) === '1'; } catch (e) { return false; }
    }

    function toggleDmOverride() {
        if (!adapter) return;
        const next = !isDmOverrideActive();
        try {
            if (next) localStorage.setItem(getLocalDmOverrideKey(), '1');
            else localStorage.removeItem(getLocalDmOverrideKey());
        } catch (e) {}
        dmRemoteGearOverride = { enabled: next, note: next ? 'Scenario Override' : '' };
        if (firebaseReady && rtdb) {
            campaignRtdbRef(`heroes/${adapter.heroId}/dm_gear_override`).set(
                next ? { enabled: true, source: 'sheet', updatedAt: Date.now() } : null
            ).catch(() => {});
        }
        adapter.log(next
            ? `<strong>DM Override Enabled:</strong> Non-proficient gear can now be equipped for this scenario.`
            : `<strong>DM Override Disabled:</strong> Class &amp; feat equipment restrictions restored.`);
        applyEquipmentToSheet(true);
    }

    function checkItemProficiency(raw, meta) {
        const m = meta || (raw ? getItemMeta(raw) : {});
        const prof = getHeroProficiencies();
        const armorList = Array.isArray(prof.armor) ? prof.armor : ['robe'];
        const weaponList = Array.isArray(prof.weapons) ? prof.weapons : ['simple'];

        let reqArmor = m.reqArmor || null;
        if (!reqArmor) {
            if (m.isShield) reqArmor = 'shield';
            else if (m.armorWorn) {
                if (m.heavyArmor) reqArmor = 'heavy';
                else if (m.maxDex === 2) reqArmor = 'medium';
                else reqArmor = 'light';
            }
        }
        if (reqArmor && reqArmor !== 'robe' && reqArmor !== 'any' && !armorList.includes(reqArmor)) {
            return {
                allowed: false,
                reqKind: 'armor',
                reqLevel: reqArmor,
                requirement: PROF_LABELS[reqArmor] || reqArmor
            };
        }

        const reqWeapon = m.reqWeapon || null;
        if (reqWeapon && reqWeapon !== 'any' && !weaponList.includes(reqWeapon)) {
            return {
                allowed: false,
                reqKind: 'weapon',
                reqLevel: reqWeapon,
                requirement: PROF_LABELS[reqWeapon] || reqWeapon
            };
        }

        return { allowed: true, reqKind: null, reqLevel: null, requirement: '' };
    }

    // =========================================================================
    // PER-WEAPON SPECIALTY AMMUNITION ENGINE & LOADER MODAL
    // =========================================================================
    const AMMO_CATALOG = {
        silvered: {
            id: 'silvered',
            shortName: 'Silvered',
            fullName: 'Silvered Ammunition',
            badge: 'Bypasses Resist',
            accent: 'silver',
            atkBonus: 0,
            dmgBonus: 0,
            extraDice: null,
            extraType: null,
            isSilvered: true,
            haltsRegen: false,
            blocksHealing: false,
            saveNote: null,
            note: 'Bypasses Werewolf immunity and Vampire Spawn, Wight & Night Hag nonmagical resistances.',
            packNames: {
                firearm: 'Silvered Bullets',
                bow: 'Silvered Arrows',
                crossbow: 'Silvered Bolts'
            }
        },
        incendiary: {
            id: 'incendiary',
            shortName: 'Incendiary',
            fullName: 'Incendiary Flame',
            badge: '+1d4 Fire',
            accent: 'fire',
            atkBonus: 0,
            dmgBonus: 0,
            extraDice: '1d4',
            extraType: 'Fire',
            isSilvered: false,
            haltsRegen: false,
            blocksHealing: false,
            saveNote: null,
            note: '+1d4 Fire damage on hit; ignites flammable targets & disrupts flame-vulnerable regeneration.',
            packNames: {
                firearm: 'Incendiary Rounds',
                bow: 'Fire Arrows',
                crossbow: 'Fire Bolts'
            }
        },
        poison: {
            id: 'poison',
            shortName: 'Venom',
            fullName: 'Poisoned',
            badge: '+1d6 Poison',
            accent: 'poison',
            atkBonus: 0,
            dmgBonus: 0,
            extraDice: '1d6',
            extraType: 'Poison',
            isSilvered: false,
            haltsRegen: false,
            blocksHealing: false,
            saveNote: 'DC 12 CON Save or Poisoned until end of next turn',
            note: '+1d6 Poison damage; target makes a DC 12 CON Save or becomes Poisoned until the end of its next turn.',
            packNames: {
                firearm: 'Poisoned Bullets',
                bow: 'Poisoned Arrows',
                crossbow: 'Poisoned Bolts'
            }
        },
        wyvern_venom: {
            id: 'wyvern_venom',
            shortName: 'Wyvern Venom',
            fullName: 'Wyvern Venom',
            badge: '+7d6 Poison (DC 15)',
            accent: 'poison',
            atkBonus: 0,
            dmgBonus: 0,
            extraDice: '7d6',
            extraType: 'Poison',
            isSilvered: false,
            haltsRegen: false,
            blocksHealing: false,
            saveNote: 'DC 15 CON Save for half Venom damage',
            note: 'Assassin toxin: target makes a DC 15 CON Save or takes +7d6 Poison damage (half on success).',
            packNames: {
                firearm: 'Wyvern-Venom Bullets',
                bow: 'Wyvern-Venom Arrows',
                crossbow: 'Wyvern-Venom Bolts'
            }
        },
        sunburst: {
            id: 'sunburst',
            shortName: 'Sunburst',
            fullName: 'Sunburst Radiant',
            badge: '+1/+1 & +1d6 Rad',
            accent: 'radiant',
            atkBonus: 1,
            dmgBonus: 1,
            extraDice: '1d6',
            extraType: 'Radiant',
            isSilvered: true,
            haltsRegen: true,
            blocksHealing: false,
            saveNote: null,
            note: '+1 Attack & Damage, +1d6 Radiant, Silvered, and halts Vampire Regeneration for 1 round!',
            packNames: {
                firearm: 'Sunburst Rounds',
                bow: 'Sunburst Arrows',
                crossbow: 'Sunburst Bolts'
            }
        },
        sun_ash: {
            id: 'sun_ash',
            shortName: 'Sun-Ash',
            fullName: 'Sun-Ash Coated',
            badge: '+1d4 Radiant',
            accent: 'radiant',
            atkBonus: 0,
            dmgBonus: 0,
            extraDice: '1d4',
            extraType: 'Radiant',
            isSilvered: false,
            haltsRegen: false,
            blocksHealing: false,
            saveNote: null,
            note: 'Blessed unguent coating: deals +1d4 Radiant damage (halts undead regen on Crit / DM ruling).',
            packNames: {
                firearm: 'Sun-Ash Bullets',
                bow: 'Sun-Ash Arrows',
                crossbow: 'Sun-Ash Bolts'
            }
        },
        necrotic: {
            id: 'necrotic',
            shortName: 'Necrotic',
            fullName: 'Necrotic',
            badge: '+1d6 Necrotic',
            accent: 'necrotic',
            atkBonus: 0,
            dmgBonus: 0,
            extraDice: '1d6',
            extraType: 'Necrotic',
            isSilvered: false,
            haltsRegen: false,
            blocksHealing: true,
            saveNote: null,
            note: '+1d6 Necrotic damage; struck target cannot regain Hit Points until the start of your next turn.',
            packNames: {
                firearm: 'Necrotic Bullets',
                bow: 'Necrotic Arrows',
                crossbow: 'Necrotic Bolts'
            }
        },
        plus1: {
            id: 'plus1',
            shortName: '+1 Hex-Iron',
            fullName: 'Witch-Iron Oil Coated',
            badge: '+1 Hit / +1 Dmg',
            accent: 'magic',
            atkBonus: 1,
            dmgBonus: 1,
            extraDice: null,
            extraType: null,
            isSilvered: false,
            isMagical: true,
            haltsRegen: false,
            blocksHealing: false,
            saveNote: null,
            note: 'Witch-Iron Oil enhancement: +1 Attack & +1 Magical Damage (overcomes nonmagical resistances).',
            packNames: {
                firearm: 'Hex-Iron Bullets',
                bow: 'Hex-Iron Arrows',
                crossbow: 'Hex-Iron Bolts'
            }
        },
        sharpness: {
            id: 'sharpness',
            shortName: '+3 Sharpness',
            fullName: 'Oil of Sharpness Coated',
            badge: '+3 Hit / +3 Dmg',
            accent: 'magic',
            atkBonus: 3,
            dmgBonus: 3,
            extraDice: null,
            extraType: null,
            isSilvered: false,
            isMagical: true,
            haltsRegen: false,
            blocksHealing: false,
            saveNote: null,
            note: 'Ultra-rare Oil of Sharpness coating: +3 Attack & +3 Magical Damage.',
            packNames: {
                firearm: 'Sharpened Bullets (+3)',
                bow: 'Sharpened Arrows (+3)',
                crossbow: 'Sharpened Bolts (+3)'
            }
        }
    };

    let ammoLoaderState = {
        invIndex: null,
        weaponId: null,
        qty: 1
    };

    function encArg(s) {
        return encodeURIComponent(String(s || '')).replace(/'/g, '%27');
    }

    function detectWeaponMaxCap(rawName, meta) {
        const low = String(rawName || '').toLowerCase();
        if (meta && meta.maxCap) return meta.maxCap;
        if (low.includes('lament') || low.includes('heavy long rifle')) return 10;
        if (low.includes('revolver') || low.includes('six-shooter') || low.includes('pepperbox')) return 6;
        return null;
    }

    function normalizeWeaponAmmoEntry(wst) {
        const empty = { loadedId: null, count: 0, fromCoating: false, active: 'standard', lastShot: null };
        if (!wst || typeof wst !== 'object') return empty;

        let loadedId = (typeof wst.loadedId === 'string' && AMMO_CATALOG[wst.loadedId]) ? wst.loadedId : null;
        let count = Math.max(0, parseInt(wst.count) || 0);
        let fromCoating = Boolean(wst.fromCoating);

        // Migrate any legacy multi-pool record cleanly to the active/primary 1-type model
        if (!loadedId && wst.pools && typeof wst.pools === 'object') {
            const nonZero = Object.entries(wst.pools).filter(([aid, c]) => AMMO_CATALOG[aid] && (parseInt(c) || 0) > 0);
            if (nonZero.length > 0) {
                const matchAct = nonZero.find(([aid]) => aid === wst.active);
                const chosen = matchAct || nonZero[0];
                loadedId = chosen[0];
                count = parseInt(chosen[1]) || 0;
            }
        }

        if (!loadedId || count <= 0) {
            return {
                loadedId: null,
                count: 0,
                fromCoating: false,
                active: 'standard',
                lastShot: (wst.lastShot === 'standard' || AMMO_CATALOG[wst.lastShot]) ? wst.lastShot : null
            };
        }

        const active = fromCoating
            ? loadedId
            : (wst.active === loadedId ? loadedId : 'standard');
        const lastShot = (wst.lastShot === 'standard' || AMMO_CATALOG[wst.lastShot]) ? wst.lastShot : null;
        return { loadedId, count, fromCoating, active, lastShot };
    }

    function getWeaponAmmoStore() {
        const store = { weapons: {} };
        if (!adapter) return store;
        try {
            const raw = localStorage.getItem(getAmmoStorageKey());
            if (!raw) {
                if (adapter.defaultWeaponAmmo && typeof adapter.defaultWeaponAmmo === 'object') {
                    Object.entries(adapter.defaultWeaponAmmo).forEach(([wid, wst]) => {
                        store.weapons[wid] = normalizeWeaponAmmoEntry(wst);
                    });
                }
                return store;
            }
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && parsed.weapons && typeof parsed.weapons === 'object') {
                Object.entries(parsed.weapons).forEach(([wid, wst]) => {
                    store.weapons[wid] = normalizeWeaponAmmoEntry(wst);
                });
            }
        } catch (e) {}
        return store;
    }

    function saveWeaponAmmoStore(store) {
        if (!adapter) return;
        try { localStorage.setItem(getAmmoStorageKey(), JSON.stringify(store)); } catch (e) {}
    }

    function getWeaponAmmoEntry(weaponId) {
        const store = getWeaponAmmoStore();
        return store.weapons[weaponId] || normalizeWeaponAmmoEntry(null);
    }

    function getTotalLoadedSpecialty(entry) {
        return (entry && entry.loadedId && entry.count > 0) ? (parseInt(entry.count) || 0) : 0;
    }

    function getAmmoState() {
        return getWeaponAmmoStore();
    }

    function getHeroWeaponsForAmmo(includeBagRanged = false) {
        if (!adapter) return [];
        const list = [];
        const seenIds = new Set();
        const declared = Array.isArray(adapter.ammoWeapons) ? adapter.ammoWeapons : [];
        declared.forEach(w => {
            if (!w || !w.id || seenIds.has(w.id)) return;
            seenIds.add(w.id);
            list.push({
                id: w.id,
                label: w.label || w.id,
                kind: w.kind || 'firearm',
                maxCap: w.maxCap || null,
                mount: w.mount || null,
                isEquipped: true,
                isNative: true
            });
        });

        const eq = reconcileEquippedWithInventory();
        const nativeTags = new Set(adapter.nativeWeaponTags || []);
        const equippedKeys = new Set();
        ['ranged', 'mainHand', 'offHand', 'legSheath'].forEach(slotId => {
            const key = eq[slotId];
            if (!key || equippedKeys.has(key)) return;
            const raw = findInventoryRawByKey(key);
            if (!raw) return;
            const meta = getItemMeta(raw);
            if (meta.isShield || !meta.ammoKind) return;
            if (meta.weaponTag && nativeTags.has(meta.weaponTag)) return;
            equippedKeys.add(key);
            if (!seenIds.has(key)) {
                seenIds.add(key);
                list.push({
                    id: key,
                    label: shortLabel(raw),
                    kind: meta.ammoKind,
                    maxCap: detectWeaponMaxCap(raw, meta),
                    mount: null,
                    isEquipped: true,
                    isNative: false
                });
            }
        });

        if (includeBagRanged) {
            adapter.getItems().forEach(raw => {
                const key = normKey(raw);
                if (seenIds.has(key) || equippedKeys.has(key)) return;
                const meta = getItemMeta(raw);
                if (meta.isShield || meta.category !== 'weapon' || !meta.ammoKind) return;
                if (meta.weaponTag && nativeTags.has(meta.weaponTag)) return;
                seenIds.add(key);
                list.push({
                    id: key,
                    label: `${shortLabel(raw)} (In Bag)`,
                    kind: meta.ammoKind,
                    maxCap: detectWeaponMaxCap(raw, meta),
                    mount: null,
                    isEquipped: false,
                    isNative: false
                });
            });
        }
        return list;
    }

    function getLoadableAmmoItemsFromBackpack(filterKind = null) {
        if (!adapter) return [];
        const out = [];
        adapter.getItems().forEach((raw, idx) => {
            const meta = getItemMeta(raw);
            if (!meta.ammoMeta || !AMMO_CATALOG[meta.ammoMeta.ammoId]) return;
            const am = meta.ammoMeta;
            if (filterKind && !am.isCoating && am.ammoKind !== filterKind) return;
            const p = parseItem(raw);
            const unitCount = am.isCoating
                ? (p.qty || 1)
                : (p.hasQty ? p.qty : (am.packSizeDefault || 10));
            out.push({
                invIndex: idx,
                raw,
                label: shortLabel(raw),
                ammoId: am.ammoId,
                ammoDef: AMMO_CATALOG[am.ammoId],
                ammoKind: am.ammoKind,
                isCoating: !!am.isCoating,
                coatingFullMag: !!am.coatingFullMag,
                coatingRounds: am.coatingRounds || 1,
                coatMelee: meta.coatMelee || null,
                unitCount
            });
        });
        return out;
    }

    function hasBulletContainerInBag() {
        if (!adapter) return false;
        return adapter.getItems().some(raw => Boolean(getItemMeta(raw).isBulletContainer));
    }

    function getActiveWeaponAmmoDef(weaponId) {
        const entry = getWeaponAmmoEntry(weaponId);
        if (!entry || !entry.loadedId || entry.count <= 0) return null;
        if (entry.active === 'standard' && !entry.fromCoating) return null;
        return AMMO_CATALOG[entry.loadedId] || null;
    }

    function getWeaponLastShotDef(weaponId) {
        const entry = getWeaponAmmoEntry(weaponId);
        if (!entry) return null;
        if (entry.lastShot === 'standard') return null;
        if (entry.lastShot && AMMO_CATALOG[entry.lastShot]) return AMMO_CATALOG[entry.lastShot];
        return getActiveWeaponAmmoDef(weaponId);
    }

    function buildWeaponAmmoBarHtml(weaponId, weaponMeta) {
        const entry = getWeaponAmmoEntry(weaponId);
        const hasLoaded = Boolean(entry.loadedId && entry.count > 0 && AMMO_CATALOG[entry.loadedId]);
        const loadedDef = hasLoaded ? AMMO_CATALOG[entry.loadedId] : null;
        const activeId = (hasLoaded && (entry.fromCoating || entry.active === entry.loadedId)) ? entry.loadedId : 'standard';
        const activeDef = activeId !== 'standard' ? AMMO_CATALOG[activeId] : null;
        const accentCls = activeDef ? `accent-${activeDef.accent}` : '';

        const capTxt = (weaponMeta && weaponMeta.maxCap && hasLoaded)
            ? ` <span style="color:#64748b; font-weight:600;">(${entry.count}/${weaponMeta.maxCap} cap)</span>`
            : '';

        let statusTxt = `Chamber: <strong>Standard</strong>`;
        if (hasLoaded && activeDef) {
            statusTxt = entry.fromCoating
                ? `Coated Front: <strong style="color:#f8fafc;">${esc(activeDef.shortName)} (${entry.count})</strong>${capTxt}`
                : `Active: <strong style="color:#f8fafc;">${esc(activeDef.shortName)} (${entry.count})</strong>${capTxt}`;
        } else if (hasLoaded && loadedDef) {
            statusTxt = `Chamber: <strong>Standard</strong> <span style="color:#94a3b8;">(${esc(loadedDef.shortName)}: ${entry.count} ready)</span>`;
        }

        const stdLocked = Boolean(hasLoaded && entry.fromCoating);
        const pillsHtml = [
            `<button type="button" class="rpg-ammo-pill ${activeId === 'standard' ? 'is-active' : ''}" ${stdLocked ? 'disabled title="Vial-coated rounds sit at the front of the magazine — fire them or Reload/Unload first"' : `onclick="COS_RPG.selectWeaponAmmo(decodeURIComponent('${encArg(weaponId)}'), 'standard')"`}>Standard${stdLocked ? ' (Locked)' : ''}</button>`,
            ...(hasLoaded && loadedDef ? [
                `<button type="button" class="rpg-ammo-pill accent-${loadedDef.accent} ${activeId === loadedDef.id ? 'is-active' : ''}" onclick="COS_RPG.selectWeaponAmmo(decodeURIComponent('${encArg(weaponId)}'), '${loadedDef.id}')">${esc(loadedDef.shortName)} (${entry.count})</button>`
            ] : [])
        ].join('');

        const unloadBtn = hasLoaded
            ? `<button type="button" class="rpg-ammo-act-btn" onclick="COS_RPG.unloadWeaponAmmo(decodeURIComponent('${encArg(weaponId)}'))" title="Return unused rounds to Backpack">Unload</button>`
            : '';

        const needsContainer = (weaponMeta && weaponMeta.kind === 'firearm');
        const containerLocked = needsContainer && !hasBulletContainerInBag();
        const loadBtn = containerLocked
            ? `<button type="button" class="rpg-ammo-act-btn is-load" disabled title="Locked — Buy a Partitioned Bullet Sling &amp; Pouch (15 GP in any shop) to carry &amp; load specialty rounds">${hasLoaded ? 'Swap / Load' : 'Load'}</button>`
            : `<button type="button" class="rpg-ammo-act-btn is-load" onclick="COS_RPG.openAmmoLoaderModal({ targetWeaponId: decodeURIComponent('${encArg(weaponId)}') })">${hasLoaded ? 'Swap / Load' : 'Load'}</button>`;

        const hintParts = [];
        if (activeDef) hintParts.push(esc(activeDef.note));
        if (stdLocked) hintParts.push('Coated rounds fire first before Standard ammo underneath.');
        if (containerLocked) hintParts.push('Load Locked — Buy a Partitioned Bullet Sling &amp; Pouch (15 GP in any shop) to store &amp; load special rounds.');

        return `
            <div class="rpg-wpn-ammo-bar ${accentCls}">
                <div class="rpg-ammo-top">
                    <span class="rpg-ammo-status">${statusTxt}</span>
                    <span class="rpg-ammo-act-group">
                        ${unloadBtn}
                        ${loadBtn}
                    </span>
                </div>
                <div class="rpg-ammo-pills">${pillsHtml}</div>
                ${hintParts.length ? `<div class="rpg-ammo-effect-hint">${hintParts.join(' ')}</div>` : ''}
            </div>
        `;
    }

    function refreshAllAmmoDisplays() {
        if (!adapter) return;
        const nativeWeapons = Array.isArray(adapter.ammoWeapons) ? adapter.ammoWeapons : [];
        nativeWeapons.forEach(w => {
            if (!w || !w.mount) return;
            const el = typeof w.mount === 'string' ? document.querySelector(w.mount) : w.mount;
            if (el) el.innerHTML = buildWeaponAmmoBarHtml(w.id, w);
        });
        if (typeof window.syncWeaponAmmoVisuals === 'function') {
            try { window.syncWeaponAmmoVisuals(); } catch (e) {}
        } else if (typeof window.syncSilveredAmmoVisuals === 'function') {
            try { window.syncSilveredAmmoVisuals(); } catch (e) {}
        }
    }

    function returnLoadedAmmoToBackpack(weaponId, ammoId, count, silentLog = false) {
        if (!adapter || !ammoId || count <= 0) return null;
        const def = AMMO_CATALOG[ammoId];
        if (!def) return null;
        const weapons = getHeroWeaponsForAmmo(true);
        const wMeta = weapons.find(w => w.id === weaponId) || { label: weaponId, kind: 'firearm' };
        const packName = (def.packNames && def.packNames[wMeta.kind])
            || (def.packNames && Object.values(def.packNames)[0])
            || `${def.shortName} Rounds`;
        const items = adapter.getItems();
        addRawItemToList(items, `${count}x ${packName}`, 1);
        adapter.saveItems(items);
        if (!silentLog) {
            adapter.log(`Returned <strong>${count}x ${esc(packName)}</strong> from ${esc(wMeta.label)} back into Backpack.`);
        }
        return { count, packName, weaponLabel: wMeta.label };
    }

    function selectWeaponAmmo(weaponId, ammoId) {
        if (!adapter || !weaponId) return;
        const store = getWeaponAmmoStore();
        const entry = store.weapons[weaponId] || normalizeWeaponAmmoEntry(null);
        if (entry.fromCoating && entry.count > 0 && ammoId === 'standard') {
            adapter.log(`<strong>Coated Top Rounds Active:</strong> Fire remaining coated rounds first, or click <strong>Unload / Reload</strong> to return them to Backpack.`);
            return;
        }
        if (ammoId !== 'standard' && (entry.loadedId !== ammoId || entry.count <= 0)) return;
        entry.active = ammoId;
        entry.lastShot = null;
        store.weapons[weaponId] = entry;
        saveWeaponAmmoStore(store);
        refreshAllAmmoDisplays();
        renderDynamicWeaponCards(getGearBonuses());
        syncHeroStateToFirebase(false);
    }

    function consumeWeaponAmmo(weaponId) {
        const store = getWeaponAmmoStore();
        const entry = store.weapons[weaponId] || normalizeWeaponAmmoEntry(null);
        const useSpecialty = entry.loadedId && entry.count > 0 && (entry.fromCoating || entry.active === entry.loadedId) && AMMO_CATALOG[entry.loadedId];
        if (useSpecialty) {
            const actId = entry.loadedId;
            entry.count -= 1;
            const remaining = entry.count;
            entry.lastShot = actId;
            let exhausted = false;
            if (remaining <= 0) {
                entry.loadedId = null;
                entry.count = 0;
                entry.fromCoating = false;
                entry.active = 'standard';
                exhausted = true;
            }
            store.weapons[weaponId] = entry;
            saveWeaponAmmoStore(store);
            refreshAllAmmoDisplays();
            renderDynamicWeaponCards(getGearBonuses());
            syncHeroStateToFirebase(false);
            return { ammoId: actId, def: AMMO_CATALOG[actId], remaining, exhausted };
        }
        entry.lastShot = 'standard';
        store.weapons[weaponId] = entry;
        saveWeaponAmmoStore(store);
        return { ammoId: 'standard', def: null, remaining: 0, exhausted: false };
    }

    function unloadWeaponAmmo(weaponId) {
        if (!adapter || !weaponId) return;
        const store = getWeaponAmmoStore();
        const entry = store.weapons[weaponId];
        if (!entry || !entry.loadedId || entry.count <= 0) return;
        const ret = returnLoadedAmmoToBackpack(weaponId, entry.loadedId, entry.count, false);
        store.weapons[weaponId] = { loadedId: null, count: 0, fromCoating: false, active: 'standard', lastShot: null };
        saveWeaponAmmoStore(store);
        applyEquipmentToSheet(true);
        refreshAllAmmoDisplays();
        return ret;
    }

    function onWeaponReloaded(weaponId) {
        if (!adapter || !weaponId) return null;
        const store = getWeaponAmmoStore();
        const entry = store.weapons[weaponId];
        if (!entry || !entry.loadedId || entry.count <= 0) return null;
        const ret = returnLoadedAmmoToBackpack(weaponId, entry.loadedId, entry.count, true);
        store.weapons[weaponId] = { loadedId: null, count: 0, fromCoating: false, active: 'standard', lastShot: null };
        saveWeaponAmmoStore(store);
        if (ret) {
            adapter.log(`Reload returned <strong>${ret.count}x ${esc(ret.packName)}</strong> from ${esc(ret.weaponLabel)} back into Backpack.`);
        }
        applyEquipmentToSheet(true);
        refreshAllAmmoDisplays();
        return ret;
    }

    function getWeaponModsStorageKey() { return `cos_wpn_mods_${adapter.heroId}_v1`; }
    function getWeaponCoatingStorageKey() { return `cos_wpn_coat_${adapter.heroId}_v1`; }

    function getWeaponModsStore() {
        const store = { mods: {} };
        if (!adapter) return store;
        try {
            const raw = localStorage.getItem(getWeaponModsStorageKey());
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && parsed.mods && typeof parsed.mods === 'object') {
                    store.mods = parsed.mods;
                }
            } else if (adapter.defaultWeaponMods && typeof adapter.defaultWeaponMods === 'object') {
                store.mods = JSON.parse(JSON.stringify(adapter.defaultWeaponMods));
            }
        } catch (e) {}
        return store;
    }

    function saveWeaponModsStore(store) {
        if (!adapter) return;
        try { localStorage.setItem(getWeaponModsStorageKey(), JSON.stringify(store)); } catch (e) {}
    }

    function getWeaponCoatingStore() {
        const store = { coatings: {} };
        if (!adapter) return store;
        try {
            const raw = localStorage.getItem(getWeaponCoatingStorageKey());
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && parsed.coatings && typeof parsed.coatings === 'object') {
                    store.coatings = parsed.coatings;
                }
            }
        } catch (e) {}
        return store;
    }

    function saveWeaponCoatingStore(store) {
        if (!adapter) return;
        try { localStorage.setItem(getWeaponCoatingStorageKey(), JSON.stringify(store)); } catch (e) {}
    }

    function classifyWeaponClasses(rawName, meta) {
        const low = String(rawName || '').toLowerCase();
        const classes = new Set();
        if (meta && Array.isArray(meta.weaponClasses) && meta.weaponClasses.length > 0) {
            meta.weaponClasses.forEach(c => classes.add(c));
            return classes;
        }
        const ammoKind = meta && (meta.ammoKind || meta.kind);
        if (ammoKind === 'firearm' || low.includes('lament') || low.includes('mercy') || low.includes('less') || low.includes('revolver') || low.includes('rifle') || low.includes('musket') || low.includes('pistol') || low.includes('blunderbuss') || low.includes('shotgun')) {
            classes.add('ranged');
            classes.add('firearm');
            return classes;
        }
        if (ammoKind === 'bow' || low.includes('longbow') || low.includes('shortbow') || /\bbow\b/.test(low)) {
            classes.add('ranged');
            classes.add('bow');
            return classes;
        }
        if (ammoKind === 'crossbow' || low.includes('crossbow')) {
            classes.add('ranged');
            classes.add('crossbow');
            return classes;
        }
        classes.add('melee');
        const dt = String((meta && meta.weaponStats && meta.weaponStats.dmgType) || '').toLowerCase();
        if (dt.includes('slashing') || dt.includes('piercing') || low.includes('sword') || low.includes('axe') || low.includes('treebane') || low.includes('dagger') || low.includes('knife') || low.includes('rapier') || low.includes('scimitar') || low.includes('spear') || low.includes('glaive') || low.includes('halberd') || low.includes('pike') || low.includes('whip') || /\bfan\b/.test(low)) {
            classes.add('slashing_piercing');
        }
        if (dt.includes('bludgeoning') || low.includes('mace') || low.includes('staff') || low.includes('thighbone') || low.includes('hammer') || low.includes('maul') || low.includes('club') || low.includes('flail')) {
            classes.add('blunt');
        }
        if (low.includes('staff') || low.includes('quarterstaff') || low.includes('dagger') || low.includes('knife') || low.includes('wand') || low.includes('rod')) {
            classes.add('caster_weapon');
        }
        return classes;
    }

    function getHeroAllWeapons(includeBag = true) {
        if (!adapter) return [];
        const list = [];
        const seenIds = new Set();
        const eq = reconcileEquippedWithInventory();
        const nativeTags = new Set(adapter.nativeWeaponTags || []);
        const equippedIds = new Set();

        const declared = Array.isArray(adapter.ammoWeapons) ? adapter.ammoWeapons : [];
        declared.forEach(w => {
            if (!w || !w.id || seenIds.has(w.id)) return;
            seenIds.add(w.id);
            equippedIds.add(w.id);
            const cls = classifyWeaponClasses(w.label || w.id, { ammoKind: w.kind || 'firearm' });
            const magDelta = getWeaponAttachmentBonuses(w.id).magCapDelta || 0;
            list.push({
                id: w.id,
                label: w.label || w.id,
                kind: w.kind || 'firearm',
                isRanged: true,
                classes: cls,
                maxCap: w.maxCap ? Math.max(1, w.maxCap + magDelta) : null,
                mount: w.mount || null,
                isEquipped: true,
                isNative: true
            });
        });

        const addWeaponEntry = (raw, isEq) => {
            const meta = getItemMeta(raw);
            if (meta.isShield || meta.category !== 'weapon') return;
            const id = (meta.weaponTag && nativeTags.has(meta.weaponTag)) ? meta.weaponTag : normKey(raw);
            if (id === 'revolvers') return; // Covers combined alias; Mercy & Less are listed individually
            if (seenIds.has(id)) return;
            seenIds.add(id);
            const cls = classifyWeaponClasses(raw, meta);
            const kind = meta.ammoKind || (cls.has('ranged') ? 'ranged' : 'melee');
            list.push({
                id,
                raw,
                label: isEq ? shortLabel(raw) : `${shortLabel(raw)} (In Bag)`,
                kind,
                isRanged: cls.has('ranged'),
                classes: cls,
                maxCap: detectWeaponMaxCap(raw, meta),
                mount: null,
                isEquipped: isEq,
                isNative: nativeTags.has(id)
            });
        };

        ['ranged', 'mainHand', 'offHand', 'legSheath'].forEach(slotId => {
            const key = eq[slotId];
            if (!key) return;
            const raw = findInventoryRawByKey(key);
            if (raw) {
                equippedIds.add(key);
                addWeaponEntry(raw, true);
            }
        });

        if (includeBag) {
            adapter.getItems().forEach(raw => {
                addWeaponEntry(raw, false);
            });
        }
        return list;
    }

    const LEGENDARY_ARTIFACT_KEYWORDS = [
        'sunsword', 'sun blade', 'staff of power', 'staff of frost', 'blood spear',
        'luck blade', 'gulthias staff', 'icon of ravenloft', 'holy symbol of ravenkind',
        'thighbone', 'treebane', 'mace of terror'
    ];

    function isLegendaryArtifactWeapon(rawName) {
        const low = String(rawName || '').toLowerCase();
        return LEGENDARY_ARTIFACT_KEYWORDS.some(k => low.includes(k));
    }

    function getWeaponSlotSchema(weaponMeta) {
        if (!weaponMeta) return [];
        if (isLegendaryArtifactWeapon(weaponMeta.raw || weaponMeta.label || weaponMeta.id)) {
            return [];
        }
        const cls = weaponMeta.classes || classifyWeaponClasses(weaponMeta.raw || weaponMeta.label || weaponMeta.id, weaponMeta);
        if (cls.has('firearm')) {
            return [
                { id: 'optic', label: 'Optic / Sight' },
                { id: 'barrel', label: 'Barrel / Magazine' }
            ];
        }
        if (cls.has('crossbow') || cls.has('bow')) {
            return [
                { id: 'optic', label: 'Sight / Frame' },
                { id: 'barrel', label: 'Draw-Cam / String' }
            ];
        }
        if (cls.has('caster_weapon') && !cls.has('slashing_piercing')) {
            return [
                { id: 'crown', label: 'Arcane Core / Crown' },
                { id: 'grip', label: 'Shaft Grip / Wrap' }
            ];
        }
        return [
            { id: 'hilt', label: 'Hilt / Pommel' },
            { id: 'guard', label: 'Edge / Guard' }
        ];
    }

    function modFitsWeaponSlot(attachMeta, weaponMeta, slotId) {
        if (!attachMeta || !weaponMeta || !slotId) return false;
        const schema = getWeaponSlotSchema(weaponMeta);
        if (!schema.some(s => s.id === slotId)) return false;
        const allowedSlots = Array.isArray(attachMeta.slotTypes) && attachMeta.slotTypes.length
            ? attachMeta.slotTypes
            : [attachMeta.slotType || 'hilt'];
        if (!allowedSlots.includes(slotId)) return false;
        const cls = weaponMeta.classes || classifyWeaponClasses(weaponMeta.raw || weaponMeta.label || weaponMeta.id, weaponMeta);
        return (attachMeta.targetClasses || []).some(c => cls.has(c));
    }

    function getWeaponSlotsMap(weaponId) {
        if (!weaponId) return {};
        const store = getWeaponModsStore();
        const entry = store.mods[weaponId];
        if (!entry || typeof entry !== 'object') return {};
        if (entry.slots && typeof entry.slots === 'object') {
            return entry.slots;
        }
        // Seamless migration for legacy single-mod records
        if (entry.modKey) {
            const inferredSlot = entry.slotType
                || (entry.modKey.includes('scope') ? 'optic'
                : (entry.modKey.includes('barrel') || entry.modKey.includes('cam') ? 'barrel'
                : (entry.modKey.includes('edge') || entry.modKey.includes('guard') ? 'guard'
                : (entry.modKey.includes('collar') || entry.modKey.includes('crown') ? 'crown' : 'hilt'))));
            return { [inferredSlot]: entry };
        }
        return {};
    }

    function hydrateSlottedMod(slotId, modObj) {
        if (!modObj || !modObj.modKey) return null;
        const meta = getItemMeta(modObj.raw || modObj.modName || '');
        const am = meta && meta.attachMeta ? meta.attachMeta : null;
        const atkBonus = am ? (am.atkBonus || 0) : (parseInt(modObj.atkBonus) || 0);
        const dmgBonus = am ? (am.dmgBonus || 0) : (parseInt(modObj.dmgBonus) || 0);
        const magCapDelta = am ? (am.magCapDelta || 0) : (parseInt(modObj.magCapDelta) || 0);
        const acBonus = am ? (am.acBonus || 0) : (parseInt(modObj.acBonus) || 0);
        const saveBonus = am ? (am.saveBonus || 0) : (parseInt(modObj.saveBonus) || 0);
        const spellDcBonus = am ? (am.spellDcBonus || 0) : (parseInt(modObj.spellDcBonus) || 0);
        const spellAtkBonus = am ? (am.spellAtkBonus || 0) : (parseInt(modObj.spellAtkBonus) || 0);
        const initBonus = am ? (am.initBonus || 0) : (parseInt(modObj.initBonus) || 0);
        const extraDice = am ? (am.extraDice || null) : (modObj.extraDice || null);
        const extraType = am ? (am.extraType || null) : (modObj.extraType || null);
        const isSilvered = am ? !!am.isSilvered : !!modObj.isSilvered;
        const isMagical = am ? !!am.isMagical : !!modObj.isMagical;
        const mistSight = am ? !!am.mistSight : !!modObj.mistSight;
        const silenced = am ? !!am.silenced : !!modObj.silenced;
        const stealthDisadv = am ? !!am.stealthDisadv : !!modObj.stealthDisadv;
        const debuffNote = am ? (am.debuffNote || null) : (modObj.debuffNote || null);
        const badge = (am && am.badgeLabel) || modObj.badgeLabel || modObj.modName || 'Attachment';
        return {
            ...modObj,
            slotId,
            atkBonus,
            dmgBonus,
            magCapDelta,
            acBonus,
            saveBonus,
            spellDcBonus,
            spellAtkBonus,
            initBonus,
            extraDice,
            extraType,
            isSilvered,
            isMagical,
            mistSight,
            silenced,
            stealthDisadv,
            debuffNote,
            badge
        };
    }

    function getWeaponAttachmentInfo(weaponId) {
        const slots = getWeaponSlotsMap(weaponId);
        const keys = Object.keys(slots);
        if (keys.length === 0) return null;
        return hydrateSlottedMod(keys[0], slots[keys[0]]);
    }

    function getWeaponAttachmentBonuses(weaponId) {
        const slotsRaw = getWeaponSlotsMap(weaponId);
        const mods = [];
        const slotsMap = {};
        let atkBonus = 0;
        let dmgBonus = 0;
        let magCapDelta = 0;
        let acBonus = 0;
        let saveBonus = 0;
        let spellDcBonus = 0;
        let spellAtkBonus = 0;
        let initBonus = 0;
        let isSilvered = false;
        let isMagical = false;
        let mistSight = false;
        let silenced = false;
        let stealthDisadv = false;
        const extras = [];
        const debuffNotes = [];

        Object.entries(slotsRaw).forEach(([slotId, rawMod]) => {
            const h = hydrateSlottedMod(slotId, rawMod);
            if (!h) return;
            mods.push(h);
            slotsMap[slotId] = h;
            atkBonus += (h.atkBonus || 0);
            dmgBonus += (h.dmgBonus || 0);
            magCapDelta += (h.magCapDelta || 0);
            acBonus += (h.acBonus || 0);
            saveBonus += (h.saveBonus || 0);
            spellDcBonus += (h.spellDcBonus || 0);
            spellAtkBonus += (h.spellAtkBonus || 0);
            initBonus += (h.initBonus || 0);
            if (h.isSilvered) isSilvered = true;
            if (h.isMagical) isMagical = true;
            if (h.mistSight) mistSight = true;
            if (h.silenced) silenced = true;
            if (h.stealthDisadv) stealthDisadv = true;
            if (h.extraDice) extras.push({ dice: h.extraDice, type: h.extraType || 'Bonus', label: h.modName || 'Attachment' });
            if (h.debuffNote) debuffNotes.push(h.debuffNote);
        });

        return {
            hasMod: mods.length > 0,
            atkBonus,
            dmgBonus,
            magCapDelta,
            acBonus,
            saveBonus,
            spellDcBonus,
            spellAtkBonus,
            initBonus,
            extras,
            extraDice: extras[0] ? extras[0].dice : null,
            extraType: extras[0] ? extras[0].type : null,
            isSilvered,
            isMagical,
            mistSight,
            silenced,
            stealthDisadv,
            debuffNotes,
            mods,
            slotsMap,
            mod: mods[0] || null
        };
    }

    function getWeaponMeleeCoating(weaponId) {
        if (!weaponId) return null;
        const store = getWeaponCoatingStore();
        return store.coatings[weaponId] || null;
    }

    function clearWeaponMeleeCoating(weaponId, silent = false) {
        if (!adapter || !weaponId) return;
        const store = getWeaponCoatingStore();
        const prev = store.coatings[weaponId];
        if (!prev) return;
        delete store.coatings[weaponId];
        saveWeaponCoatingStore(store);
        if (!silent) {
            adapter.log(`Wiped <strong>${esc(prev.label || prev.vialName)}</strong> coating from weapon.`);
        }
        applyEquipmentToSheet(true);
    }

    function detachWeaponMod(weaponId, slotId = null) {
        if (!adapter || !weaponId) return;
        const store = getWeaponModsStore();
        const slots = { ...getWeaponSlotsMap(weaponId) };
        const keys = Object.keys(slots);
        if (keys.length === 0) return;
        const targetSlot = (slotId && slots[slotId]) ? slotId : keys[0];
        const prev = slots[targetSlot];
        if (!prev) return;
        delete slots[targetSlot];
        if (Object.keys(slots).length === 0) {
            delete store.mods[weaponId];
        } else {
            store.mods[weaponId] = { slots };
        }
        saveWeaponModsStore(store);
        const items = adapter.getItems();
        addRawItemToList(items, prev.raw || prev.modName, 1);
        adapter.saveItems(items);
        adapter.log(`Detached <strong>${esc(shortLabel(prev.raw || prev.modName))}</strong> and returned it to Backpack.`);
        applyEquipmentToSheet(true);
        if (document.getElementById('rpg-weapon-mod-dialog')?.open) {
            renderAttachmentModal();
        }
    }

    function getAwakenedWeaponsStorageKey() {
        return `cos_awakened_weapons_${adapter ? adapter.heroId : 'hero'}_v1`;
    }

    function getAwakenedWeaponsMap() {
        try {
            const raw = localStorage.getItem(getAwakenedWeaponsStorageKey());
            const parsed = raw ? JSON.parse(raw) : {};
            return (parsed && typeof parsed === 'object') ? parsed : {};
        } catch (e) {
            return {};
        }
    }

    function saveAwakenedWeaponsMap(map) {
        try {
            const clean = (map && typeof map === 'object') ? map : {};
            if (Object.keys(clean).length === 0) localStorage.removeItem(getAwakenedWeaponsStorageKey());
            else localStorage.setItem(getAwakenedWeaponsStorageKey(), JSON.stringify(clean));
        } catch (e) {}
    }

    function getWeaponAwakening(weaponId) {
        if (!weaponId) return null;
        const map = getAwakenedWeaponsMap();
        return map[weaponId] || null;
    }

    function getWeaponCombatMods(weaponId) {
        const modB = getWeaponAttachmentBonuses(weaponId);
        const coat = getWeaponMeleeCoating(weaponId);
        const awk = getWeaponAwakening(weaponId);
        const extras = [...(modB.extras || [])];
        if (awk && awk.extraDice && !awk.statsInWeaponMeta) {
            extras.push({ dice: awk.extraDice, type: awk.extraType || 'Radiant', label: awk.badgeLabel || 'Awakened' });
        }
        if (coat && coat.extraDice) extras.push({ dice: coat.extraDice, type: coat.extraType || 'Coating', label: coat.label || 'Coating' });
        const saveNotes = [];
        if (awk && awk.saveNote) saveNotes.push(awk.saveNote);
        if (awk && awk.curseNote) saveNotes.push(awk.curseNote);
        if (coat && coat.saveNote) saveNotes.push(coat.saveNote);
        if (modB.debuffNotes && modB.debuffNotes.length) {
            modB.debuffNotes.forEach(n => saveNotes.push(n));
        }
        const awkAtk = (awk && !awk.statsInWeaponMeta) ? (awk.atkBonus || 0) : 0;
        const awkDmg = (awk && !awk.statsInWeaponMeta) ? (awk.dmgBonus || 0) : 0;
        const awkAc  = (awk && !awk.statsInWeaponMeta) ? (awk.acBonus || 0) : 0;
        const awkSav = (awk && !awk.statsInWeaponMeta) ? (awk.saveBonus || 0) : 0;
        const awkDc  = (awk && !awk.statsInWeaponMeta) ? (awk.spellDcBonus || 0) : 0;
        const awkSpA = (awk && !awk.statsInWeaponMeta) ? (awk.spellAtkBonus || 0) : 0;
        const awkIni = (awk && !awk.statsInWeaponMeta) ? (awk.initBonus || 0) : 0;
        return {
            atkBonus: (modB.atkBonus || 0) + (coat ? (coat.atkBonus || 0) : 0) + awkAtk,
            dmgBonus: (modB.dmgBonus || 0) + (coat ? (coat.dmgBonus || 0) : 0) + awkDmg,
            magCapDelta: modB.magCapDelta || 0,
            acBonus: (modB.acBonus || 0) + awkAc,
            saveBonus: (modB.saveBonus || 0) + awkSav,
            spellDcBonus: (modB.spellDcBonus || 0) + awkDc,
            spellAtkBonus: (modB.spellAtkBonus || 0) + awkSpA,
            initBonus: (modB.initBonus || 0) + awkIni,
            extras,
            isSilvered: Boolean(modB.isSilvered || (coat && coat.isSilvered) || (awk && awk.isSilvered)),
            isMagical: Boolean(modB.isMagical || (coat && coat.isMagical) || (awk && awk.isMagical)),
            mistSight: Boolean(modB.mistSight || (awk && awk.mistSight)),
            silenced: Boolean(modB.silenced),
            stealthDisadv: Boolean(modB.stealthDisadv),
            saveNotes,
            debuffNotes: modB.debuffNotes || [],
            mods: modB.mods || [],
            slotsMap: modB.slotsMap || {},
            mod: modB.mod,
            coating: coat,
            awakening: awk || null
        };
    }

    function resolveWeaponIdFromRaw(raw) {
        if (!raw) return null;
        const meta = getItemMeta(raw);
        if (meta.isShield || meta.category !== 'weapon') return null;
        const nativeTags = new Set((adapter && adapter.nativeWeaponTags) || []);
        const low = String(raw).toLowerCase();
        if (nativeTags.has('lament') && low.includes('lament')) return 'lament';
        if (nativeTags.has('mercy') && low.includes('mercy')) return 'mercy';
        if (nativeTags.has('less') && low.includes('less')) return 'less';
        if (meta.weaponTag && nativeTags.has(meta.weaponTag)) return meta.weaponTag;
        return normKey(raw);
    }

    function buildWeaponModalActionButtonsHtml(weaponId) {
        if (!adapter || !weaponId) return '';
        const allWpns = getHeroAllWeapons(true);
        const wpn = allWpns.find(w => w.id === weaponId);
        if (!wpn) return '';
        const schema = getWeaponSlotSchema(wpn);
        const slots = getWeaponSlotsMap(weaponId);
        const usedCnt = Object.keys(slots).length;
        const encId = encArg(weaponId);
        const attachBtn = schema.length > 0
            ? `<button type="button" class="btn-act btn-act-pre" style="border-color:#3b82f6; color:#93c5fd;" onclick="COS_RPG.openWeaponWorkbench(decodeURIComponent('${encId}'))">Attachments (${usedCnt}/${schema.length})</button>`
            : `<button type="button" class="btn-act btn-act-pre" disabled style="opacity:0.55; border-color:#475569; color:#94a3b8;" title="Legendary Artifacts are complete and have 0 attachment slots">Legendary (0 Slots)</button>`;
        const isRangedAmmoWeapon = Boolean(wpn.isRanged || wpn.kind === 'firearm' || wpn.kind === 'bow' || wpn.kind === 'crossbow');
        const coatBtn = isRangedAmmoWeapon
            ? ''
            : `<button type="button" class="btn-act btn-act-pre" style="border-color:#10b981; color:#6ee7b7;" onclick="COS_RPG.openCoatWeaponModal(decodeURIComponent('${encId}'))">Coat Weapon</button>`;
        return coatBtn ? `${attachBtn} ${coatBtn}` : attachBtn;
    }

    let attachModalState = { mode: 'mod', invIndex: null, weaponId: null, activeSlotId: null };

    function openWeaponWorkbench(weaponId) {
        if (!adapter || !weaponId) return;
        const dlg = document.getElementById('rpg-weapon-mod-dialog');
        if (!dlg) return;
        const allWeapons = getHeroAllWeapons(true);
        const wpn = allWeapons.find(w => w.id === weaponId);
        if (!wpn) return;
        const schema = getWeaponSlotSchema(wpn);
        attachModalState = {
            mode: 'weapon',
            invIndex: null,
            weaponId: wpn.id,
            activeSlotId: schema[0] ? schema[0].id : null
        };
        renderAttachmentModal();
        if (!dlg.open) dlg.showModal();
    }

    function openCoatWeaponModal(weaponId) {
        if (!adapter || !weaponId) return;
        const allWeapons = getHeroAllWeapons(true);
        const wpn = allWeapons.find(w => w.id === weaponId);
        if (!wpn) return;
        if (wpn.kind === 'firearm' && !hasBulletContainerInBag()) {
            adapter.log(`<strong>Firearm Coating Locked:</strong> Carry a <strong>Bullet Sling</strong> (15 GP in any shop) in your Backpack first.`);
            return;
        }
        const dlg = document.getElementById('rpg-ammo-loader-dialog');
        if (!dlg) return;
        const allCoats = getLoadableAmmoItemsFromBackpack(null).filter(it => {
            if (!it.isCoating) return false;
            if (!wpn.isRanged) {
                return Boolean(it.coatMelee && it.coatMelee.targetClasses.some(cls => wpn.classes && wpn.classes.has(cls)));
            }
            return true;
        });
        const chosenInv = allCoats[0] || null;
        ammoLoaderState = {
            invIndex: chosenInv ? chosenInv.invIndex : null,
            weaponId: wpn.id,
            qty: 1,
            lockedFromInv: false,
            lockedWeaponId: wpn.id,
            coatOnly: true
        };
        renderAmmoLoaderModal();
        if (!dlg.open) dlg.showModal();
    }

    function openAttachmentModal({ invIndex = null, targetWeaponId = null, slotId = null } = {}) {
        if (!adapter) return;
        const dlg = document.getElementById('rpg-weapon-mod-dialog');
        if (!dlg) return;
        const items = adapter.getItems();
        let chosenIdx = invIndex;
        if (chosenIdx === null || chosenIdx === undefined) {
            chosenIdx = items.findIndex(r => Boolean(getItemMeta(r).attachMeta));
        }
        const rawMod = (chosenIdx >= 0 && items[chosenIdx]) ? items[chosenIdx] : null;
        const modMeta = rawMod ? getItemMeta(rawMod).attachMeta : null;
        if (!rawMod || !modMeta) return;

        const allWeapons = getHeroAllWeapons(true);
        const compat = allWeapons.filter(w => {
            const schema = getWeaponSlotSchema(w);
            return schema.some(s => modFitsWeaponSlot(modMeta, w, s.id));
        });
        const chosenWpn = targetWeaponId
            ? compat.find(w => w.id === targetWeaponId) || compat[0] || null
            : (compat.find(w => w.isEquipped) || compat[0] || null);
        let chosenSlot = slotId;
        if (chosenWpn && (!chosenSlot || !modFitsWeaponSlot(modMeta, chosenWpn, chosenSlot))) {
            const schema = getWeaponSlotSchema(chosenWpn);
            const fit = schema.find(s => modFitsWeaponSlot(modMeta, chosenWpn, s.id));
            chosenSlot = fit ? fit.id : null;
        }

        attachModalState = {
            mode: 'mod',
            invIndex: chosenIdx,
            weaponId: chosenWpn ? chosenWpn.id : null,
            activeSlotId: chosenSlot
        };
        renderAttachmentModal();
        if (!dlg.open) dlg.showModal();
    }

    function installAttachmentIntoSlot(weaponId, slotId, invIndex) {
        if (!adapter) return;
        const items = adapter.getItems();
        const rawMod = items[invIndex];
        const fullMeta = rawMod ? getItemMeta(rawMod) : null;
        const modMeta = fullMeta ? fullMeta.attachMeta : null;
        const allWeapons = getHeroAllWeapons(true);
        const wpn = allWeapons.find(w => w.id === weaponId);
        if (!rawMod || !modMeta || !wpn || !modFitsWeaponSlot(modMeta, wpn, slotId)) return;

        // Deduct 1x attachment from Backpack
        const p = parseItem(rawMod);
        const rem = (p.qty || 1) - 1;
        if (rem <= 0) items.splice(invIndex, 1);
        else items[invIndex] = `${p.emoji}${rem > 1 ? rem + 'x ' : ''}${p.name}`.trim();

        const store = getWeaponModsStore();
        const curSlots = { ...getWeaponSlotsMap(wpn.id) };
        if (curSlots[slotId] && (curSlots[slotId].raw || curSlots[slotId].modName)) {
            addRawItemToList(items, curSlots[slotId].raw || curSlots[slotId].modName, 1);
        }
        adapter.saveItems(items);

        curSlots[slotId] = {
            modKey: modMeta.modKey,
            slotType: slotId,
            raw: shortLabel(rawMod),
            modName: shortLabel(rawMod),
            atkBonus: modMeta.atkBonus || 0,
            dmgBonus: modMeta.dmgBonus || 0,
            magCapDelta: modMeta.magCapDelta || 0,
            acBonus: modMeta.acBonus || 0,
            saveBonus: modMeta.saveBonus || 0,
            spellDcBonus: modMeta.spellDcBonus || 0,
            spellAtkBonus: modMeta.spellAtkBonus || 0,
            initBonus: modMeta.initBonus || 0,
            extraDice: modMeta.extraDice || null,
            extraType: modMeta.extraType || null,
            isSilvered: !!modMeta.isSilvered,
            isMagical: !!modMeta.isMagical,
            mistSight: !!modMeta.mistSight,
            silenced: !!modMeta.silenced,
            stealthDisadv: !!modMeta.stealthDisadv,
            debuffNote: modMeta.debuffNote || null,
            badgeLabel: modMeta.badgeLabel || shortLabel(rawMod)
        };
        store.mods[wpn.id] = { slots: curSlots };
        saveWeaponModsStore(store);

        adapter.log(`Attached <strong>${esc(shortLabel(rawMod))}</strong> to <strong>${esc(wpn.label)}</strong>.`);
        applyEquipmentToSheet(true);
        refreshAllAmmoDisplays();
        if (attachModalState.mode === 'weapon') {
            renderAttachmentModal();
        } else {
            closeModal('rpg-weapon-mod-dialog');
        }
    }

    function renderAttachmentModal() {
        const body = document.getElementById('rpg-weapon-mod-body');
        const confirmBtn = document.getElementById('rpg-weapon-mod-confirm');
        const titleEl = document.getElementById('rpg-weapon-mod-title');
        if (!body) return;

        // MODE A: Weapon-First Slot Workbench (Opened by clicking "Attachments" inside any Weapon window!)
        if (attachModalState.mode === 'weapon') {
            const allWeapons = getHeroAllWeapons(true);
            const wpn = allWeapons.find(w => w.id === attachModalState.weaponId);
            if (!wpn) {
                body.innerHTML = `<div style="font-size:0.76rem; color:#fca5a5;">Weapon not found.</div>`;
                if (confirmBtn) confirmBtn.style.display = 'none';
                return;
            }
            if (titleEl) titleEl.textContent = `${wpn.label} — Weapon Attachments`;
            if (confirmBtn) confirmBtn.style.display = 'none';

            const schema = getWeaponSlotSchema(wpn);
            if (schema.length === 0) {
                body.innerHTML = `
                    <div class="rpg-loader-section">
                        <div style="font-size:0.82rem; color:#fde68a; font-weight:700;">Legendary Artifact — 0 Attachment Slots</div>
                        <div style="font-size:0.74rem; color:#cbd5e1; margin-top:4px;">Named legendary relics are already complete artifacts and cannot be modified with weapon attachments.</div>
                    </div>
                `;
                return;
            }

            if (!attachModalState.activeSlotId || !schema.some(s => s.id === attachModalState.activeSlotId)) {
                attachModalState.activeSlotId = schema[0].id;
            }

            const slotsMap = getWeaponSlotsMap(wpn.id);
            const items = adapter.getItems();

            const slotsHtml = schema.map(s => {
                const mounted = slotsMap[s.id] ? hydrateSlottedMod(s.id, slotsMap[s.id]) : null;
                const isSel = attachModalState.activeSlotId === s.id;
                const encW = encArg(wpn.id);
                return `
                    <div class="rpg-loader-choice ${isSel ? 'is-selected' : ''}" style="cursor:pointer; align-items:center;" onclick="COS_RPG.selectWorkbenchSlot('${s.id}')">
                        <span>
                            <small style="color:#93c5fd; font-weight:800; text-transform:uppercase; font-size:0.62rem;">${esc(s.label)}</small><br>
                            <strong style="color:${mounted ? '#fde68a' : '#94a3b8'};">${mounted ? esc(mounted.raw || mounted.modName) : 'Empty Slot'}</strong>
                            ${mounted ? `<br><small style="color:#cbd5e1;">${esc(mounted.badge)}</small>` : ''}
                        </span>
                        <span style="display:flex; gap:4px; align-items:center;">
                            ${mounted ? `<button type="button" class="rpg-mini-btn btn-danger" style="min-block-size:24px; padding:0 7px; font-size:0.66rem;" onclick="event.stopPropagation(); COS_RPG.detachWeaponMod(decodeURIComponent('${encW}'), '${s.id}')">Detach</button>` : `<span class="rpg-loader-cap">${isSel ? 'Selected' : 'Slot'}</span>`}
                        </span>
                    </div>
                `;
            }).join('');

            const activeSlotObj = schema.find(s => s.id === attachModalState.activeSlotId) || schema[0];
            const compatBagMods = [];
            items.forEach((raw, idx) => {
                const m = getItemMeta(raw);
                if (m && m.attachMeta && modFitsWeaponSlot(m.attachMeta, wpn, activeSlotObj.id)) {
                    compatBagMods.push({ idx, raw, meta: m });
                }
            });

            const encW = encArg(wpn.id);
            const bagHtml = compatBagMods.length > 0
                ? `<div class="rpg-loader-choice-grid">${compatBagMods.map(item => `
                    <button type="button" class="rpg-loader-choice" onclick="COS_RPG.installAttachmentIntoSlot(decodeURIComponent('${encW}'), '${activeSlotObj.id}', ${item.idx})">
                        <span>
                            <strong>${esc(shortLabel(item.raw))}</strong><br>
                            <small style="color:#cbd5e1;">${esc(item.meta.summary || '')}</small>
                        </span>
                        <span class="rpg-loader-cap" style="color:#6ee7b7; border-color:rgba(52,211,153,0.45);">Install</span>
                    </button>
                `).join('')}</div>`
                : `<div style="font-size:0.74rem; color:#94a3b8; padding:6px 0;">No compatible <strong>${esc(activeSlotObj.label)}</strong> attachments currently in your Backpack.</div>`;

            body.innerHTML = `
                <div class="rpg-loader-section">
                    <div class="rpg-loader-label">Weapon Attachment Slots (${Object.keys(slotsMap).length}/${schema.length} Filled)</div>
                    <div class="rpg-loader-choice-grid">${slotsHtml}</div>
                </div>
                <div class="rpg-loader-section">
                    <div class="rpg-loader-label">Available in Backpack for ${esc(activeSlotObj.label)}</div>
                    ${bagHtml}
                </div>
            `;
            return;
        }

        // MODE B: Attachment-First Picker (Opened by clicking "Attach" on an attachment item in Backpack)
        if (titleEl) titleEl.textContent = 'Attach Weapon Upgrade';
        if (confirmBtn) confirmBtn.style.display = '';
        const items = adapter.getItems();
        const rawMod = items[attachModalState.invIndex];
        const modMeta = rawMod ? getItemMeta(rawMod).attachMeta : null;
        if (!rawMod || !modMeta) {
            body.innerHTML = `<div style="font-size:0.76rem; color:#fca5a5;">Attachment not found in Backpack.</div>`;
            if (confirmBtn) confirmBtn.disabled = true;
            return;
        }
        const allWeapons = getHeroAllWeapons(true);
        const compat = allWeapons.filter(w => {
            const schema = getWeaponSlotSchema(w);
            return schema.some(s => modFitsWeaponSlot(modMeta, w, s.id));
        });
        if (!compat.some(w => w.id === attachModalState.weaponId)) {
            attachModalState.weaponId = compat[0] ? compat[0].id : null;
        }
        const activeWpn = compat.find(w => w.id === attachModalState.weaponId) || null;
        if (activeWpn) {
            const schema = getWeaponSlotSchema(activeWpn);
            if (!attachModalState.activeSlotId || !modFitsWeaponSlot(modMeta, activeWpn, attachModalState.activeSlotId)) {
                const fit = schema.find(s => modFitsWeaponSlot(modMeta, activeWpn, s.id));
                attachModalState.activeSlotId = fit ? fit.id : null;
            }
        }
        const listHtml = compat.length > 0
            ? `<div class="rpg-loader-choice-grid">${compat.map(w => {
                const isSel = activeWpn && w.id === activeWpn.id;
                const schema = getWeaponSlotSchema(w);
                const fitSlot = schema.find(s => modFitsWeaponSlot(modMeta, w, s.id));
                const slotsMap = getWeaponSlotsMap(w.id);
                const curInSlot = fitSlot ? slotsMap[fitSlot.id] : null;
                const sub = curInSlot
                    ? `${fitSlot.label}: Replaces ${shortLabel(curInSlot.raw || curInSlot.modName)} to Bag`
                    : `${fitSlot ? fitSlot.label : 'Slot'} Open • ${w.isEquipped ? 'Equipped' : 'In Backpack'}`;
                return `<button type="button" class="rpg-loader-choice ${isSel ? 'is-selected' : ''}" onclick="COS_RPG.selectAttachTargetWeapon(decodeURIComponent('${encArg(w.id)}'))">
                    <span><strong>${esc(w.label)}</strong><br><small style="color:#94a3b8;">${esc(sub)}</small></span>
                    <span class="rpg-loader-cap">${isSel ? 'Selected' : 'Compatible'}</span>
                </button>`;
            }).join('')}</div>`
            : `<div style="font-size:0.74rem; color:#fca5a5;">No compatible non-legendary weapon owned (Legendary artifacts have 0 slots).</div>`;

        body.innerHTML = `
            <div class="rpg-loader-section">
                <div class="rpg-loader-label">Attachment</div>
                <div style="font-size:0.8rem; color:#fde68a; font-weight:700;">${esc(shortLabel(rawMod))}</div>
                <div style="font-size:0.72rem; color:#cbd5e1; margin-top:2px;">${esc(getItemMeta(rawMod).summary || '')}</div>
            </div>
            <div class="rpg-loader-section">
                <div class="rpg-loader-label">Select Compatible Weapon (Max 2 Slots per Weapon)</div>
                ${listHtml}
            </div>
        `;
        if (confirmBtn) confirmBtn.disabled = !(activeWpn && attachModalState.activeSlotId);
    }

    function confirmAttachWeaponMod() {
        if (!adapter || !attachModalState.weaponId || !attachModalState.activeSlotId) return;
        installAttachmentIntoSlot(attachModalState.weaponId, attachModalState.activeSlotId, attachModalState.invIndex);
    }

    function getActionEconomyNote(ammoItem, weaponMeta) {
        if (!ammoItem) return 'Bonus action in combat (free pre-combat).';
        if (ammoItem.ammoId === 'sharpness' && ammoItem.isCoating) {
            return '1 full action in combat (free pre-combat).';
        }
        if (ammoItem.isCoating) {
            return 'Bonus action in combat (free pre-combat).';
        }
        if (weaponMeta && (weaponMeta.kind === 'bow' || weaponMeta.kind === 'crossbow')) {
            return 'Bonus action to organize quiver (free per attack).';
        }
        return 'Bonus action to load into firearm in combat (free pre-combat).';
    }

    function getWeaponCoatingCeiling(ammoItem, weaponMeta) {
        if (weaponMeta && !weaponMeta.isRanged && weaponMeta.kind === 'melee') {
            return ammoItem && ammoItem.isCoating ? 1 : 0;
        }
        const chamberInfo = (adapter && typeof adapter.getWeaponCurrentChamber === 'function')
            ? adapter.getWeaponCurrentChamber(weaponMeta.id)
            : null;
        const entry = getWeaponAmmoEntry(weaponMeta.id);
        const sameLoaded = (entry.loadedId === ammoItem.ammoId && entry.count > 0);
        const alreadyCount = sameLoaded ? entry.count : 0;

        if (ammoItem.isCoating) {
            if (chamberInfo && chamberInfo.cur <= 0) return 0;
            const totalRoundsPresent = chamberInfo ? chamberInfo.cur : (weaponMeta.maxCap || ammoItem.coatingRounds || 10);
            return Math.max(0, totalRoundsPresent - alreadyCount);
        }

        if (weaponMeta.maxCap) {
            return Math.max(0, weaponMeta.maxCap - alreadyCount);
        }
        return Infinity;
    }

    function computeMaxLoadUnits(ammoItem, weaponMeta) {
        if (!ammoItem || !weaponMeta) return 0;
        if (!weaponMeta.isRanged && weaponMeta.kind === 'melee') {
            if (!ammoItem.isCoating || !ammoItem.coatMelee) return 0;
            const ok = ammoItem.coatMelee.targetClasses.some(cls => weaponMeta.classes && weaponMeta.classes.has(cls));
            return ok ? Math.min(ammoItem.unitCount, 1) : 0;
        }
        if ((ammoItem.ammoKind === 'firearm' || weaponMeta.kind === 'firearm') && !hasBulletContainerInBag()) {
            return 0;
        }
        const freeCap = getWeaponCoatingCeiling(ammoItem, weaponMeta);
        if (freeCap <= 0) return 0;
        if (ammoItem.isCoating && (ammoItem.coatingFullMag || ammoItem.coatingRounds > 1)) {
            return Math.min(ammoItem.unitCount, 1);
        }
        return Math.min(ammoItem.unitCount, freeCap);
    }

    function getCoatableOrLoadableTargets(ammoItem) {
        const ranged = getHeroWeaponsForAmmo(true).map(w => ({
            ...w,
            isRanged: true,
            classes: classifyWeaponClasses(w.label || w.id, { ammoKind: w.kind })
        }));
        if (!ammoItem || !ammoItem.isCoating) {
            return ranged.filter(w => !ammoItem || w.kind === ammoItem.ammoKind);
        }
        const allWpns = getHeroAllWeapons(true);
        const melee = allWpns.filter(w => !w.isRanged && ammoItem.coatMelee && ammoItem.coatMelee.targetClasses.some(cls => w.classes.has(cls)));
        return [...ranged, ...melee];
    }

    function openAmmoLoaderModal({ invIndex = null, targetWeaponId = null } = {}) {
        if (!adapter) return;
        const weapons = getHeroAllWeapons(true);
        const targetWeapon = targetWeaponId ? weapons.find(w => w.id === targetWeaponId) : null;
        if (targetWeapon && targetWeapon.kind === 'firearm' && !hasBulletContainerInBag()) {
            adapter.log(`<strong>Firearm Load Locked:</strong> Carry a <strong>Partitioned Bullet Sling &amp; Pouch</strong> (15 GP in any shop) in your Backpack first.`);
            return;
        }
        if (invIndex !== null && invIndex !== undefined) {
            const rawInv = adapter.getItems()[invIndex];
            const invMeta = rawInv ? getItemMeta(rawInv) : null;
            if (invMeta && invMeta.ammoMeta && !invMeta.ammoMeta.isCoating && invMeta.ammoMeta.ammoKind === 'firearm' && !hasBulletContainerInBag()) {
                adapter.log(`<strong>Firearm Load Locked:</strong> Buy a <strong>Partitioned Bullet Sling &amp; Pouch</strong> (15 GP in any shop) to carry and load special firearm rounds.`);
                return;
            }
        }
        const dlg = document.getElementById('rpg-ammo-loader-dialog');
        if (!dlg) return;
        const allItems = getLoadableAmmoItemsFromBackpack(targetWeapon && !invIndex ? targetWeapon.kind : null);

        let chosenInv = (invIndex !== null && invIndex !== undefined)
            ? allItems.find(it => it.invIndex === invIndex) || null
            : null;
        if (!chosenInv && allItems.length > 0) chosenInv = allItems[0];

        const targets = chosenInv ? getCoatableOrLoadableTargets(chosenInv) : weapons;
        let chosenWeapon = targetWeapon || null;
        if (!chosenWeapon && chosenInv) {
            chosenWeapon = targets.find(w => computeMaxLoadUnits(chosenInv, w) > 0) || targets[0] || null;
        }
        if (!chosenWeapon && targets.length > 0) chosenWeapon = targets[0];

        const maxQty = (chosenInv && chosenWeapon) ? computeMaxLoadUnits(chosenInv, chosenWeapon) : 0;
        let defQty = 1;
        if (chosenInv && maxQty > 0) {
            if (chosenInv.isCoating && (chosenInv.coatingFullMag || chosenInv.coatingRounds > 1)) defQty = 1;
            else defQty = Math.min(maxQty, chosenWeapon && chosenWeapon.maxCap ? chosenWeapon.maxCap : Math.min(maxQty, 10));
        }

        ammoLoaderState = {
            invIndex: chosenInv ? chosenInv.invIndex : null,
            weaponId: chosenWeapon ? chosenWeapon.id : null,
            qty: Math.max(1, defQty || 1),
            lockedFromInv: invIndex !== null && invIndex !== undefined,
            lockedWeaponId: null,
            coatOnly: false
        };

        renderAmmoLoaderModal();
        if (!dlg.open) dlg.showModal();
    }

    function renderAmmoLoaderModal() {
        const body = document.getElementById('rpg-ammo-loader-body');
        const confirmBtn = document.getElementById('rpg-ammo-loader-confirm');
        const titleEl = document.getElementById('rpg-ammo-loader-title');
        if (!body) return;

        const allAll = getHeroAllWeapons(true);
        const rangedAll = allAll.filter(w => w.isRanged);
        const targetId = ammoLoaderState.lockedWeaponId || ammoLoaderState.weaponId;
        const curWeapon = allAll.find(w => w.id === targetId) || rangedAll[0] || null;
        const loadable = getLoadableAmmoItemsFromBackpack(null);
        const curAmmo = loadable.find(it => it.invIndex === ammoLoaderState.invIndex) || null;

        let compatAmmo = curWeapon && !ammoLoaderState.lockedFromInv
            ? loadable.filter(it => (it.isCoating && (!curWeapon.isRanged ? (it.coatMelee && it.coatMelee.targetClasses.some(cls => curWeapon.classes.has(cls))) : true)) || (!it.isCoating && !ammoLoaderState.coatOnly && curWeapon.isRanged && it.ammoKind === curWeapon.kind))
            : loadable;
        if (ammoLoaderState.coatOnly) {
            compatAmmo = compatAmmo.filter(it => it.isCoating);
        }
        const activeAmmo = curAmmo && compatAmmo.some(a => a.invIndex === curAmmo.invIndex)
            ? curAmmo
            : (compatAmmo[0] || null);
        ammoLoaderState.invIndex = activeAmmo ? activeAmmo.invIndex : null;

        const compatWeapons = ammoLoaderState.lockedWeaponId && curWeapon
            ? [curWeapon]
            : (activeAmmo ? getCoatableOrLoadableTargets(activeAmmo) : rangedAll);
        const activeWeapon = curWeapon && compatWeapons.some(w => w.id === curWeapon.id)
            ? curWeapon
            : (compatWeapons.find(w => computeMaxLoadUnits(activeAmmo, w) > 0) || compatWeapons[0] || null);
        ammoLoaderState.weaponId = activeWeapon ? activeWeapon.id : null;

        if (titleEl) {
            titleEl.textContent = (ammoLoaderState.coatOnly || (activeAmmo && activeAmmo.isCoating)) ? 'Coat Weapon or Ammunition' : 'Load Specialty Ammunition';
        }
        if (confirmBtn) {
            confirmBtn.textContent = (ammoLoaderState.coatOnly || (activeAmmo && activeAmmo.isCoating)) ? 'Apply Coating' : 'Load into Weapon';
        }

        const maxUnits = (activeAmmo && activeWeapon) ? computeMaxLoadUnits(activeAmmo, activeWeapon) : 0;
        const safeQty = maxUnits > 0 ? Math.max(1, Math.min(maxUnits, parseInt(ammoLoaderState.qty) || 1)) : 0;
        ammoLoaderState.qty = safeQty;

        const ammoHtml = compatAmmo.length > 0
            ? `<div class="rpg-loader-choice-grid">${compatAmmo.map(a => {
                const isSel = activeAmmo && a.invIndex === activeAmmo.invIndex;
                const stockLabel = a.isCoating
                    ? (a.coatingFullMag ? `${a.unitCount} vial (Full Mag / Blade)` : (a.coatingRounds > 1 ? `${a.unitCount} vial (up to ${a.coatingRounds} rnds / Blade)` : `${a.unitCount} dose (Blade or 1 rnd/dose)`))
                    : `${a.unitCount} rounds left`;
                return `<button type="button" class="rpg-loader-choice ${isSel ? 'is-selected' : ''}" onclick="COS_RPG.selectLoaderAmmo(${a.invIndex})">
                    <span><strong>${esc(a.label)}</strong><br><small style="color:#94a3b8;">${esc(a.ammoDef.badge)}</small></span>
                    <span class="rpg-loader-cap">${esc(stockLabel)}</span>
                </button>`;
            }).join('')}</div>`
            : `<div style="font-size:0.74rem; color:#94a3b8; font-style:italic; padding:4px 0;">No compatible specialty ammunition or coatings found in your Backpack.</div>`;

        const wpnHtml = compatWeapons.length > 0
            ? `<div class="rpg-loader-choice-grid">${compatWeapons.map(w => {
                const isSel = activeWeapon && w.id === activeWeapon.id;
                if (!w.isRanged && w.kind === 'melee') {
                    const curCoat = getWeaponMeleeCoating(w.id);
                    const tag = curCoat ? `Coated: ${curCoat.label} (Replaces)` : (w.isEquipped ? 'Equipped Melee' : 'In Backpack');
                    return `<button type="button" class="rpg-loader-choice ${isSel ? 'is-selected' : ''}" onclick="COS_RPG.selectLoaderWeapon(decodeURIComponent('${encArg(w.id)}'))">
                        <span><strong>${esc(w.label)}</strong><br><small style="color:#94a3b8;">MELEE BLADE / HEAD</small></span>
                        <span class="rpg-loader-cap">${esc(tag)}</span>
                    </button>`;
                }
                const entry = getWeaponAmmoEntry(w.id);
                const chamberInfo = (adapter && typeof adapter.getWeaponCurrentChamber === 'function')
                    ? adapter.getWeaponCurrentChamber(w.id)
                    : null;
                const isCoatingEmpty = Boolean(activeAmmo && activeAmmo.isCoating && chamberInfo && chamberInfo.cur <= 0);
                const needsContainer = (w.kind === 'firearm' && !hasBulletContainerInBag());
                const isFullSame = Boolean(activeAmmo && entry.loadedId === activeAmmo.ammoId && computeMaxLoadUnits(activeAmmo, w) <= 0);
                const isDisabled = needsContainer || isCoatingEmpty || isFullSame;
                let capText = w.maxCap ? `Max ${w.maxCap} cap` : 'Quiver Ready';
                if (needsContainer) {
                    capText = 'Locked (Need Bullet Sling)';
                } else if (entry.loadedId && entry.count > 0 && AMMO_CATALOG[entry.loadedId]) {
                    const ed = AMMO_CATALOG[entry.loadedId];
                    capText = `${ed.shortName}: ${entry.count}${w.maxCap ? '/' + w.maxCap : ''}${activeAmmo && activeAmmo.ammoId !== entry.loadedId ? ' (Swaps to Bag)' : ''}`;
                } else if (chamberInfo) {
                    capText = `Chamber: ${chamberInfo.cur}/${chamberInfo.max}`;
                }
                const disabledTitle = needsContainer
                    ? 'Buy a Partitioned Bullet Sling &amp; Pouch (15 GP in any shop) first'
                    : (isCoatingEmpty ? 'Chamber empty — Reload standard bullets first before coating' : 'Capacity full');
                return `<button type="button" class="rpg-loader-choice ${isSel ? 'is-selected' : ''}" ${isDisabled ? `disabled title="${disabledTitle}"` : ''} onclick="COS_RPG.selectLoaderWeapon(decodeURIComponent('${encArg(w.id)}'))">
                    <span><strong>${esc(w.label)}</strong><br><small style="color:#94a3b8;">${esc(w.kind.toUpperCase())}</small></span>
                    <span class="rpg-loader-cap">${esc(needsContainer ? 'Need Bullet Sling' : (isCoatingEmpty ? 'Empty Chamber (Reload First)' : capText))}</span>
                </button>`;
            }).join('')}</div>`
            : `<div style="font-size:0.74rem; color:#fca5a5;">No compatible weapon available for this item. ${activeAmmo ? (activeAmmo.ammoKind === 'bow' ? 'Arrows only load into <strong>Bows</strong> (Crossbows fire <strong>Bolts</strong>).' : (activeAmmo.ammoKind === 'crossbow' ? 'Crossbow Bolts only load into <strong>Crossbows</strong>.' : 'Requires a matching Firearm.')) : ''}</div>`;

        let qtyBlockHtml = '';
        if (activeAmmo && activeWeapon && maxUnits > 0) {
            const actionTxt = getActionEconomyNote(activeAmmo, activeWeapon);
            if (!activeWeapon.isRanged && activeWeapon.kind === 'melee' && activeAmmo.coatMelee) {
                qtyBlockHtml = `
                    <div class="rpg-loader-section">
                        <div class="rpg-loader-label">Melee Weapon Coating</div>
                        <div style="font-size:0.74rem; color:#e2e8f0; line-height:1.4;">
                            Consumes <strong>1 vial/dose</strong> to coat <strong>${esc(activeWeapon.label)}</strong> with <strong>${esc(activeAmmo.coatMelee.label)}</strong> (${esc(activeAmmo.coatMelee.duration || '1 Combat')}). Attack &amp; damage rolls will apply this buff automatically!
                        </div>
                        <div class="rpg-loader-action-note">${esc(actionTxt)}</div>
                    </div>
                `;
            } else {
                const wEntry = getWeaponAmmoEntry(activeWeapon.id);
                const swappingOther = wEntry.loadedId && wEntry.count > 0 && wEntry.loadedId !== activeAmmo.ammoId;
                const prevDef = swappingOther ? AMMO_CATALOG[wEntry.loadedId] : null;
                const swapNote = swappingOther && prevDef
                    ? `<div style="color:#93c5fd; font-size:0.7rem; margin-top:4px;">Applying ${esc(activeAmmo.ammoDef.shortName)} will automatically return your <strong>${wEntry.count}x ${esc(prevDef.shortName)}</strong> rounds back to Backpack (1 specialty type per weapon).</div>`
                    : '';

                const coatCeil = getWeaponCoatingCeiling(activeAmmo, activeWeapon);
                if (activeAmmo.isCoating && (activeAmmo.coatingFullMag || activeAmmo.coatingRounds > 1)) {
                    const capLimit = activeAmmo.coatingFullMag ? coatCeil : activeAmmo.coatingRounds;
                    const coatedCount = Math.min(capLimit, coatCeil);
                    qtyBlockHtml = `
                        <div class="rpg-loader-section">
                            <div class="rpg-loader-label">Vial Coating Effect</div>
                            <div style="font-size:0.74rem; color:#e2e8f0; line-height:1.4;">
                                Consumes <strong>1 vial</strong> to coat ${activeAmmo.coatingFullMag ? 'the full magazine (' : 'the first '}<strong>${coatedCount} round${coatedCount === 1 ? '' : 's'}</strong>${activeAmmo.coatingFullMag ? ')' : ''} inside <strong>${esc(activeWeapon.label)}</strong>. Those rounds become <strong>${esc(activeAmmo.ammoDef.shortName)}</strong> and fire first (unspent rounds return to Backpack on Reload/Unload).
                                ${swapNote}
                            </div>
                            <div class="rpg-loader-action-note">${esc(actionTxt)}</div>
                        </div>
                    `;
                } else {
                    const isDose = activeAmmo.isCoating && activeAmmo.coatingRounds === 1;
                    qtyBlockHtml = `
                        <div class="rpg-loader-section">
                            <div class="rpg-loader-label">Quantity (${isDose ? '1 coated round per dose' : `1..${maxUnits}`})</div>
                            <div class="rpg-loader-qty-row">
                                <button type="button" class="rpg-ammo-act-btn" onclick="COS_RPG.stepLoaderQty(-1)" aria-label="Decrease quantity">-</button>
                                <input type="number" id="rpg-loader-qty-inp" class="rpg-loader-qty-input" min="1" max="${maxUnits}" value="${safeQty}" oninput="COS_RPG.setLoaderQty(this.value, true)">
                                <button type="button" class="rpg-ammo-act-btn" onclick="COS_RPG.stepLoaderQty(1)" aria-label="Increase quantity">+</button>
                                <button type="button" class="rpg-ammo-act-btn is-load" onclick="COS_RPG.setLoaderQty(${maxUnits})">Max (${maxUnits})</button>
                            </div>
                            ${isDose ? '<div style="font-size:0.7rem; color:#cbd5e1; margin-top:4px;">Coated front rounds fire first and return to Backpack as coated rounds if unloaded/reloaded.</div>' : ''}
                            ${swapNote}
                            <div class="rpg-loader-action-note">${esc(actionTxt)}</div>
                        </div>
                    `;
                }
            }
        }

        body.innerHTML = `
            <div class="rpg-loader-section">
                <div class="rpg-loader-label">1. Select Ammunition / Vial</div>
                ${ammoHtml}
            </div>
            <div class="rpg-loader-section">
                <div class="rpg-loader-label">2. Select Applicable Weapon</div>
                ${wpnHtml}
            </div>
            ${qtyBlockHtml}
        `;
        if (confirmBtn) confirmBtn.disabled = !(activeAmmo && activeWeapon && maxUnits > 0 && safeQty > 0);
    }

    function confirmLoadSpecialtyAmmo() {
        if (!adapter) return;
        const loadable = getLoadableAmmoItemsFromBackpack(null);
        const ammoItem = loadable.find(it => it.invIndex === ammoLoaderState.invIndex);
        const allWeapons = getCoatableOrLoadableTargets(ammoItem);
        const weaponMeta = allWeapons.find(w => w.id === ammoLoaderState.weaponId);
        if (!ammoItem || !weaponMeta) return;

        // Branch A: Applying Vial/Oil Coating onto a Melee Weapon
        if (!weaponMeta.isRanged && weaponMeta.kind === 'melee') {
            if (!ammoItem.isCoating || !ammoItem.coatMelee) return;
            const items = adapter.getItems();
            const raw = items[ammoItem.invIndex];
            if (!raw) return;
            const p = parseItem(raw);
            const remVials = (p.qty || 1) - 1;
            if (remVials <= 0) items.splice(ammoItem.invIndex, 1);
            else items[ammoItem.invIndex] = `${p.emoji}${remVials > 1 ? remVials + 'x ' : ''}${p.name}`.trim();
            adapter.saveItems(items);

            const coatStore = getWeaponCoatingStore();
            coatStore.coatings[weaponMeta.id] = {
                ...ammoItem.coatMelee,
                vialName: ammoItem.label
            };
            saveWeaponCoatingStore(coatStore);

            adapter.log(`Coated <strong>${esc(weaponMeta.label)}</strong> with <strong>${esc(ammoItem.coatMelee.label)}</strong> (${esc(ammoItem.coatMelee.duration || '1 Combat')} &bull; ${esc(getActionEconomyNote(ammoItem, weaponMeta))}).`);
            closeModal('rpg-ammo-loader-dialog');
            applyEquipmentToSheet(true);
            refreshAllAmmoDisplays();
            return;
        }

        if ((ammoItem.ammoKind === 'firearm' || weaponMeta.kind === 'firearm') && !hasBulletContainerInBag()) {
            adapter.log(`<strong>Firearm Load Locked:</strong> Carry a <strong>Partitioned Bullet Sling &amp; Pouch</strong> (15 GP in any shop) in your Backpack first.`);
            return;
        }

        const maxUnits = computeMaxLoadUnits(ammoItem, weaponMeta);
        if (maxUnits <= 0) {
            adapter.log(`<strong>Cannot Load:</strong> ${esc(weaponMeta.label)} is empty for coating or full for this ammo type.`);
            return;
        }
        const reqUnits = Math.max(1, Math.min(maxUnits, parseInt(ammoLoaderState.qty) || 1));

        const coatCeil = getWeaponCoatingCeiling(ammoItem, weaponMeta);
        let roundsToAdd = 0;
        let unitsConsumed = reqUnits;
        if (ammoItem.isCoating) {
            const perVial = ammoItem.coatingFullMag ? coatCeil : ammoItem.coatingRounds;
            roundsToAdd = Math.min(perVial * unitsConsumed, coatCeil);
        } else {
            roundsToAdd = Math.min(reqUnits, coatCeil);
            unitsConsumed = roundsToAdd;
        }
        if (roundsToAdd <= 0) return;

        // Deduct exact stack count from Backpack first using exact invIndex
        const items = adapter.getItems();
        const raw = items[ammoItem.invIndex];
        if (!raw) return;
        const p = parseItem(raw);
        if (ammoItem.isCoating) {
            const remVials = (p.qty || 1) - unitsConsumed;
            if (remVials <= 0) items.splice(ammoItem.invIndex, 1);
            else items[ammoItem.invIndex] = `${p.emoji}${remVials > 1 ? remVials + 'x ' : ''}${p.name}`.trim();
        } else {
            const packCount = p.hasQty ? p.qty : ammoItem.unitCount;
            const remRounds = packCount - unitsConsumed;
            if (remRounds <= 0) items.splice(ammoItem.invIndex, 1);
            else items[ammoItem.invIndex] = `${p.emoji}${remRounds > 1 ? remRounds + 'x ' : ''}${p.name}`.trim();
        }
        adapter.saveItems(items);

        const store = getWeaponAmmoStore();
        const prevEntry = store.weapons[weaponMeta.id] || normalizeWeaponAmmoEntry(null);

        // Enforce 1 specialty ammo type per weapon: eject previous unused type cleanly back to Backpack!
        if (prevEntry.loadedId && prevEntry.count > 0 && prevEntry.loadedId !== ammoItem.ammoId) {
            returnLoadedAmmoToBackpack(weaponMeta.id, prevEntry.loadedId, prevEntry.count, false);
            prevEntry.loadedId = null;
            prevEntry.count = 0;
            prevEntry.fromCoating = false;
        }

        const nextCount = (prevEntry.loadedId === ammoItem.ammoId ? prevEntry.count : 0) + roundsToAdd;
        const isCoatedEntry = Boolean(ammoItem.isCoating || (prevEntry.loadedId === ammoItem.ammoId && prevEntry.fromCoating));
        store.weapons[weaponMeta.id] = {
            loadedId: ammoItem.ammoId,
            count: nextCount,
            fromCoating: isCoatedEntry,
            active: ammoItem.ammoId,
            lastShot: null
        };
        saveWeaponAmmoStore(store);

        if (typeof adapter.onAmmoLoaded === 'function') {
            try { adapter.onAmmoLoaded(weaponMeta.id, roundsToAdd, ammoItem.ammoId, !!ammoItem.isCoating); } catch (e) {}
        }

        const verb = ammoItem.isCoating ? 'Coated first' : 'Loaded';
        adapter.log(`${verb} <strong>${roundsToAdd} ${esc(ammoItem.ammoDef.shortName)}</strong> in <strong>${esc(weaponMeta.label)}</strong> (${nextCount} ready &bull; ${esc(getActionEconomyNote(ammoItem, weaponMeta))}).`);
        closeModal('rpg-ammo-loader-dialog');
        applyEquipmentToSheet(true);
        refreshAllAmmoDisplays();
    }

    function makeStarterPresetId(p, idx) {
        const slug = String(p?.label || 'preset').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24) || 'preset';
        return `starter_${idx}_${slug}`;
    }

    function findInventoryRawByPresetSpec(spec, itemsOverride) {
        if (!spec) return null;
        const items = itemsOverride || (adapter ? adapter.getItems() : []);
        const lower = String(spec).toLowerCase().trim();
        if (!lower) return null;
        const cleanLower = lower.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
        return items.find(r => normKey(r) === lower)
            || items.find(r => r.toLowerCase().includes(lower))
            || (cleanLower ? items.find(r => normKey(r) === cleanLower || r.toLowerCase().includes(cleanLower)) : null)
            || null;
    }

    function computePresetSlotLabels(slots, itemsOverride) {
        const out = {};
        if (!slots || !adapter) return out;
        const items = itemsOverride || adapter.getItems();
        for (const s of getActiveSlots()) {
            if (!Object.prototype.hasOwnProperty.call(slots, s.id)) continue;
            const spec = slots[s.id];
            if (spec === null || spec === '') {
                out[s.label] = 'Cleared (Empty)';
            } else {
                const raw = findInventoryRawByPresetSpec(spec, items);
                const grip = (s.id === 'mainHand' && slots._grip === '2h') ? ' (2H)' : '';
                out[s.label] = (raw ? shortLabel(raw) : String(spec)) + grip;
            }
        }
        return out;
    }

    function getAllPresets() {
        if (!adapter) return [];
        try {
            const rawV2 = localStorage.getItem(getUnifiedPresetsKey());
            if (rawV2) {
                const parsed = JSON.parse(rawV2);
                if (parsed && parsed.initialized && Array.isArray(parsed.presets)) {
                    return parsed.presets.map((p, i) => ({
                        id: p.id || `preset_${i}`,
                        label: String(p.label || `Preset ${i + 1}`),
                        slots: p.slots && typeof p.slots === 'object' ? { ...p.slots } : {},
                        slotLabels: p.slotLabels || computePresetSlotLabels(p.slots),
                        isStarter: !!p.isStarter,
                        modified: !!p.modified,
                        isCustom: !p.isStarter || !!p.modified,
                        presetIdx: i
                    }));
                }
            }
        } catch (e) {}

        // First-time seed: convert starter presets + migrate any legacy v1 custom presets into editable v2 store
        const activeSlots = getActiveSlots();
        const items = adapter.getItems();
        const seeded = (adapter.presets || []).map((p, i) => ({
            id: makeStarterPresetId(p, i),
            label: p.label,
            slots: { ...(p.slots || {}) },
            slotLabels: computePresetSlotLabels(p.slots || {}, items),
            isStarter: true,
            modified: false
        }));

        try {
            const rawV1 = localStorage.getItem(getCustomPresetsKey());
            const v1Arr = rawV1 ? JSON.parse(rawV1) : [];
            if (Array.isArray(v1Arr)) {
                v1Arr.forEach((cp, i) => {
                    if (!cp || !cp.label) return;
                    const normalizedSlots = { ...(cp.slots || {}) };
                    // Legacy v1 snapshots matched empty slots too; preserve explicit clears for unset slots
                    activeSlots.forEach(s => {
                        if (!Object.prototype.hasOwnProperty.call(normalizedSlots, s.id)) {
                            normalizedSlots[s.id] = null;
                        }
                    });
                    const nextObj = {
                        id: `custom_v1_${i}_${Date.now()}`,
                        label: cp.label,
                        slots: normalizedSlots,
                        slotLabels: computePresetSlotLabels(normalizedSlots, items),
                        isStarter: false,
                        modified: true
                    };
                    const dupIdx = seeded.findIndex(sp => sp.label.toLowerCase() === cp.label.toLowerCase());
                    if (dupIdx !== -1) seeded[dupIdx] = nextObj;
                    else seeded.push(nextObj);
                });
            }
        } catch (e) {}

        saveAllPresets(seeded);
        return seeded.map((p, i) => ({ ...p, isCustom: !p.isStarter || !!p.modified, presetIdx: i }));
    }

    function saveAllPresets(list) {
        if (!adapter) return;
        const clean = (Array.isArray(list) ? list : []).map((p, i) => ({
            id: p.id || `preset_${Date.now()}_${i}`,
            label: String(p.label || `Preset ${i + 1}`),
            slots: p.slots && typeof p.slots === 'object' ? p.slots : {},
            slotLabels: p.slotLabels || computePresetSlotLabels(p.slots),
            isStarter: !!p.isStarter,
            modified: !!p.modified
        }));
        localStorage.setItem(getUnifiedPresetsKey(), JSON.stringify({ initialized: true, presets: clean }));
    }

    function getCustomPresets() {
        return getAllPresets().filter(p => !p.isStarter || p.modified);
    }

    function hasMissingOrModifiedStarters() {
        const starters = adapter?.presets || [];
        if (starters.length === 0) return false;
        const cur = getAllPresets();
        return starters.some((sp, i) => !cur.some(cp => cp.id === makeStarterPresetId(sp, i) || cp.label.toLowerCase() === sp.label.toLowerCase()));
    }

    function getUnlockedRecipeIds() {
        try {
            const raw = localStorage.getItem(getUnlockedRecipesKey());
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch (e) { return []; }
    }

    function getFbUnlockedRecipeIds() {
        try {
            const raw = localStorage.getItem(getFbUnlockedRecipesKey());
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch (e) { return []; }
    }

    function isRecipeUnlocked(recipe) {
        if (!recipe) return false;
        if (recipe.unlocked) return true;
        const idsToCheck = [recipe.id, ...(Array.isArray(recipe.legacyIds) ? recipe.legacyIds : [])];
        const localIds = getUnlockedRecipeIds();
        const fbIds = getFbUnlockedRecipeIds();
        return idsToCheck.some(id => localIds.includes(id) || fbIds.includes(id));
    }

    function unlockRecipeById(recipeId) {
        const match = CRAFTING_RECIPES.find(r => r.id === recipeId || (Array.isArray(r.legacyIds) && r.legacyIds.includes(recipeId)));
        if (!match) return false;
        const unlocked = getUnlockedRecipeIds();
        if (!unlocked.includes(match.id)) {
            unlocked.push(match.id);
            localStorage.setItem(getUnlockedRecipesKey(), JSON.stringify(unlocked));
        }
        adapter.log(`🔓 <strong>Recipe Unlocked: ${esc(match.name)} (${esc(match.badge)})!</strong> Added permanently to your Crafting Workbench.`);
        applyEquipmentToSheet(true);
        renderCraftModal();
        return true;
    }

    function unlockRecipeByCode(rawCode) {
        const inp = document.getElementById('rpg-unlock-recipe-input');
        const code = String(rawCode !== undefined ? rawCode : (inp ? inp.value : '')).trim().toUpperCase();
        if (!code) return;
        const match = CRAFTING_RECIPES.find(r =>
            (r.unlockCode && r.unlockCode.toUpperCase() === code) ||
            (Array.isArray(r.unlockAliases) && r.unlockAliases.some(a => a.toUpperCase() === code))
        );
        if (!match) {
            adapter.log(`⚠️ <strong>Unknown Recipe Code:</strong> "${esc(code)}". Check the formula code given by the DM.`);
            return;
        }
        if (inp) inp.value = '';
        unlockRecipeById(match.id);
    }

    function getCustomGearMap() {
        try {
            const raw = localStorage.getItem(getCustomGearKey());
            return raw ? JSON.parse(raw) : {};
        } catch (e) { return {}; }
    }

    function saveCustomGearMap(map) {
        localStorage.setItem(getCustomGearKey(), JSON.stringify(map));
    }

    function getItemMeta(itemStr) {
        const key = normKey(itemStr);
        const customMap = getCustomGearMap();
        if (customMap[key]) {
            return { ...customMap[key], isCustom: true };
        }
        const low = itemStr.toLowerCase();
        for (const rule of GEAR_CATALOG) {
            if (rule.match.some(m => (m instanceof RegExp ? m.test(low) : low.includes(m)))) {
                return { ...rule };
            }
        }
        const autoScroll = detectSpellScrollMeta(itemStr);
        if (autoScroll) return autoScroll;
        return { category: 'gear', slots: [], summary: 'Carried Item' };
    }

    function getEquippedState() {
        try {
            const stored = localStorage.getItem(getEquipStorageKey());
            if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed && typeof parsed === 'object') return parsed;
            }
        } catch (e) {}
        const init = JSON.parse(JSON.stringify(adapter.defaultEquipped || {}));
        if (!init._grip) init._grip = '2h';
        localStorage.setItem(getEquipStorageKey(), JSON.stringify(init));
        return init;
    }

    function saveEquippedState(eq) {
        localStorage.setItem(getEquipStorageKey(), JSON.stringify(eq));
    }

    function findInventoryIndexByKey(itemKey) {
        if (!itemKey) return -1;
        const items = adapter.getItems();
        let idx = items.findIndex(raw => normKey(raw) === itemKey);
        if (idx === -1) {
            const cleanTarget = String(itemKey).replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
            if (cleanTarget) {
                idx = items.findIndex(raw => normKey(raw).replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim() === cleanTarget);
            }
        }
        return idx;
    }

    function findInventoryRawByKey(itemKey) {
        const idx = findInventoryIndexByKey(itemKey);
        if (idx === -1) return null;
        return adapter.getItems()[idx];
    }

    function reconcileEquippedWithInventory() {
        const eq = getEquippedState();
        const items = adapter.getItems();
        const counts = new Map();
        items.forEach(raw => {
            const k = normKey(raw);
            counts.set(k, (counts.get(k) || 0) + parseItem(raw).qty);
        });

        let changed = false;
        const usedCounts = new Map();
        const activeSlots = getActiveSlots();
        const activeIds = new Set(activeSlots.map(s => s.id));
        Object.keys(eq).forEach(k => {
            if (k !== '_grip' && !activeIds.has(k)) {
                delete eq[k];
                changed = true;
            }
        });
        for (const s of activeSlots) {
            const k = eq[s.id];
            if (!k) continue;
            const raw = findInventoryRawByKey(k);
            const meta = raw ? getItemMeta(raw) : null;
            const slotValid = meta && Array.isArray(meta.slots) && meta.slots.includes(s.id);
            const avail = counts.get(k) || 0;
            const used = usedCounts.get(k) || 0;
            if (!slotValid || avail <= used) {
                delete eq[s.id];
                changed = true;
            } else {
                usedCounts.set(k, used + 1);
            }
        }
        // Enforce 2H off-hand lock
        if (eq.mainHand) {
            const raw = findInventoryRawByKey(eq.mainHand);
            if (raw) {
                const meta = getItemMeta(raw);
                const is2H = meta.hands === 2 || (meta.versatile && eq._grip === '2h');
                if (is2H && eq.offHand) {
                    delete eq.offHand;
                    changed = true;
                }
            }
        }
        if (changed) saveEquippedState(eq);
        return eq;
    }

    function isMainHandTwoHanded(eq) {
        if (!eq || !eq.mainHand) return false;
        const raw = findInventoryRawByKey(eq.mainHand);
        if (!raw) return false;
        const meta = getItemMeta(raw);
        return meta.hands === 2 || (meta.versatile && eq._grip === '2h');
    }

    function getGearBonuses() {
        const eq = reconcileEquippedWithInventory();
        const bonuses = {
            equippedCount: 0,
            attunedCount: 0,
            attunedNames: [],
            acBonus: 0,
            baseAC: null,
            addDex: false,
            maxDex: null,
            armorWorn: false,
            heavyArmor: false,
            stealthDisadv: false,
            shieldBonus: 0,
            saveBonus: 0,
            spellDcBonus: 0,
            spellAtkBonus: 0,
            initBonus: 0,
            maxHpBonus: 0,
            unarmoredAcBonus: 0,
            spellFireBonus: null,
            skillAdv: [],
            resistances: [],
            robeKey: 'none',
            equippedWeaponTags: [],
            equippedAbilities: [],
            activeSets: [],
            activeBoons: [],
            activePerks: [],
            mainHand2H: isMainHandTwoHanded(eq),
            equippedMap: eq
        };

        const countedKeys = new Set();
        const setCounts = {};
        const activeSlots = getActiveSlots();
        for (const s of activeSlots) {
            const k = eq[s.id];
            if (!k) continue;
            const raw = findInventoryRawByKey(k);
            if (!raw) continue;
            bonuses.equippedCount++;
            const meta = getItemMeta(raw);

            // Avoid double-counting passive stats if same item key were ever duplicated
            if (meta.attune && !countedKeys.has('att:' + k)) {
                bonuses.attunedCount++;
                bonuses.attunedNames.push(shortLabel(raw));
                countedKeys.add('att:' + k);
            }
            if (meta.setId && !countedKeys.has('set:' + k)) {
                setCounts[meta.setId] = (setCounts[meta.setId] || 0) + 1;
                countedKeys.add('set:' + k);
            }
            if (s.id === 'body' && meta.baseAC) {
                bonuses.baseAC = meta.baseAC;
                bonuses.addDex = !!meta.addDex;
                bonuses.maxDex = meta.maxDex !== undefined ? meta.maxDex : null;
                bonuses.armorWorn = !!meta.armorWorn;
                bonuses.heavyArmor = !!meta.heavyArmor;
            }
            if (meta.stealthDisadv) bonuses.stealthDisadv = true;
            if (meta.isShield && s.id === 'offHand') {
                bonuses.shieldBonus += (meta.acBonus || 2);
            } else if (meta.acBonus && !meta.isShield) {
                bonuses.acBonus += meta.acBonus;
            }
            if (meta.unarmoredAcBonus) bonuses.unarmoredAcBonus += meta.unarmoredAcBonus;
            if (meta.saveBonus) bonuses.saveBonus += meta.saveBonus;
            if (meta.spellDcBonus) bonuses.spellDcBonus += meta.spellDcBonus;
            if (meta.spellAtkBonus) bonuses.spellAtkBonus += meta.spellAtkBonus;
            if (meta.initBonus) bonuses.initBonus += meta.initBonus;
            if (meta.maxHpBonus) bonuses.maxHpBonus += meta.maxHpBonus;
            if (meta.spellFireBonus) bonuses.spellFireBonus = meta.spellFireBonus;
            if (meta.robeKey && s.id === 'body') bonuses.robeKey = meta.robeKey;
            if (Array.isArray(meta.skillAdv)) {
                meta.skillAdv.forEach(sk => { if (!bonuses.skillAdv.includes(sk)) bonuses.skillAdv.push(sk); });
            }
            if (meta.resistance && !bonuses.resistances.includes(meta.resistance)) {
                bonuses.resistances.push(meta.resistance);
            }
            if (meta.weaponTag) bonuses.equippedWeaponTags.push({ tag: meta.weaponTag, slot: s.id, grip: s.id === 'mainHand' && bonuses.mainHand2H ? '2h' : '1h', raw, meta });
            if (meta.grantsAbility) bonuses.equippedAbilities.push(meta.grantsAbility);
            if (meta.summary) bonuses.activePerks.push(`<strong>${esc(shortLabel(raw))}:</strong> ${esc(meta.summary)}`);
            if (['mainHand', 'offHand', 'ranged', 'legSheath'].includes(s.id) && meta.category === 'weapon' && !meta.isShield) {
                const nativeSet = new Set(adapter.nativeWeaponTags || []);
                const wId = (meta.weaponTag && nativeSet.has(meta.weaponTag)) ? meta.weaponTag : k;
                const wCombat = getWeaponCombatMods(wId);
                if (wCombat.acBonus) bonuses.acBonus += wCombat.acBonus;
                if (wCombat.saveBonus) bonuses.saveBonus += wCombat.saveBonus;
                if (wCombat.spellDcBonus) bonuses.spellDcBonus += wCombat.spellDcBonus;
                if (wCombat.spellAtkBonus) bonuses.spellAtkBonus += wCombat.spellAtkBonus;
                if (wCombat.initBonus) bonuses.initBonus += wCombat.initBonus;
                if (wCombat.stealthDisadv) bonuses.stealthDisadv = true;
                (wCombat.mods || []).forEach(m => {
                    bonuses.activePerks.push(`<strong>${esc(shortLabel(raw))} Mod:</strong> ${esc(m.badge || m.modName)}`);
                });
                if (wCombat.coating) bonuses.activePerks.push(`<strong>${esc(shortLabel(raw))} Coating:</strong> ${esc(wCombat.coating.label)}`);
            }
        }

        // Authentic 5e Unarmored AC Bonus check (e.g. Bracers of Defense: +2 AC ONLY if unarmored & no shield)
        if (bonuses.unarmoredAcBonus > 0) {
            if (!bonuses.armorWorn && bonuses.shieldBonus === 0) {
                bonuses.acBonus += bonuses.unarmoredAcBonus;
            } else {
                bonuses.activePerks.push(`<span style="color:#fca5a5;"><strong>⚠️ Bracers of Defense Inactive:</strong> Unequip armor &amp; shield to gain +${bonuses.unarmoredAcBonus} AC.</span>`);
            }
        }

        // Auto-Active Soul-Bound Boons & Passive Field Tools (Dark Gifts, Bandolier, Guides — 0 Slots, 0/3 Attunement!)
        const invItems = adapter ? adapter.getItems() : [];
        const equippedKeysSet = new Set(Object.values(eq || {}).filter(Boolean));
        invItems.forEach(raw => {
            const k = normKey(raw);
            if (countedKeys.has('boon:' + k) || equippedKeysSet.has(k)) return;
            const meta = getItemMeta(raw);
            if (!meta || !meta.autoActiveBoon) return;
            countedKeys.add('boon:' + k);
            if (meta.acBonus) bonuses.acBonus += meta.acBonus;
            if (meta.saveBonus) bonuses.saveBonus += meta.saveBonus;
            if (meta.spellDcBonus) bonuses.spellDcBonus += meta.spellDcBonus;
            if (meta.spellAtkBonus) bonuses.spellAtkBonus += meta.spellAtkBonus;
            if (meta.initBonus) bonuses.initBonus += meta.initBonus;
            if (meta.maxHpBonus) bonuses.maxHpBonus += meta.maxHpBonus;
            if (Array.isArray(meta.skillAdv)) {
                meta.skillAdv.forEach(sk => { if (!bonuses.skillAdv.includes(sk)) bonuses.skillAdv.push(sk); });
            }
            if (meta.resistance && !bonuses.resistances.includes(meta.resistance)) {
                bonuses.resistances.push(meta.resistance);
            }
            const lbl = shortLabel(raw);
            bonuses.activeBoons.push({ name: lbl, summary: meta.summary || 'Active Boon' });
            bonuses.activePerks.unshift(`<span style="color:#e9d5ff;"><strong>🌑 ${esc(lbl)} (Auto-Active):</strong> ${esc(meta.summary || 'Soul-Bound Passive')}</span>`);
        });

        // Armor Set Synergy Evaluation (2-Piece & 3-Piece Live Bonuses!)
        Object.entries(setCounts).forEach(([setId, count]) => {
            const def = ARMOR_SET_BONUSES[setId];
            if (!def || count < 2) return;
            const tier = (count >= 3 && def.tiers[3]) ? 3 : 2;
            const tb = def.tiers[tier];
            if (!tb) return;
            if (tb.acBonus) bonuses.acBonus += tb.acBonus;
            if (tb.saveBonus) bonuses.saveBonus += tb.saveBonus;
            if (tb.spellDcBonus) bonuses.spellDcBonus += tb.spellDcBonus;
            if (tb.spellAtkBonus) bonuses.spellAtkBonus += tb.spellAtkBonus;
            if (tb.initBonus) bonuses.initBonus += tb.initBonus;
            if (tb.resistance && !bonuses.resistances.includes(tb.resistance)) {
                bonuses.resistances.push(tb.resistance);
            }
            bonuses.activeSets.push({ id: setId, name: def.name, count, tier, summary: tb.summary });
            bonuses.activePerks.unshift(`<span style="color:#fde68a;"><strong>⚡ SET SYNERGY — ${esc(def.name)} (${tier}-Pc Active):</strong> ${esc(tb.summary)}</span>`);
        });

        if (typeof hudState === 'object' && hudState && Array.isArray(hudState.statuses)) {
            if (hudState.statuses.includes('half_cover')) bonuses.acBonus += 2;
            if (hudState.statuses.includes('surge_ac')) bonuses.acBonus += 2;
        }
        return bonuses;
    }

    function isDynamicWeaponTwoHanded(raw, meta) {
        if (!raw || !meta) return false;
        if (meta.hands === 2) return true;
        if (!meta.versatile) return false;
        const eq = reconcileEquippedWithInventory();
        const key = normKey(raw);
        return Boolean(eq.mainHand === key && isMainHandTwoHanded(eq));
    }

    function getHeroAbilityMods() {
        const hid = adapter ? adapter.heroId : '';
        if (hid === 'piper')   return { str: 0, dex: 2, con: 2, int: 1, wis: 0, cha: 4, spell: 4, pb: 2 };
        if (hid === 'jacomir') return { str: 3, dex: 0, con: 2, int: 0, wis: 1, cha: 2, spell: 2, pb: 2 };
        if (hid === 'yvaine')  return { str: 1, dex: 4, con: 2, int: 0, wis: 2, cha: 0, spell: 2, pb: 2 };
        if (hid === 'cael')    return { str: 0, dex: 2, con: 2, int: 1, wis: 3, cha: 1, spell: 3, pb: 2 };
        return { str: 2, dex: 2, con: 2, int: 2, wis: 2, cha: 2, spell: 2, pb: 2 };
    }

    function stepVersatileDice(baseDice) {
        const map = { '1d4': '1d6', '1d6': '1d8', '1d8': '1d10', '1d10': '1d12' };
        return map[String(baseDice || '').toLowerCase()] || baseDice;
    }

    const WEAPON_MASTERY_INFO = {
        Sap:    { badge: 'Sap',    rider: 'Sap Mastery: Target has Disadvantage on its next attack roll before your next turn!' },
        Slow:   { badge: 'Slow',   rider: 'Slow Mastery: Target Speed reduced by -10 ft until the start of your next turn!' },
        Vex:    { badge: 'Vex',    rider: 'Vex Mastery: You have Advantage on your next attack roll against this target!' },
        Push:   { badge: 'Push',   rider: 'Push Mastery: Push Large or smaller target up to 10 ft straight away from you!' },
        Graze:  { badge: 'Graze',  rider: 'Graze Mastery: Even on a miss, click [⚡ Graze] to deal Ability Mod damage!' },
        Nick:   { badge: 'Nick',   rider: 'Nick Mastery: Make your Light extra attack as part of the Attack action (free Bonus Action)!' },
        Topple: { badge: 'Topple', rider: 'Topple Mastery: Target makes a CON Save or is knocked Prone!' },
        Cleave: { badge: 'Cleave', rider: 'Cleave Mastery: On hit, click [🪓 Cleave] to strike a 2nd creature within 5 ft!' }
    };

    function resolveWeaponMastery(raw, meta) {
        if (meta && meta.mastery && WEAPON_MASTERY_INFO[meta.mastery]) return meta.mastery;
        if (meta && meta.weaponStats && meta.weaponStats.mastery && WEAPON_MASTERY_INFO[meta.weaponStats.mastery]) return meta.weaponStats.mastery;
        const sum = String((meta && meta.summary) || '');
        for (const mName of Object.keys(WEAPON_MASTERY_INFO)) {
            if (new RegExp(`\\b${mName}\\s+Mastery\\b`, 'i').test(sum)) return mName;
        }
        const low = String(raw || '').toLowerCase();
        if (low.includes('greatsword') || low.includes('glaive') || low.includes('vladimir')) return 'Graze';
        if (low.includes('greataxe') || low.includes('halberd')) return 'Cleave';
        if (low.includes('battleaxe') || low.includes('maul') || low.includes('quarterstaff') || low.includes('staff')) return 'Topple';
        if (low.includes('dagger') || low.includes('scimitar') || low.includes('stiletto') || low.includes('knife')) return 'Nick';
        if (low.includes('rapier') || low.includes('shortsword') || low.includes('shortbow') || low.includes('hand crossbow') || low.includes('handaxe') || low.includes('revolver') || low.includes('pistol')) return 'Vex';
        if (low.includes('heavy crossbow') || low.includes('warhammer') || low.includes('pike') || low.includes('blunderbuss') || low.includes('shotgun')) return 'Push';
        if (low.includes('longbow') || low.includes('light crossbow') || low.includes('crossbow') || low.includes('whip') || low.includes('sling') || low.includes('rifle') || low.includes('musket')) return 'Slow';
        if (low.includes('longsword') || low.includes('mace') || low.includes('spear') || low.includes('flail') || low.includes('sunsword') || low.includes('morningstar')) return 'Sap';
        return '';
    }

    function resolveWeaponCombatStats(raw, meta, isTwoHanded = false) {
        const mastery = resolveWeaponMastery(raw, meta);
        const heroMods = getHeroAbilityMods();
        if (meta && meta.weaponStats) {
            const ws = meta.weaponStats;
            const effDice = (meta.versatile && isTwoHanded)
                ? (ws.versatileDice || stepVersatileDice(ws.dmgDice))
                : (ws.dmgDice || '1d8');
            if (ws.autoScale || ws.abilityMode) {
                const m = heroMods;
                const mode = ws.abilityMode || (meta.ammoKind ? 'dex' : 'auto');
                let abil = m.str;
                if (mode === 'dex') abil = m.dex;
                else if (mode === 'str') abil = m.str;
                else if (mode === 'finesse') abil = Math.max(m.str, m.dex);
                else if (mode === 'spell') abil = m.spell;
                else abil = meta.ammoKind ? m.dex : Math.max(m.str, m.dex);
                const magic = parseInt(ws.magicBonus) || 0;
                const profCheck = checkItemProficiency(raw, meta);
                const profAdd = (profCheck.allowed || isDmOverrideActive()) ? m.pb : 0;
                return {
                    ...ws,
                    atkBonus: abil + profAdd + magic,
                    dmgDice: effDice,
                    dmgBonus: abil + magic,
                    abilityMod: abil,
                    mastery,
                    toppleDc: 8 + m.pb + abil,
                    isTwoHanded: Boolean(isTwoHanded)
                };
            }
            const estAbil = Math.max(0, (parseInt(ws.dmgBonus) || 0) - (parseInt(ws.magicBonus) || 0));
            return { ...ws, dmgDice: effDice, abilityMod: estAbil, mastery, toppleDc: 8 + heroMods.pb + estAbil, isTwoHanded: Boolean(isTwoHanded) };
        }
        const low = String(raw || '').toLowerCase();
        // Auto-detect magic bonus (+1/+2/+3)
        let magic = 0;
        const mMatch = low.match(/\+(\d+)/);
        if (mMatch) magic = parseInt(mMatch[1]) || 0;
        // Default ability mod by hero (Piper DEX +2, Jacomir STR +3, Yvaine DEX +4)
        const heroAbil = adapter.heroId === 'yvaine' ? 4 : (adapter.heroId === 'jacomir' ? 3 : 2);
        const pb = heroMods.pb || 2;
        let dice = '1d6', dmgType = low.includes('silver') ? 'Silvered Slashing' : 'Slashing';
        let extraDice = '', extraType = '';
        if (low.includes('sunsword')) {
            magic = 2; dice = isTwoHanded ? '1d10' : '1d8'; dmgType = 'Radiant'; extraDice = '1d8'; extraType = 'Radiant vs Undead';
        } else if (low.includes('blood spear')) {
            magic = 2; dice = isTwoHanded ? '1d8' : '1d6'; dmgType = 'Piercing';
        } else if (low.includes('greatsword') || low.includes('vladimir')) {
            dice = '2d6'; dmgType = low.includes('silver') ? 'Silvered Slashing' : 'Slashing';
        } else if (low.includes('longsword') || low.includes('battleaxe') || low.includes('treebane')) {
            dice = isTwoHanded ? '1d10' : '1d8'; dmgType = low.includes('silver') ? 'Silvered Slashing' : 'Slashing';
        } else if (low.includes('hand crossbow')) {
            dice = '1d6'; dmgType = 'Piercing';
        } else if (low.includes('heavy crossbow')) {
            dice = '1d10'; dmgType = 'Piercing';
        } else if (low.includes('rapier') || low.includes('longbow') || low.includes('light crossbow') || low.includes('crossbow')) {
            dice = '1d8'; dmgType = low.includes('silver') ? 'Silvered Piercing' : 'Piercing';
        } else if (low.includes('spear') || low.includes('staff')) {
            dice = isTwoHanded ? '1d8' : '1d6';
            dmgType = low.includes('staff') ? (low.includes('silver') ? 'Silvered Bludgeoning' : 'Bludgeoning') : (low.includes('silver') ? 'Silvered Piercing' : 'Piercing');
        } else if (low.includes('shortsword') || low.includes('scimitar') || low.includes('shortbow') || low.includes('bow') || low.includes('handaxe') || low.includes('mace')) {
            dice = '1d6'; dmgType = low.includes('mace') ? (low.includes('silver') ? 'Silvered Bludgeoning' : 'Bludgeoning') : (low.includes('silver') ? 'Silvered Piercing' : 'Piercing');
        } else if (low.includes('sling')) {
            dice = '1d4'; dmgType = 'Bludgeoning';
        } else if (low.includes('dagger') || low.includes('knife') || low.includes('fan')) {
            dice = '1d4'; dmgType = low.includes('silver') ? 'Silvered Piercing' : 'Piercing';
        }
        return {
            atkBonus: heroAbil + pb + magic,
            dmgDice: dice,
            dmgBonus: heroAbil + magic,
            abilityMod: heroAbil,
            mastery,
            toppleDc: 8 + pb + heroAbil,
            dmgType,
            extraDice,
            extraType,
            isTwoHanded: Boolean(isTwoHanded)
        };
    }

    function getEquippedMeleeWeapons() {
        if (!adapter) return [];
        const eq = getEquippedState();
        const nativeSet = new Set((adapter && adapter.nativeWeaponTags) || []);
        const results = [];
        const seenKeys = new Set();

        ['mainHand', 'offHand'].forEach(slotId => {
            const itemKey = eq[slotId];
            if (!itemKey || seenKeys.has(itemKey)) return;
            const raw = findInventoryRawByKey(itemKey);
            if (!raw) return;
            const meta = getItemMeta(raw);
            if (meta.isShield || meta.category !== 'weapon') return;
            if (meta.ammoKind) return; // Skip pure ranged ammo weapons (bows/crossbows/firearms) for melee Riposte

            seenKeys.add(itemKey);
            const weaponId = (meta.weaponTag && nativeSet.has(meta.weaponTag)) ? meta.weaponTag : normKey(raw);
            const is2H = slotId === 'mainHand' && (meta.hands === 2 || (meta.versatile && eq._grip === '2h'));
            const st = resolveWeaponCombatStats(raw, meta, is2H);
            const wCombat = getWeaponCombatMods(weaponId);
            const isSilvered = Boolean(wCombat.isSilvered || String(st.dmgType || '').toLowerCase().includes('silver') || /silver/i.test(raw));
            const effDmgType = (isSilvered && !String(st.dmgType || '').toLowerCase().includes('silver'))
                ? `Silvered ${st.dmgType}`
                : (st.dmgType || 'Slashing');
            const extras = [];
            if (st.extraDice) extras.push({ dice: st.extraDice, type: st.extraType || 'Bonus' });
            (wCombat.extras || []).forEach(ex => {
                if (ex && ex.dice) extras.push({ dice: ex.dice, type: ex.type || 'Mod' });
            });
            const gripTag = meta.versatile ? (is2H ? '2H' : '1H') : (meta.hands === 2 ? '2H' : '1H');

            results.push({
                slot: slotId,
                raw,
                name: shortLabel(raw),
                weaponId,
                is2H,
                gripTag,
                versatile: Boolean(meta.versatile),
                atkBonus: (st.atkBonus || 0) + (wCombat.atkBonus || 0),
                dmgDice: st.dmgDice || '1d8',
                flatMod: (st.dmgBonus || 0) + (wCombat.dmgBonus || 0),
                abilityMod: st.abilityMod || 0,
                dmgType: effDmgType,
                extras,
                isSilvered,
                isMagical: Boolean(wCombat.isMagical || (st.magicBonus && st.magicBonus > 0)),
                mastery: st.mastery || '',
                toppleDc: st.toppleDc || 13,
                saveNotes: Array.isArray(wCombat.saveNotes) ? [...wCombat.saveNotes] : [],
                modBadge: wCombat.mod ? wCombat.mod.badge : '',
                coatingLabel: wCombat.coating ? wCombat.coating.label : ''
            });
        });

        return results;
    }

    function rollDiceExpr(expr) {
        const m = String(expr || '1d6').trim().match(/^(\d+)d(\d+)$/i);
        if (!m) return { count: 1, sides: 6, rolls: [1], sum: 1, max: 6 };
        const count = Math.max(1, parseInt(m[1]) || 1);
        const sides = Math.max(2, parseInt(m[2]) || 6);
        const rolls = [];
        let sum = 0;
        for (let i = 0; i < count; i++) {
            const r = Math.floor(Math.random() * sides) + 1;
            rolls.push(r);
            sum += r;
        }
        return { count, sides, rolls, sum, max: count * sides };
    }

    function rollDynamicWeaponAttack(invIdx) {
        const raw = adapter.getItems()[invIdx];
        if (!raw) return;
        const meta = getItemMeta(raw);
        const is2H = isDynamicWeaponTwoHanded(raw, meta);
        const st = resolveWeaponCombatStats(raw, meta, is2H);
        const weaponId = normKey(raw);
        let shotInfo = null;
        if (meta.ammoKind) {
            shotInfo = consumeWeaponAmmo(weaponId);
        }
        const aDef = shotInfo && shotInfo.def ? shotInfo.def : null;
        const wCombat = getWeaponCombatMods(weaponId);
        const effAtkBonus = st.atkBonus + (aDef ? (aDef.atkBonus || 0) : 0) + wCombat.atkBonus;
        const effDmgBonus = st.dmgBonus + (aDef ? (aDef.dmgBonus || 0) : 0) + wCombat.dmgBonus;
        const mode = (typeof window.rollMode === 'string') ? window.rollMode : 'norm';
        const name = shortLabel(raw);
        const ammoTag = aDef
            ? ` <span style="color:#e2e8f0; font-size:0.74rem; font-weight:700;">[${esc(aDef.shortName)} &bull; ${shotInfo.remaining} left${shotInfo.exhausted ? ' &mdash; last loaded round fired' : ''}]</span>`
            : '';
        const modBadgeTag = wCombat.mod ? ` <span style="color:#93c5fd; font-size:0.72rem;">[${esc(wCombat.mod.badge)}]</span>` : '';
        const coatBadgeTag = wCombat.coating ? ` <span style="color:#6ee7b7; font-size:0.72rem;">[${esc(wCombat.coating.label)}]</span>` : '';
        const makeSilver = Boolean((aDef && aDef.isSilvered) || wCombat.isSilvered);
        const effDmgType = (makeSilver && !String(st.dmgType).toLowerCase().includes('silver'))
            ? `Silvered ${st.dmgType}`
            : st.dmgType;

        spendTurnAction('action');

        const masteryRiderText = st.mastery && WEAPON_MASTERY_INFO[st.mastery]
            ? (st.mastery === 'Topple' ? `Topple Mastery (DC ${st.toppleDc} CON Save or Prone!)` : WEAPON_MASTERY_INFO[st.mastery].rider)
            : '';
        const masteryRiderHtml = masteryRiderText
            ? `<br><small style="color:#93c5fd;">⚔️ <strong>${esc(masteryRiderText)}</strong></small>`
            : '';

        const atkKind = meta.ammoKind ? 'ranged' : 'melee';
        const passiveBonuses = (adapter && typeof adapter.getPassiveWeaponBonusDice === 'function')
            ? (adapter.getPassiveWeaponBonusDice({ attackKind: atkKind, weaponId, raw }) || [])
            : [];

        const runDigitalDynamicAttack = () => {
            let d20 = Math.floor(Math.random() * 20) + 1;
            let modeNote = '';
            if (mode === 'adv' || mode === 'dis') {
                const d2 = Math.floor(Math.random() * 20) + 1;
                const chosen = mode === 'adv' ? Math.max(d20, d2) : Math.min(d20, d2);
                modeNote = ` <small style="color:#94a3b8;">(${mode === 'adv' ? 'Adv' : 'Dis'} [${d20}, ${d2}])</small>`;
                d20 = chosen;
                consumeTempRollMode();
            }
            const total = d20 + effAtkBonus;
            if (d20 === 20) {
                const base = rollDiceExpr(st.dmgDice);
                let critTotal = base.max + base.sum + effDmgBonus;
                let extraHtml = '';
                if (st.extraDice) {
                    const ex = rollDiceExpr(st.extraDice);
                    critTotal += ex.max + ex.sum;
                    extraHtml += ` + ${ex.max}+[${ex.rolls.join('+')}](${esc(st.extraType || 'Bonus')})`;
                }
                if (aDef && aDef.extraDice) {
                    const exA = rollDiceExpr(aDef.extraDice);
                    critTotal += exA.max + exA.sum;
                    extraHtml += ` + ${exA.max}+[${exA.rolls.join('+')}](${esc(aDef.extraType || aDef.shortName)})`;
                }
                wCombat.extras.forEach(exM => {
                    const exR = rollDiceExpr(exM.dice);
                    critTotal += exR.max + exR.sum;
                    extraHtml += ` + ${exR.max}+[${exR.rolls.join('+')}](${esc(exM.type)})`;
                });
                passiveBonuses.forEach(pb => {
                    if (!pb || !pb.dice) return;
                    const exP = rollDiceExpr(pb.dice);
                    critTotal += exP.max + exP.sum;
                    extraHtml += ` + ${exP.max}+[${exP.rolls.join('+')}](${esc(pb.type || 'Bonus')})`;
                });
                setLastDamageContext({ total: critTotal, isCrit: true, label: name, attackKind: atkKind, allowOnHitAddons: true });
                adapter.log(`<strong style="color:#facc15;">NAT 20 BRUTAL CRIT — ${esc(name)}!</strong> d20[<strong>20</strong>]${modeNote} + ${effAtkBonus} = <strong>${total} to Hit</strong>!${ammoTag}${modBadgeTag}${coatBadgeTag} Brutal Crit Damage: ${base.max} (Max) + [${base.rolls.join('+')}] + ${effDmgBonus}${extraHtml} = <span style="color:#f87171; font-size:1.12rem; font-weight:800;">${critTotal} ${esc(effDmgType)} Damage</span>!${masteryRiderHtml}`);
                return;
            }
            setRollFollowup({
                label: `Roll ${name} Damage`,
                critLabel: `Roll Brutal Crit (${name})`,
                isCrit: false,
                attackKind: atkKind,
                onDamage: () => rollDynamicWeaponDamage(invIdx, false),
                onCrit: () => rollDynamicWeaponDamage(invIdx, true)
            });
            const tag = d20 === 1 ? ' <strong style="color:#f87171;">(NAT 1 MISS!)</strong>' : '';
            adapter.log(`<strong>${esc(name)} Attack:</strong> d20[<strong>${d20}</strong>]${modeNote} + ${effAtkBonus} = <span style="color:#fde68a; font-size:1.1rem; font-weight:800;">${total} to Hit</span>${tag}${ammoTag}${modBadgeTag}${coatBadgeTag}${masteryRiderHtml}`);
        };

        if (isManualDiceMode()) {
            const noteBits = [];
            if (aDef) noteBits.push(`Ammo: ${aDef.shortName} (${shotInfo.remaining} left${shotInfo.exhausted ? ' — last round fired' : ''})`);
            if (wCombat.mod) noteBits.push(`Mod: ${wCombat.mod.badge}`);
            if (wCombat.coating) noteBits.push(`Coating: ${wCombat.coating.label}`);
            if (masteryRiderText) noteBits.push(masteryRiderText);
            consumeTempRollMode();
            logManualD20({
                label: `${name} Attack`,
                mod: effAtkBonus,
                mode,
                attackKind: atkKind,
                notes: noteBits.join(' • '),
                suppressPendingFollowup: true,
                hitLabel: 'Hit',
                onHit: () => rollDynamicWeaponDamage(invIdx, false),
                onCrit: () => rollDynamicWeaponDamage(invIdx, true),
                grazeLabel: st.mastery === 'Graze' ? `Graze (+${Math.max(0, st.abilityMod || 0)})` : null,
                onGraze: st.mastery === 'Graze' ? () => rollDynamicWeaponMastery(invIdx, 'Graze') : null,
                onDigitalRoll: () => runManualDigitalFallback(runDigitalDynamicAttack)
            });
            return;
        }

        runDigitalDynamicAttack();
    }

    function rollDynamicWeaponMastery(invIdx, masteryKind) {
        const raw = adapter.getItems()[invIdx];
        if (!raw) return;
        const meta = getItemMeta(raw);
        const is2H = isDynamicWeaponTwoHanded(raw, meta);
        const st = resolveWeaponCombatStats(raw, meta, is2H);
        const weaponId = normKey(raw);
        const wCombat = getWeaponCombatMods(weaponId);
        const effAtkBonus = st.atkBonus + wCombat.atkBonus;
        const magicOnly = (st.magicBonus || 0) + (wCombat.dmgBonus || 0);
        const name = shortLabel(raw);

        if (masteryKind === 'Graze') {
            const grazeDmg = Math.max(0, st.abilityMod || 0);
            adapter.log(`⚡ <strong>${esc(name)} — Graze Mastery (Miss!):</strong> Even on a missed attack, deal <span style="color:#fb923c; font-size:1.08rem; font-weight:800;">${grazeDmg} ${esc(st.dmgType)} Damage</span> (Ability Modifier)!`);
            return;
        }
        if (masteryKind === 'Cleave' || masteryKind === 'Nick') {
            const modAdd = (st.abilityMod < 0 ? st.abilityMod : 0) + magicOnly;
            const extraTitle = masteryKind === 'Cleave' ? '🪓 Cleave Bonus Strike (2nd Adjacent Foe)' : '🗡️ Nick Extra Light Attack (Free Bonus Action)';
            if (isManualDiceMode()) {
                logManualD20({
                    label: `${extraTitle} — ${name}`,
                    mod: effAtkBonus,
                    notes: `On hit: roll ${st.dmgDice}${modAdd ? (modAdd > 0 ? ' + ' + modAdd : ' - ' + Math.abs(modAdd)) : ''} ${st.dmgType} (no positive Ability Mod).`,
                    suppressPendingFollowup: true,
                    onHit: () => logManualDamage({
                        label: `${extraTitle} — ${name}`,
                        diceParts: [{ expr: st.dmgDice, type: st.dmgType }],
                        flatMod: modAdd,
                        dmgType: st.dmgType,
                        notes: 'No positive Ability Modifier added on Cleave/Nick extra strike.',
                        onDigitalRoll: () => runManualDigitalFallback(() => rollDynamicWeaponMastery(invIdx, masteryKind))
                    }),
                    onCrit: () => logManualDamage({
                        label: `${extraTitle} — ${name}`,
                        diceParts: [{ expr: st.dmgDice, type: st.dmgType }],
                        flatMod: modAdd,
                        dmgType: st.dmgType,
                        isCrit: true,
                        onDigitalRoll: () => runManualDigitalFallback(() => rollDynamicWeaponMastery(invIdx, masteryKind))
                    }),
                    onDigitalRoll: () => runManualDigitalFallback(() => rollDynamicWeaponMastery(invIdx, masteryKind))
                });
                return;
            }
            const d20 = Math.floor(Math.random() * 20) + 1;
            const totalHit = d20 + effAtkBonus;
            const base = rollDiceExpr(st.dmgDice);
            const dmgTotal = (d20 === 20 ? base.max + base.sum : base.sum) + modAdd;
            adapter.log(`<strong>${extraTitle} — ${esc(name)}:</strong> d20[<strong>${d20}</strong>] + ${effAtkBonus} = <strong style="color:#fde68a;">${totalHit} to Hit</strong>${d20 === 20 ? ' (NAT 20 CRIT!)' : ''} • Damage (no positive Ability Mod): ${st.dmgDice}[${base.rolls.join('+')}]${modAdd ? (modAdd > 0 ? ' + ' + modAdd : ' - ' + Math.abs(modAdd)) : ''} = <span style="color:#f87171; font-size:1.08rem; font-weight:800;">${dmgTotal} ${esc(st.dmgType)} Damage</span>!`);
            return;
        }
        if (masteryKind === 'Topple') {
            adapter.log(`🦶 <strong>${esc(name)} — Topple Mastery:</strong> Target must succeed on a <strong style="color:#fde68a;">DC ${st.toppleDc} CON Save</strong> or be knocked <strong>Prone</strong>!`);
        }
    }

    function rollDynamicWeaponDamage(invIdx, forceCrit = false) {
        const raw = adapter.getItems()[invIdx];
        if (!raw) return;
        const meta = getItemMeta(raw);
        const is2H = isDynamicWeaponTwoHanded(raw, meta);
        const st = resolveWeaponCombatStats(raw, meta, is2H);
        const gripTag = meta.versatile ? (is2H ? ' (2H)' : ' (1H)') : '';
        const weaponId = normKey(raw);
        const aDef = meta.ammoKind ? getWeaponLastShotDef(weaponId) : null;
        const wCombat = getWeaponCombatMods(weaponId);
        const effDmgBonus = st.dmgBonus + (aDef ? (aDef.dmgBonus || 0) : 0) + wCombat.dmgBonus;
        const isSilv = Boolean((aDef && aDef.isSilvered) || wCombat.isSilvered);
        const effDmgType = (isSilv && !String(st.dmgType).toLowerCase().includes('silver'))
            ? `Silvered ${st.dmgType}`
            : st.dmgType;
        const notes = [];
        if (isSilv || String(effDmgType).toLowerCase().includes('silver')) notes.push('Bypasses Werewolf, Vampire & Hag resistance');
        if (wCombat.isMagical) notes.push('Counts as Magical');
        if (aDef && aDef.haltsRegen) notes.push('Halts Vampire Regeneration for 1 round');
        if (aDef && aDef.blocksHealing) notes.push('Target cannot regain HP until start of your next turn');
        if (aDef && aDef.saveNote) notes.push(aDef.saveNote);
        wCombat.saveNotes.forEach(sn => notes.push(sn));

        const atkKind = meta.ammoKind ? 'ranged' : 'melee';
        const passiveBonuses = (adapter && typeof adapter.getPassiveWeaponBonusDice === 'function')
            ? (adapter.getPassiveWeaponBonusDice({ attackKind: atkKind, weaponId, raw }) || [])
            : [];

        if (isManualDiceMode()) {
            const diceParts = [{ expr: st.dmgDice, type: effDmgType }];
            if (st.extraDice) diceParts.push({ expr: st.extraDice, type: st.extraType || 'Bonus' });
            if (aDef && aDef.extraDice) diceParts.push({ expr: aDef.extraDice, type: aDef.extraType || aDef.shortName });
            wCombat.extras.forEach(exM => diceParts.push({ expr: exM.dice, type: exM.type || 'Mod' }));
            passiveBonuses.forEach(pb => { if (pb && pb.dice) diceParts.push({ expr: pb.dice, type: pb.type || 'Bonus' }); });
            logManualDamage({
                label: `${shortLabel(raw)}${gripTag}`,
                diceParts,
                flatMod: effDmgBonus,
                dmgType: effDmgType,
                attackKind: atkKind,
                isCrit: Boolean(forceCrit),
                notes: notes.join(' • '),
                onDigitalRoll: () => runManualDigitalFallback(() => rollDynamicWeaponDamage(invIdx, false)),
                onDigitalCritRoll: () => runManualDigitalFallback(() => rollDynamicWeaponDamage(invIdx, true))
            });
            return;
        }

        const base = rollDiceExpr(st.dmgDice);
        let total = (forceCrit ? base.max : 0) + base.sum + effDmgBonus;
        let breakdown = forceCrit
            ? `Max(${base.max}) + ${st.dmgDice}[<strong>${base.rolls.join('+')}</strong>]${effDmgBonus ? (effDmgBonus > 0 ? ' + ' + effDmgBonus : ' - ' + Math.abs(effDmgBonus)) : ''}`
            : `${st.dmgDice}[<strong>${base.rolls.join('+')}</strong>]${effDmgBonus ? (effDmgBonus > 0 ? ' + ' + effDmgBonus : ' - ' + Math.abs(effDmgBonus)) : ''}`;
        if (st.extraDice) {
            const ex = rollDiceExpr(st.extraDice);
            total += (forceCrit ? ex.max : 0) + ex.sum;
            breakdown += ` + <span style="color:#fb923c;">${forceCrit ? ex.max + '+' : ''}${st.extraDice}[${ex.rolls.join('+')} ${esc(st.extraType || 'Bonus')}]</span>`;
        }
        if (aDef && aDef.extraDice) {
            const exA = rollDiceExpr(aDef.extraDice);
            total += (forceCrit ? exA.max : 0) + exA.sum;
            breakdown += ` + <span style="color:#fde68a;">${forceCrit ? exA.max + '+' : ''}${aDef.extraDice}[${exA.rolls.join('+')} ${esc(aDef.extraType || aDef.shortName)}]</span>`;
        }
        wCombat.extras.forEach(exM => {
            const exR = rollDiceExpr(exM.dice);
            total += (forceCrit ? exR.max : 0) + exR.sum;
            breakdown += ` + <span style="color:#fde68a;">${forceCrit ? exR.max + '+' : ''}${exM.dice}[${exR.rolls.join('+')} ${esc(exM.type)}]</span>`;
        });
        passiveBonuses.forEach(pb => {
            if (!pb || !pb.dice) return;
            const exP = rollDiceExpr(pb.dice);
            total += (forceCrit ? exP.max : 0) + exP.sum;
            breakdown += ` + <span style="color:#f87171;">${forceCrit ? exP.max + '+' : ''}${pb.dice}[${exP.rolls.join('+')} ${esc(pb.type || 'Bonus')}]</span>`;
        });
        const noteHtml = notes.length ? ` <small style="color:#cbd5e1;">(${notes.map(esc).join(' &bull; ')})</small>` : '';
        const headPrefix = forceCrit ? `<strong style="color:#facc15;">BRUTAL CRIT — ${esc(shortLabel(raw))}${gripTag}:</strong> ` : `<strong>${esc(shortLabel(raw))}${gripTag} Damage:</strong> `;
        setLastDamageContext({ total, isCrit: Boolean(forceCrit), label: `${shortLabel(raw)}${gripTag}`, attackKind: atkKind, allowOnHitAddons: true });
        adapter.log(`${headPrefix}${breakdown} = <span style="color:#f87171; font-size:1.12rem; font-weight:800;">${total} ${esc(effDmgType)} Damage</span>!${noteHtml}`);
    }

    function buildWeaponModAndCoatingBadgesHtml(weaponId) {
        const wCombat = getWeaponCombatMods(weaponId);
        const pills = [];
        const encW = encArg(weaponId);
        if (wCombat.awakening) {
            const awk = wCombat.awakening;
            const isCursed = awk.mode === 'cursed';
            const pillStyle = isCursed
                ? 'background:linear-gradient(135deg,rgba(159,18,57,0.34),rgba(88,28,135,0.34)); color:#fecdd3; border-color:rgba(244,63,94,0.7);'
                : 'background:linear-gradient(135deg,rgba(180,83,9,0.34),rgba(120,53,15,0.34)); color:#fef08a; border-color:rgba(251,191,36,0.75);';
            const prefix = isCursed ? '🩸 CURSED MIST' : '🟠 LEGENDARY';
            pills.push(`<span class="rpg-card-equipped-pill" style="${pillStyle}" title="${esc(awk.curseNote || awk.saveNote || awk.summary || '')}">${prefix}: ${esc(awk.badgeLabel || awk.summary || 'Awakened')}</span>`);
            if (awk.curseNote) {
                pills.push(`<span class="rpg-card-equipped-pill" style="background:rgba(127,29,29,0.28); color:#fca5a5; border-color:rgba(239,68,68,0.55);">${esc(awk.curseNote)}</span>`);
            }
        }
        (wCombat.mods || []).forEach(m => {
            const isCursedMod = String(m.modKey || '').includes('cursed_core');
            const isDawnMod = String(m.modKey || '').includes('dawn_core');
            const modStyle = isCursedMod
                ? 'background:rgba(136,19,55,0.3); color:#fbcfe8; border-color:rgba(236,72,153,0.65);'
                : (isDawnMod
                    ? 'background:rgba(180,83,9,0.28); color:#fef08a; border-color:rgba(251,191,36,0.65);'
                    : 'background:rgba(59,130,246,0.16); color:#93c5fd; border-color:rgba(59,130,246,0.45);');
            const detachBtn = (isCursedMod)
                ? `<span style="font-size:0.6rem; color:#f9a8d4; margin-left:3px;">(Fused Core)</span>`
                : ` <button type="button" class="rpg-mini-btn btn-danger" style="min-block-size:18px; padding:0 5px; font-size:0.62rem;" onclick="COS_RPG.detachWeaponMod(decodeURIComponent('${encW}'), '${esc(m.slotId || '')}')">Detach</button>`;
            pills.push(`<span class="rpg-card-equipped-pill" style="${modStyle}">Attached: ${esc(m.badge)}${detachBtn}</span>`);
        });
        if (wCombat.coating) {
            pills.push(`<span class="rpg-card-equipped-pill" style="background:rgba(16,185,129,0.16); color:#6ee7b7; border-color:rgba(52,211,153,0.45);">Coated: ${esc(wCombat.coating.label)} <button type="button" class="rpg-mini-btn btn-danger" style="min-block-size:18px; padding:0 5px; font-size:0.62rem;" onclick="COS_RPG.clearWeaponMeleeCoating(decodeURIComponent('${encW}'))">Clear</button></span>`);
        }
        return pills.length ? `<div style="display:flex; flex-wrap:wrap; gap:4px; margin:4px 0;">${pills.join('')}</div>` : '';
    }

    function syncAwakenedNativeWeaponCards() {
        if (!adapter || typeof document === 'undefined') return;
        const awkMap = getAwakenedWeaponsMap();
        const cardSpecs = [
            { wid: 'staff', cardId: 'card-wpn-quarterstaff', badgeSpanId: 'eq-badge-staff' },
            { wid: 'greatsword', cardId: 'card-wpn-greatsword', badgeSpanId: 'eq-badge-greatsword' },
            { wid: 'lament', cardId: 'card-lament', badgeSpanId: null },
            { wid: 'mercy', cardId: 'card-mercy', badgeSpanId: null },
            { wid: 'less', cardId: 'card-less', badgeSpanId: null }
        ];
        cardSpecs.forEach(spec => {
            const card = document.getElementById(spec.cardId);
            if (!card) return;
            const titleEl = card.querySelector('.action-header > div > div:first-child');
            const pillEl = card.querySelector('.action-header > .pill-badge');
            if (titleEl && card.dataset.origTitleHtml === undefined) {
                card.dataset.origTitleHtml = titleEl.innerHTML;
            }
            if (pillEl && card.dataset.origPillText === undefined) {
                card.dataset.origPillText = pillEl.textContent || '';
                card.dataset.origPillStyle = pillEl.getAttribute('style') || '';
            }
            const awk = awkMap[spec.wid];
            if (awk) {
                const isCursed = awk.mode === 'cursed';
                card.style.borderColor = isCursed ? 'rgba(244, 63, 94, 0.8)' : 'rgba(245, 158, 11, 0.85)';
                card.style.boxShadow = isCursed
                    ? '0 0 18px rgba(168, 85, 247, 0.2), inset 0 0 0 1px rgba(244, 63, 94, 0.28)'
                    : '0 0 18px rgba(245, 158, 11, 0.2), inset 0 0 0 1px rgba(251, 191, 36, 0.28)';
                if (titleEl) {
                    const eqSpanHtml = spec.badgeSpanId ? `<span id="${spec.badgeSpanId}"></span>` : '';
                    titleEl.innerHTML = `<span style="color:${isCursed ? '#fecdd3' : '#fef08a'}; font-weight:800;">${esc(awk.displayName)}</span> <span style="font-size:0.68rem; color:var(--text-muted);">ℹ️</span>${eqSpanHtml}`;
                }
                if (pillEl) {
                    pillEl.textContent = isCursed ? '🩸 CURSED MIST' : '🟠 LEGENDARY';
                    pillEl.setAttribute('style', isCursed
                        ? 'background:rgba(159,18,57,0.36); color:#fecdd3; border:1px solid rgba(244,63,94,0.75);'
                        : 'background:rgba(180,83,9,0.38); color:#fef08a; border:1px solid rgba(251,191,36,0.8);');
                }
            } else if (card.dataset.origTitleHtml !== undefined) {
                card.style.borderColor = '';
                card.style.boxShadow = '';
                if (titleEl) titleEl.innerHTML = card.dataset.origTitleHtml;
                if (pillEl && card.dataset.origPillText !== undefined) {
                    pillEl.textContent = card.dataset.origPillText;
                    if (card.dataset.origPillStyle) pillEl.setAttribute('style', card.dataset.origPillStyle);
                    else pillEl.removeAttribute('style');
                }
            }
        });

        // Also update Yvaine's top firearm Stance Switcher labels when Lament or Mercy/Less awaken!
        const lamTab = document.getElementById('btn-stance-lament');
        if (lamTab) {
            const tDiv = lamTab.querySelector('div > div:first-child');
            if (tDiv && lamTab.dataset.origLbl === undefined) lamTab.dataset.origLbl = tDiv.textContent || '';
            if (tDiv) {
                if (awkMap.lament) {
                    tDiv.textContent = '🩸 "LAMENT" (+3)';
                    tDiv.style.color = '#fecdd3';
                } else if (lamTab.dataset.origLbl !== undefined) {
                    tDiv.textContent = lamTab.dataset.origLbl;
                    tDiv.style.color = '';
                }
            }
        }
        const revTab = document.getElementById('btn-stance-revolvers');
        if (revTab) {
            const tDiv = revTab.querySelector('div > div:first-child');
            if (tDiv && revTab.dataset.origLbl === undefined) revTab.dataset.origLbl = tDiv.textContent || '';
            if (tDiv) {
                if (awkMap.mercy) {
                    tDiv.textContent = '🩸 "MERCY & LESS" (+3)';
                    tDiv.style.color = '#fecdd3';
                } else if (revTab.dataset.origLbl !== undefined) {
                    tDiv.textContent = revTab.dataset.origLbl;
                    tDiv.style.color = '';
                }
            }
        }
    }

    function renderDynamicWeaponCards(bonuses) {
        if (!adapter || !adapter.weaponsGridSelector) return;
        const grid = document.querySelector(adapter.weaponsGridSelector);
        if (!grid) return;
        grid.querySelectorAll('.rpg-dyn-weapon-card').forEach(el => el.remove());

        const nativeTags = new Set(adapter.nativeWeaponTags || []);
        const eq = bonuses.equippedMap || {};
        const activeSlots = getActiveSlots();
        ['mainHand', 'offHand', 'ranged'].forEach(slotId => {
            const key = eq[slotId];
            if (!key) return;
            const idx = findInventoryIndexByKey(key);
            if (idx === -1) return;
            const raw = adapter.getItems()[idx];
            const meta = getItemMeta(raw);
            if (meta.isShield) return;
            if (meta.weaponTag && nativeTags.has(meta.weaponTag)) return;
            if (adapter.heroId === 'yvaine' && slotId === 'offHand' && meta.isLegDagger) return;
            const slotObj = activeSlots.find(s => s.id === slotId);
            if (!slotObj) return;
            const is2H = (slotId === 'mainHand' && bonuses.mainHand2H) || meta.hands === 2;
            const st = resolveWeaponCombatStats(raw, meta, is2H);
            const gripLabel = meta.versatile ? (is2H ? '2H ' : '1H ') : '';
            const weaponId = normKey(raw);
            const aDef = meta.ammoKind ? getActiveWeaponAmmoDef(weaponId) : null;
            const wCombat = getWeaponCombatMods(weaponId);
            const effAtk = st.atkBonus + (aDef ? (aDef.atkBonus || 0) : 0) + wCombat.atkBonus;
            const effDmgBonus = st.dmgBonus + (aDef ? (aDef.dmgBonus || 0) : 0) + wCombat.dmgBonus;
            const dmgParts = [`${st.dmgDice}${effDmgBonus ? (effDmgBonus > 0 ? '+' + effDmgBonus : effDmgBonus) : ''}`];
            if (st.extraDice) dmgParts.push(`+${st.extraDice}`);
            if (aDef && aDef.extraDice) dmgParts.push(`+${aDef.extraDice}`);
            wCombat.extras.forEach(exM => dmgParts.push(`+${exM.dice}`));
            const dmgLabel = dmgParts.join(' ');
            const effDmgType = ((wCombat.isSilvered || (aDef && aDef.isSilvered)) && !String(st.dmgType).toLowerCase().includes('silver'))
                ? `Silvered ${st.dmgType}`
                : st.dmgType;
            const ammoStripHtml = meta.ammoKind ? buildWeaponAmmoBarHtml(weaponId, { id: weaponId, kind: meta.ammoKind, maxCap: detectWeaponMaxCap(raw, meta) }) : '';
            const modCoatHtml = buildWeaponModAndCoatingBadgesHtml(weaponId);
            const masteryPillHtml = st.mastery
                ? `<span class="rpg-card-equipped-pill" style="background:rgba(59,130,246,0.16); color:#93c5fd; border-color:rgba(96,165,250,0.45);" title="${esc((WEAPON_MASTERY_INFO[st.mastery] && WEAPON_MASTERY_INFO[st.mastery].rider) || '')}">⚔️ ${esc(st.mastery)}${st.mastery === 'Topple' ? ` DC ${st.toppleDc}` : (st.mastery === 'Graze' ? ` +${Math.max(0, st.abilityMod || 0)}` : '')}</span>`
                : '';
            const masteryBtnHtml = st.mastery === 'Graze'
                ? `<button type="button" class="btn-act btn-act-temp rpg-manual-hide" data-rpg-turn-slot="none" onclick="COS_RPG.rollDynamicWeaponMastery(${idx}, 'Graze')" title="Deal Graze Mastery damage on a missed attack (+${Math.max(0, st.abilityMod || 0)})">Graze</button>`
                : (st.mastery === 'Cleave'
                    ? `<button type="button" class="btn-act btn-act-temp" data-rpg-turn-slot="none" onclick="COS_RPG.rollDynamicWeaponMastery(${idx}, 'Cleave')" title="Roll Cleave Mastery strike against a 2nd creature within 5 ft">Cleave</button>`
                    : (st.mastery === 'Nick'
                        ? `<button type="button" class="btn-act btn-act-temp" data-rpg-turn-slot="none" onclick="COS_RPG.rollDynamicWeaponMastery(${idx}, 'Nick')" title="Roll Nick Mastery extra Light attack as part of Attack action">Nick</button>`
                        : ''));
            const card = document.createElement('div');
            card.className = 'action-card rpg-dyn-weapon-card';
            const dynAwk = wCombat.awakening;
            const dynAwkPill = dynAwk
                ? (dynAwk.mode === 'cursed'
                    ? `<span class="rpg-card-equipped-pill" style="background:rgba(159,18,57,0.36); color:#fecdd3; border-color:rgba(244,63,94,0.75);">🩸 CURSED MIST</span>`
                    : `<span class="rpg-card-equipped-pill" style="background:rgba(180,83,9,0.38); color:#fef08a; border-color:rgba(251,191,36,0.8);">🟠 LEGENDARY</span>`)
                : '';
            if (dynAwk) {
                card.style.borderColor = dynAwk.mode === 'cursed' ? 'rgba(244, 63, 94, 0.85)' : 'rgba(245, 158, 11, 0.88)';
                card.style.boxShadow = dynAwk.mode === 'cursed'
                    ? '0 0 16px rgba(168, 85, 247, 0.22)'
                    : '0 0 16px rgba(245, 158, 11, 0.22)';
                card.style.borderLeft = dynAwk.mode === 'cursed' ? '3.5px solid #f43f5e' : '3.5px solid #fbbf24';
            } else {
                card.style.borderLeft = '3px solid #f59e0b';
            }
            card.innerHTML = `
                <div class="action-header">
                    <div>
                        <div onclick="COS_RPG.openItemDetails(${idx})" style="cursor:pointer; color:${dynAwk ? (dynAwk.mode === 'cursed' ? '#fecdd3' : '#fef08a') : '#f8fafc'};">
                            ${esc(shortLabel(raw))} <span style="font-size:0.68rem; color:var(--text-muted);">ℹ️</span>
                        </div>
                        <div style="font-size:0.66rem; font-weight:700; color:#fde68a;">Equipped in ${slotObj.label}${meta.versatile ? (is2H ? ' (2H)' : ' (1H)') : (slotId === 'mainHand' && bonuses.mainHand2H ? ' (2-Handed)' : '')} • +${effAtk} Hit • ${esc(dmgLabel)} ${esc(effDmgType)}</div>
                    </div>
                    <div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap;">${dynAwkPill}${masteryPillHtml}<span class="rpg-card-equipped-pill">${meta.versatile ? (is2H ? '2H' : '1H') : 'WORN'}</span></div>
                </div>
                <div class="action-desc">${esc(meta.summary || 'Equipped weapon from Backpack.')}</div>
                ${modCoatHtml}
                ${ammoStripHtml}
                <div class="action-btn-row" style="flex-wrap:wrap;">
                    <button type="button" class="btn-roll-action" data-rpg-turn-slot="${slotId === 'offHand' ? 'bonus' : 'action'}" onclick="COS_RPG.rollDynamicWeaponAttack(${idx})">Attack</button>
                    <button type="button" class="btn-roll-action btn-roll-dmg rpg-manual-hide" data-rpg-turn-slot="none" onclick="COS_RPG.rollDynamicWeaponDamage(${idx})">Damage</button>
                    ${masteryBtnHtml}
                    ${buildWeaponModalActionButtonsHtml(weaponId)}
                    <button type="button" class="btn-act btn-act-pre" onclick="COS_RPG.unequipSlot('${slotId}')">Unequip</button>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    function applyEquipmentToSheet(silent = false) {
        syncAwakenedNativeWeaponCards();
        const bonuses = getGearBonuses();
        if (adapter && typeof adapter.onEquipmentChange === 'function') {
            adapter.onEquipmentChange(bonuses, bonuses.equippedMap);
        }
        renderDynamicWeaponCards(bonuses);
        refreshAllAmmoDisplays();
        renderHubPanel();
        renderHeaderBadges();
        if (document.getElementById('rpg-equip-modal')?.open) renderEquipModal();
        if (document.getElementById('rpg-backpack-modal')?.open) renderBackpackModal();
        if (typeof syncCombatActionLocks === 'function') syncCombatActionLocks();
        syncHeroStateToFirebase();
    }

    function equipItemToSlot(slotId, itemKey, gripMode = null) {
        const eq = reconcileEquippedWithInventory();
        const raw = findInventoryRawByKey(itemKey);
        if (!raw) return;
        const meta = getItemMeta(raw);

        // Enforce class / feat equipment proficiency unless DM Override is active
        const profCheck = checkItemProficiency(raw, meta);
        if (!profCheck.allowed && !isDmOverrideActive()) {
            adapter.log(`<strong>Restricted Equipment:</strong> ${esc(shortLabel(raw))} requires <strong>${esc(profCheck.requirement)}</strong>. Enable <strong>DM Override</strong> inside Equipment if unlocked for this scenario.`);
            return;
        }

        const activeSlots = getActiveSlots();

        // Check Attunement limit (max 3)
        if (meta.attune) {
            const currentBonuses = getGearBonuses();
            const replacingRaw = eq[slotId] ? findInventoryRawByKey(eq[slotId]) : null;
            const replacingAttuned = replacingRaw ? !!getItemMeta(replacingRaw).attune : false;
            const alreadyEquippedSame = activeSlots.some(s => eq[s.id] === itemKey);
            if (!alreadyEquippedSame && !replacingAttuned && currentBonuses.attunedCount >= 3) {
                adapter.log(`⚠️ <strong>Attunement Full (3/3)!</strong> Unequip an attuned magic item before attuning to <strong>${esc(shortLabel(raw))}</strong>.`);
                return;
            }
        }

        // If quantity is 1, remove from any other slot first
        const totalQty = adapter.getItems().reduce((acc, r) => normKey(r) === itemKey ? acc + parseItem(r).qty : acc, 0);
        const alreadyInSlots = activeSlots.filter(s => eq[s.id] === itemKey && s.id !== slotId);
        if (alreadyInSlots.length >= totalQty) {
            delete eq[alreadyInSlots[0].id];
        }

        // Smart 2H & Off-hand handling
        if (slotId === 'mainHand') {
            eq.mainHand = itemKey;
            if (meta.hands === 2) {
                eq._grip = '2h';
                delete eq.offHand;
            } else if (meta.versatile) {
                eq._grip = gripMode || eq._grip || '2h';
                if (eq._grip === '2h') delete eq.offHand;
            } else {
                eq._grip = '1h';
            }
        } else if (slotId === 'offHand') {
            if (isMainHandTwoHanded(eq)) {
                const mhRaw = findInventoryRawByKey(eq.mainHand);
                const mhMeta = mhRaw ? getItemMeta(mhRaw) : {};
                if (mhMeta.versatile) {
                    eq._grip = '1h';
                } else {
                    delete eq.mainHand;
                }
            }
            eq.offHand = itemKey;
        } else {
            eq[slotId] = itemKey;
        }

        saveEquippedState(eq);
        const slotObj = activeSlots.find(s => s.id === slotId) || { icon: '🛡️', label: slotId };
        const gripTag = (slotId === 'mainHand' && isMainHandTwoHanded(eq)) ? ' (2-Handed)' : '';
        adapter.log(`🛡️ <strong>Equipped ${esc(shortLabel(raw))}</strong> into <strong>${slotObj.icon} ${slotObj.label}${gripTag}</strong> — sheet stats updated!`);
        applyEquipmentToSheet();
    }

    function unequipSlot(slotId) {
        const eq = reconcileEquippedWithInventory();
        const prevKey = eq[slotId];
        if (!prevKey) return;
        const prevRaw = findInventoryRawByKey(prevKey);
        delete eq[slotId];
        if (slotId === 'mainHand') eq._grip = '1h';
        saveEquippedState(eq);
        adapter.log(`🎒 <strong>Unequipped ${esc(prevRaw ? shortLabel(prevRaw) : prevKey)}</strong> (returned safely to Backpack).`);
        applyEquipmentToSheet();
    }

    function toggleMainHandGrip() {
        const eq = reconcileEquippedWithInventory();
        if (!eq.mainHand) return;
        const raw = findInventoryRawByKey(eq.mainHand);
        if (!raw || !getItemMeta(raw).versatile) return;
        eq._grip = (eq._grip === '2h') ? '1h' : '2h';
        if (eq._grip === '2h') delete eq.offHand;
        saveEquippedState(eq);
        adapter.log(`⚔️ <strong>${esc(shortLabel(raw))}</strong> switched to <strong>${eq._grip === '2h' ? '2-Handed Grip (Off-Hand Locked)' : '1-Handed Grip (Off-Hand Open)'}</strong>!`);
        applyEquipmentToSheet();
    }

    function getSlotMatchScore(preset, eq) {
        if (!preset || !preset.slots) return -1;
        const entries = Object.entries(preset.slots);
        let slotCount = 0;
        const items = adapter.getItems();
        for (const [slotId, spec] of entries) {
            if (slotId === '_grip') {
                if ((preset.slots.mainHand || eq.mainHand) && (eq._grip || '1h') !== spec) return -1;
                continue;
            }
            if (spec === null || spec === '') {
                if (eq[slotId]) return -1;
                slotCount += 1;
                continue;
            }
            const curKey = eq[slotId];
            if (!curKey) return -1;
            const lowerSpec = String(spec).toLowerCase().trim();
            const curRaw = items.find(r => normKey(r) === curKey) || curKey;
            if (curKey !== lowerSpec && !curRaw.toLowerCase().includes(lowerSpec)) return -1;
            slotCount += 1;
        }
        return slotCount > 0 ? slotCount : -1;
    }

    function matchesPresetSlots(preset, eq) {
        return getSlotMatchScore(preset, eq) > 0;
    }

    function getActivePresetInfo(eqOverride) {
        const eq = eqOverride || reconcileEquippedWithInventory();
        const all = getAllPresets();
        const contextPreset = lastAppliedPresetId ? all.find(p => p.id === lastAppliedPresetId) || null : null;
        if (contextPreset && matchesPresetSlots(contextPreset, eq)) {
            return { label: contextPreset.label, isCustom: !!contextPreset.isCustom, isMatch: true, preset: contextPreset, contextPreset };
        }
        // Pick most specific matching preset (highest matched slot count, preferring user-edited presets on ties)
        let best = null;
        let bestScore = -1;
        for (const p of all) {
            const sc = getSlotMatchScore(p, eq);
            if (sc > bestScore || (sc === bestScore && p.modified && best && !best.modified)) {
                best = p;
                bestScore = sc;
            }
        }
        if (best) {
            return { label: best.label, isCustom: !!best.isCustom, isMatch: true, preset: best, contextPreset: contextPreset || best };
        }
        return { label: 'Custom Loadout', isCustom: false, isMatch: false, preset: null, contextPreset };
    }

    function applyLoadoutPreset(presetIdx) {
        const presets = getAllPresets();
        const p = presets[presetIdx];
        if (!p) return;
        const eq = reconcileEquippedWithInventory();
        const items = adapter.getItems();
        const overrideOn = isDmOverrideActive();
        const skipped = [];
        for (const [slotId, spec] of Object.entries(p.slots || {})) {
            if (slotId === '_grip') {
                eq._grip = spec;
                continue;
            }
            if (spec === null || spec === '') {
                delete eq[slotId];
                continue;
            }
            const found = findInventoryRawByPresetSpec(spec, items);
            if (found) {
                const meta = getItemMeta(found);
                const profCheck = checkItemProficiency(found, meta);
                if (!profCheck.allowed && !overrideOn) {
                    skipped.push(`${shortLabel(found)} (${profCheck.requirement})`);
                    continue;
                }
                eq[slotId] = normKey(found);
            }
        }
        if (isMainHandTwoHanded(eq)) delete eq.offHand;
        lastAppliedPresetId = p.id;
        saveEquippedState(eq);
        announceStatus(`Swapped loadout preset to ${p.label}.`);
        adapter.log(`⚡ <strong>Loadout Swapped:</strong> ${esc(p.label)}!${skipped.length ? `<br><small style="color:#fca5a5;">Skipped restricted items (DM Override OFF): ${esc(skipped.join(', '))}</small>` : ''}`);
        applyEquipmentToSheet();
    }

    let presetFocusTargetId = null;

    function buildSlotDrafts(sourceMode, targetPreset) {
        const eq = reconcileEquippedWithInventory();
        const items = adapter.getItems();
        const activeSlots = getActiveSlots();
        const slotDrafts = {};
        const presetSlots = (targetPreset && targetPreset.slots) ? targetPreset.slots : {};

        for (const s of activeSlots) {
            const hasSavedSpec = Object.prototype.hasOwnProperty.call(presetSlots, s.id);
            const savedSpec = presetSlots[s.id];
            const eqKey = eq[s.id] || '';
            const compatible = items.filter(r => (getItemMeta(r).slots || []).includes(s.id));

            if (sourceMode === 'preset' && targetPreset) {
                let resolvedVal = eqKey || (compatible[0] ? normKey(compatible[0]) : '__clear__');
                let checked = false;
                if (hasSavedSpec) {
                    checked = true;
                    if (savedSpec === null || savedSpec === '') {
                        resolvedVal = '__clear__';
                    } else {
                        const rawFound = findInventoryRawByPresetSpec(savedSpec, items);
                        resolvedVal = rawFound ? normKey(rawFound) : ('__raw__:' + String(savedSpec));
                    }
                }
                slotDrafts[s.id] = {
                    checked,
                    val: resolvedVal,
                    grip: (s.id === 'mainHand') ? (presetSlots._grip || eq._grip || '1h') : undefined
                };
            } else {
                const checked = Boolean(eqKey && findInventoryRawByKey(eqKey));
                let val = checked ? eqKey : (compatible[0] ? normKey(compatible[0]) : '__clear__');
                if (!checked && hasSavedSpec && (savedSpec === null || savedSpec === '')) {
                    val = '__clear__';
                }
                slotDrafts[s.id] = {
                    checked,
                    val,
                    grip: (s.id === 'mainHand') ? (eq._grip || '1h') : undefined
                };
            }
        }
        return slotDrafts;
    }

    function syncPresetDraftsFromDom() {
        if (!presetEditor) return;
        const nameInp = document.getElementById('rpg-new-preset-name');
        if (nameInp) presetEditor.draftName = nameInp.value;
        const container = document.getElementById('rpg-preset-slots-container');
        if (!container) return;
        for (const s of getActiveSlots()) {
            const chk = document.getElementById(`rpg-pslot-chk-${s.id}`);
            const sel = document.getElementById(`rpg-pslot-sel-${s.id}`);
            if (!presetEditor.slotDrafts[s.id]) continue;
            if (chk) presetEditor.slotDrafts[s.id].checked = !!chk.checked;
            if (sel) presetEditor.slotDrafts[s.id].val = sel.value;
            if (s.id === 'mainHand') {
                const gripSel = document.getElementById('rpg-preset-grip-sel');
                if (gripSel) presetEditor.slotDrafts[s.id].grip = gripSel.value;
            }
        }
    }

    function openSavePresetForm(targetPresetId = '__new__') {
        const all = getAllPresets();
        const tp = (targetPresetId && targetPresetId !== '__new__')
            ? all.find(p => p.id === targetPresetId)
            : null;
        presetEditor = {
            mode: 'save',
            targetId: tp ? tp.id : '__new__',
            draftName: tp ? tp.label : '',
            slotDrafts: buildSlotDrafts('equipped', tp),
            errorMsg: ''
        };
        presetFocusTargetId = 'rpg-new-preset-name';
        renderEquipModal();
    }

    function openEditPresetForm(presetIdx) {
        const all = getAllPresets();
        const p = all[presetIdx];
        if (!p) return;
        presetEditor = {
            mode: 'edit',
            targetId: p.id,
            draftName: p.label,
            slotDrafts: buildSlotDrafts('preset', p),
            errorMsg: ''
        };
        presetFocusTargetId = 'rpg-new-preset-name';
        renderEquipModal();
    }

    function closePresetForm() {
        presetEditor = null;
        presetFocusTargetId = null;
        renderEquipModal();
    }

    function onPresetTargetChange(newTargetId) {
        if (!presetEditor) return;
        syncPresetDraftsFromDom();
        const all = getAllPresets();
        const prevTp = all.find(p => p.id === presetEditor.targetId);
        const nextTp = (newTargetId && newTargetId !== '__new__') ? all.find(p => p.id === newTargetId) : null;
        presetEditor.targetId = nextTp ? nextTp.id : '__new__';
        if (nextTp) {
            presetEditor.draftName = nextTp.label;
        } else if (prevTp && presetEditor.draftName.trim() === prevTp.label) {
            presetEditor.draftName = '';
        }
        presetEditor.errorMsg = '';
        presetFocusTargetId = 'rpg-preset-target';
        renderEquipModal();
    }

    function pullEquippedIntoPresetEditor() {
        if (!presetEditor) return;
        const nameInp = document.getElementById('rpg-new-preset-name');
        if (nameInp) presetEditor.draftName = nameInp.value;
        presetEditor.slotDrafts = buildSlotDrafts('equipped', null);
        presetEditor.errorMsg = '';
        announceStatus('Loaded currently equipped gear into preset slots.');
        presetFocusTargetId = 'rpg-preset-pull-btn';
        renderEquipModal();
    }

    function togglePresetSlotScope(scope) {
        if (!presetEditor) return;
        syncPresetDraftsFromDom();
        const combatSet = new Set(['body', 'cape', 'amulet', 'mainHand', 'offHand', 'legSheath', 'ranged']);
        for (const s of getActiveSlots()) {
            const draft = presetEditor.slotDrafts[s.id];
            if (!draft) continue;
            if (scope === 'all') {
                draft.checked = Boolean(draft.val && draft.val !== '__clear__');
            } else if (scope === 'combat') {
                draft.checked = combatSet.has(s.id) && Boolean(draft.val && draft.val !== '__clear__');
            } else if (scope === 'none') {
                draft.checked = false;
            }
        }
        presetEditor.errorMsg = '';
        const grid = document.getElementById('rpg-preset-slots-container');
        if (grid) {
            for (const s of getActiveSlots()) {
                const draft = presetEditor.slotDrafts[s.id];
                const chk = document.getElementById(`rpg-pslot-chk-${s.id}`);
                const row = document.querySelector(`[data-slot-row="${s.id}"]`);
                if (chk && draft) chk.checked = !!draft.checked;
                if (row && draft) row.classList.toggle('is-checked', !!draft.checked);
            }
        }
    }

    function submitPresetEditorForm() {
        if (!presetEditor) return;
        syncPresetDraftsFromDom();
        const inp = document.getElementById('rpg-new-preset-name');
        const errEl = document.getElementById('rpg-preset-error');
        const label = (presetEditor.draftName || '').trim().slice(0, 36);
        if (!label) {
            presetEditor.errorMsg = 'Enter a short name for this equipment preset.';
            if (inp) {
                inp.setAttribute('aria-invalid', 'true');
                inp.focus();
            }
            if (errEl) errEl.textContent = presetEditor.errorMsg;
            return;
        }

        const items = adapter.getItems();
        const newSlots = {};
        let selectedCount = 0;

        for (const s of getActiveSlots()) {
            const draft = presetEditor.slotDrafts[s.id];
            if (!draft || !draft.checked) continue;
            selectedCount += 1;
            if (!draft.val || draft.val === '__clear__') {
                newSlots[s.id] = null;
            } else if (String(draft.val).startsWith('__raw__:')) {
                newSlots[s.id] = String(draft.val).slice(8);
            } else {
                newSlots[s.id] = draft.val;
            }
        }

        if (selectedCount === 0) {
            presetEditor.errorMsg = 'Select at least 1 gear slot to save into this preset.';
            if (errEl) errEl.textContent = presetEditor.errorMsg;
            const firstChk = document.querySelector('#rpg-preset-slots-container input[type="checkbox"]');
            if (firstChk) firstChk.focus();
            return;
        }

        if (newSlots.mainHand) {
            const mhRaw = findInventoryRawByPresetSpec(newSlots.mainHand, items);
            const mhMeta = mhRaw ? getItemMeta(mhRaw) : null;
            let grip = presetEditor.slotDrafts.mainHand?.grip || '1h';
            if (mhMeta && mhMeta.hands === 2) grip = '2h';
            else if (mhMeta && !mhMeta.versatile && mhMeta.hands === 1) grip = '1h';
            newSlots._grip = grip;
            if (grip === '2h' && newSlots.offHand) {
                delete newSlots.offHand;
            }
        }

        const list = getAllPresets().map(p => ({
            id: p.id,
            label: p.label,
            slots: p.slots,
            slotLabels: p.slotLabels,
            isStarter: p.isStarter,
            modified: p.modified
        }));
        const slotLabels = computePresetSlotLabels(newSlots, items);
        let savedObj = null;
        let actionWord = 'Saved New';

        if (presetEditor.targetId && presetEditor.targetId !== '__new__') {
            const tIdx = list.findIndex(p => p.id === presetEditor.targetId);
            if (tIdx !== -1) {
                const prev = list[tIdx];
                actionWord = presetEditor.mode === 'edit' ? 'Updated' : 'Saved Gear to';
                savedObj = {
                    id: prev.id,
                    label,
                    slots: newSlots,
                    slotLabels,
                    isStarter: !!prev.isStarter,
                    modified: true
                };
                list[tIdx] = savedObj;
            }
        }

        if (!savedObj) {
            const existingSameName = list.findIndex(p => p.label.toLowerCase() === label.toLowerCase());
            const newId = existingSameName !== -1 ? list[existingSameName].id : `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
            savedObj = {
                id: newId,
                label,
                slots: newSlots,
                slotLabels,
                isStarter: existingSameName !== -1 ? !!list[existingSameName].isStarter : false,
                modified: true
            };
            if (existingSameName !== -1) {
                list[existingSameName] = savedObj;
                actionWord = 'Updated';
            } else {
                list.push(savedObj);
            }
        }

        saveAllPresets(list);
        lastAppliedPresetId = savedObj.id;
        presetEditor = null;
        presetFocusTargetId = null;
        const slotCount = Object.keys(slotLabels).length;
        announceStatus(`${actionWord} preset ${label} with ${slotCount} slots.`);
        adapter.log(`💾 <strong>${actionWord} Equipment Preset:</strong> "${esc(label)}" (${slotCount} slot${slotCount === 1 ? '' : 's'})!`);
        syncHeroStateToFirebase(false);
        renderEquipModal();
    }

    function saveCurrentAsPreset() {
        if (!presetEditor) {
            openSavePresetForm(lastAppliedPresetId || '__new__');
            return;
        }
        submitPresetEditorForm();
    }

    function deletePreset(idx) {
        const list = getAllPresets().map(p => ({
            id: p.id,
            label: p.label,
            slots: p.slots,
            slotLabels: p.slotLabels,
            isStarter: p.isStarter,
            modified: p.modified
        }));
        if (idx < 0 || idx >= list.length) return;
        const [removed] = list.splice(idx, 1);
        saveAllPresets(list);
        if (lastAppliedPresetId === removed.id) lastAppliedPresetId = null;
        if (presetEditor && presetEditor.targetId === removed.id) presetEditor = null;
        announceStatus(`Deleted preset ${removed.label}.`);
        adapter.log(`🗑️ Deleted preset "${esc(removed.label)}".`);
        syncHeroStateToFirebase(false);
        renderEquipModal();
    }

    function restoreStarterPresets() {
        const starters = adapter?.presets || [];
        if (starters.length === 0) return;
        const items = adapter.getItems();
        const list = getAllPresets().map(p => ({
            id: p.id,
            label: p.label,
            slots: p.slots,
            slotLabels: p.slotLabels,
            isStarter: p.isStarter,
            modified: p.modified
        }));
        let restored = 0;
        starters.forEach((sp, i) => {
            const sid = makeStarterPresetId(sp, i);
            if (!list.some(p => p.id === sid || p.label.toLowerCase() === sp.label.toLowerCase())) {
                list.unshift({
                    id: sid,
                    label: sp.label,
                    slots: { ...(sp.slots || {}) },
                    slotLabels: computePresetSlotLabels(sp.slots || {}, items),
                    isStarter: true,
                    modified: false
                });
                restored += 1;
            }
        });
        saveAllPresets(list);
        if (presetEditor && presetEditor.mode === 'save' && presetEditor.targetId === '__new__') {
            // keep editor open
        }
        announceStatus(`Restored ${restored} starter presets.`);
        adapter.log(`↺ <strong>Restored Starter Presets:</strong> ${restored > 0 ? restored + ' default preset(s) added back!' : 'All starter presets are already present.'}`);
        syncHeroStateToFirebase(false);
        renderEquipModal();
    }

    // Quick equip from Backpack (picks best natural slot automatically)
    function quickToggleEquipByIndex(invIndex) {
        const items = adapter.getItems();
        const raw = items[invIndex];
        if (!raw) return;
        const key = normKey(raw);
        const eq = reconcileEquippedWithInventory();
        const activeSlots = getActiveSlots();
        const activeIds = new Set(activeSlots.map(s => s.id));
        const existingSlot = activeSlots.find(s => eq[s.id] === key);
        if (existingSlot) {
            unequipSlot(existingSlot.id);
            return;
        }
        const meta = getItemMeta(raw);
        const validSlots = (meta.slots || []).filter(sid => activeIds.has(sid));
        if (validSlots.length === 0) {
            openEquipModal('body');
            showCustomTagger = true;
            renderEquipModal();
            return;
        }
        // Pick first open valid slot, or fall back to primary valid slot
        let targetSlot = validSlots.find(sid => !eq[sid]) || validSlots[0];
        if (validSlots.includes('ring1') && eq.ring1 && !eq.ring2) targetSlot = 'ring2';
        equipItemToSlot(targetSlot, key);
    }

    // Sync body robe/armor toggle from external sheet buttons (2-way sync!)
    function syncExternalBodySlot(keywordOrNull) {
        const eq = reconcileEquippedWithInventory();
        if (!keywordOrNull) {
            delete eq.body;
        } else {
            const found = adapter.getItems().find(r => r.toLowerCase().includes(keywordOrNull.toLowerCase()));
            if (found) eq.body = normKey(found);
            else delete eq.body;
        }
        saveEquippedState(eq);
        applyEquipmentToSheet(true);
    }

    function syncExternalWeaponStance(stance) {
        // Lament lives permanently in the Ranged slot while Mercy & Less occupy Main Hand & Off-Hand;
        // swapping firearm stance should not overwrite equipped hand slots.
        applyEquipmentToSheet(true);
    }

    function executeSpellEffectLog(sourceLabel, act, isScroll, remAfter, maxCharges) {
        const sp = act.spellId ? getSpellScrollDef(act.spellId) : null;
        const spellName = (sp && sp.name) || act.spellName || act.label || 'Arcane Spell';
        const spellLevel = (sp && sp.level) || parseInt(act.spellLevel, 10) || 1;
        const actionSlot = act.actionCost || (sp && sp.actionCost) || 'action';
        if (actionSlot && actionSlot !== 'none') spendTurnAction(actionSlot);

        const lvlStats = SCROLL_STATS_BY_LEVEL[spellLevel] || SCROLL_STATS_BY_LEVEL[1];
        const m = getHeroAbilityMods();
        const heroDc = 8 + m.pb + m.spell;
        const heroAtk = m.pb + m.spell;
        const effDc = act.customDc || (isScroll ? lvlStats.dc : Math.max(lvlStats.dc, heroDc));
        const effAtk = act.customAtk || (isScroll ? lvlStats.atk : Math.max(lvlStats.atk, heroAtk));

        const kind = act.spellKind || (sp && sp.kind) || 'utility';
        const diceExpr = act.spellDice || (sp && sp.dice) || '';
        const flatBonus = typeof act.spellBonus === 'number' ? act.spellBonus : ((sp && sp.bonus) || 0);
        const dmgType = act.spellDmgType || (sp && sp.dmgType) || 'Force';
        const saveLbl = act.spellSave || (sp && sp.save) || '';
        const rangeTxt = act.spellRange || (sp && sp.range) || '';
        const concFlag = typeof act.spellConc === 'boolean' ? act.spellConc : Boolean(sp && sp.conc);
        const descTxt = act.effect || (sp && sp.summary) || 'Spell activated.';

        const prefixIcon = isScroll ? '📜' : '✨';
        const chgBadge = (!isScroll && maxCharges > 0)
            ? ` <span style="color:#d8b4fe; font-size:0.75rem; font-weight:700;">(${remAfter}/${maxCharges} charges left)</span>`
            : (isScroll ? ` <span style="color:#fde68a; font-size:0.74rem;">(Lvl ${spellLevel} Scroll consumed)</span>` : '');
        const concBadge = concFlag ? ' <span style="color:#fbbf24; font-size:0.72rem; font-weight:700;">[Concentration]</span>' : '';
        const nonCasterHint = (isScroll && adapter && adapter.heroId === 'jacomir')
            ? `<br><small style="color:#94a3b8;">💡 Non-caster emergency scroll read: DM may ask for a DC ${10 + spellLevel} Arcana check if enforcing strict class scroll lists.</small>`
            : '';

        if (kind === 'heal' && diceExpr) {
            const runDigitalHealSpell = () => {
                const r = rollDiceExpr(diceExpr);
                const total = r.sum + flatBonus;
                adapter.healHP(total, false);
                adapter.log(`${prefixIcon} <strong>Cast ${esc(spellName)}</strong> <em>(via ${esc(sourceLabel)})</em>${chgBadge}: ${diceExpr}[${r.rolls.join('+')}]${flatBonus ? ' + ' + flatBonus : ''} = <span style="color:#4ade80; font-size:1.1rem; font-weight:800;">+${total} HP Healed</span>! <small style="color:#cbd5e1;">(${esc(descTxt)})</small>${nonCasterHint}`);
            };
            if (isManualDiceMode()) {
                logManualHeal({
                    label: `${prefixIcon} ${spellName} (${sourceLabel})`,
                    diceParts: [{ expr: diceExpr, type: 'Heal' }],
                    flatMod: flatBonus,
                    healMode: false,
                    notes: `${!isScroll && maxCharges > 0 ? `${remAfter}/${maxCharges} charges left • ` : (isScroll ? `Lvl ${spellLevel} Scroll consumed • ` : '')}${descTxt}`,
                    onDigitalRoll: () => runManualDigitalFallback(runDigitalHealSpell)
                });
                return;
            }
            runDigitalHealSpell();
            return;
        }
        if (kind === 'tempHp' && diceExpr) {
            const runDigitalTempSpell = () => {
                const r = rollDiceExpr(diceExpr);
                const total = r.sum + flatBonus;
                adapter.healHP(total, 'temp');
                adapter.log(`${prefixIcon} <strong>Cast ${esc(spellName)}</strong> <em>(via ${esc(sourceLabel)})</em>${chgBadge}: ${diceExpr}[${r.rolls.join('+')}]${flatBonus ? ' + ' + flatBonus : ''} = <span style="color:#38bdf8; font-size:1.1rem; font-weight:800;">+${total} Temp HP</span>! <small style="color:#cbd5e1;">(${esc(descTxt)})</small>${nonCasterHint}`);
            };
            if (isManualDiceMode()) {
                logManualHeal({
                    label: `${prefixIcon} ${spellName} (${sourceLabel})`,
                    diceParts: [{ expr: diceExpr, type: 'Temp HP' }],
                    flatMod: flatBonus,
                    healMode: 'temp',
                    notes: `${!isScroll && maxCharges > 0 ? `${remAfter}/${maxCharges} charges left • ` : (isScroll ? `Lvl ${spellLevel} Scroll consumed • ` : '')}${descTxt}`,
                    onDigitalRoll: () => runManualDigitalFallback(runDigitalTempSpell)
                });
                return;
            }
            runDigitalTempSpell();
            return;
        }
        if (kind === 'dmg' && diceExpr) {
            const hasSpellAtk = Boolean(act.spellAtkRoll || (sp && sp.atkRoll));
            const runDigitalDmgSpell = () => {
                const r = rollDiceExpr(diceExpr);
                const total = r.sum + flatBonus;
                let atkHtml = '';
                if (hasSpellAtk) {
                    const d20 = Math.floor(Math.random() * 20) + 1;
                    atkHtml = `Spell Attack: d20[<strong>${d20}</strong>] + ${effAtk} = <strong style="color:#fde68a;">${d20 + effAtk} to Hit</strong> • `;
                }
                const saveHtml = saveLbl ? ` <span style="color:#fde68a; font-weight:700;">(DC ${effDc} ${esc(saveLbl)})</span>` : '';
                adapter.log(`${prefixIcon} <strong>Cast ${esc(spellName)}</strong> <em>(via ${esc(sourceLabel)})</em>${chgBadge}${concBadge}: ${atkHtml}${diceExpr}[${r.rolls.join('+')}]${flatBonus ? ' + ' + flatBonus : ''} = <span style="color:#f87171; font-size:1.12rem; font-weight:800;">${total} ${esc(dmgType)} Damage</span>!${saveHtml}<br><small style="color:#cbd5e1;">${rangeTxt ? esc(rangeTxt) + ' • ' : ''}${esc(descTxt)}</small>${nonCasterHint}`);
            };
            if (isManualDiceMode()) {
                const chargeNote = !isScroll && maxCharges > 0 ? `${remAfter}/${maxCharges} charges left` : (isScroll ? `Lvl ${spellLevel} Scroll consumed` : '');
                if (hasSpellAtk) {
                    logManualD20({
                        label: `${prefixIcon} ${spellName} (${sourceLabel})`,
                        mod: effAtk,
                        notes: [chargeNote, concFlag ? 'Concentration' : '', rangeTxt, descTxt].filter(Boolean).join(' • '),
                        suppressPendingFollowup: true,
                        hitLabel: `💥 Hit! Show Damage (${diceExpr}${flatBonus ? '+' + flatBonus : ''} ${dmgType})`,
                        onHit: () => logManualDamage({
                            label: `${spellName} Damage`,
                            diceParts: [{ expr: diceExpr, type: dmgType }],
                            flatMod: flatBonus,
                            dmgType,
                            notes: descTxt,
                            onDigitalRoll: () => runManualDigitalFallback(runDigitalDmgSpell)
                        }),
                        onCrit: () => logManualDamage({
                            label: `${spellName} Damage`,
                            diceParts: [{ expr: diceExpr, type: dmgType }],
                            flatMod: flatBonus,
                            dmgType,
                            isCrit: true,
                            notes: descTxt,
                            onDigitalRoll: () => runManualDigitalFallback(runDigitalDmgSpell)
                        }),
                        onDigitalRoll: () => runManualDigitalFallback(runDigitalDmgSpell)
                    });
                } else {
                    logManualSpell({
                        icon: prefixIcon,
                        title: `${spellName} (${sourceLabel})`,
                        subtitle: chargeNote,
                        saveText: saveLbl ? `Tell DM: DC ${effDc} ${saveLbl}` : '',
                        rangeText: rangeTxt,
                        conc: concFlag,
                        diceParts: [{ expr: diceExpr, type: dmgType }],
                        flatMod: flatBonus,
                        dmgType,
                        notes: descTxt,
                        onDigitalRoll: () => runManualDigitalFallback(runDigitalDmgSpell)
                    });
                }
                return;
            }
            runDigitalDmgSpell();
            return;
        }
        const saveHtml = saveLbl ? ` <span style="color:#fde68a; font-weight:700;">(DC ${effDc} ${esc(saveLbl)})</span>` : '';
        adapter.log(`${prefixIcon} <strong>Cast ${esc(spellName)}</strong> <em>(via ${esc(sourceLabel)})</em>${chgBadge}${concBadge}:${saveHtml} ${rangeTxt ? `<code>${esc(rangeTxt)}</code> — ` : ''}${esc(descTxt)}${nonCasterHint}`);
    }

    // =========================================================================
    // CONSUMABLE, SPELL SCROLL & MAGIC-ITEM POWER ENGINE (QUICK-BELT & BACKPACK)
    // =========================================================================
    function useConsumableByIndex(invIndex, subActionIdx = null) {
        const items = adapter.getItems();
        const raw = items[invIndex];
        if (!raw) return;
        const meta = getItemMeta(raw);
        const parsed = parseItem(raw);
        const hasMulti = Array.isArray(meta.multiActions) && meta.multiActions.length > 0;
        const effSubIdx = hasMulti ? (typeof subActionIdx === 'number' ? subActionIdx : 0) : null;
        const act = hasMulti ? meta.multiActions[effSubIdx] : meta.useAction;
        if (!act) return;

        const itemKey = normKey(raw);
        const pool = (hasMulti && meta.chargePool && meta.chargePool.max > 0) ? meta.chargePool : null;
        if (act.type === 'learnRecipe' && act.recipeId) {
            const rec = CRAFTING_RECIPES.find(r => r.id === act.recipeId);
            if (rec && isRecipeUnlocked(rec)) {
                adapter.log(`Already learned recipe: <strong>${esc(rec.name)}</strong> (${esc(rec.badge)}).`);
                return;
            }
            if (unlockRecipeById(act.recipeId)) {
                adapter.log(`Studied <strong>${esc(shortLabel(raw))}</strong> — unlocked <strong>${esc(rec ? rec.name : act.recipeId)}</strong> on your Crafting Workbench.`);
            }
            return;
        }

        // Helper for shared chargePool OR per-action charges (used by itemSpell, magicPower, bagOfTricks, deckOfIllusions)
        const consumeReusableCharges = () => {
            if (pool) {
                const cost = typeof act.cost === 'number' ? act.cost : 1;
                const rem = getItemRemainingCharges(itemKey, act, effSubIdx, pool);
                if (cost > 0 && rem < cost) {
                    adapter.log(`⚠️ <strong>${esc(shortLabel(raw))}</strong> only has <strong>${rem}/${pool.max} charges</strong> left (needs ${cost}) — take a ${pool.recharge === 'short' ? 'Short or Long' : 'Long'} Rest to recharge!`);
                    return { ok: false };
                }
                const remAfter = Math.max(0, rem - cost);
                if (cost > 0) setItemRemainingCharges(itemKey, remAfter, effSubIdx, true);
                return { ok: true, remAfter, maxCharges: pool.max, cost };
            }
            if (act.maxCharges > 0) {
                const rem = getItemRemainingCharges(itemKey, act, effSubIdx, null);
                if (rem <= 0) {
                    const recMsg = act.recharge === 'never' ? 'no charges remaining!' : `take a ${act.recharge === 'short' ? 'Short or Long' : 'Long'} Rest to recharge!`;
                    adapter.log(`⚠️ <strong>${esc(shortLabel(raw))}</strong> (${esc(act.label || 'Power')}) has <strong>0/${act.maxCharges} uses</strong> left — ${recMsg}`);
                    return { ok: false };
                }
                const remAfter = rem - 1;
                setItemRemainingCharges(itemKey, remAfter, effSubIdx, false);
                return { ok: true, remAfter, maxCharges: act.maxCharges, cost: 1 };
            }
            return { ok: true, remAfter: null, maxCharges: 0, cost: 0 };
        };

        if (act.type === 'bagOfTricks') {
            const c = consumeReusableCharges();
            if (!c.ok) return;
            const beasts = ['Weasel (AC 13, 1 HP)', 'Giant Rat (AC 12, 7 HP)', 'Badger (AC 10, 3 HP)', 'Boar (AC 11, 11 HP)', 'Panther (AC 12, 13 HP)', 'Giant Badger (AC 10, 13 HP)', 'Dire Wolf (AC 14, 37 HP, Pack Tactics!)', 'Giant Elk (AC 14, 42 HP, Charge!)'];
            if (act.actionCost && act.actionCost !== 'none') spendTurnAction(act.actionCost);
            const rollBagDigital = () => {
                const roll = Math.floor(Math.random() * 8);
                adapter.log(`🐾 <strong>${esc(shortLabel(raw))}</strong> <span style="color:#d8b4fe;">(${c.remAfter}/${c.maxCharges} left)</span>: Tossed fuzzy ball ➔ d8[<strong>${roll + 1}</strong>] summoned a loyal <strong style="color:#6ee7b7;">${esc(beasts[roll])}</strong> until dawn!`);
            };
            if (isManualDiceMode()) {
                logManualSpell({
                    icon: '🐾',
                    title: `${shortLabel(raw)} (${c.remAfter}/${c.maxCharges} left)`,
                    diceParts: [{ expr: '1d8', type: 'Summon Table' }],
                    notes: beasts.map((b, idx) => `${idx + 1}: ${b.split(' (')[0]}`).join(' • '),
                    onDigitalRoll: rollBagDigital
                });
            } else {
                rollBagDigital();
            }
            applyEquipmentToSheet(true);
            return;
        }

        if (act.type === 'deckOfIllusions') {
            const c = consumeReusableCharges();
            if (!c.ok) return;
            const cards = ['Red Dragon', 'Knight & Four Guards', 'Succubus / Incubus', 'Druid', 'Cloud Giant', 'Ettin', 'Bugbear', 'Goblin', 'Beholder', 'Archmage & Apprentice', 'Night Hag', 'Assassin', 'Fire Giant', 'Ogre Mage', 'Gnoll', 'Kobold', 'Lich', 'Priest & Two Acolytes', 'Medusa', 'Veteran', 'Frost Giant', 'Troll', 'Hobgoblin', 'Iron Golem', 'Bandit Captain', 'Erinyes', 'Berserker', 'Hill Giant', 'Ogre', 'Orc', 'Illusion of Yourself!'];
            const pick = cards[Math.floor(Math.random() * cards.length)];
            if (act.actionCost && act.actionCost !== 'none') spendTurnAction(act.actionCost);
            adapter.log(`🃏 <strong>${esc(shortLabel(raw))}</strong> <span style="color:#d8b4fe;">(${c.remAfter}/${c.maxCharges} cards left)</span>: Conjured a lifelike moving illusion of <strong style="color:#fde68a;">${esc(pick)}</strong> up to 30 ft away!`);
            applyEquipmentToSheet(true);
            return;
        }

        if (act.type === 'itemSpell') {
            const c = consumeReusableCharges();
            if (!c.ok) return;
            executeSpellEffectLog(shortLabel(raw), act, false, c.remAfter, c.maxCharges || 0);
            applyEquipmentToSheet(true);
            return;
        }

        if (act.type === 'magicPower' || act.keepItem || hasMulti) {
            const c = consumeReusableCharges();
            if (!c.ok) return;
            const chgTag = c.maxCharges > 0
                ? ` <span style="color:#d8b4fe; font-size:0.76rem; font-weight:700;">(${c.remAfter}/${c.maxCharges} ${pool ? 'charges' : 'uses'} left)</span>`
                : (act.charges ? ` <span style="color:#d8b4fe; font-size:0.76rem;">(${esc(act.charges)})</span>` : '');
            if (act.actionCost && act.actionCost !== 'none') spendTurnAction(act.actionCost);
            adapter.log(`✨ <strong>${esc(act.label || shortLabel(raw))}</strong> <em>(${esc(shortLabel(raw))})</em>:${chgTag} ${esc(act.effect || act.label || 'Magic ability triggered!')}`);
            applyEquipmentToSheet(true);
            return;
        }

        // Deduct 1 from inventory (Scrolls, Potions, Food, Bombs)
        const itemDisplayName = shortLabel(raw);
        const newQty = parsed.qty - 1;
        if (newQty <= 0) items.splice(invIndex, 1);
        else items[invIndex] = `${parsed.emoji}${newQty > 1 ? newQty + 'x ' : ''}${parsed.name}`.trim();
        adapter.saveItems(items);
        if (act.type === 'spellScroll') {
            executeSpellEffectLog(itemDisplayName, act, true, 0, 0);
            applyEquipmentToSheet(true);
            return;
        }
        if (act.type === 'heal') {
            spendTurnAction(act.actionCost || 'bonus');
            const dCnt = parseInt(act.dice) || 0;
            const dSides = act.sides || 4;
            const runHealDigital = () => {
                let rolls = [], sum = 0;
                for (let i = 0; i < dCnt; i++) {
                    const r = Math.floor(Math.random() * dSides) + 1;
                    rolls.push(r); sum += r;
                }
                const total = sum + (act.bonus || 0);
                const res = adapter.healHP(total, false);
                const capNote = (res && typeof res.healed === 'number' && res.healed < total)
                    ? ` <small style="color:#94a3b8;">(+${res.healed} restored, capped at Max HP — no Temp HP)</small>`
                    : '';
                const extraTxt = act.extraNote ? `<br><small style="color:#fde68a;">✨ ${esc(act.extraNote)}</small>` : '';
                const rollExpr = dCnt > 0 ? `[${rolls.join('+')}]${act.bonus ? ' + ' + act.bonus : ''} = ` : '';
                adapter.log(`💚 <strong>${esc(act.verb || 'Used')} ${esc(itemDisplayName)}:</strong> ${rollExpr}<span style="color:#4ade80; font-size:1.08rem; font-weight:800;">+${total} HP</span>${capNote}${extraTxt}`);
            };
            if (isManualDiceMode() && dCnt > 0) {
                logManualHeal({
                    label: `💚 ${act.verb || 'Used'} ${itemDisplayName} (Consumed)`,
                    diceParts: [{ expr: `${dCnt}d${dSides}`, type: 'Heal' }],
                    flatMod: act.bonus || 0,
                    healMode: false,
                    extraNote: act.extraNote || '',
                    onDigitalRoll: runHealDigital
                });
            } else {
                runHealDigital();
            }
        } else if (act.type === 'tempHp') {
            spendTurnAction(act.actionCost || 'bonus');
            const dCnt = parseInt(act.dice) || 0;
            const dSides = act.sides || 4;
            const runTempDigital = () => {
                let rolls = [], sum = 0;
                for (let i = 0; i < dCnt; i++) {
                    const r = Math.floor(Math.random() * dSides) + 1;
                    rolls.push(r); sum += r;
                }
                const total = sum + (act.bonus || 0);
                const res = adapter.healHP(total, 'temp');
                const durTxt = act.duration ? ` (${esc(act.duration)})` : '';
                const keptTxt = (res && res.keptExisting)
                    ? ` <small style="color:#94a3b8;">(kept higher existing +${res.prevTemp} Temp HP — 5e non-stacking)</small>`
                    : '';
                const extraTxt = act.extraNote ? `<br><small style="color:#fde68a;">✨ ${esc(act.extraNote)}</small>` : '';
                const rollExpr = dCnt > 0 ? `[${rolls.join('+')}]${act.bonus ? ' + ' + act.bonus : ''} = ` : '';
                adapter.log(`🛡️ <strong>${esc(act.verb || 'Drank')} ${esc(itemDisplayName)}:</strong> ${rollExpr}<span style="color:#38bdf8; font-size:1.08rem; font-weight:800;">+${total} Temp HP</span>${durTxt}!${keptTxt}${extraTxt}`);
            };
            if (isManualDiceMode() && dCnt > 0) {
                logManualHeal({
                    label: `🛡️ ${act.verb || 'Drank'} ${itemDisplayName} (Consumed)`,
                    diceParts: [{ expr: `${dCnt}d${dSides}`, type: 'Temp HP' }],
                    flatMod: act.bonus || 0,
                    healMode: 'temp',
                    notes: act.duration ? `Duration: ${act.duration} (5e non-stacking)` : '5e Temp HP does not stack.',
                    extraNote: act.extraNote || '',
                    onDigitalRoll: runTempDigital
                });
            } else {
                runTempDigital();
            }
        } else if (act.type === 'overheal') {
            spendTurnAction(act.actionCost || 'bonus');
            const dCnt = parseInt(act.dice) || 0;
            const dSides = act.sides || 4;
            const runOverhealDigital = () => {
                let rolls = [], sum = 0;
                for (let i = 0; i < dCnt; i++) {
                    const r = Math.floor(Math.random() * dSides) + 1;
                    rolls.push(r); sum += r;
                }
                const total = sum + (act.bonus || 0);
                const res = adapter.healHP(total, 'overheal');
                const durTxt = act.duration ? ` for ${esc(act.duration)}` : '';
                let detailTxt = `<span style="color:#4ade80; font-size:1.08rem; font-weight:800;">+${total} HP</span> restored!`;
                if (res && typeof res.overflowTemp === 'number' && res.overflowTemp > 0) {
                    const tempPart = res.keptExisting
                        ? `<span style="color:#94a3b8;">${res.overflowTemp} excess (kept higher +${res.prevTemp} Temp HP)</span>`
                        : `<span style="color:#38bdf8; font-weight:800;">+${res.overflowTemp} Temp HP</span>${durTxt}`;
                    detailTxt = res.healed > 0
                        ? `<span style="color:#4ade80; font-weight:800;">+${res.healed} HP</span> + Overheal ➔ ${tempPart}!`
                        : `Full HP — Overheal ➔ ${tempPart}!`;
                }
                const extraTxt = act.extraNote ? `<br><small style="color:#fde68a;">✨ ${esc(act.extraNote)}</small>` : '';
                const rollExpr = dCnt > 0 ? `[${rolls.join('+')}]${act.bonus ? ' + ' + act.bonus : ''} (${total})` : `(${total})`;
                adapter.log(`✨ <strong>${esc(act.verb || 'Used')} ${esc(itemDisplayName)}:</strong> ${rollExpr} ➔ ${detailTxt}${extraTxt}`);
            };
            if (isManualDiceMode() && dCnt > 0) {
                logManualHeal({
                    label: `✨ ${act.verb || 'Used'} ${itemDisplayName} (Consumed)`,
                    diceParts: [{ expr: `${dCnt}d${dSides}`, type: 'Overheal' }],
                    flatMod: act.bonus || 0,
                    healMode: 'overheal',
                    notes: act.duration ? `Excess above Max HP converts into Temp HP (${act.duration}).` : 'Excess above Max HP converts into Temp HP.',
                    extraNote: act.extraNote || '',
                    onDigitalRoll: runOverhealDigital
                });
            } else {
                runOverhealDigital();
            }
        } else if (act.type === 'customBomb') {
            spendTurnAction(act.actionCost || 'action');
            const dCnt = Math.max(1, parseInt(act.dice) || 2);
            const dSides = Math.max(2, parseInt(act.sides) || 6);
            const rngTag = act.range ? ` (${act.range}${act.aoe ? ', ' + act.aoe : ''})` : '';
            const runBombDigital = () => {
                let rolls = [], sum = 0;
                for (let i = 0; i < dCnt; i++) {
                    const r = Math.floor(Math.random() * dSides) + 1;
                    rolls.push(r); sum += r;
                }
                const total = sum + (act.bonus || 0);
                const saveTxt = act.saveNote ? ` <small style="color:#fde68a;">(${esc(act.saveNote)})</small>` : '';
                adapter.log(`💣 <strong>${esc(act.verb || 'Threw')} ${esc(itemDisplayName)}${esc(rngTag)}:</strong> ${dCnt}d${dSides}[${rolls.join('+')}]${act.bonus ? ' + ' + act.bonus : ''} = <span style="color:#fb923c; font-size:1.1rem; font-weight:800;">${total} ${esc(act.dmgType || 'Fire')} Damage</span>!${saveTxt}`);
            };
            if (isManualDiceMode()) {
                logManualDamage({
                    label: `💣 ${act.verb || 'Threw'} ${itemDisplayName}${rngTag}`,
                    diceParts: [{ expr: `${dCnt}d${dSides}`, type: act.dmgType || 'Fire' }],
                    flatMod: act.bonus || 0,
                    dmgType: act.dmgType || 'Fire',
                    notes: act.saveNote || 'Item consumed from Backpack.',
                    onDigitalRoll: runBombDigital
                });
            } else {
                runBombDigital();
            }
        } else if (act.type === 'flavor') {
            const icon = act.verb === 'Drank' ? '🍷' : '🍽️';
            adapter.log(`${icon} <strong>${esc(act.verb || 'Used')} ${esc(itemDisplayName)}:</strong> ${esc(act.effect || 'Consumed from Backpack.')}`);
        } else if (act.type === 'holyWater') {
            spendTurnAction('action');
            const runHolyDigital = () => {
                const d1 = Math.floor(Math.random() * 6) + 1;
                const d2 = Math.floor(Math.random() * 6) + 1;
                adapter.log(`💧 <strong>Splashed ${esc(itemDisplayName)}:</strong> 2d6[${d1}+${d2}] = <span style="color:#fde68a; font-size:1.08rem; font-weight:800;">${d1 + d2} Radiant Damage</span> to Undead/Fiends — <strong>VAMPIRE REGEN HALTED FOR 1 ROUND!</strong>`);
            };
            if (isManualDiceMode()) {
                logManualDamage({
                    label: `💧 Splashed ${itemDisplayName} (Consumed)`,
                    diceParts: [{ expr: '2d6', type: 'Radiant' }],
                    dmgType: 'Radiant (Undead/Fiends)',
                    notes: 'VAMPIRE REGENERATION HALTED FOR 1 ROUND!',
                    onDigitalRoll: runHolyDigital
                });
            } else {
                runHolyDigital();
            }
        } else if (act.type === 'dreamPastry') {
            spendTurnAction('bonus');
            const runPastryDigital = () => {
                const d6 = Math.floor(Math.random() * 6) + 1;
                adapter.healHP(d6, true);
                adapter.log(`🥧 <strong>Ate Morgantha's Dream Pastry:</strong> Gained <span style="color:#38bdf8; font-size:1.08rem; font-weight:800;">+${d6} Temp HP</span> &amp; cured 1 Exhaustion! <small style="color:#f87171;">(⚠️ 8-hr blissful dream trance — DC 13 CON Save at dawn!)</small>`);
            };
            if (isManualDiceMode()) {
                logManualHeal({
                    label: `🥧 Ate Morgantha's Dream Pastry (Consumed)`,
                    diceParts: [{ expr: '1d6', type: 'Temp HP' }],
                    healMode: 'temp',
                    notes: 'Cures 1 Exhaustion! ⚠️ 8-hr blissful dream trance — DC 13 CON Save at dawn!',
                    onDigitalRoll: runPastryDigital
                });
            } else {
                runPastryDigital();
            }
        } else if (act.type === 'alchemistsFire') {
            spendTurnAction('action');
            const runAlchDigital = () => {
                const d4 = Math.floor(Math.random() * 4) + 1;
                adapter.log(`🔥 <strong>Threw ${esc(itemDisplayName)} (20 ft):</strong> Target takes <span style="color:#fb923c; font-size:1.08rem; font-weight:800;">${d4} Fire Damage</span> at the start of each of its turns until doused (<code>DC 10 DEX Check</code>)!`);
            };
            if (isManualDiceMode()) {
                logManualDamage({
                    label: `🔥 Threw ${itemDisplayName} (20 ft • Consumed)`,
                    diceParts: [{ expr: '1d4', type: 'Fire / Turn' }],
                    dmgType: 'Fire (Recurring)',
                    notes: 'Target takes 1d4 Fire at start of each turn until doused (DC 10 DEX Check).',
                    onDigitalRoll: runAlchDigital
                });
            } else {
                runAlchDigital();
            }
        } else if (act.type === 'phosphorBomb') {
            spendTurnAction('action');
            const runPhosDigital = () => {
                const d1 = Math.floor(Math.random() * 6) + 1;
                const d2 = Math.floor(Math.random() * 6) + 1;
                adapter.log(`💣 <strong>Threw ${esc(itemDisplayName)} (30 ft, 10-ft radius):</strong> 2d6[${d1}+${d2}] = <span style="color:#fde68a; font-size:1.08rem; font-weight:800;">${d1 + d2} Fire/Radiant Damage</span> + <strong>Blinded 1 turn</strong> (<code>DC 13 DEX/CON Save</code>; lights up blood-mist &amp; invisible foes!).`);
            };
            if (isManualDiceMode()) {
                logManualDamage({
                    label: `💣 Threw ${itemDisplayName} (30 ft, 10-ft radius)`,
                    diceParts: [{ expr: '2d6', type: 'Fire/Radiant' }],
                    dmgType: 'Fire/Radiant',
                    notes: 'DC 13 DEX/CON Save — Blinded 1 turn & lights up blood-mist / invisible foes!',
                    onDigitalRoll: runPhosDigital
                });
            } else {
                runPhosDigital();
            }
        } else if (act.type === 'utilityLog') {
            if (act.actionCost && act.actionCost !== 'none') spendTurnAction(act.actionCost);
            adapter.log(`✨ <strong>${esc(act.verb || 'Used')} ${esc(itemDisplayName)}:</strong> ${esc(act.effect || act.label)}`);
        }
        applyEquipmentToSheet(true);
    }

    // =========================================================================
    // UNIFIED CRAFTING ENGINE
    // =========================================================================
    const CRAFT_TAG_KEYWORDS = {
        medicinal_herb: ['medicinal herb', 'healing herb', 'comfrey', 'silver-leaf'],
        spring_water:   ['spring water', 'glacier melt', 'pure water'],
        silver_dust:    ['silver dust', 'silver filings', 'silver shavings', 'powdered silver', 'silver-veined quartz'],
        wolfbane:       ['wolfbane', 'wolfsbane'],
        sulfur:         ['sulfur', 'brimstone', 'black powder'],
        pitch_oil:      ['pine pitch', 'pitch oil', 'lamp oil', 'pine resin', 'tar oil'],
        pelt_canvas:    ['dire-pelt', 'treated pelt', 'waxed canvas', 'wolf pelt', 'bear pelt', 'beast pelt', 'thick hide', 'tent canvas', 'stagecoach tarp', 'heavy pelt'],
        catalyst:       ['alchemical catalyst', 'alembic salt'],
        moonpetal:      ['moonpetal'],
        heart_core:     ['heart of sorrow', 'heartstone'],
        ghost_cap:      ['ghost-cap', 'ghost cap', 'forest mushroom'],
        grave_salt:     ['grave-salt', 'grave salt'],
        spider_silk:    ['spider silk', 'silk gland'],
        cold_iron:      ['cold-iron', 'cold iron'],
        wolf_fang:      ['wolf fang', 'dire wolf fang', 'beast fang'],
        silver_scrap:   ['silver cutlery', 'silverware', 'silver-veined quartz', 'silver scrap', 'silver censer']
    };

    function inferCraftTagsForKeyword(keyword) {
        const kwList = (Array.isArray(keyword) ? keyword : [keyword]).map(k => String(k || '').toLowerCase()).filter(Boolean);
        const tags = [];
        Object.entries(CRAFT_TAG_KEYWORDS).forEach(([tag, syns]) => {
            if (kwList.some(k => syns.some(s => s.includes(k) || k.includes(s)))) {
                tags.push(tag);
            }
        });
        return { kwList, tags };
    }

    function matchesIngredient(itemName, keyword) {
        const meta = getItemMeta(itemName);
        if (meta && meta.useAction && meta.useAction.type === 'learnRecipe') return false;
        const { kwList, tags } = inferCraftTagsForKeyword(keyword);
        if (meta && meta.craftAs && tags.includes(meta.craftAs)) return true;
        const low = String(itemName || '').toLowerCase();
        if (kwList.some(k => low.includes(k))) return true;
        return tags.some(t => (CRAFT_TAG_KEYWORDS[t] || []).some(syn => low.includes(syn)));
    }

    function countIngredientQty(keyword) {
        return adapter.getItems().reduce((sum, raw) => {
            const p = parseItem(raw);
            return matchesIngredient(p.name, keyword) ? sum + p.qty : sum;
        }, 0);
    }

    function countReadyRecipes() {
        return CRAFTING_RECIPES.filter(r => isRecipeUnlocked(r) && r.ingredients.every(ing => countIngredientQty(ing.keyword) >= ing.qty)).length;
    }

    function craftRecipe(recipeId) {
        const recipe = CRAFTING_RECIPES.find(r => r.id === recipeId);
        if (!recipe || !isRecipeUnlocked(recipe)) return;
        for (const ing of recipe.ingredients) {
            if (countIngredientQty(ing.keyword) < ing.qty) {
                adapter.log(`⚠️ <strong>Not enough ${esc(ing.label)}</strong> to craft ${esc(recipe.name)}!`);
                return;
            }
        }
        let items = adapter.getItems();
        for (const ing of recipe.ingredients) {
            let need = ing.qty;
            for (let i = items.length - 1; i >= 0 && need > 0; i--) {
                const p = parseItem(items[i]);
                if (matchesIngredient(p.name, ing.keyword)) {
                    if (p.qty <= need) {
                        need -= p.qty;
                        items.splice(i, 1);
                    } else {
                        const rem = p.qty - need;
                        items[i] = `${p.emoji}${rem > 1 ? rem + 'x ' : ''}${p.name}`.trim();
                        need = 0;
                    }
                }
            }
        }
        addRawItemToList(items, recipe.outputRaw, 1);
        adapter.saveItems(items);
        adapter.log(`⚗️ <strong>Crafted ${esc(recipe.name)} (${recipe.badge})!</strong> Added to your Backpack &amp; Quick-Belt.`);
        applyEquipmentToSheet(true);
        renderCraftModal();
    }

    function addRawItemToList(items, rawStr, addQty = 1) {
        const incoming = parseItem(rawStr);
        const incKey = incoming.name.toLowerCase().trim();
        const batchCount = incoming.hasQty ? (incoming.qty * Math.max(1, addQty)) : Math.max(1, addQty);
        const existingIdx = items.findIndex(r => parseItem(r).name.toLowerCase().trim() === incKey);
        if (existingIdx !== -1) {
            const ex = parseItem(items[existingIdx]);
            const total = ex.qty + batchCount;
            items[existingIdx] = `${ex.emoji || incoming.emoji}${total > 1 ? total + 'x ' : ''}${ex.name}`.trim();
        } else if (batchCount > 1) {
            items.unshift(`${incoming.emoji}${batchCount}x ${incoming.name}`.trim());
        } else {
            items.unshift(`${incoming.emoji}${incoming.name}`.trim());
        }
    }

    // =========================================================================
    // 🔥 FIREBASE REALTIME DATABASE / FIRESTORE LIVE TRANSFERS + OFFLINE CODES
    // =========================================================================
    function getEffectiveFirebaseConfig() {
        const base = window.COS_FIREBASE_CONFIG || null;
        if (base && base.apiKey && base.projectId) return base;
        try {
            const override = localStorage.getItem('cos_firebase_override_v1');
            if (override) {
                const parsed = JSON.parse(override);
                if (parsed && parsed.apiKey && parsed.projectId) return parsed;
            }
        } catch (e) {}
        return base;
    }

    function initFirebaseSync() {
        const cfg = getEffectiveFirebaseConfig();
        if (!cfg || !cfg.apiKey || !cfg.projectId || typeof window.firebase === 'undefined') {
            firebaseReady = false;
            return;
        }
        try {
            if (!window.firebase.apps.length) {
                window.firebase.initializeApp(cfg);
            }
            if (cfg.databaseURL && typeof window.firebase.database === 'function') {
                rtdb = window.firebase.database();
                firebaseReady = true;
            } else if (typeof window.firebase.firestore === 'function') {
                firestoreDb = window.firebase.firestore();
                firebaseReady = true;
            } else {
                firebaseReady = false;
                return;
            }
            startTransferListeners();
        } catch (err) {
            console.warn('[COS_RPG] Firebase init skipped:', err);
            firebaseReady = false;
        }
    }

    function transfersRtdbRef() {
        const room = window.COS_CAMPAIGN_ROOM || 'curse_of_strahd_main';
        return rtdb.ref(`campaigns/${room}/transfers`);
    }

    function campaignRtdbRef(subPath) {
        const room = window.COS_CAMPAIGN_ROOM || 'curse_of_strahd_main';
        return rtdb.ref(`campaigns/${room}/${subPath}`);
    }

    const HERO_CLIENT_ID = 'tab_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
    let cloudBootHydrated = false;
    let isApplyingRemoteHeroState = false;
    let lastAppliedCloudTs = 0;
    let unsubHeroStateRef = null;
    let unsubHeroStateHandler = null;
    let heroSyncTimer = null;
    let lastSyncedFingerprint = '';
    let isCapturingExports = false;

    function getLocalUpdatedAtKey() {
        return `cos_local_updated_at_${adapter ? adapter.heroId : 'hero'}_v1`;
    }

    function getLocalUpdatedAt() {
        try {
            const raw = localStorage.getItem(getLocalUpdatedAtKey());
            const n = Number(raw || 0);
            return (Number.isFinite(n) && n > 0) ? n : 0;
        } catch (e) {
            return 0;
        }
    }

    function setLocalUpdatedAt(ts) {
        const n = Number(ts || 0);
        if (!Number.isFinite(n) || n <= 0) return;
        try {
            localStorage.setItem(getLocalUpdatedAtKey(), String(n));
        } catch (e) {}
    }

    function getAppliedBaselineTsKey() {
        return `cos_applied_baseline_ts_${adapter ? adapter.heroId : 'hero'}_v1`;
    }

    function getAppliedBaselineTs() {
        try {
            const raw = localStorage.getItem(getAppliedBaselineTsKey());
            const n = Number(raw || 0);
            return (Number.isFinite(n) && n > 0) ? n : 0;
        } catch (e) {
            return 0;
        }
    }

    function setAppliedBaselineTs(ts) {
        const n = Number(ts || 0);
        if (!Number.isFinite(n) || n <= 0) return;
        try {
            localStorage.setItem(getAppliedBaselineTsKey(), String(n));
        } catch (e) {}
    }

    function applyAutoBaselineUpgradeOnBoot() {
        if (!adapter) return false;
        const bakedTs = Number(adapter.baselineTimestamp || 0);
        if (!bakedTs) return false;

        const appliedTs = getAppliedBaselineTs();
        if (appliedTs >= bakedTs) return false;

        const localTs = getLocalUpdatedAt();
        let cpSyncedAt = 0;
        try {
            const rawCp = localStorage.getItem(getCheckpointBackupKey());
            if (rawCp) cpSyncedAt = Number(JSON.parse(rawCp)?.syncedAt || 0);
        } catch (e) {}

        // If this browser already saved live state or a checkpoint at/after the current HTML baseline, keep it!
        if (localTs >= bakedTs || cpSyncedAt >= bakedTs) {
            setAppliedBaselineTs(bakedTs);
            return false;
        }

        // Check whether this browser actually holds stale prior-session localStorage (vs a brand-new device)
        let hadPriorSession = false;
        try {
            hadPriorSession = Boolean(
                appliedTs > 0 ||
                localTs > 0 ||
                cpSyncedAt > 0 ||
                localStorage.getItem(getEquipStorageKey()) !== null ||
                localStorage.getItem(getHudStorageKey()) !== null ||
                localStorage.getItem(getUnifiedPresetsKey()) !== null ||
                localStorage.getItem(getAmmoStorageKey()) !== null ||
                localStorage.getItem(getWeaponModsStorageKey()) !== null ||
                localStorage.getItem(getWeaponCoatingStorageKey()) !== null
            );
        } catch (e) {}

        setAppliedBaselineTs(bakedTs);
        if (!hadPriorSession) return false;

        // Clear stale previous-session gameplay localStorage so a plain Refresh loads the new HTML baseline cleanly
        // (while preserving strictly device-local UI preferences: layout, tablet orientation, theme, Real Dice Mode, tabs!)
        const origLog = window.logRoll;
        try {
            window.logRoll = () => {};
            // Remove stale RPG engine keys FIRST so subsequent default-gear/item resets always hydrate clean baseline defaults
            [
                getCheckpointBackupKey(),
                getEquipStorageKey(),
                getCustomGearKey(),
                getCustomPresetsKey(),
                getUnifiedPresetsKey(),
                getLocalDmOverrideKey(),
                getAmmoStorageKey(),
                getWeaponModsStorageKey(),
                getWeaponCoatingStorageKey(),
                getAwakenedWeaponsStorageKey(),
                getLocalUpdatedAtKey()
            ].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });

            try { if (typeof window.resetGoldPurse === 'function') window.resetGoldPurse(); } catch (e) {}
            try { if (typeof window.clearGoldHistory === 'function') window.clearGoldHistory(); } catch (e) {}
            try {
                const defNotes = getDefaultNotesList();
                if (defNotes.length > 0 && typeof saveNotesSafe === 'function') {
                    saveNotesSafe(JSON.parse(JSON.stringify(defNotes)));
                }
            } catch (e) {}
            try { if (typeof adapter.resetItems === 'function') adapter.resetItems(); } catch (e) {}

            loadHudState();
            hudState = {
                conc: null,
                statuses: [],
                deathSaves: { succ: 0, fail: 0 },
                turn: { action: true, bonus: true, reaction: true, move: true },
                advLocked: false,
                rightTab: normalizeRightTabId(hudState.rightTab),
                mobileTab: normalizeMobileTabId(hudState.mobileTab),
                tabPrefV3: true,
                skillsTrainedOnly: Boolean(hudState.skillsTrainedOnly),
                showPartyHud: Boolean(hudState.showPartyHud)
            };
            saveHudState();
            lastAppliedPresetId = null;
            presetEditor = null;
        } catch (e) {
            console.warn('[COS_RPG] Auto-baseline boot upgrade error:', e);
        } finally {
            if (origLog) window.logRoll = origLog;
        }
        return true;
    }

    function normalizeFpValue(v) {
        if (v === undefined || v === null) return null;
        if (Array.isArray(v)) {
            const arr = v.map(normalizeFpValue).filter(x => x !== null);
            return arr.length > 0 ? arr : null;
        }
        if (typeof v === 'object') {
            const out = {};
            const keys = Object.keys(v).sort();
            for (let i = 0; i < keys.length; i++) {
                const k = keys[i];
                const nv = normalizeFpValue(v[k]);
                if (nv !== null) out[k] = nv;
            }
            return Object.keys(out).length > 0 ? out : null;
        }
        return v;
    }

    function computeHeroSyncFingerprint(snap) {
        if (!snap || typeof snap !== 'object') return '';
        return JSON.stringify(normalizeFpValue({
            hp: snap.hpDisplay || '',
            ac: snap.acDisplay || '',
            gp: Number(snap.gp || 0),
            sp: Number(snap.sp || 0),
            pr: snap.preset || '',
            eq: snap.equippedSlots,
            em: snap.equippedMap,
            cg: snap.customGearMap,
            up: snap.rawUnifiedPresets,
            it: snap.items,
            nt: snap.notes,
            ss: snap.sheetState,
            wa: snap.weaponAmmo,
            am: snap.ammoState,
            wm: snap.weaponMods,
            wc: snap.weaponCoatings,
            aw: snap.awakenedWeapons,
            ov: Boolean(snap.dmOverrideActive),
            cn: snap.concentration || null,
            st: snap.conditions,
            ds: snap.deathSaves,
            ri: snap.rolledInit ? snap.rolledInit.rolledAt : 0,
            rs: snap.resourcesSummary || ''
        }));
    }

    function captureNativeExportStrings() {
        let sheetStr = '', notesStr = '';
        if (isCapturingExports || typeof navigator === 'undefined' || !navigator.clipboard) return { sheetStr, notesStr };
        isCapturingExports = true;
        const origWrite = navigator.clipboard.writeText;
        const origLog = window.logRoll;
        const origPrompt = window.prompt;
        try {
            window.logRoll = () => {};
            window.prompt = () => null;
            navigator.clipboard.writeText = (txt) => {
                const s = String(txt || '');
                if (s.includes('Notes Export')) notesStr = s;
                else if (s) sheetStr = s;
                return { then: () => ({ catch: () => {} }), catch: () => {} };
            };
            if (typeof window.__origExportSheetState === 'function') window.__origExportSheetState();
            else if (typeof window.exportSheetState === 'function') window.exportSheetState();
            if (typeof window.__origExportPlayerNotes === 'function') window.__origExportPlayerNotes();
            else if (typeof window.exportPlayerNotes === 'function') window.exportPlayerNotes();
        } catch (e) {} finally {
            navigator.clipboard.writeText = origWrite;
            if (origLog) window.logRoll = origLog;
            if (origPrompt) window.prompt = origPrompt;
            isCapturingExports = false;
        }
        return { sheetStr, notesStr };
    }

    function extractResourcesSummary(sheetExportStr) {
        if (!sheetExportStr) return '';
        const parts = sheetExportStr.split('|').map(s => s.trim());
        const keep = parts.filter(p =>
            /^(Sorcery Points|Tides of Chaos|Fierna Charm|Slots|Last Surge|Help|Superiority Dice|Second Wind|Action Surge|Heroic Inspiration|Stance|Lament|Revolvers|Spell Slots|Favored Enemy|Hunter's Sense|Whispering Grave|Active):/i.test(p)
        );
        return keep.join(' • ');
    }

    function buildHeroSnapshot() {
        const bonuses = getGearBonuses();
        const eq = bonuses.equippedMap || {};
        const activeSlots = getActiveSlots();
        const equippedLabels = {};
        activeSlots.forEach(s => {
            if (!eq[s.id]) return;
            const raw = findInventoryRawByKey(eq[s.id]);
            if (raw) {
                equippedLabels[s.label] = shortLabel(raw) + (s.id === 'mainHand' && bonuses.mainHand2H ? ' (2H)' : '');
            }
        });
        const wallet = adapter.getGold ? adapter.getGold() : { gp: 0, sp: 0 };
        const hpTxt = (document.getElementById('hp-disp')?.innerText || document.getElementById('cur-hp')?.innerText || '').replace(/\s+/g, ' ').trim();
        const acTxt = (document.getElementById('ac-disp')?.innerText || '').replace(/\s+/g, ' ').trim();
        let curHp = 10, maxHp = 10, tempHp = 0;
        const hpMatch = hpTxt.match(/(\d+)\s*(?:\(\+(\d+)T?\))?\s*\/\s*(\d+)/i);
        if (hpMatch) {
            curHp = parseInt(hpMatch[1]) || 0;
            tempHp = parseInt(hpMatch[2]) || 0;
            maxHp = parseInt(hpMatch[3]) || 10;
        }
        const activePreset = getActivePresetInfo(eq);
        const notesList = typeof window.getStoredNotes === 'function' ? window.getStoredNotes() : [];
        const { sheetStr, notesStr } = captureNativeExportStrings();
        const resSummary = extractResourcesSummary(sheetStr);
        let rawUnifiedPresets = null;
        try {
            const pRaw = localStorage.getItem(getUnifiedPresetsKey());
            if (pRaw) rawUnifiedPresets = JSON.parse(pRaw);
        } catch (e) {}

        return {
            heroId: adapter.heroId,
            heroName: adapter.heroName,
            heroEmoji: adapter.heroEmoji || '🛡️',
            hpDisplay: hpTxt,
            curHp,
            maxHp,
            tempHp,
            acDisplay: acTxt,
            gp: wallet.gp || 0,
            sp: wallet.sp || 0,
            preset: activePreset.label + (activePreset.isCustom ? ' [Custom]' : ''),
            equippedSlots: equippedLabels,
            equippedMap: getEquippedState(),
            customGearMap: getCustomGearMap(),
            rawUnifiedPresets,
            sheetState: (typeof adapter.captureSheetState === 'function') ? adapter.captureSheetState() : null,
            customPresets: getCustomPresets().map(cp => ({ label: cp.label, slotLabels: cp.slotLabels || {} })),
            items: adapter.getItems(),
            notes: notesList,
            weaponAmmo: getWeaponAmmoStore().weapons,
            ammoState: getAmmoState(),
            weaponMods: getWeaponModsStore().mods,
            weaponCoatings: getWeaponCoatingStore().coatings,
            awakenedWeapons: getAwakenedWeaponsMap(),
            dmOverrideActive: isDmOverrideActive(),
            concentration: hudState.conc || null,
            conditions: Array.isArray(hudState.statuses) ? [...hudState.statuses] : [],
            deathSaves: hudState.deathSaves ? { ...hudState.deathSaves } : { succ: 0, fail: 0 },
            showPartyHud: Boolean(hudState.showPartyHud),
            diceMode: manualDiceMode ? 'manual' : 'digital',
            rolledInit: latestRolledInit ? { ...latestRolledInit } : null,
            resourcesSummary: resSummary,
            sheetExportStr: sheetStr,
            notesExportStr: notesStr,
            clientId: HERO_CLIENT_ID,
            updatedAt: Date.now()
        };
    }

    function syncHeroStateToFirebase(forceNow = false) {
        if (!firebaseReady || !rtdb || !adapter || !cloudBootHydrated || isApplyingRemoteHeroState) return;
        if (heroSyncTimer) clearTimeout(heroSyncTimer);
        heroSyncTimer = setTimeout(() => {
            heroSyncTimer = null;
            if (!firebaseReady || !rtdb || !adapter || !cloudBootHydrated || isApplyingRemoteHeroState) return;
            try {
                const snap = buildHeroSnapshot();
                const fp = computeHeroSyncFingerprint(snap);
                if (!forceNow && fp === lastSyncedFingerprint) return;
                const writeTs = Math.max(Date.now(), lastAppliedCloudTs + 1, getLocalUpdatedAt() + 1);
                snap.updatedAt = writeTs;
                lastSyncedFingerprint = fp;
                lastAppliedCloudTs = Math.max(lastAppliedCloudTs, writeTs);
                setLocalUpdatedAt(writeTs);
                campaignRtdbRef(`heroes/${adapter.heroId}/state`).set(snap).catch(() => {});
            } catch (e) {}
        }, forceNow ? 20 : 140);
    }

    function pushSyncedCheckpoint(silentToast = false, opts = {}) {
        if (!adapter) return;
        const snap = buildHeroSnapshot();
        const writeTs = Math.max(Date.now(), lastAppliedCloudTs + 1, getLocalUpdatedAt() + 1);
        snap.updatedAt = writeTs;
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const checkpointPayload = {
            ...snap,
            syncedAt: writeTs,
            syncedTimeStr: timeStr,
            syncedBy: (opts && opts.syncedBy) ? String(opts.syncedBy) : 'Player',
            reqTs: (opts && opts.reqTs) ? Number(opts.reqTs) : null
        };
        try {
            localStorage.setItem(getCheckpointBackupKey(), JSON.stringify(checkpointPayload));
        } catch (e) {}

        if (firebaseReady && rtdb) {
            lastSyncedFingerprint = computeHeroSyncFingerprint(snap);
            lastAppliedCloudTs = Math.max(lastAppliedCloudTs, writeTs);
            setLocalUpdatedAt(writeTs);
            campaignRtdbRef(`heroes/${adapter.heroId}/state`).set(snap).catch(() => {});
            campaignRtdbRef(`heroes/${adapter.heroId}/synced_checkpoint`).set(checkpointPayload).then(() => {
                const btn = document.getElementById('rpg-hdr-sync-btn');
                if (btn) {
                    btn.innerHTML = `✅ Synced (${timeStr})`;
                    btn.style.borderColor = 'var(--accent-green)';
                    setTimeout(() => {
                        if (btn) {
                            btn.innerHTML = `☁️ Sync`;
                            btn.style.borderColor = '';
                            btn.style.color = '';
                        }
                    }, 4000);
                }
                if (!silentToast) {
                    const combined = [snap.sheetExportStr, snap.notesExportStr].filter(Boolean).join('\n');
                    if (combined && navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(combined).catch(() => {});
                    }
                    adapter.log(`☁️ <strong>Synced Official Checkpoint to DM (${esc(timeStr)})!</strong><br><small style="color:var(--accent-green);">Sheet state saved to DM Screen &amp; set as your 🔄 Reset restore point.</small>`);
                } else if (opts && opts.notifyRemoteSync) {
                    adapter.log(`☁️ <strong>DM Saved Official Live Checkpoint (${esc(timeStr)})!</strong><br><small style="color:var(--accent-green);">Your current live sheet is now locked as your 🔄 Reset restore point.</small>`);
                }
            }).catch(err => {
                if (!silentToast) adapter.log(`⚠️ Cloud Sync failed: ${esc(err.message)}`);
            });
        } else if (!silentToast) {
            const combined = [snap.sheetExportStr, snap.notesExportStr].filter(Boolean).join('\n');
            if (combined && navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(combined).then(() => {
                    adapter.log(`📋 <strong>Saved Local Checkpoint (${esc(timeStr)}) &amp; Copied Sheet State to Clipboard!</strong>`);
                });
            } else {
                adapter.log(`💾 <strong>Saved Local Checkpoint (${esc(timeStr)})!</strong> Clicking 🔄 Reset will restore this checkpoint.`);
            }
        }
    }

    function applyRemoteHpDelta(delta) {
        if (!delta) return;
        if (delta > 0) {
            adapter.healHP(delta, false);
            adapter.log(`💚 <strong>DM Healed You:</strong> <span style="color:#4ade80; font-weight:800;">+${delta} HP</span>!`);
        } else {
            const dmg = Math.abs(delta);
            const hpInp = document.getElementById('hp-input');
            if (hpInp && typeof window.applyDamage === 'function') {
                const prev = hpInp.value;
                hpInp.value = String(dmg);
                window.applyDamage();
                hpInp.value = prev;
            }
            adapter.log(`⚔️ <strong>DM Applied Damage:</strong> <span style="color:#f87171; font-weight:800;">-${dmg} HP</span>!`);
        }
        syncHeroStateToFirebase(true);
    }

    function startCloudVaultAndCommandListeners() {
        if (!firebaseReady || !rtdb || !adapter) return;

        // 1. Live sync DM-created custom items (customMeta + full lore/mechanics/ammo) into local recognition maps
        campaignRtdbRef('custom_loot').on('value', snap => {
            const val = snap.val() || {};
            const map = getCustomGearMap();
            const lMap = getCustomLoreMap();
            let changed = false;
            let loreChanged = false;
            Object.values(val).forEach(entry => {
                if (!entry || !entry.name) return;
                const k = normKey(entry.name);
                if (!k) return;
                if (entry.customMeta) {
                    registerCustomAmmoFromMeta(entry.customMeta);
                    if (JSON.stringify(map[k]) !== JSON.stringify(entry.customMeta)) {
                        map[k] = entry.customMeta;
                        changed = true;
                    }
                }
                const loreRec = {
                    name: entry.name,
                    rarity: entry.rarity || 'Custom Item',
                    cost: entry.cost || '',
                    location: entry.location || '',
                    mechanics: entry.mechanics || (entry.customMeta && entry.customMeta.summary ? `• ${esc(entry.customMeta.summary)}` : ''),
                    lore: entry.lore || '',
                    useAction: (entry.customMeta && entry.customMeta.useAction) || null
                };
                if (JSON.stringify(lMap[k]) !== JSON.stringify(loreRec)) {
                    lMap[k] = loreRec;
                    loreChanged = true;
                }
            });
            if (loreChanged) saveCustomLoreMap(lMap);
            if (changed) {
                saveCustomGearMap(map);
                applyEquipmentToSheet(true);
            }
        });

        // 2. Live sync DM remote recipe unlocks (supports both Unlock Live & Re-Lock!)
        campaignRtdbRef('unlocked_recipes').on('value', snap => {
            const val = snap.val() || {};
            const prevFb = getFbUnlockedRecipeIds();
            const nextFb = Object.keys(val).filter(k => !!val[k]);
            const curCode = getUnlockedRecipeIds();
            let addedTitle = null;
            nextFb.forEach(recId => {
                if (!prevFb.includes(recId) && !curCode.includes(recId)) {
                    const rObj = CRAFTING_RECIPES.find(r => r.id === recId);
                    if (rObj) addedTitle = `${rObj.name} (${rObj.badge})`;
                }
            });
            const removedIds = prevFb.filter(k => !nextFb.includes(k));
            if (removedIds.length > 0) {
                const prunedCode = curCode.filter(k => !removedIds.includes(k));
                localStorage.setItem(getUnlockedRecipesKey(), JSON.stringify(prunedCode));
            }
            localStorage.setItem(getFbUnlockedRecipesKey(), JSON.stringify(nextFb));
            if (addedTitle) {
                adapter.log(`<strong>DM Unlocked Crafting Recipe:</strong> <strong>${esc(addedTitle)}</strong> is now available in your Crafting Workbench.`);
            }
            if (addedTitle || removedIds.length > 0) {
                renderHubPanel();
                if (document.getElementById('rpg-craft-modal')?.open) renderCraftModal();
            }
        });

        // 2b. Live sync remote DM Equipment Override flag (enables/disables restricted gear remotely!)
        let overrideListenerReady = false;
        campaignRtdbRef(`heroes/${adapter.heroId}/dm_gear_override`).on('value', snap => {
            const val = snap.val();
            const nextEnabled = Boolean(val && val.enabled);
            const prevActive = isDmOverrideActive();
            dmRemoteGearOverride = { enabled: nextEnabled, note: (val && val.note) || '' };
            try {
                if (nextEnabled) localStorage.setItem(getLocalDmOverrideKey(), '1');
                else localStorage.removeItem(getLocalDmOverrideKey());
            } catch (e) {}
            if (overrideListenerReady && nextEnabled !== prevActive) {
                adapter.log(nextEnabled
                    ? `<strong>DM Override Activated:</strong> Non-proficient equipment is now unlocked for this scenario.`
                    : `<strong>DM Override Removed:</strong> Class &amp; feat equipment restrictions re-enforced.`);
            }
            overrideListenerReady = true;
            applyEquipmentToSheet(true);
        });

        // 3. Live DM Direct-Inject / Remote HP & Gold & Item Management commands
        const cmdRef = campaignRtdbRef(`heroes/${adapter.heroId}/dm_commands`);
        cmdRef.on('value', snap => {
            const val = snap.val();
            if (!val || typeof val !== 'object') return;
            Object.entries(val).forEach(([cmdId, cmd]) => {
                if (!cmd || cmd.executed) return;
                cmdRef.child(cmdId).remove().then(() => {
                    if (cmd.action === 'inject_item' && cmd.itemRaw) {
                        const items = adapter.getItems();
                        addRawItemToList(items, cmd.itemRaw, cmd.qty || 1);
                        adapter.saveItems(items);
                        if (cmd.customMeta) {
                            const map = getCustomGearMap();
                            map[normKey(cmd.itemRaw)] = cmd.customMeta;
                            saveCustomGearMap(map);
                            registerCustomAmmoFromMeta(cmd.customMeta);
                            registerCustomLoreFromMeta(cmd.itemRaw, cmd.customMeta);
                        }
                        applyEquipmentToSheet(true);
                        adapter.log(`🎁 <strong>DM Added to Your Backpack:</strong> <strong>${cmd.qty > 1 ? cmd.qty + 'x ' : ''}${esc(shortLabel(cmd.itemRaw))}</strong>${cmd.note ? ` <em>("${esc(cmd.note)}")</em>` : ''}!`);
                    } else if (cmd.action === 'inject_gold') {
                        adapter.addGold(cmd.gp || 0, cmd.sp || 0, cmd.note || 'DM Grant');
                        syncHeroStateToFirebase(true);
                        adapter.log(`💰 <strong>DM Granted Gold:</strong> <strong>+${cmd.gp || 0} GP${cmd.sp ? ', +' + cmd.sp + ' SP' : ''}</strong>!`);
                    } else if (cmd.action === 'spend_gold') {
                        adapter.spendGold(cmd.gp || 0, cmd.sp || 0, cmd.note || 'DM Deduct');
                        syncHeroStateToFirebase(true);
                        adapter.log(`💸 <strong>DM Deducted Gold:</strong> <strong>-${cmd.gp || 0} GP${cmd.sp ? ', -' + cmd.sp + ' SP' : ''}</strong>!`);
                    } else if (cmd.action === 'adjust_hp') {
                        applyRemoteHpDelta(parseInt(cmd.delta) || 0);
                    } else if (cmd.action === 'remove_item' && typeof cmd.invIndex === 'number') {
                        const items = adapter.getItems();
                        if (items[cmd.invIndex]) {
                            const removed = items.splice(cmd.invIndex, 1);
                            adapter.saveItems(items);
                            applyEquipmentToSheet(true);
                            adapter.log(`🛡️ <strong>DM Removed Item:</strong> ${esc(shortLabel(removed[0]))}`);
                        }
                    } else if (cmd.action === 'upgrade_item' && cmd.upgradedName) {
                        applyRemoteItemUpgrade(cmd);
                    } else if (cmd.action === 'awaken_weapon') {
                        applyRemoteWeaponAwakening(cmd);
                    } else if (cmd.action === 'revert_awakening') {
                        revertWeaponAwakening(cmd.targetTag || 'all');
                    } else if (cmd.action === 'buy_shop_item' && cmd.itemRaw) {
                        applyRemoteShopPurchase(cmd);
                    } else if (cmd.action === 'convert_item' && cmd.outName) {
                        applyRemoteNpcConversion(cmd);
                    } else if (cmd.action === 'request_checkpoint') {
                        pushSyncedCheckpoint(true, {
                            syncedBy: cmd.requestedBy || 'DM Live Sync',
                            reqTs: cmd.reqTs || Date.now(),
                            notifyRemoteSync: true
                        });
                    } else if (cmd.action === 'reset_sheet_baseline') {
                        resetSheetToOfficialBaseline(true);
                    }
                }).catch(() => {});
            });
        });

        // 4. Discreet Multi-Recipient Messages Listener (ONLY loads threads where this hero is a participant!)
        startMessagesListener();

        // 5. Live Party Mini-HUD Listener (Reads ONLY piper, jacomir, yvaine, cael states — never _dm_state)
        campaignRtdbRef('heroes').on('value', snap => {
            const val = snap.val() || {};
            const nextParty = {};
            ['jacomir', 'piper', 'yvaine', 'cael'].forEach(hid => {
                if (val[hid] && val[hid].state) nextParty[hid] = val[hid].state;
            });
            livePartyMap = nextParty;
            renderPartyMiniHud();
        });

        // 6. Sanitized Fog-of-War Public Combat Turn-Order Listener (Read-Only)
        campaignRtdbRef('dm_state/public_combat').on('value', snap => {
            const val = snap.val();
            liveCombatState = (val && val.active && Array.isArray(val.combatants)) ? val : null;
            renderPublicCombatStrip();
        });
    }

    function applyRemoteNpcConversion(cmd) {
        if (!adapter || !cmd || !cmd.outName) return false;
        const items = adapter.getItems();
        const kws = Array.isArray(cmd.reqMatchKeywords)
            ? cmd.reqMatchKeywords.map(k => String(k || '').toLowerCase()).filter(Boolean)
            : (cmd.reqName ? [String(cmd.reqName).toLowerCase()] : []);
        let remainingToRemove = Math.max(1, parseInt(cmd.reqQty, 10) || 1);
        for (let i = items.length - 1; i >= 0 && remainingToRemove > 0; i--) {
            const p = parseItem(items[i]);
            const low = p.name.toLowerCase();
            if (kws.some(kw => low.includes(kw))) {
                const take = Math.min(p.qty, remainingToRemove);
                remainingToRemove -= take;
                const left = p.qty - take;
                if (left <= 0) items.splice(i, 1);
                else items[i] = `${p.emoji}${left > 1 ? left + 'x ' : ''}${p.name}`.trim();
            }
        }
        const outQty = Math.max(1, parseInt(cmd.outQty, 10) || 1);
        addRawItemToList(items, cmd.outName, outQty);
        adapter.saveItems(items);
        if (cmd.outMeta) {
            const map = getCustomGearMap();
            map[normKey(cmd.outName)] = cmd.outMeta;
            saveCustomGearMap(map);
            registerCustomAmmoFromMeta(cmd.outMeta);
            registerCustomLoreFromMeta(cmd.outName, cmd.outMeta);
        }
        const gpFee = Math.max(0, parseInt(cmd.gpFee, 10) || 0);
        if (gpFee > 0 && typeof adapter.spendGold === 'function') {
            adapter.spendGold(gpFee, 0, `${cmd.npcName || 'NPC'} Conversion`);
        }
        applyEquipmentToSheet(true);
        const npcLbl = cmd.npcName || 'Barovian Specialist';
        const feeNote = gpFee > 0 ? ` (-${gpFee} GP fee)` : '';
        adapter.log(`🤝 <strong>${esc(npcLbl)} Converted Item:</strong> ${cmd.reqQty > 1 ? cmd.reqQty + 'x ' : ''}${esc(cmd.reqName || 'Material')} ➔ <strong style="color:#6ee7b7;">${outQty > 1 ? outQty + 'x ' : ''}${esc(shortLabel(cmd.outName))}</strong>${feeNote}!`);
        return true;
    }

    function applyRemoteItemUpgrade(cmd) {
        if (!adapter || !cmd || !cmd.upgradedName) return false;
        const matchList = Array.isArray(cmd.matchKeywords) ? cmd.matchKeywords.map(k => String(k).toLowerCase()) : [];
        const upgradedName = String(cmd.upgradedName).trim();
        const upgradedLow = upgradedName.toLowerCase();
        const matchesBase = (rawStr) => {
            const low = String(rawStr || '').toLowerCase();
            if (!low || low.includes(upgradedLow)) return false;
            return matchList.some(k => k && low.includes(k));
        };

        let upgradedSomething = false;
        let oldDisplay = '';

        // 1. Check Backpack items & keep equipped slot pointer synchronized!
        const items = adapter.getItems();
        const eq = getEquippedState();
        let eqChanged = false;
        for (let i = 0; i < items.length; i++) {
            if (matchesBase(items[i])) {
                const p = parseItem(items[i]);
                const oldKey = normKey(items[i]);
                oldDisplay = shortLabel(items[i]);
                const nextRaw = `${p.qty > 1 ? p.qty + 'x ' : ''}${upgradedName}`.trim();
                const nextKey = normKey(nextRaw);
                items[i] = nextRaw;
                Object.keys(eq).forEach(slotId => {
                    if (slotId !== '_grip' && eq[slotId] === oldKey) {
                        eq[slotId] = nextKey;
                        eqChanged = true;
                    }
                });
                upgradedSomething = true;
                break;
            }
        }
        if (upgradedSomething) {
            adapter.saveItems(items);
            if (eqChanged) saveEquippedState(eq);
        }

        // 2. Also check mounted weapon attachment slots in case the attachment is already slotted on a weapon!
        const modStore = getWeaponModsStore();
        let modChanged = false;
        Object.keys(modStore.mods).forEach(wid => {
            const slots = { ...getWeaponSlotsMap(wid) };
            let localHit = false;
            Object.entries(slots).forEach(([slotId, modObj]) => {
                if (!modObj) return;
                if (matchesBase(modObj.raw || modObj.modName || '')) {
                    oldDisplay = oldDisplay || shortLabel(modObj.raw || modObj.modName);
                    const upgMeta = getItemMeta(upgradedName);
                    const am = upgMeta && upgMeta.attachMeta ? upgMeta.attachMeta : null;
                    slots[slotId] = {
                        ...modObj,
                        modKey: am ? am.modKey : modObj.modKey,
                        raw: upgradedName,
                        modName: upgradedName,
                        atkBonus: am ? (am.atkBonus || 0) : (modObj.atkBonus || 0),
                        dmgBonus: am ? (am.dmgBonus || 0) : (modObj.dmgBonus || 0),
                        magCapDelta: am ? (am.magCapDelta || 0) : (modObj.magCapDelta || 0),
                        acBonus: am ? (am.acBonus || 0) : (modObj.acBonus || 0),
                        saveBonus: am ? (am.saveBonus || 0) : (modObj.saveBonus || 0),
                        spellDcBonus: am ? (am.spellDcBonus || 0) : (modObj.spellDcBonus || 0),
                        spellAtkBonus: am ? (am.spellAtkBonus || 0) : (modObj.spellAtkBonus || 0),
                        initBonus: am ? (am.initBonus || 0) : (modObj.initBonus || 0),
                        extraDice: am ? (am.extraDice || null) : (modObj.extraDice || null),
                        extraType: am ? (am.extraType || null) : (modObj.extraType || null),
                        isSilvered: am ? !!am.isSilvered : !!modObj.isSilvered,
                        isMagical: am ? !!am.isMagical : !!modObj.isMagical,
                        mistSight: am ? !!am.mistSight : !!modObj.mistSight,
                        silenced: am ? !!am.silenced : !!modObj.silenced,
                        stealthDisadv: am ? !!am.stealthDisadv : !!modObj.stealthDisadv,
                        debuffNote: am ? (am.debuffNote || null) : (modObj.debuffNote || null),
                        badgeLabel: (am && am.badgeLabel) || upgradedName
                    };
                    localHit = true;
                    modChanged = true;
                    upgradedSomething = true;
                }
            });
            if (localHit) {
                modStore.mods[wid] = { slots };
            }
        });
        if (modChanged) {
            saveWeaponModsStore(modStore);
        }

        if (upgradedSomething) {
            applyEquipmentToSheet(true);
            refreshAllAmmoDisplays();
            syncHeroStateToFirebase(true);
            adapter.log(`⬆️ <strong>DM Upgraded Gear:</strong> ${esc(oldDisplay || 'Item')} ➔ <strong>${esc(upgradedName)}</strong>${cmd.bonusSummary ? ` (${esc(cmd.bonusSummary)})` : ''}!`);
        } else {
            adapter.log(`⚠️ <strong>DM Upgrade Notice:</strong> Could not find base item for <strong>${esc(upgradedName)}</strong> in Backpack or mounted slots.`);
        }
        return upgradedSomething;
    }

    // =========================================================================
    // 🌑☀️ ENDGAME SIGNATURE WEAPON AWAKENING & ATOMIC SHOP PURCHASE ENGINE
    // =========================================================================
    function replacePresetWeaponPointers(oldKey, newKey) {
        if (!oldKey || !newKey || oldKey === newKey) return;
        try {
            const rawV2 = localStorage.getItem(getUnifiedPresetsKey());
            if (!rawV2) return;
            const parsed = JSON.parse(rawV2);
            if (!parsed || !Array.isArray(parsed.presets)) return;
            let touched = false;
            parsed.presets.forEach(p => {
                if (!p || !p.slots || typeof p.slots !== 'object') return;
                Object.keys(p.slots).forEach(sid => {
                    if (sid !== '_grip' && p.slots[sid] === oldKey) {
                        p.slots[sid] = newKey;
                        touched = true;
                    }
                });
                if (touched) p.slotLabels = computePresetSlotLabels(p.slots);
            });
            if (touched) localStorage.setItem(getUnifiedPresetsKey(), JSON.stringify(parsed));
        } catch (e) {}
    }

    function applyRemoteShopPurchase(cmd) {
        if (!adapter || !cmd || !cmd.itemRaw) return false;
        const costGp = Math.max(0, parseInt(cmd.costGp, 10) || 0);
        const costSp = Math.max(0, parseInt(cmd.costSp, 10) || 0);
        const qty = Math.max(1, parseInt(cmd.qty, 10) || 1);
        const shopName = String(cmd.shopName || 'Barovian Merchant').trim();
        const wallet = (typeof adapter.getGold === 'function') ? adapter.getGold() : { gp: 0, sp: 0 };
        const haveSp = (wallet.gp || 0) * 10 + (wallet.sp || 0);
        const needSp = costGp * 10 + costSp;
        const priceLabel = [costGp ? `${costGp} GP` : '', costSp ? `${costSp} SP` : ''].filter(Boolean).join(', ') || '0 GP';

        if (!cmd.allowCredit && needSp > haveSp) {
            adapter.log(`⚠️ <strong>${esc(shopName)} — Not Enough Coin:</strong> <strong>${qty > 1 ? qty + 'x ' : ''}${esc(shortLabel(cmd.itemRaw))}</strong> costs <strong style="color:#facc15;">${esc(priceLabel)}</strong>, and your purse holds <strong>${wallet.gp || 0} GP, ${wallet.sp || 0} SP</strong>.`);
            syncHeroStateToFirebase(true);
            return false;
        }
        if (needSp > 0 && typeof adapter.spendGold === 'function') {
            adapter.spendGold(costGp, costSp, `Bought from ${shopName}: ${shortLabel(cmd.itemRaw)}`);
        }
        const items = adapter.getItems();
        addRawItemToList(items, cmd.itemRaw, qty);
        adapter.saveItems(items);
        if (cmd.customMeta) {
            const map = getCustomGearMap();
            map[normKey(cmd.itemRaw)] = cmd.customMeta;
            saveCustomGearMap(map);
            registerCustomAmmoFromMeta(cmd.customMeta);
            registerCustomLoreFromMeta(cmd.itemRaw, cmd.customMeta);
        }
        applyEquipmentToSheet(true);
        syncHeroStateToFirebase(true);
        adapter.log(`🏪 <strong>Bought from ${esc(shopName)}:</strong> <strong style="color:#6ee7b7;">${qty > 1 ? qty + 'x ' : ''}${esc(shortLabel(cmd.itemRaw))}</strong> <span style="color:#facc15;">(-${esc(priceLabel)})</span>!`);
        return true;
    }

    function buildHeroSignatureAwakeningPlan(mode, presetId, customTitle) {
        // Endgame Cursed Mist Awakening ONLY (+3 Boss-Primed for Campaign 3 Dread Vanguard!)
        const hid = adapter ? adapter.heroId : '';
        const effPreset = presetId || (hid === 'yvaine' ? 'yvaine_cursed' : (hid === 'jacomir' ? 'jacomir_cursed' : (hid === 'piper' ? 'piper_cursed' : 'universal')));

        if (effPreset.startsWith('yvaine_')) {
            return {
                title: '🩸 Mist-Wrought Arsenal (Lament, Mercy & Less +3)',
                targets: [
                    {
                        wid: 'lament',
                        matchKeywords: ['lament'],
                        newRaw: customTitle || '🩸 "Lament", Hollow-Mist Repeater +3',
                        displayName: customTitle || '🩸 "Lament", Hollow-Mist Repeater +3',
                        atkBonus: 3, dmgBonus: 3, extraDice: '1d8', extraType: 'Necrotic', saveBonus: -1,
                        isSilvered: true, isMagical: true, mistSight: true,
                        saveNote: 'Target cannot regain HP until start of your next turn',
                        curseNote: 'Curse of the Crosshairs: -1 to Saving Throws as cold Mist whispers echo behind every shot',
                        badgeLabel: '+3 Hit/Dmg • +1d8 Necrotic • Mist-Sight • Blocks Healing',
                        meta: {
                            category: 'weapon', slots: ['ranged'], reqWeapon: 'firearm', ammoKind: 'firearm', hands: 2,
                            weaponTag: 'lament', stance: 'lament', attune: true, quickBelt: true,
                            useAction: { type: 'itemSpell', keepItem: true, spellId: 'misty_step', spellName: 'Phantom Mist-Step', spellLevel: 2, actionCost: 'bonus', maxCharges: 2, recharge: 'short', label: '🌫️ Phantom Mist-Step', effect: 'Bonus Action: Dissolve into freezing gray Mist and teleport up to 30 ft to an unoccupied space.' },
                            summary: '🩸 Cursed Rifle +3 • +1d8 Necrotic • 2/SR Mist-Step • Curse (-1 Saves)'
                        },
                        lore: { rarity: 'Cursed Mist-Bound Rifle • Attunement', cost: 'Soul-Bound', mechanics: '• <strong>Mist-Wrought Rifle (+3):</strong> +3 Hit/Dmg, +1d8 Necrotic, Silvered/Magical, Mist-Sight, and blocks target HP healing.<br>• <strong>2/Short Rest — Phantom Mist-Step:</strong> Bonus Action 30-ft teleport.<br>• <strong>🩸 Curse Trade-Off:</strong> Imposes -1 to Saving Throws while bound to the Mists.' }
                    },
                    {
                        wid: 'mercy',
                        matchKeywords: ['"mercy"', 'mercy'],
                        newRaw: '🩸 "Mercy", Mist-Walker +3',
                        displayName: '🩸 "Mercy", Mist-Walker +3',
                        atkBonus: 3, dmgBonus: 3, extraDice: '1d6', extraType: 'Necrotic',
                        isSilvered: true, isMagical: true,
                        badgeLabel: '+3 Hit/Dmg • +1d6 Necrotic • Silvered',
                        meta: {
                            category: 'weapon', slots: ['mainHand', 'offHand'], reqWeapon: 'firearm', ammoKind: 'firearm', hands: 1,
                            weaponTag: 'mercy', stance: 'revolvers',
                            summary: '🩸 Cursed Sidearm +3 • +1d6 Necrotic • 6-Cyl'
                        },
                        lore: { rarity: 'Cursed Mist-Bound Sidearm', cost: 'Soul-Bound', mechanics: '• <strong>Mist-Walker (+3):</strong> +3 Hit/Dmg, +1d6 Necrotic, Silvered &amp; Magical.' }
                    },
                    {
                        wid: 'less',
                        matchKeywords: ['"less"', 'less (off', 'less revolver'],
                        newRaw: '🩸 "Less", Grim-Smile +3',
                        displayName: '🩸 "Less", Grim-Smile +3',
                        atkBonus: 3, dmgBonus: 3, extraDice: '1d6', extraType: 'Necrotic',
                        isSilvered: true, isMagical: true,
                        badgeLabel: '+3 Hit/Dmg • +1d6 Necrotic • Silvered',
                        meta: {
                            category: 'weapon', slots: ['offHand', 'mainHand'], reqWeapon: 'firearm', ammoKind: 'firearm', hands: 1,
                            weaponTag: 'less', stance: 'revolvers',
                            summary: '🩸 Cursed Off-Hand Sidearm +3 • +1d6 Necrotic • 6-Cyl'
                        },
                        lore: { rarity: 'Cursed Mist-Bound Off-Hand Sidearm', cost: 'Soul-Bound', mechanics: '• <strong>Grim-Smile (+3):</strong> +3 Hit/Dmg, +1d6 Necrotic, Silvered &amp; Magical.' }
                    }
                ]
            };
        }

        if (effPreset.startsWith('jacomir_')) {
            const nm = customTitle || '🩸 Dreadblade of the Mist-Bound King +3';
            return {
                title: nm,
                targets: [{
                    wid: 'greatsword',
                    matchKeywords: ['ancestral greatsword', 'greatsword'],
                    autoEquipSlot: 'mainHand',
                    autoEquipGrip: '2h',
                    newRaw: nm,
                    displayName: nm,
                    atkBonus: 3, dmgBonus: 3, acBonus: 1, extraDice: '2d6', extraType: 'Necrotic',
                    isSilvered: true, isMagical: true,
                    saveNote: 'On reducing a hostile creature to 0 HP, siphon +1d8 Temp HP',
                    curseNote: 'Dread-Crown Curse: Disadvantage on Persuasion checks to parley peacefully while drawn',
                    badgeLabel: '+3 Hit/Dmg • +2d6 Necrotic • +1 AC • Life-Siphon',
                    meta: {
                        category: 'weapon', slots: ['mainHand'], reqWeapon: 'martial', hands: 2,
                        weaponTag: 'greatsword', attune: true, quickBelt: true,
                        useAction: { type: 'itemSpell', keepItem: true, spellId: 'fear', spellName: 'Dread Sovereign\'s Roar (Fear)', spellLevel: 3, spellKind: 'utility', spellSave: 'WIS Save (Frightened)', spellRange: '30-ft cone', actionCost: 'action', maxCharges: 1, recharge: 'long', label: '🩸 Dread Sovereign\'s Roar', effect: 'Unleash a 30-ft cone of freezing Mist dread — creatures fail WIS Save or drop held items and flee Frightened!' },
                        summary: '🩸 Cursed Greatsword +3 • +2d6 Necrotic • +1 AC • Savage + Graze • 1/LR Dread Roar'
                    },
                    lore: { rarity: 'Cursed Mist-Bound Greatsword • Attunement', cost: 'Soul-Bound', mechanics: '• <strong>Mist-Tempered Ancestral Blade (+3):</strong> Retains <strong>Savage Attacker</strong> &amp; <strong>Graze</strong>, gains <strong>+3 Hit/Dmg</strong>, <strong>+2d6 Necrotic</strong>, <strong>+1 AC</strong>, Silvered/Magical, and siphons <strong>+1d8 Temp HP</strong> on kills.<br>• <strong>1/Long Rest — Dread Sovereign\'s Roar:</strong> Cast <em>Fear</em> (30-ft cone).<br>• <strong>🩸 Curse Trade-Off:</strong> Disadvantage on peaceful Persuasion parleys while drawn.' }
                }]
            };
        }

        if (effPreset.startsWith('piper_')) {
            const nm = customTitle || '🩸 Nocturne, Staff of the Weeping Mists +3';
            return {
                title: `${nm} + 🩸 Heart-Core of the Weeping Mists`,
                targets: [{
                    wid: 'staff',
                    matchKeywords: ['quarterstaff', "magician's cane", 'cane', 'staff'],
                    fallbackCreateRaw: '🪄 Quarterstaff',
                    autoEquipSlot: 'mainHand',
                    autoEquipGrip: '2h',
                    newRaw: nm,
                    displayName: nm,
                    atkBonus: 3, dmgBonus: 3, saveBonus: 1,
                    isSilvered: true, isMagical: true,
                    curseNote: 'Cursed Mist Conduit: Rolling a natural 1 on a leveled spell triggers an immediate Dark Mist Surge',
                    badgeLabel: '+3 Staff Hit/Dmg • +1 Saves • Silvered Focus',
                    injectCore: {
                        slotId: 'crown',
                        modObj: {
                            modKey: 'piper_cursed_core_mist',
                            slotType: 'crown',
                            raw: '🩸 Heart-Core of the Weeping Mists',
                            modName: '🩸 Heart-Core of the Weeping Mists',
                            atkBonus: 0, dmgBonus: 0, acBonus: 1, saveBonus: 0,
                            spellDcBonus: 2, spellAtkBonus: 2, initBonus: 0,
                            extraDice: '1d8', extraType: 'Psychic',
                            isSilvered: true, isMagical: true, mistSight: true,
                            debuffNote: '🩸 Cursed Core: Whispers of the Mists echo in your spells (Nat 1 triggers Dark Mist Surge)',
                            badgeLabel: '🩸 Heart-Core of the Weeping Mists (+2 Spell DC/Atk, +1 AC, +1d8 Psychic, Mist-Sight)'
                        }
                    },
                    meta: {
                        category: 'weapon', slots: ['mainHand'], reqWeapon: 'simple', hands: 1, versatile: true,
                        weaponTag: 'staff', attune: true, quickBelt: true,
                        useAction: { type: 'itemSpell', keepItem: true, spellName: 'Hunger of the Weeping Mists', spellLevel: 3, spellKind: 'dmg', spellDice: '4d8', spellDmgType: 'Necrotic', spellSave: 'CON Save (half & Blinded in fog)', spellRange: '20-ft sphere (120 ft)', actionCost: 'action', maxCharges: 1, recharge: 'long', label: '🩸 Hunger of the Mists (4d8)', effect: '20-ft sphere of freezing black Barovian Mist deals 4d8 Necrotic (CON Save half) and heavily obscures foes for 1 round!' },
                        summary: '🩸 Cursed Staff +3 & Fused Mist-Core • +2 Spell DC/Atk • +1 AC/Saves • +1d8 Psychic • 1/LR Mist Storm'
                    },
                    lore: { rarity: 'Cursed Mist-Bound Staff & Fused Core • Attunement', cost: 'Soul-Bound', mechanics: '• <strong>Transformed Staff &amp; Fused Cursed Core (+3):</strong> Replaces your staff\'s crown with the <strong>🩸 Heart-Core of the Weeping Mists</strong> — granting <strong>+2 Spell Save DC &amp; +2 Spell Attack</strong>, <strong>+1 AC</strong>, <strong>+1 All Saves</strong>, <strong>Mist-Sight</strong>, and <strong>+3 Hit/Dmg + 1d8 Psychic</strong> on staff strikes.<br>• <strong>1/Long Rest — Hunger of the Weeping Mists:</strong> Unleash a 20-ft sphere of 4d8 Necrotic fog from your Quick-Belt.<br>• <strong>🩸 Curse Trade-Off:</strong> Rolling a Nat 1 on a leveled spell triggers an immediate Dark Mist Surge!' }
                }]
            };
        }

        // UNIVERSAL ANY-HERO / FUTURE NEW PLAYER CURSED MIST STARTER WEAPON AWAKENER (+3)!
        const items = adapter.getItems();
        const eq = getEquippedState();
        let chosenRaw = null;
        let chosenSlot = null;
        for (const sid of ['mainHand', 'ranged', 'offHand']) {
            if (eq[sid]) {
                const r = findInventoryRawByKey(eq[sid]);
                if (r && !getItemMeta(r).isShield) {
                    chosenRaw = r;
                    chosenSlot = sid;
                    break;
                }
            }
        }
        if (!chosenRaw) {
            chosenRaw = items.find(r => {
                const m = getItemMeta(r);
                return m.category === 'weapon' && !m.isShield;
            }) || null;
        }
        if (!chosenRaw) return null;

        const baseMeta = getItemMeta(chosenRaw);
        const baseLabel = shortLabel(chosenRaw).replace(/\s*\+\d+\s*$/g, '').trim();
        const nativeSet = new Set((adapter && adapter.nativeWeaponTags) || []);
        const isCasterStaff = Boolean(baseMeta.weaponTag === 'staff' || /staff|wand|rod|cane|scepter|orb/i.test(baseLabel));
        const newName = customTitle || `🩸 ${baseLabel}, Mist-Cursed +3`;
        const resolvedWid = (baseMeta.weaponTag && nativeSet.has(baseMeta.weaponTag))
            ? baseMeta.weaponTag
            : normKey(newName);
        const baseSt = resolveWeaponCombatStats(chosenRaw, baseMeta, false);
        const isNativeCard = Boolean(baseMeta.weaponTag && nativeSet.has(baseMeta.weaponTag));

        return {
            title: newName,
            targets: [{
                wid: resolvedWid,
                exactRaw: chosenRaw,
                autoEquipSlot: chosenSlot || ((baseMeta.slots && baseMeta.slots[0]) || 'mainHand'),
                newRaw: newName,
                displayName: newName,
                statsInWeaponMeta: !isNativeCard,
                atkBonus: 3,
                dmgBonus: 3,
                acBonus: 1,
                saveBonus: -1,
                spellDcBonus: isCasterStaff ? 2 : 0,
                spellAtkBonus: isCasterStaff ? 2 : 0,
                extraDice: '2d6',
                extraType: 'Necrotic',
                isSilvered: true,
                isMagical: true,
                mistSight: true,
                saveNote: 'Blocks target HP healing until your next turn',
                curseNote: 'Mist-Bound Curse: -1 to Saving Throws while cold whispers of the Mists cling to the weapon',
                badgeLabel: `+3 Hit/Dmg • +2d6 Necrotic${isCasterStaff ? ' • +2 Spell DC/Atk' : ''} • Silvered`,
                ...(isCasterStaff ? {
                    injectCore: {
                        slotId: 'crown',
                        modObj: {
                            modKey: 'univ_cursed_core_mist',
                            slotType: 'crown',
                            raw: '🩸 Cursed Obsidian Mist-Core',
                            modName: '🩸 Cursed Obsidian Mist-Core',
                            atkBonus: 0, dmgBonus: 0, acBonus: 0, saveBonus: 0,
                            spellDcBonus: 0, spellAtkBonus: 0, initBonus: 0,
                            isSilvered: true, isMagical: true, mistSight: true,
                            badgeLabel: '🩸 Fused Cursed Mist-Core'
                        }
                    }
                } : {}),
                meta: {
                    ...baseMeta,
                    category: 'weapon',
                    slots: (baseMeta.slots && baseMeta.slots.length) ? baseMeta.slots : ['mainHand'],
                    attune: true,
                    quickBelt: true,
                    acBonus: isNativeCard ? 0 : 1,
                    saveBonus: isNativeCard ? 0 : -1,
                    spellDcBonus: (isCasterStaff && !isNativeCard) ? 2 : 0,
                    spellAtkBonus: (isCasterStaff && !isNativeCard) ? 2 : 0,
                    weaponStats: {
                        autoScale: true,
                        abilityMode: baseMeta.ammoKind ? 'dex' : 'auto',
                        magicBonus: 3,
                        dmgDice: baseSt.dmgDice || '1d8',
                        dmgType: `Silvered ${String(baseSt.dmgType || 'Slashing').replace(/^Silvered\s+/i, '')}`,
                        extraDice: '2d6',
                        extraType: 'Necrotic',
                        mastery: baseSt.mastery || ''
                    },
                    useAction: { type: 'itemSpell', keepItem: true, spellId: 'misty_step', spellName: 'Mist-Bound Ghost Step', spellLevel: 2, actionCost: 'bonus', maxCharges: 2, recharge: 'short', label: '🩸 Mist-Step (2/SR)', effect: 'Bonus Action: Dissolve into gray Barovian Mist and teleport up to 30 ft.' },
                    summary: `🩸 Cursed Signature Weapon (+3) • +2d6 Necrotic${isCasterStaff ? ' • +2 Spell DC/Atk' : ''} • 2/SR Mist-Step • Curse (-1 Saves)`
                },
                lore: {
                    rarity: 'Cursed Mist-Bound Signature Weapon • Attunement',
                    cost: 'Soul-Bound',
                    mechanics: `• <strong>Mist-Bound Awakening (+3):</strong> Transforms <em>${esc(baseLabel)}</em> into a +3 Silvered/Magical weapon dealing <strong>+2d6 Necrotic</strong> damage, granting Mist-Sight &amp; <strong>2/SR Mist-Step</strong>.<br>• <strong>🩸 Curse Trade-Off:</strong> -1 to Saving Throws.`
                }
            }]
        };
    }

    function applyRemoteWeaponAwakening(cmd) {
        if (!adapter || !cmd) return false;
        const mode = 'cursed';
        const existingMap = getAwakenedWeaponsMap();
        if (Object.keys(existingMap).length > 0) {
            revertWeaponAwakening('all', true);
        }

        const plan = buildHeroSignatureAwakeningPlan(mode, cmd.presetId || '', (cmd.customTitle || '').trim());
        if (!plan || !Array.isArray(plan.targets) || plan.targets.length === 0) {
            adapter.log(`⚠️ <strong>Weapon Awakening Notice:</strong> No eligible weapon found in ${esc(adapter.heroName)}'s Backpack or Equipment.`);
            return false;
        }

        const items = adapter.getItems();
        const eq = getEquippedState();
        const customMap = getCustomGearMap();
        const awkMap = getAwakenedWeaponsMap();
        const modStore = getWeaponModsStore();
        let eqChanged = false;
        let modChanged = false;
        let awakenedCount = 0;

        plan.targets.forEach(t => {
            let idx = -1;
            if (t.exactRaw) {
                idx = items.findIndex(r => r === t.exactRaw || normKey(r) === normKey(t.exactRaw));
            }
            if (idx === -1 && Array.isArray(t.matchKeywords)) {
                idx = items.findIndex(r => {
                    const low = String(r || '').toLowerCase();
                    return t.matchKeywords.some(kw => low.includes(kw.toLowerCase()));
                });
            }
            if (idx === -1 && t.fallbackCreateRaw) {
                items.unshift(t.fallbackCreateRaw);
                idx = 0;
            }
            if (idx === -1) return;

            const origRaw = items[idx];
            const origParsed = parseItem(origRaw);
            const oldKey = normKey(origRaw);
            const nextRaw = `${origParsed.qty > 1 ? origParsed.qty + 'x ' : ''}${t.newRaw}`.trim();
            const newKey = normKey(nextRaw);

            items[idx] = nextRaw;
            customMap[newKey] = t.meta;
            if (t.lore) {
                registerCustomLoreFromMeta(t.newRaw, {
                    ...t.meta,
                    rarity: t.lore.rarity,
                    cost: t.lore.cost,
                    location: mode === 'cursed' ? 'Domain Zero • Power of the Mists' : 'Barovia Endgame • Dawn Awakening',
                    mechanics: t.lore.mechanics,
                    lore: mode === 'cursed'
                        ? 'Cold silver-violet mist coils permanently along its frame, answering the call of Domain Zero.'
                        : 'Warm, unbroken dawnlight hums along its edge in defiance of Barovia\'s four-century night.'
                });
            }

            Object.keys(eq).forEach(slotId => {
                if (slotId !== '_grip' && eq[slotId] === oldKey) {
                    eq[slotId] = newKey;
                    eqChanged = true;
                }
            });
            if (t.autoEquipSlot && !Object.values(eq).includes(newKey)) {
                eq[t.autoEquipSlot] = newKey;
                if (t.autoEquipGrip) eq._grip = t.autoEquipGrip;
                eqChanged = true;
            }
            replacePresetWeaponPointers(oldKey, newKey);

            let prevCoreBackup = null;
            if (t.injectCore && t.injectCore.slotId && t.injectCore.modObj) {
                const curSlots = { ...getWeaponSlotsMap(t.wid) };
                const prevMod = curSlots[t.injectCore.slotId] || null;
                if (prevMod && prevMod.modKey && !String(prevMod.modKey).includes('_core_')) {
                    prevCoreBackup = prevMod;
                    addRawItemToList(items, prevMod.raw || prevMod.modName, 1);
                }
                curSlots[t.injectCore.slotId] = t.injectCore.modObj;
                modStore.mods[t.wid] = { slots: curSlots };
                modChanged = true;
            }

            awkMap[t.wid] = {
                wid: t.wid,
                mode,
                originalRaw: origRaw,
                originalKey: oldKey,
                awakenedRaw: t.newRaw,
                awakenedKey: newKey,
                displayName: t.displayName || t.newRaw,
                statsInWeaponMeta: Boolean(t.statsInWeaponMeta),
                atkBonus: t.atkBonus || 0,
                dmgBonus: t.dmgBonus || 0,
                acBonus: t.acBonus || 0,
                saveBonus: t.saveBonus || 0,
                spellDcBonus: t.spellDcBonus || 0,
                spellAtkBonus: t.spellAtkBonus || 0,
                initBonus: t.initBonus || 0,
                extraDice: t.extraDice || null,
                extraType: t.extraType || null,
                isSilvered: Boolean(t.isSilvered),
                isMagical: Boolean(t.isMagical),
                mistSight: Boolean(t.mistSight),
                saveNote: t.saveNote || '',
                curseNote: t.curseNote || '',
                badgeLabel: t.badgeLabel || '',
                summary: (t.meta && t.meta.summary) || '',
                injectedCoreSlot: t.injectCore ? t.injectCore.slotId : null,
                injectedCoreKey: (t.injectCore && t.injectCore.modObj) ? t.injectCore.modObj.modKey : null,
                prevCoreBackup
            };
            awakenedCount++;
        });

        if (awakenedCount === 0) return false;
        adapter.saveItems(items);
        saveCustomGearMap(customMap);
        saveAwakenedWeaponsMap(awkMap);
        if (eqChanged) saveEquippedState(eq);
        if (modChanged) saveWeaponModsStore(modStore);

        applyEquipmentToSheet(true);
        refreshAllAmmoDisplays();
        syncHeroStateToFirebase(true);
        const bannerIcon = mode === 'cursed' ? '🩸🌫️' : '🟠☀️';
        const bannerColor = mode === 'cursed' ? '#fecdd3' : '#fef08a';
        adapter.log(`${bannerIcon} <strong style="color:${bannerColor};">SIGNATURE WEAPON AWAKENED (${mode === 'cursed' ? 'CURSED MIST FORM' : 'LEGENDARY DAWN FORM'}):</strong> <strong>${esc(plan.title)}</strong>!`);
        return true;
    }

    function revertWeaponAwakening(targetTag = 'all', silent = false) {
        if (!adapter) return false;
        const awkMap = getAwakenedWeaponsMap();
        const entries = Object.values(awkMap).filter(a => a && (targetTag === 'all' || a.wid === targetTag));
        if (entries.length === 0) return false;

        const items = adapter.getItems();
        const eq = getEquippedState();
        const customMap = getCustomGearMap();
        const modStore = getWeaponModsStore();
        let eqChanged = false;
        let modChanged = false;

        entries.forEach(a => {
            const idx = items.findIndex(r => normKey(r) === a.awakenedKey || r === a.awakenedRaw);
            const cleanOrig = a.originalRaw || a.originalKey;
            const origKey = normKey(cleanOrig);
            if (idx !== -1 && cleanOrig) {
                items[idx] = cleanOrig;
            }
            if (a.awakenedKey && customMap[a.awakenedKey]) {
                delete customMap[a.awakenedKey];
            }
            Object.keys(eq).forEach(sid => {
                if (sid !== '_grip' && eq[sid] === a.awakenedKey && origKey) {
                    eq[sid] = origKey;
                    eqChanged = true;
                }
            });
            replacePresetWeaponPointers(a.awakenedKey, origKey);

            if (a.injectedCoreSlot && modStore.mods[a.wid] && modStore.mods[a.wid].slots) {
                const slots = { ...modStore.mods[a.wid].slots };
                if (slots[a.injectedCoreSlot] && (!a.injectedCoreKey || slots[a.injectedCoreSlot].modKey === a.injectedCoreKey)) {
                    if (a.prevCoreBackup) slots[a.injectedCoreSlot] = a.prevCoreBackup;
                    else delete slots[a.injectedCoreSlot];
                    if (Object.keys(slots).length === 0) delete modStore.mods[a.wid];
                    else modStore.mods[a.wid] = { slots };
                    modChanged = true;
                }
            }
            delete awkMap[a.wid];
        });

        adapter.saveItems(items);
        saveCustomGearMap(customMap);
        saveAwakenedWeaponsMap(awkMap);
        if (eqChanged) saveEquippedState(eq);
        if (modChanged) saveWeaponModsStore(modStore);

        applyEquipmentToSheet(true);
        refreshAllAmmoDisplays();
        syncHeroStateToFirebase(true);
        if (!silent) {
            adapter.log(`↺ <strong>Reverted Signature Weapon Awakening:</strong> Restored original starter weapon state.`);
        }
        return true;
    }

    // =========================================================================
    // DISCREET PRIVATE & GROUP MESSAGING ENGINE (IN TRADE MODAL)
    // =========================================================================
    const WHISPER_RTDB_SUBPATH = 'dm_state/whispers';
    let hasLoadedCloudWhispers = false;

    function getMsgReadStorageKey() { return `cos_msg_read_${adapter ? adapter.heroId : 'hero'}_v1`; }
    function getMsgThreadsStorageKey() {
        const room = window.COS_CAMPAIGN_ROOM || 'curse_of_strahd_main';
        return `cos_whisper_threads_${room}_${adapter ? adapter.heroId : 'hero'}_v1`;
    }

    function getMsgReadMap() {
        try {
            const raw = localStorage.getItem(getMsgReadStorageKey());
            return raw ? (JSON.parse(raw) || {}) : {};
        } catch (e) { return {}; }
    }

    function saveMsgReadMap(map) {
        try { localStorage.setItem(getMsgReadStorageKey(), JSON.stringify(map)); } catch (e) {}
    }

    function loadCachedMsgThreads() {
        if (!adapter) return;
        try {
            const raw = localStorage.getItem(getMsgThreadsStorageKey());
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return;
            const myId = adapter.heroId;
            const clean = {};
            Object.entries(parsed).forEach(([tid, tObj]) => {
                if (!tObj || typeof tObj !== 'object') return;
                const parts = Array.isArray(tObj.participants) ? tObj.participants : tid.split('_');
                if (parts.includes(myId)) {
                    clean[tid] = {
                        participants: parts,
                        updatedAt: tObj.updatedAt || 0,
                        messages: (tObj.messages && typeof tObj.messages === 'object') ? tObj.messages : {}
                    };
                }
            });
            msgThreads = clean;
        } catch (e) {}
    }

    function saveCachedMsgThreads() {
        if (!adapter) return;
        try {
            localStorage.setItem(getMsgThreadsStorageKey(), JSON.stringify(msgThreads || {}));
        } catch (e) {}
    }

    function computeThreadId(participantIds) {
        return [...new Set((participantIds || []).map(x => String(x).toLowerCase().trim()).filter(Boolean))].sort().join('_');
    }

    function formatThreadTitle(participants) {
        if (!Array.isArray(participants) || !adapter) return 'Conversation';
        const others = participants.filter(id => id !== adapter.heroId);
        if (others.length === 0) return 'Notes';
        return others.map(id => {
            if (id === 'dm') return '🏰 DM';
            const m = PARTY_MEMBERS.find(p => p.id === id);
            return m ? `${m.emoji ? m.emoji + ' ' : ''}${m.name}` : id;
        }).join(' + ');
    }

    function getThreadMessagesList(threadObj) {
        if (!threadObj || !threadObj.messages || typeof threadObj.messages !== 'object') return [];
        return Object.entries(threadObj.messages)
            .map(([id, m]) => ({ id, ...(m || {}) }))
            .filter(m => m && typeof m.text === 'string' && m.text.trim().length > 0)
            .sort((a, b) => (a.ts || 0) - (b.ts || 0));
    }

    function getThreadUnreadCount(threadId) {
        if (!adapter) return 0;
        const t = msgThreads[threadId];
        if (!t) return 0;
        const readTs = getMsgReadMap()[threadId] || 0;
        return getThreadMessagesList(t).filter(m => m.senderId !== adapter.heroId && (m.ts || 0) > readTs).length;
    }

    function getTotalUnreadMessages() {
        return Object.keys(msgThreads).reduce((sum, tid) => sum + getThreadUnreadCount(tid), 0);
    }

    function markThreadRead(threadId) {
        if (!threadId) return;
        const map = getMsgReadMap();
        map[threadId] = Date.now();
        saveMsgReadMap(map);
        renderHubPanel();
        renderHeaderBadges();
    }

    function ensureDefaultMsgSelection(markRead = true) {
        if (!adapter) return;
        const cleanSel = Array.from(msgSelectedRecips).filter(id => id && id !== adapter.heroId);
        if (msgActiveThreadId && cleanSel.length > 0) {
            if (markRead) markThreadRead(msgActiveThreadId);
            return;
        }
        const sortedThreads = Object.entries(msgThreads)
            .map(([tid, t]) => ({
                tid,
                participants: Array.isArray(t?.participants) ? t.participants : tid.split('_'),
                updatedAt: t?.updatedAt || 0,
                unread: getThreadUnreadCount(tid),
                msgCount: getThreadMessagesList(t).length
            }))
            .filter(t => t.participants.includes(adapter.heroId) && t.participants.some(id => id !== adapter.heroId))
            .sort((a, b) => {
                if (b.unread !== a.unread) return b.unread - a.unread;
                if ((b.updatedAt || 0) !== (a.updatedAt || 0)) return (b.updatedAt || 0) - (a.updatedAt || 0);
                return b.msgCount - a.msgCount;
            });

        if (sortedThreads.length > 0) {
            const best = sortedThreads[0];
            msgActiveThreadId = best.tid;
            msgSelectedRecips = new Set(best.participants.filter(id => id !== adapter.heroId));
        } else {
            msgSelectedRecips = new Set(['dm']);
            msgActiveThreadId = computeThreadId([adapter.heroId, 'dm']);
        }
        if (markRead && msgActiveThreadId) {
            markThreadRead(msgActiveThreadId);
        }
    }

    function scrollMsgLogToBottom(focusInput = false) {
        requestAnimationFrame(() => {
            const logEl = document.getElementById('rpg-msg-log');
            if (logEl) logEl.scrollTop = logEl.scrollHeight;
            if (focusInput) {
                const inp = document.getElementById('rpg-msg-input');
                if (inp && !inp.disabled) inp.focus();
            }
        });
    }

    function startMessagesListener() {
        if (!firebaseReady || !rtdb || !adapter) return;
        campaignRtdbRef(WHISPER_RTDB_SUBPATH).on('value', snap => {
            const val = snap.val() || {};
            const myId = adapter.heroId;
            const now = Date.now();
            const filtered = {};
            Object.entries(val).forEach(([tid, tObj]) => {
                if (!tObj || typeof tObj !== 'object') return;
                const parts = Array.isArray(tObj.participants) ? tObj.participants : tid.split('_');
                if (parts.includes(myId)) {
                    filtered[tid] = {
                        participants: parts,
                        updatedAt: tObj.updatedAt || 0,
                        messages: (tObj.messages && typeof tObj.messages === 'object') ? { ...tObj.messages } : {}
                    };
                }
            });

            // Preserve any brand-new optimistic messages (<8s old) or unsynced offline threads on first connect
            Object.entries(msgThreads).forEach(([tid, localThread]) => {
                if (!localThread || !localThread.messages) return;
                const parts = Array.isArray(localThread.participants) ? localThread.participants : tid.split('_');
                if (!parts.includes(myId)) return;
                Object.entries(localThread.messages).forEach(([mid, mObj]) => {
                    if (!mObj) return;
                    const isRecentOptimistic = (now - (mObj.ts || 0)) < 8000;
                    const missingInCloud = !filtered[tid] || !filtered[tid].messages || !filtered[tid].messages[mid];
                    if (missingInCloud && (isRecentOptimistic || !hasLoadedCloudWhispers)) {
                        if (!filtered[tid]) {
                            filtered[tid] = {
                                participants: parts,
                                updatedAt: localThread.updatedAt || mObj.ts || now,
                                messages: {}
                            };
                        }
                        filtered[tid].messages[mid] = mObj;
                        if ((mObj.ts || 0) > (filtered[tid].updatedAt || 0)) {
                            filtered[tid].updatedAt = mObj.ts;
                        }
                        if (!hasLoadedCloudWhispers) {
                            campaignRtdbRef(`${WHISPER_RTDB_SUBPATH}/${tid}`).update({
                                participants: parts,
                                updatedAt: filtered[tid].updatedAt,
                                [`messages/${mid}`]: mObj
                            }).catch(() => {});
                        }
                    }
                });
            });

            hasLoadedCloudWhispers = true;
            msgThreads = filtered;
            saveCachedMsgThreads();

            if (tradeActiveTab === 'messages' && isTradeViewActive()) {
                ensureDefaultMsgSelection(true);
                renderTradeModal();
                renderHeaderBadges();
            } else {
                renderHubPanel();
                renderHeaderBadges();
                if (isTradeViewActive()) renderTradeModal();
            }
        }, err => console.warn('[COS_RPG] Whispers RTDB listener error:', err));
    }

    function toggleMsgRecipient(recipId) {
        if (!recipId || (adapter && recipId === adapter.heroId)) return;
        if (msgSelectedRecips.has(recipId)) msgSelectedRecips.delete(recipId);
        else msgSelectedRecips.add(recipId);
        if (msgSelectedRecips.size > 0 && adapter) {
            msgActiveThreadId = computeThreadId([adapter.heroId, ...Array.from(msgSelectedRecips)]);
            markThreadRead(msgActiveThreadId);
        } else {
            msgActiveThreadId = null;
        }
        renderTradeModal();
    }

    function setQuickMsgThread(preset) {
        if (!adapter) return;
        const myId = adapter.heroId;
        const partyPeers = PARTY_MEMBERS.map(m => m.id).filter(id => id !== myId && id !== 'dm');
        if (preset === 'dm') {
            msgSelectedRecips = new Set(['dm']);
        } else if (preset === 'party') {
            msgSelectedRecips = new Set(partyPeers);
        } else if (preset === 'all') {
            msgSelectedRecips = new Set([...partyPeers, 'dm']);
        } else if (preset && preset !== myId) {
            msgSelectedRecips = new Set([preset]);
        }
        if (msgSelectedRecips.size > 0) {
            msgActiveThreadId = computeThreadId([myId, ...Array.from(msgSelectedRecips)]);
            markThreadRead(msgActiveThreadId);
        }
        renderTradeModal();
    }

    function selectMsgThread(threadId) {
        if (!threadId || !adapter) return;
        msgActiveThreadId = threadId;
        const t = msgThreads[threadId];
        const parts = (t && Array.isArray(t.participants)) ? t.participants : threadId.split('_');
        msgSelectedRecips = new Set(parts.filter(id => id !== adapter.heroId));
        markThreadRead(threadId);
        renderTradeModal();
    }

    function sendWhisperMessage(overrideText = null) {
        if (!adapter) return false;
        const inp = document.getElementById('rpg-msg-input');
        const text = String(overrideText !== null ? overrideText : (inp ? inp.value : '')).trim();
        if (!text) return false;
        const recips = Array.from(msgSelectedRecips).filter(id => id && id !== adapter.heroId);
        if (recips.length === 0) return false;
        const participants = [...new Set([adapter.heroId, ...recips])].sort();
        const tid = computeThreadId(participants);
        msgActiveThreadId = tid;
        const now = Date.now();
        const msgId = `m_${now}_${Math.random().toString(36).slice(2, 7)}`;
        const msgObj = {
            senderId: adapter.heroId,
            senderName: adapter.heroName,
            text,
            ts: now
        };
        if (inp && overrideText === null) inp.value = '';

        // 1. Optimistic local state + localStorage persistence immediately
        if (!msgThreads[tid]) {
            msgThreads[tid] = { participants, updatedAt: now, messages: {} };
        }
        msgThreads[tid].participants = participants;
        msgThreads[tid].updatedAt = now;
        if (!msgThreads[tid].messages || typeof msgThreads[tid].messages !== 'object') {
            msgThreads[tid].messages = {};
        }
        msgThreads[tid].messages[msgId] = msgObj;
        saveCachedMsgThreads();

        // 2. Atomic multi-path push to live Firebase RTDB (dm_state/whispers)
        if (firebaseReady && rtdb) {
            const tRef = campaignRtdbRef(`${WHISPER_RTDB_SUBPATH}/${tid}`);
            tRef.update({
                participants,
                updatedAt: now,
                [`messages/${msgId}`]: msgObj
            }).catch(err => console.warn('[COS_RPG] Whisper send failed:', err));
        }

        markThreadRead(tid);
        renderTradeModal();
        scrollMsgLogToBottom(true);
        return true;
    }

    function clearWhisperThread(threadId = null) {
        const tid = threadId || msgActiveThreadId;
        if (!tid) return;
        delete msgThreads[tid];
        saveCachedMsgThreads();
        if (firebaseReady && rtdb) {
            campaignRtdbRef(`${WHISPER_RTDB_SUBPATH}/${tid}`).remove().catch(() => {});
        }
        renderHubPanel();
        renderHeaderBadges();
        if (isTradeViewActive()) renderTradeModal();
    }

    function clearAllMyWhisperThreads() {
        if (!adapter) return;
        const myId = adapter.heroId;
        const myThreadIds = Object.keys(msgThreads).filter(tid => {
            const parts = msgThreads[tid]?.participants || tid.split('_');
            return parts.includes(myId);
        });
        myThreadIds.forEach(tid => {
            delete msgThreads[tid];
            if (firebaseReady && rtdb) {
                campaignRtdbRef(`${WHISPER_RTDB_SUBPATH}/${tid}`).remove().catch(() => {});
            }
        });
        saveCachedMsgThreads();
        saveMsgReadMap({});
        renderHubPanel();
        renderHeaderBadges();
        if (isTradeViewActive() && tradeActiveTab === 'messages') {
            renderTradeModal();
        }
    }

    function applyRestoredCheckpoint(cp, opts = {}) {
        if (!cp || !adapter) return;
        const isRemoteSync = Boolean(opts && opts.fromRemoteSync);
        const isSilent = Boolean(opts && opts.silent);
        const prevApplyingRemote = isApplyingRemoteHeroState;
        if (isRemoteSync) isApplyingRemoteHeroState = true;
        try {
            // 1. Restore Backpack Items first so equipped slots resolve against restored inventory
            if (Array.isArray(cp.items)) {
                adapter.saveItems([...cp.items]);
            }

            // 2. Restore Custom Gear metadata
            if (cp.customGearMap && typeof cp.customGearMap === 'object') {
                saveCustomGearMap(cp.customGearMap);
            }

            // 3. Restore Equipped Gear map (full raw map, or gracefully rebuild from legacy equippedSlots labels!)
            if (cp.equippedMap && typeof cp.equippedMap === 'object') {
                saveEquippedState(cp.equippedMap);
            } else if (cp.equippedSlots && typeof cp.equippedSlots === 'object') {
                const rebuilt = {};
                const activeSlots = getActiveSlots();
                const curItems = adapter.getItems();
                Object.entries(cp.equippedSlots).forEach(([slotLabel, itemLabel]) => {
                    const slotObj = activeSlots.find(s => s.label === slotLabel);
                    if (!slotObj || !itemLabel) return;
                    const is2H = /\(2H\)/i.test(String(itemLabel));
                    const cleanLbl = String(itemLabel).replace(/\s*\(2H\)\s*/ig, '').trim();
                    const cleanNorm = normKey(cleanLbl);
                    const foundRaw = curItems.find(r => normKey(r) === cleanNorm || normKey(shortLabel(r)) === cleanNorm || normKey(r).includes(cleanNorm));
                    if (foundRaw) {
                        rebuilt[slotObj.id] = normKey(foundRaw);
                        if (slotObj.id === 'mainHand') rebuilt._grip = is2H ? '2h' : '1h';
                    }
                });
                if (Object.keys(rebuilt).length > 0) saveEquippedState(rebuilt);
            }

            // 4. Restore Presets, Weapon Mods, Coatings & Specialty Ammo
            if (cp.rawUnifiedPresets && typeof cp.rawUnifiedPresets === 'object') {
                try { localStorage.setItem(getUnifiedPresetsKey(), JSON.stringify(cp.rawUnifiedPresets)); } catch (e) {}
            }
            if (cp.weaponMods && typeof cp.weaponMods === 'object') {
                saveWeaponModsStore({ mods: cp.weaponMods });
            } else {
                localStorage.removeItem(getWeaponModsStorageKey());
            }
            if (cp.weaponCoatings && typeof cp.weaponCoatings === 'object') {
                saveWeaponCoatingStore({ coatings: cp.weaponCoatings });
            } else {
                localStorage.removeItem(getWeaponCoatingStorageKey());
            }
            if (cp.weaponAmmo && typeof cp.weaponAmmo === 'object') {
                try { localStorage.setItem(getAmmoStorageKey(), JSON.stringify({ weapons: cp.weaponAmmo })); } catch (e) {}
            } else {
                localStorage.removeItem(getAmmoStorageKey());
            }
            if (cp.awakenedWeapons && typeof cp.awakenedWeapons === 'object') {
                saveAwakenedWeaponsMap(cp.awakenedWeapons);
            } else {
                saveAwakenedWeaponsMap({});
            }
            if (cp.rolledInit && typeof cp.rolledInit === 'object' && typeof cp.rolledInit.total === 'number') {
                latestRolledInit = { ...cp.rolledInit };
            } else if (cp.rolledInit === null) {
                latestRolledInit = null;
            }

            // 5. Restore HUD State (Concentration, Statuses, Death Saves) while preserving strictly device-local UI prefs
            // (NEVER overwrite cos_sheet_view_mode_v1, cos_sheet_tablet_orient_v1, cos_sheet_theme_v1, cos_dice_mode_<heroId>_v1, or rightTab/mobileTab!)
            hudState = {
                conc: (typeof cp.concentration === 'string' && cp.concentration.trim()) ? cp.concentration.trim() : null,
                statuses: Array.isArray(cp.conditions) ? cp.conditions.filter(id => STATUS_CATALOG.some(s => s.id === id)) : [],
                deathSaves: (cp.deathSaves && typeof cp.deathSaves === 'object')
                    ? { succ: Math.max(0, Math.min(3, parseInt(cp.deathSaves.succ) || 0)), fail: Math.max(0, Math.min(3, parseInt(cp.deathSaves.fail) || 0)) }
                    : { succ: 0, fail: 0 },
                turn: (isRemoteSync && hudState.turn)
                    ? { ...hudState.turn }
                    : { action: true, bonus: true, reaction: true, move: true },
                advLocked: isRemoteSync ? Boolean(hudState.advLocked) : false,
                rightTab: normalizeRightTabId(hudState.rightTab),
                mobileTab: normalizeMobileTabId(hudState.mobileTab),
                tabPrefV3: true,
                skillsTrainedOnly: Boolean(hudState.skillsTrainedOnly),
                showPartyHud: isRemoteSync
                    ? Boolean(hudState.showPartyHud)
                    : (typeof cp.showPartyHud === 'boolean' ? cp.showPartyHud : Boolean(hudState.showPartyHud))
            };
            saveHudState();
            syncPartyHudVisibility();

            // 6. Restore native sheet variables (HP, Temp HP, Gold/SP, Slots, Resources, Notes)
            if (typeof adapter.restoreSheetState === 'function') {
                const statePayload = (cp.sheetState && typeof cp.sheetState === 'object')
                    ? { ...cp.sheetState, notes: Array.isArray(cp.sheetState.notes) ? cp.sheetState.notes : cp.notes }
                    : {
                        curHP: typeof cp.curHp === 'number' ? cp.curHp : undefined,
                        tempHP: typeof cp.tempHp === 'number' ? cp.tempHp : 0,
                        curGP: typeof cp.gp === 'number' ? cp.gp : undefined,
                        curSilver: typeof cp.sp === 'number' ? cp.sp : undefined,
                        notes: Array.isArray(cp.notes) ? cp.notes : undefined
                    };
                adapter.restoreSheetState(statePayload);
            }

            // 7. Refresh all UI panels (never overwrite synced_checkpoint, and never echo-write on remote sync!)
            lastAppliedPresetId = null;
            presetEditor = null;
            applyEquipmentToSheet(true);
            renderStatusStrip();
            renderActionEconomyBar();
            const vitalsAfter = parseCurrentVitalsFromDom();
            prevTrackedHp = { cur: vitalsAfter.cur, max: vitalsAfter.max, temp: vitalsAfter.temp };
            renderDeathSavesBox(vitalsAfter.cur);
            renderPartyMiniHud();
            syncCombatActionLocks();

            if (isRemoteSync) {
                const remoteTs = Number(cp.updatedAt || cp.syncedAt || 0);
                if (remoteTs > 0) {
                    lastAppliedCloudTs = Math.max(lastAppliedCloudTs, remoteTs);
                    setLocalUpdatedAt(remoteTs);
                }
                lastSyncedFingerprint = computeHeroSyncFingerprint(buildHeroSnapshot());
            } else {
                syncHeroStateToFirebase(true);
                if (!isSilent) {
                    const whenTxt = cp.syncedTimeStr
                        ? cp.syncedTimeStr
                        : (cp.syncedAt ? new Date(cp.syncedAt).toLocaleString() : 'Last Saved');
                    adapter.log(`🔄 <strong>Restored to Last ☁️ Sync to DM Checkpoint (${esc(whenTxt)})!</strong> All unsaved changes since your last sync have been undone.`);
                }
            }
        } catch (e) {
            console.warn('[COS_RPG] Checkpoint restore error:', e);
        } finally {
            if (isRemoteSync) isApplyingRemoteHeroState = prevApplyingRemote;
        }
    }

    function executeOfficialBaselineReset(alsoUpdateCloudCheckpoint = false) {
        try {
            if (typeof window.resetHP === 'function') window.resetHP();
            if (typeof window.resetGoldPurse === 'function') window.resetGoldPurse();
            if (typeof window.clearGoldHistory === 'function') window.clearGoldHistory();
            if (typeof window.resetPlayerNotes === 'function') window.resetPlayerNotes();
            adapter.resetItems();
            localStorage.removeItem(getCheckpointBackupKey());
            localStorage.removeItem(getEquipStorageKey());
            localStorage.removeItem(getCustomGearKey());
            localStorage.removeItem(getCustomPresetsKey());
            localStorage.removeItem(getUnifiedPresetsKey());
            localStorage.removeItem(getLocalDmOverrideKey());
            localStorage.removeItem(getAmmoStorageKey());
            localStorage.removeItem(getWeaponModsStorageKey());
            localStorage.removeItem(getWeaponCoatingStorageKey());
            localStorage.removeItem(getAwakenedWeaponsStorageKey());
            localStorage.removeItem(getHudStorageKey());
            hudState = {
                conc: null,
                statuses: [],
                deathSaves: { succ: 0, fail: 0 },
                turn: { action: true, bonus: true, reaction: true, move: true },
                advLocked: false,
                rightTab: 'all',
                mobileTab: 'combat',
                tabPrefV3: true,
                skillsTrainedOnly: false
            };
            cloudBootHydrated = true;
            setAppliedBaselineTs(Number(adapter.baselineTimestamp || 0));
            renderStatusStrip();
            renderActionEconomyBar();
            setRightColumnTab('all');
            applySkillsFilter();
            renderDeathSavesBox(parseCurrentVitalsFromDom().cur);
            dmRemoteGearOverride = { enabled: false, note: '' };
            if (firebaseReady && rtdb) {
                campaignRtdbRef(`heroes/${adapter.heroId}/dm_gear_override`).set(null).catch(() => {});
            }
            lastAppliedPresetId = null;
            presetEditor = null;
            applyEquipmentToSheet(true);
            syncCombatActionLocks();
            const baselineLbl = adapter.baselineLabel || 'Official Campaign Baseline';
            if (alsoUpdateCloudCheckpoint) {
                pushSyncedCheckpoint(true, { syncedBy: baselineLbl });
            } else {
                syncHeroStateToFirebase(true);
            }
            adapter.log(`🔄 <strong>Sheet Reset to ${esc(baselineLbl)}!</strong> All unsaved &amp; test changes have been cleared.`);
        } catch (e) {
            console.warn('[COS_RPG] Reset error:', e);
        }
    }
    const executeSession1FactoryReset = executeOfficialBaselineReset;

    function resetSheetToOfficialBaseline(skipConfirm = false) {
        if (!adapter) return;
        let localCp = null;
        try {
            const raw = localStorage.getItem(getCheckpointBackupKey());
            if (raw) localCp = JSON.parse(raw);
        } catch (e) {}

        const bakedTs = Number(adapter.baselineTimestamp || 0);
        const baselineLbl = adapter.baselineLabel || 'Official Campaign Baseline';

        const finishReset = (cloudCp) => {
            let bestCp = null;
            const localTs = (localCp && localCp.syncedAt) ? Number(localCp.syncedAt) : 0;
            const cloudTs = (cloudCp && cloudCp.syncedAt) ? Number(cloudCp.syncedAt) : 0;
            if (cloudCp && cloudTs >= localTs) bestCp = cloudCp;
            else if (localCp) bestCp = localCp;
            else if (cloudCp) bestCp = cloudCp;

            const bestTs = (bestCp && bestCp.syncedAt) ? Number(bestCp.syncedAt) : 0;
            const checkpointIsFresh = Boolean(bestCp && (!bakedTs || bestTs >= bakedTs));

            if (checkpointIsFresh) {
                const whenTxt = bestCp.syncedTimeStr
                    ? bestCp.syncedTimeStr
                    : (bestCp.syncedAt ? new Date(bestCp.syncedAt).toLocaleString() : 'last saved');
                const byTxt = bestCp.syncedBy ? ` by ${bestCp.syncedBy}` : '';
                if (!skipConfirm && typeof window.confirm === 'function') {
                    const ok = window.confirm(`Restore ${adapter.heroName}'s sheet back to the last official ☁️ Sync checkpoint (${whenTxt}${byTxt})? This undoes all unsaved/test changes since that sync.`);
                    if (!ok) return;
                }
                applyRestoredCheckpoint(bestCp);
                return;
            }

            // Baked GitHub HTML baseline is newer than any stale cloud/local checkpoint (or none exists yet)
            if (!skipConfirm && typeof window.confirm === 'function') {
                const staleNote = bestCp ? ' (ignoring older previous-session checkpoint)' : '';
                const ok = window.confirm(`Reset ${adapter.heroName}'s sheet to the official ${baselineLbl}${staleNote}? This clears all unsaved/test changes and updates your baseline.`);
                if (!ok) return;
            }
            executeOfficialBaselineReset(true);
        };

        if (firebaseReady && rtdb) {
            campaignRtdbRef(`heroes/${adapter.heroId}/synced_checkpoint`).once('value').then(snap => {
                finishReset(snap.val() || null);
            }).catch(() => {
                finishReset(null);
            });
        } else {
            finishReset(null);
        }
    }

    function transfersCol() {
        const room = window.COS_CAMPAIGN_ROOM || 'curse_of_strahd_main';
        return firestoreDb.collection('campaigns').doc(room).collection('transfers');
    }

    function handleIncomingOutgoingUpdate(nextIncoming, nextOutgoing) {
        const brandNew = nextIncoming.filter(t => !lastKnownIncomingIds.has(t.id));
        incomingTrades = nextIncoming;
        outgoingTrades = nextOutgoing;
        lastKnownIncomingIds = new Set(nextIncoming.map(t => t.id));
        renderIncomingBanner();
        renderHubPanel();
        renderHeaderBadges();
        if (isTradeViewActive()) renderTradeModal();
        if (brandNew.length > 0) {
            const first = brandNew[0];
            const desc = first.kind === 'gold'
                ? `${first.gp || 0} GP ${first.sp || 0} SP`
                : `${first.qty > 1 ? first.qty + 'x ' : ''}${shortLabel(first.itemRaw)}`;
            announceStatus(`Incoming transfer from ${first.fromName}: ${desc}. Actions available.`);
        }
    }

    function bootAndWatchHeroStateSync() {
        if (!firebaseReady || !rtdb || !adapter) return;
        if (unsubHeroStateRef && unsubHeroStateHandler) {
            try { unsubHeroStateRef.off('value', unsubHeroStateHandler); } catch (e) {}
            unsubHeroStateRef = null;
            unsubHeroStateHandler = null;
        }
        if (heroSyncTimer) {
            clearTimeout(heroSyncTimer);
            heroSyncTimer = null;
        }
        cloudBootHydrated = false;

        const stateRef = campaignRtdbRef(`heroes/${adapter.heroId}/state`);
        const bakedTs = Number(adapter.baselineTimestamp || 0);

        const attachLiveHeroStateListener = () => {
            const handler = (snap) => {
                try {
                    const val = (snap && typeof snap.val === 'function') ? snap.val() : null;
                    if (!val || typeof val !== 'object') return;
                    if (val.clientId && val.clientId === HERO_CLIENT_ID) return;
                    if (isApplyingRemoteHeroState) return;
                    const remoteTs = Number(val.updatedAt || 0);
                    if (!remoteTs || remoteTs <= lastAppliedCloudTs) return;
                    if (bakedTs > 0 && remoteTs < bakedTs) return;

                    applyRestoredCheckpoint(val, { silent: true, fromRemoteSync: true });
                    lastAppliedCloudTs = Math.max(lastAppliedCloudTs, remoteTs);
                    setLocalUpdatedAt(remoteTs);
                    lastSyncedFingerprint = computeHeroSyncFingerprint(buildHeroSnapshot());

                    if (adapter && typeof adapter.log === 'function') {
                        adapter.log(`🔄 <span style="color:var(--accent-blue, #38bdf8); font-weight:700;">Synced live from your other device</span>`);
                    }
                    announceStatus('Synced live from your other device.');
                } catch (err) {
                    console.warn('[COS_RPG] Live cross-device sync error:', err);
                }
            };
            stateRef.on('value', handler, err => console.warn('[COS_RPG] Hero state listener error:', err));
            unsubHeroStateRef = stateRef;
            unsubHeroStateHandler = handler;
        };

        stateRef.once('value').then((snap) => {
            try {
                const cloudState = (snap && typeof snap.val === 'function') ? snap.val() : null;
                const localTs = getLocalUpdatedAt();
                const cloudTs = (cloudState && typeof cloudState === 'object') ? Number(cloudState.updatedAt || 0) : 0;

                if (cloudState && typeof cloudState === 'object' && cloudTs > localTs && cloudTs >= bakedTs) {
                    applyRestoredCheckpoint(cloudState, { silent: true, fromRemoteSync: true });
                    lastAppliedCloudTs = Math.max(lastAppliedCloudTs, cloudTs);
                    setLocalUpdatedAt(cloudTs);
                    lastSyncedFingerprint = computeHeroSyncFingerprint(buildHeroSnapshot());
                    cloudBootHydrated = true;
                } else {
                    if (cloudTs > 0 && cloudTs >= bakedTs) {
                        lastAppliedCloudTs = Math.max(lastAppliedCloudTs, cloudTs);
                    }
                    cloudBootHydrated = true;
                    const curSnap = buildHeroSnapshot();
                    const curFp = computeHeroSyncFingerprint(curSnap);
                    const cloudFp = (cloudState && typeof cloudState === 'object') ? computeHeroSyncFingerprint(cloudState) : '';
                    if (cloudState && cloudTs >= bakedTs && localTs === cloudTs && curFp === cloudFp) {
                        lastSyncedFingerprint = curFp;
                    } else {
                        syncHeroStateToFirebase(true);
                    }
                }
            } catch (err) {
                console.warn('[COS_RPG] Cloud boot hydration error:', err);
                cloudBootHydrated = true;
            }
            attachLiveHeroStateListener();
        }).catch((err) => {
            console.warn('[COS_RPG] Cloud boot read failed, continuing with local state:', err);
            cloudBootHydrated = true;
            attachLiveHeroStateListener();
        });
    }

    function startTransferListeners() {
        if (!firebaseReady || !adapter) return;
        if (unsubRtdbRef && unsubRtdbHandler) {
            unsubRtdbRef.off('value', unsubRtdbHandler);
            unsubRtdbRef = null;
            unsubRtdbHandler = null;
        }
        if (unsubIncoming) unsubIncoming();
        if (unsubOutgoing) unsubOutgoing();
        if (unsubDeclined) unsubDeclined();

        // Primary: Firebase Realtime Database (dnd-curse-of-strahd-467ea-default-rtdb)
        if (rtdb) {
            const ref = transfersRtdbRef();
            const handler = snap => {
                const val = snap.val() || {};
                const nextIncoming = [];
                const nextOutgoing = [];
                const nowMs = Date.now();
                const STALE_MS = 24 * 60 * 60 * 1000; // 24 hours
                Object.entries(val).forEach(([id, d]) => {
                    if (!d || typeof d !== 'object') return;
                    // Auto-prune completed/cancelled/refunded transfers or 24h-expired DM drops
                    if (
                        d.status === 'accepted' ||
                        d.status === 'cancelled' ||
                        (d.status === 'declined' && (d.refunded || d.fromId === 'dm')) ||
                        (d.status === 'pending' && d.fromId === 'dm' && d.createdAt && (nowMs - d.createdAt > STALE_MS))
                    ) {
                        ref.child(id).remove().catch(() => {});
                        return;
                    }
                    const rec = { id, ...d };
                    if (d.toId === adapter.heroId && d.status === 'pending') {
                        nextIncoming.push(rec);
                    }
                    if (d.fromId === adapter.heroId && d.status === 'pending') {
                        nextOutgoing.push(rec);
                    }
                    if (d.fromId === adapter.heroId && d.status === 'declined' && !d.refunded) {
                        ref.child(id).child('refunded').transaction(cur => cur ? undefined : true, (err, committed) => {
                            if (!err && committed) {
                                refundTransferPayload(d, `↩️ ${d.toName} declined your transfer — returned safely!`);
                                ref.child(id).remove().catch(() => {});
                            }
                        });
                    }
                });
                handleIncomingOutgoingUpdate(nextIncoming, nextOutgoing);
            };
            ref.on('value', handler, err => console.warn('[COS_RPG] RTDB listener error:', err));
            unsubRtdbRef = ref;
            unsubRtdbHandler = handler;
            startCloudVaultAndCommandListeners();
            bootAndWatchHeroStateSync();
            return;
        }

        if (!firestoreDb) return;
        // Fallback: Cloud Firestore
        unsubIncoming = transfersCol()
            .where('toId', '==', adapter.heroId)
            .where('status', '==', 'pending')
            .onSnapshot(snap => {
                const nextList = [];
                snap.forEach(doc => nextList.push({ id: doc.id, ...doc.data() }));
                handleIncomingOutgoingUpdate(nextList, outgoingTrades);
            }, err => console.warn('[COS_RPG] Incoming listener error:', err));

        unsubOutgoing = transfersCol()
            .where('fromId', '==', adapter.heroId)
            .where('status', '==', 'pending')
            .onSnapshot(snap => {
                const list = [];
                snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
                outgoingTrades = list;
                if (isTradeViewActive()) renderTradeModal();
            }, err => console.warn('[COS_RPG] Outgoing listener error:', err));

        unsubDeclined = transfersCol()
            .where('fromId', '==', adapter.heroId)
            .where('status', '==', 'declined')
            .onSnapshot(snap => {
                snap.forEach(doc => {
                    const d = doc.data();
                    if (d.refunded) {
                        doc.ref.delete().catch(() => {});
                        return;
                    }
                    doc.ref.update({ refunded: true }).then(() => {
                        refundTransferPayload(d, `↩️ ${d.toName} declined your transfer — returned safely!`);
                        doc.ref.delete().catch(() => {});
                    }).catch(() => {});
                });
            }, () => {});
    }

    function announceStatus(msg) {
        if (typeof document.ariaNotify === 'function') {
            try { document.ariaNotify(msg); } catch (e) {}
        }
        const live = document.getElementById('rpg-sr-live');
        if (live) live.textContent = msg;
    }

    function refundTransferPayload(data, logPrefix) {
        if (data.kind === 'gold') {
            adapter.addGold(data.gp || 0, data.sp || 0, 'Returned Transfer');
        } else if (data.itemRaw) {
            const items = adapter.getItems();
            addRawItemToList(items, data.itemRaw, data.qty || 1);
            adapter.saveItems(items);
            if (data.customMeta) {
                const map = getCustomGearMap();
                map[normKey(data.itemRaw)] = data.customMeta;
                saveCustomGearMap(map);
                registerCustomAmmoFromMeta(data.customMeta);
                registerCustomLoreFromMeta(data.itemRaw, data.customMeta);
            }
            applyEquipmentToSheet(true);
        }
        adapter.log(`${logPrefix}`);
    }

    function updateTransferDoc(tradeId, fields) {
        if (rtdb) {
            return transfersRtdbRef().child(tradeId).update(fields);
        }
        if (firestoreDb) {
            return transfersCol().doc(tradeId).update(fields);
        }
        return Promise.reject(new Error('No live database connected'));
    }

    function removeTransferDoc(tradeId) {
        if (rtdb) {
            return transfersRtdbRef().child(tradeId).remove();
        }
        if (firestoreDb) {
            return transfersCol().doc(tradeId).delete();
        }
        return Promise.reject(new Error('No live database connected'));
    }

    function acceptLiveTransfer(tradeId) {
        const tr = incomingTrades.find(t => t.id === tradeId);
        if (!tr) return;
        removeTransferDoc(tradeId).then(() => {
            if (tr.kind === 'gold') {
                adapter.addGold(tr.gp || 0, tr.sp || 0, `From ${tr.fromName}`);
                adapter.log(`✅ <strong>Accepted ${tr.gp || 0} GP, ${tr.sp || 0} SP</strong> from <strong>${esc(tr.fromName)}</strong>!`);
            } else {
                const items = adapter.getItems();
                addRawItemToList(items, tr.itemRaw, tr.qty || 1);
                adapter.saveItems(items);
                if (tr.customMeta) {
                    const map = getCustomGearMap();
                    map[normKey(tr.itemRaw)] = tr.customMeta;
                    saveCustomGearMap(map);
                    registerCustomAmmoFromMeta(tr.customMeta);
                    registerCustomLoreFromMeta(tr.itemRaw, tr.customMeta);
                }
                applyEquipmentToSheet(true);
                adapter.log(`✅ <strong>Accepted ${tr.qty > 1 ? tr.qty + 'x ' : ''}${esc(shortLabel(tr.itemRaw))}</strong> from <strong>${esc(tr.fromName)}</strong> into your Backpack!`);
            }
        }).catch(err => {
            adapter.log(`⚠️ Could not accept transfer: ${esc(err.message)}`);
        });
    }

    function declineLiveTransfer(tradeId) {
        const tr = incomingTrades.find(t => t.id === tradeId);
        if (!tr) return;
        if (tr.fromId === 'dm') {
            removeTransferDoc(tradeId).then(() => {
                adapter.log(`❌ <strong>Declined transfer</strong> from ${esc(tr.fromName)}.`);
            }).catch(() => {});
            return;
        }
        updateTransferDoc(tradeId, {
            status: 'declined',
            refunded: false,
            resolvedAt: Date.now()
        }).then(() => {
            adapter.log(`❌ <strong>Declined transfer</strong> from ${esc(tr.fromName)}.`);
        }).catch(() => {});
    }

    function cancelOutgoingTransfer(tradeId) {
        const tr = outgoingTrades.find(t => t.id === tradeId);
        if (!tr) return;
        removeTransferDoc(tradeId).then(() => {
            refundTransferPayload(tr, `↩️ <strong>Cancelled transfer</strong> to ${esc(tr.toName)} — returned to your Backpack/Purse!`);
        }).catch(() => {});
    }

    function encodeTradeCode(payload) {
        const json = JSON.stringify(payload);
        const b64 = btoa(unescape(encodeURIComponent(json)));
        return 'COSTRADE:' + b64;
    }

    function decodeTradeCode(codeStr) {
        const clean = (codeStr || '').trim().replace(/^COSTRADE:/i, '');
        const json = decodeURIComponent(escape(atob(clean)));
        return JSON.parse(json);
    }

    function pushLiveTransferRecord(record) {
        if (rtdb) {
            return transfersRtdbRef().push(record);
        }
        if (firestoreDb) {
            return transfersCol().add(record);
        }
        return Promise.reject(new Error('No live database'));
    }

    function sendTransfer(forceOfflineCode = false) {
        const recipObj = PARTY_MEMBERS.find(m => m.id === tradeRecipient);
        if (!recipObj) {
            adapter.log('⚠️ Select a recipient first!');
            return;
        }
        const note = (document.getElementById('rpg-trade-note')?.value || '').trim().slice(0, 120);
        let payload = {
            cid: 'tr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            fromId: adapter.heroId,
            fromName: `${adapter.heroEmoji} ${adapter.heroName}`,
            toId: recipObj.id,
            toName: recipObj.label,
            note
        };

        if (tradeMode === 'gold') {
            const gp = Math.max(0, parseInt(document.getElementById('rpg-trade-gp')?.value) || 0);
            const sp = Math.max(0, parseInt(document.getElementById('rpg-trade-sp')?.value) || 0);
            if (gp === 0 && sp === 0) {
                adapter.log('⚠️ Enter an amount of GP or SP to send.');
                return;
            }
            const wallet = adapter.getGold();
            if ((gp * 10 + sp) > (wallet.gp * 10 + wallet.sp)) {
                adapter.log(`⚠️ Insufficient funds! You only have ${wallet.gp} GP, ${wallet.sp} SP.`);
                return;
            }
            adapter.spendGold(gp, sp, `Sent to ${recipObj.name}`);
            payload.kind = 'gold';
            payload.gp = gp;
            payload.sp = sp;
        } else {
            const selIdx = parseInt(document.getElementById('rpg-trade-item-select')?.value);
            const qty = Math.max(1, parseInt(document.getElementById('rpg-trade-item-qty')?.value) || 1);
            const items = adapter.getItems();
            if (isNaN(selIdx) || !items[selIdx]) {
                adapter.log('⚠️ Select an item from your Backpack to send.');
                return;
            }
            const raw = items[selIdx];
            const parsed = parseItem(raw);
            const sendQty = Math.min(Math.max(1, qty), parsed.qty);
            const remaining = parsed.qty - sendQty;
            if (remaining <= 0) items.splice(selIdx, 1);
            else items[selIdx] = `${parsed.emoji}${remaining > 1 ? remaining + 'x ' : ''}${parsed.name}`.trim();
            adapter.saveItems(items);

            const customMap = getCustomGearMap();
            const cMeta = customMap[normKey(raw)] || null;
            payload.kind = 'item';
            payload.itemRaw = `${parsed.emoji}${parsed.name}`.trim();
            payload.qty = sendQty;
            payload.customMeta = cMeta;
            applyEquipmentToSheet(true);
        }

        if (firebaseReady && !forceOfflineCode) {
            pushLiveTransferRecord({
                ...payload,
                status: 'pending',
                refunded: false,
                createdAt: Date.now()
            }).then(() => {
                const desc = payload.kind === 'gold'
                    ? `${payload.gp} GP, ${payload.sp} SP`
                    : `${payload.qty > 1 ? payload.qty + 'x ' : ''}${shortLabel(payload.itemRaw)}`;
                adapter.log(`🚀 <strong>Sent Live Transfer to ${esc(recipObj.label)}:</strong> ${esc(desc)}! Waiting for them to click Accept.`);
                renderTradeModal();
            }).catch(err => {
                // Auto-fallback to offline code so item is never lost!
                const code = encodeTradeCode(payload);
                showGeneratedTradeCode(code, `⚠️ Live Firestore write blocked (${err.code || 'rules'}) — Offline Trade Code generated below!`);
            });
        } else {
            const code = encodeTradeCode(payload);
            showGeneratedTradeCode(code, `📲 <strong>Offline Trade Code Ready!</strong> Copy &amp; send this to ${esc(recipObj.label)} to paste into their Trade Inbox:`);
        }
    }

    let lastGeneratedCode = '';
    let lastGeneratedMsg = '';

    function showGeneratedTradeCode(code, msg) {
        lastGeneratedCode = code;
        lastGeneratedMsg = msg;
        renderTradeModal();
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).catch(() => {});
        }
        adapter.log(`📲 <strong>Trade Code copied to clipboard!</strong> Share it with your party member to claim.`);
    }

    function claimOfflineTradeCode(rawCode) {
        const input = (rawCode || document.getElementById('rpg-claim-code-input')?.value || '').trim();
        if (!input) return;
        try {
            const payload = decodeTradeCode(input);
            const claimed = JSON.parse(localStorage.getItem(getClaimedCodesKey()) || '[]');
            if (payload.cid && claimed.includes(payload.cid)) {
                adapter.log('⚠️ This Trade Code was already claimed on this sheet!');
                return;
            }
            if (payload.kind === 'gold') {
                adapter.addGold(payload.gp || 0, payload.sp || 0, `Claimed from ${payload.fromName || 'Ally'}`);
                adapter.log(`✅ <strong>Claimed ${payload.gp || 0} GP, ${payload.sp || 0} SP</strong> from <strong>${esc(payload.fromName || 'Ally')}</strong>!`);
            } else if (payload.itemRaw) {
                const items = adapter.getItems();
                addRawItemToList(items, payload.itemRaw, payload.qty || 1);
                adapter.saveItems(items);
                if (payload.customMeta) {
                    const map = getCustomGearMap();
                    map[normKey(payload.itemRaw)] = payload.customMeta;
                    saveCustomGearMap(map);
                    registerCustomAmmoFromMeta(payload.customMeta);
                    registerCustomLoreFromMeta(payload.itemRaw, payload.customMeta);
                }
                applyEquipmentToSheet(true);
                adapter.log(`✅ <strong>Claimed ${payload.qty > 1 ? payload.qty + 'x ' : ''}${esc(shortLabel(payload.itemRaw))}</strong> from <strong>${esc(payload.fromName || 'Ally')}</strong>!`);
            }
            if (payload.cid) {
                claimed.push(payload.cid);
                localStorage.setItem(getClaimedCodesKey(), JSON.stringify(claimed.slice(-100)));
            }
            const inp = document.getElementById('rpg-claim-code-input');
            if (inp) inp.value = '';
            renderTradeModal();
        } catch (e) {
            adapter.log('⚠️ Invalid Trade Code. Make sure you pasted the full COSTRADE:... string!');
        }
    }

    function saveBrowserFirebaseConfig() {
        const txt = (document.getElementById('rpg-fb-json-input')?.value || '').trim();
        if (!txt) return;
        try {
            // Allow pasting either strict JSON or JS object literal from Firebase Console!
            const cleaned = txt
                .replace(/const\s+firebaseConfig\s*=\s*/, '')
                .replace(/;\s*$/, '')
                .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
                .replace(/'/g, '"');
            const parsed = JSON.parse(cleaned);
            if (!parsed.apiKey || !parsed.projectId) throw new Error('Missing apiKey or projectId');
            localStorage.setItem('cos_firebase_override_v1', JSON.stringify(parsed));
            initFirebaseSync();
            renderTradeModal();
            renderHubPanel();
            adapter.log(`🔥 <strong>Firebase Connected!</strong> Live Firestore Table Sync is now active for project <strong>${esc(parsed.projectId)}</strong>!`);
        } catch (e) {
            adapter.log(`⚠️ Could not parse Firebase config — paste the <code>{ apiKey: "...", projectId: "...", appId: "..." }</code> object directly from Firebase Console.`);
        }
    }

    // =========================================================================
    // UI INJECTION & RENDERERS
    // =========================================================================
    function injectDialogsAndBanner() {
        // Accessible SR live region
        if (!document.getElementById('rpg-sr-live')) {
            const sr = document.createElement('div');
            sr.id = 'rpg-sr-live';
            sr.setAttribute('role', 'status');
            sr.setAttribute('aria-live', 'polite');
            sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;';
            document.body.appendChild(sr);
        }

        // Inline incoming trade banner right under header
        const container = document.querySelector('.sheet-container');
        const header = document.querySelector('.header-banner');
        if (container && header && !document.getElementById('rpg-incoming-banner')) {
            const banner = document.createElement('div');
            banner.id = 'rpg-incoming-banner';
            banner.className = 'rpg-incoming-banner';
            banner.setAttribute('role', 'region');
            banner.setAttribute('aria-label', 'Incoming Item Transfers');
            header.insertAdjacentElement('afterend', banner);
        }

        // Inject ultra-clean 3-button right-header bar: ONLY [🛡️ Gear] [🎒 Bag] [☁️ Sync]
        // (Live Party, Trade & Chat, Quick Dice, Rules, Reset, & Portal live cleanly in the Bottom-Right ✦ Menu!)
        const badgeGroup = document.querySelector('.pill-badge-group');
        if (badgeGroup && !document.getElementById('rpg-hdr-equip-btn')) {
            badgeGroup.style.marginLeft = 'auto';
            badgeGroup.style.justifyContent = 'flex-end';
            const portalLink = badgeGroup.querySelector('a[href*="index.html"]');
            if (portalLink) portalLink.remove();

            const equipBtn = document.createElement('button');
            equipBtn.type = 'button';
            equipBtn.id = 'rpg-hdr-equip-btn';
            equipBtn.className = 'rpg-header-btn rpg-btn-primary-lg';
            equipBtn.onclick = () => openEquipModal();
            equipBtn.innerHTML = `🛡️ Gear <span class="rpg-badge-count" id="rpg-hdr-equip-cnt">0</span>`;

            const bpBtn = document.createElement('button');
            bpBtn.type = 'button';
            bpBtn.id = 'rpg-hdr-bp-btn';
            bpBtn.className = 'rpg-header-btn rpg-btn-backpack rpg-btn-primary-lg';
            bpBtn.onclick = () => openBackpackModal();
            bpBtn.innerHTML = `🎒 Bag <span class="rpg-badge-count" id="rpg-hdr-bp-cnt">0</span>`;

            const syncBtn = document.createElement('button');
            syncBtn.type = 'button';
            syncBtn.id = 'rpg-hdr-sync-btn';
            syncBtn.className = 'rpg-header-btn rpg-btn-sync';
            syncBtn.title = 'Save official Session Checkpoint (Vitals, Slots, Gear, Presets, Notes & Live Party preference) directly to DM via Firebase';
            syncBtn.onclick = () => pushSyncedCheckpoint(false);
            syncBtn.innerHTML = `☁️ Sync`;

            const diceModeBtn = document.createElement('button');
            diceModeBtn.type = 'button';
            diceModeBtn.id = 'rpg-hdr-dicemode-btn';
            diceModeBtn.className = 'rpg-header-btn rpg-dice-mode-btn';
            diceModeBtn.setAttribute('aria-pressed', manualDiceMode ? 'true' : 'false');
            diceModeBtn.title = 'Switch between Digital auto-rolls and Real Dice (Manual Table Mode) for in-person play';
            diceModeBtn.onclick = () => toggleManualDiceMode();
            diceModeBtn.innerHTML = manualDiceMode ? `🎲 Real Dice` : `💻 Digital`;

            // Clean right bar: [🎲 Real Dice / 💻 Digital] [🛡️ Gear] [🎒 Bag] [☁️ Sync]
            badgeGroup.insertBefore(syncBtn, badgeGroup.firstChild);
            badgeGroup.insertBefore(bpBtn, badgeGroup.firstChild);
            badgeGroup.insertBefore(equipBtn, badgeGroup.firstChild);
            badgeGroup.insertBefore(diceModeBtn, badgeGroup.firstChild);
        }

        // Mount 👥 Live Party Mini-HUD & ⚔️ Fog-of-War Combat Turn Strip right under Header / Incoming Banner
        const topAnchor = document.getElementById('rpg-incoming-banner') || document.querySelector('.top-dice-console') || header;
        if (topAnchor && !document.getElementById('rpg-party-hud')) {
            const partyHud = document.createElement('section');
            partyHud.id = 'rpg-party-hud';
            partyHud.className = 'rpg-party-hud';
            partyHud.setAttribute('aria-label', 'Live Party Vitals');
            topAnchor.insertAdjacentElement('afterend', partyHud);

            const combatStrip = document.createElement('section');
            combatStrip.id = 'rpg-combat-strip';
            combatStrip.className = 'rpg-combat-strip';
            combatStrip.setAttribute('aria-label', 'Combat Initiative Order');
            partyHud.insertAdjacentElement('afterend', combatStrip);
        }

        // Replace bloated inventory panel contents with compact Adventure Inventory Hub + dedicated inline Trade & Chat panel!
        const invList = document.getElementById('inventory-list');
        if (invList) {
            const invPanel = invList.closest('.panel');
            if (invPanel && !document.getElementById('rpg-hub-mount')) {
                invPanel.innerHTML = `<div id="rpg-hub-mount" class="rpg-hub-panel"></div>`;
            }
            if (invPanel && !document.getElementById('rpg-trade-panel')) {
                const tradePanel = document.createElement('div');
                tradePanel.id = 'rpg-trade-panel';
                tradePanel.className = 'panel rpg-trade-inline-panel';
                tradePanel.dataset.rpgCats = 'trade';
                tradePanel.dataset.mobileCats = 'trade';
                tradePanel.dataset.mobileOrder = '58';
                tradePanel.innerHTML = `
                    <div class="rpg-trade-inline-head">
                        <span class="rpg-trade-inline-title">💬 PARTY TRADE &amp; LIVE CHAT</span>
                        <span id="rpg-trade-inline-status-pill" class="rpg-status-dot offline">🟡 Offline Trade Codes</span>
                    </div>
                    <div id="rpg-trade-inline-body"></div>
                `;
                invPanel.insertAdjacentElement('afterend', tradePanel);
            }
        }

        // Create 4 native <dialog closedby="any"> modals
        if (!document.getElementById('rpg-equip-modal')) {
            const wrap = document.createElement('div');
            wrap.innerHTML = `
                <!-- 🛡️ 11-SLOT RPG PAPER-DOLL EQUIPMENT MODAL -->
                <dialog class="rpg-dialog" id="rpg-equip-modal" closedby="any" aria-labelledby="rpg-equip-title">
                    <div class="rpg-modal-shell">
                        <div class="rpg-modal-head">
                            <h2 id="rpg-equip-title">🛡️ Equipment Paper-Doll &amp; Loadout</h2>
                            <button type="button" class="rpg-modal-close" onclick="COS_RPG.closeModal('rpg-equip-modal')" aria-label="Close Equipment">✕</button>
                        </div>
                        <div class="rpg-modal-body" id="rpg-equip-body"></div>
                        <div class="rpg-modal-foot">
                            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                                <button type="button" class="rpg-mini-btn" onclick="COS_RPG.openBackpackModal()">Open Full Backpack</button>
                                <span id="rpg-equip-foot-save-mount" style="display:inline-flex; gap:6px; flex-wrap:wrap; align-items:center;"></span>
                            </div>
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closeModal('rpg-equip-modal')">Close</button>
                        </div>
                    </div>
                </dialog>

                <!-- 🎒 SEARCHABLE BACKPACK MODAL -->
                <dialog class="rpg-dialog" id="rpg-backpack-modal" closedby="any" aria-labelledby="rpg-bp-title">
                    <div class="rpg-modal-shell">
                        <div class="rpg-modal-head">
                            <h2 id="rpg-bp-title">🎒 Adventure Backpack</h2>
                            <div style="display:flex; gap:6px; align-items:center;">
                                <button type="button" class="rpg-mini-btn btn-equip" onclick="COS_RPG.closeModal('rpg-backpack-modal'); COS_RPG.openEquipModal();">🛡️ Equipment</button>
                                <button type="button" class="rpg-modal-close" onclick="COS_RPG.closeModal('rpg-backpack-modal')" aria-label="Close Backpack">✕</button>
                            </div>
                        </div>
                        <div class="rpg-modal-body" id="rpg-bp-body"></div>
                        <div class="rpg-modal-foot" style="gap:6px;">
                            <div style="display:flex; gap:5px; flex:1; min-width:220px;">
                                <input type="text" id="rpg-bp-add-input" class="rpg-input" style="flex:1;" placeholder="Add loot (e.g. 2x Potion of Healing, Cloak of Protection)...">
                                <button type="button" class="rpg-mini-btn btn-equip" onclick="COS_RPG.addBackpackItem()">+ Add</button>
                            </div>
                            <div style="display:flex; gap:5px;">
                                <button type="button" class="rpg-mini-btn" onclick="COS_RPG.resetBackpack()">🔄 Reset</button>
                                <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closeModal('rpg-backpack-modal')">Close</button>
                            </div>
                        </div>
                    </div>
                </dialog>

                <!-- ⚗️ UNIFIED CRAFTING WORKBENCH MODAL -->
                <dialog class="rpg-dialog" id="rpg-craft-modal" closedby="any" aria-labelledby="rpg-craft-title" style="max-width:640px;">
                    <div class="rpg-modal-shell">
                        <div class="rpg-modal-head">
                            <h2 id="rpg-craft-title">⚗️ Herbalism &amp; Crafting Workbench</h2>
                            <button type="button" class="rpg-modal-close" onclick="COS_RPG.closeModal('rpg-craft-modal')" aria-label="Close Crafting">✕</button>
                        </div>
                        <div class="rpg-modal-body" id="rpg-craft-body"></div>
                        <div class="rpg-modal-foot">
                            <span style="font-size:0.7rem; color:#94a3b8;">Crafted items stack directly into your Backpack &amp; Quick-Belt.</span>
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closeModal('rpg-craft-modal')">Close</button>
                        </div>
                    </div>
                </dialog>

                <!-- 🤝 LIVE TRANSFER & TRADE HUB MODAL -->
                <dialog class="rpg-dialog" id="rpg-trade-modal" closedby="any" aria-labelledby="rpg-trade-title" style="max-width:680px;">
                    <div class="rpg-modal-shell">
                        <div class="rpg-modal-head">
                            <h2 id="rpg-trade-title">🤝 Party Trade &amp; Live Transfers</h2>
                            <div style="display:flex; align-items:center; gap:8px;">
                                <span id="rpg-trade-status-pill" class="rpg-status-dot offline">🟡 Offline Trade Codes</span>
                                <button type="button" class="rpg-modal-close" onclick="COS_RPG.closeModal('rpg-trade-modal')" aria-label="Close Trade Hub">✕</button>
                            </div>
                        </div>
                        <div class="rpg-modal-body" id="rpg-trade-body"></div>
                        <div class="rpg-modal-foot">
                            <span style="font-size:0.69rem; color:#94a3b8;">Supports Live Firestore Table Sync + Offline COSTRADE Codes.</span>
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closeModal('rpg-trade-modal')">Close</button>
                        </div>
                    </div>
                </dialog>

                <!-- PER-WEAPON SPECIALTY AMMO & COATING MODAL -->
                <dialog class="rpg-dialog" id="rpg-ammo-loader-dialog" closedby="any" aria-labelledby="rpg-ammo-loader-title" style="max-width:480px;">
                    <div class="rpg-modal-shell">
                        <div class="rpg-modal-head">
                            <h2 id="rpg-ammo-loader-title">Load Specialty Ammunition</h2>
                            <button type="button" class="rpg-modal-close" onclick="COS_RPG.closeModal('rpg-ammo-loader-dialog')" aria-label="Close Ammo Loader">✕</button>
                        </div>
                        <div class="rpg-modal-body" id="rpg-ammo-loader-body"></div>
                        <div class="rpg-modal-foot">
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closeModal('rpg-ammo-loader-dialog')">Cancel</button>
                            <button type="button" class="rpg-mini-btn btn-use" id="rpg-ammo-loader-confirm" onclick="COS_RPG.confirmLoadSpecialtyAmmo()">Load into Weapon</button>
                        </div>
                    </div>
                </dialog>

                <!-- WEAPON ATTACHMENT PICKER MODAL -->
                <dialog class="rpg-dialog" id="rpg-weapon-mod-dialog" closedby="any" aria-labelledby="rpg-weapon-mod-title" style="max-width:460px;">
                    <div class="rpg-modal-shell">
                        <div class="rpg-modal-head">
                            <h2 id="rpg-weapon-mod-title">Attach Weapon Upgrade</h2>
                            <button type="button" class="rpg-modal-close" onclick="COS_RPG.closeModal('rpg-weapon-mod-dialog')" aria-label="Close Weapon Attachment">✕</button>
                        </div>
                        <div class="rpg-modal-body" id="rpg-weapon-mod-body"></div>
                        <div class="rpg-modal-foot">
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closeModal('rpg-weapon-mod-dialog')">Cancel</button>
                            <button type="button" class="rpg-mini-btn btn-equip" id="rpg-weapon-mod-confirm" onclick="COS_RPG.confirmAttachWeaponMod()">Attach to Weapon</button>
                        </div>
                    </div>
                </dialog>

                <!-- ❓ COMBAT CONTROLS & TABLE HOUSE RULES MODAL -->
                <dialog class="rpg-dialog" id="rpg-rules-modal" closedby="any" aria-labelledby="rpg-rules-title" style="max-width:680px;">
                    <div class="rpg-modal-shell">
                        <div class="rpg-modal-head">
                            <h2 id="rpg-rules-title">❓ Combat Controls &amp; Barovian Table Rules</h2>
                            <button type="button" class="rpg-modal-close" onclick="COS_RPG.closeModal('rpg-rules-modal')" aria-label="Close Rules">✕</button>
                        </div>
                        <div class="rpg-modal-body">
                            <div class="rpg-rules-grid">
                                <div class="rpg-rules-card">
                                    <h3>🟢 Actions (1 / Turn)</h3>
                                    <div><strong>Attack:</strong> Strike with weapon or unarmed (Grapple/Shove).</div>
                                    <div><strong>Magic:</strong> Cast a spell with a 1 Action casting time.</div>
                                    <div><strong>Dash:</strong> Gain extra movement equal to your Speed.</div>
                                    <div><strong>Disengage:</strong> Movement doesn't provoke Opportunity Attacks.</div>
                                    <div><strong>Dodge:</strong> Attacks vs you have <strong>Disadvantage</strong>; Adv on DEX saves.</div>
                                    <div><strong>Help:</strong> Grant an ally Advantage on their next check or attack.</div>
                                    <div><strong>Hide / Search / Study / Ready:</strong> Stealth, Perception, Lore, or held trigger.</div>
                                </div>
                                <div class="rpg-rules-card">
                                    <h3>🟠 Bonus, 🟣 Reaction &amp; 🥾 Free</h3>
                                    <div><strong>Bonus Action:</strong> Only when a spell, potion, off-hand light weapon, or class feature grants one (e.g., <em>Second Wind, Hunter's Mark, Reload, Drinking a Potion</em>).</div>
                                    <div><strong>Reaction (1 / Round):</strong> <em>Opportunity Attack</em> (when a foe leaves 5 ft), <em>Shield</em>, <em>Parry</em>, <em>Riposte</em>, <em>Bend Fate</em>.</div>
                                    <div><strong>Free Interaction:</strong> Speak briefly, drop Prone (standing costs half speed), open an unlocked door, or draw/stow 1 weapon as part of an attack.</div>
                                    <div><strong>Cover:</strong> Half Cover = <strong>+2 AC &amp; DEX Saves</strong> • Three-Quarters = <strong>+5 AC &amp; DEX Saves</strong>.</div>
                                </div>
                                <div class="rpg-rules-card">
                                    <h3>🔥 Curse of Strahd Table Rules</h3>
                                    <div><strong>Brutal Crits (Nat 20):</strong> <code>Max Base Die + 1 Normal Roll + Modifiers</code> (auto-calculated in the Roll HUD!).</div>
                                    <div><strong>Potions:</strong> <strong>Bonus Action</strong> for yourself (<code>2d6+1 HP</code>); <strong>Action</strong> to feed a downed ally.</div>
                                    <div><strong>Help Tokens:</strong> Spend 1 to grant <strong>+1d6</strong> to any ally within 30 ft (<code>2/LR</code>, <code>+1</code> on Short Rest).</div>
                                    <div><strong>Short Rest:</strong> Heals <strong>25% Max HP</strong> (up to 2/day) + restores Short Rest features &amp; +1 Help Token.</div>
                                </div>
                                <div class="rpg-rules-card">
                                    <h3>💀 Standard 5e Death Saves &amp; Concentration</h3>
                                    <div><strong>At 0 HP (Unconscious):</strong> Roll a flat d20 at the start of each turn:</div>
                                    <div>• <strong>10–19:</strong> +1 Success (<strong>3 Successes</strong> = Stabilized at 0 HP).</div>
                                    <div>• <strong>2–9:</strong> +1 Failure (<strong>3 Failures</strong> = Dead!).</div>
                                    <div>• <strong>Nat 20:</strong> Regain <strong>1 HP</strong> immediately! • <strong>Nat 1:</strong> <strong>2 Failures</strong>!</div>
                                    <div><strong>Concentration:</strong> Taking damage triggers a <strong>CON Save</strong> (<code>DC 10</code> or <code>half damage taken</code>, whichever is higher).</div>
                                </div>
                            </div>
                        </div>
                        <div class="rpg-modal-foot">
                            <span style="font-size:0.7rem; color:#94a3b8;">Tip: Click your character's name at the top to view Ability Scores, Passives &amp; Origin Story.</span>
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closeModal('rpg-rules-modal')">Close</button>
                        </div>
                    </div>
                </dialog>

                <!-- ⛺ REST CHOOSER MODAL (Short Rest vs Long Rest) -->
                <dialog class="rpg-dialog" id="rpg-rest-modal" closedby="any" aria-labelledby="rpg-rest-title" style="max-width:560px;">
                    <div class="rpg-modal-shell">
                        <div class="rpg-modal-head">
                            <h2 id="rpg-rest-title">⛺ Take a Rest</h2>
                            <button type="button" class="rpg-modal-close" onclick="COS_RPG.closeModal('rpg-rest-modal')" aria-label="Close Rest Chooser">✕</button>
                        </div>
                        <div class="rpg-modal-body" id="rpg-rest-body"></div>
                        <div class="rpg-modal-foot">
                            <span style="font-size:0.7rem; color:#94a3b8;">Choose Short Rest (quick recovery) or Long Rest (full camp reset).</span>
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closeModal('rpg-rest-modal')">Cancel</button>
                        </div>
                    </div>
                </dialog>
            `;
            document.body.appendChild(wrap);

            // Wire Enter key on Backpack Add input
            const addInp = document.getElementById('rpg-bp-add-input');
            if (addInp) {
                addInp.addEventListener('keydown', e => {
                    if (e.key === 'Enter' && !e.isComposing) addBackpackItem();
                });
            }

            // Restore inline Trade & Chat body whenever the popup Trade modal closes (keeps DOM IDs single-homed)
            const tradeDlg = document.getElementById('rpg-trade-modal');
            if (tradeDlg) {
                tradeDlg.addEventListener('close', () => {
                    renderTradeModal();
                    renderHeaderBadges();
                });
            }

            // Modern Web Guidance Safari fallback for <dialog closedby="any">
            if (!('closedBy' in HTMLDialogElement.prototype)) {
                const outside = (e, dialog) => {
                    const r = dialog.getBoundingClientRect();
                    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
                };
                for (const dialog of document.querySelectorAll('dialog.rpg-dialog[closedby="any"]')) {
                    let pressedOutside = false;
                    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
                    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
                }
            }
        }
    }

    function renderHeaderBadges() {
        const items = adapter.getItems();
        const bonuses = getGearBonuses();
        const bpCnt = document.getElementById('rpg-hdr-bp-cnt');
        const eqCnt = document.getElementById('rpg-hdr-equip-cnt');
        if (bpCnt) bpCnt.textContent = items.length;
        if (eqCnt) eqCnt.textContent = bonuses.equippedCount;
        const alertCount = incomingTrades.length + getTotalUnreadMessages();
        const tradeBadge = document.getElementById('rpg-fab-trade-badge');
        if (tradeBadge) {
            tradeBadge.textContent = alertCount > 0 ? String(alertCount) : '';
            tradeBadge.style.display = alertCount > 0 ? 'inline-flex' : 'none';
        }
        const tabTradeBadge = document.getElementById('rpg-tab-trade-badge');
        if (tabTradeBadge) {
            tabTradeBadge.textContent = alertCount > 0 ? String(alertCount) : '';
            tabTradeBadge.style.display = alertCount > 0 ? 'inline-flex' : 'none';
        }
        const mobTradeBadge = document.getElementById('rpg-mob-trade-badge');
        if (mobTradeBadge) {
            mobTradeBadge.textContent = alertCount > 0 ? String(alertCount) : '';
            mobTradeBadge.style.display = alertCount > 0 ? 'inline-flex' : 'none';
        }
        const fabDot = document.getElementById('rpg-fab-alert-dot');
        if (fabDot) fabDot.style.display = alertCount > 0 ? 'inline-block' : 'none';
    }

    function formatTradeItemDisplay(itemRaw, qty) {
        const p = parseItem(itemRaw || '');
        const cleanName = `${p.emoji}${p.name}`.trim() || String(itemRaw || '');
        const n = Math.max(1, parseInt(qty) || p.qty || 1);
        return n > 1 ? `${n}x ${cleanName}` : cleanName;
    }

    function renderIncomingBanner() {
        const banner = document.getElementById('rpg-incoming-banner');
        if (!banner) return;
        if (incomingTrades.length === 0) {
            banner.classList.remove('has-trades');
            banner.innerHTML = '';
            return;
        }
        banner.classList.add('has-trades');
        banner.innerHTML = incomingTrades.map(tr => {
            const isDm = tr.fromId === 'dm';
            const desc = tr.kind === 'gold'
                ? `💰 <strong>${tr.gp || 0} GP${tr.sp ? ', ' + tr.sp + ' SP' : ''}</strong>`
                : `<strong>${esc(formatTradeItemDisplay(tr.itemRaw, tr.qty))}</strong>`;
            return `
                <div class="rpg-trade-alert-card ${isDm ? 'dm-drop' : ''}">
                    <div style="font-size:0.8rem; color:#f8fafc;">
                        ${isDm ? '🎁 <strong>DM LOOT DROP:</strong>' : `🤝 <strong>${esc(tr.fromName)}</strong> sent you:`}
                        ${desc}
                        ${tr.note ? `<span style="color:#cbd5e1; font-style:italic; margin-left:4px;">"${esc(tr.note)}"</span>` : ''}
                    </div>
                    <div style="display:flex; gap:6px;">
                        <button type="button" class="rpg-mini-btn btn-use" onclick="COS_RPG.acceptLiveTransfer('${tr.id}')">Accept</button>
                        <button type="button" class="rpg-mini-btn btn-danger" onclick="COS_RPG.declineLiveTransfer('${tr.id}')">Decline</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderHubPanel() {
        const mount = document.getElementById('rpg-hub-mount');
        if (!mount) return;
        const items = adapter.getItems();
        const bonuses = getGearBonuses();
        const eq = bonuses.equippedMap;
        const craftReady = countReadyRecipes();
        const pendingCnt = incomingTrades.length;

        // Build compact equipped chips
        const activeSlots = getActiveSlots();
        const chips = [];
        for (const s of activeSlots) {
            if (!eq[s.id]) continue;
            const raw = findInventoryRawByKey(eq[s.id]);
            if (!raw) continue;
            const gripNote = (s.id === 'mainHand' && bonuses.mainHand2H) ? ' (2H)' : '';
            chips.push(`
                <button type="button" class="rpg-eq-chip" onclick="COS_RPG.openEquipModal('${s.id}')" title="Click to change ${s.label}">
                    <span class="chip-slot">${s.icon} ${s.label}:</span>
                    <span>${esc(shortLabel(raw))}${gripNote}</span>
                </button>
            `);
        }

        // Build Quick-Belt combat consumables, Spell Scrolls, Multi-Action Relics, Dark Gifts & coating vials
        const equippedKeySet = new Set(Object.values(eq || {}).filter(Boolean));
        const quickBtns = [];
        items.forEach((raw, idx) => {
            const meta = getItemMeta(raw);
            const hasMulti = Array.isArray(meta.multiActions) && meta.multiActions.length > 0;
            const act = meta && meta.useAction;
            const isScrollOrSpell = Boolean(act && (act.type === 'spellScroll' || act.type === 'itemSpell'));
            if (!meta.quickBelt && !isScrollOrSpell && !hasMulti) return;
            // If an equippable item (slots.length > 0) has an itemSpell / magicPower / multiActions, only surface its buttons while equipped!
            // (Auto-active boons / Dark Gifts with slots:[] always surface immediately!)
            const itemKey = normKey(raw);
            const hasEquipSlots = Array.isArray(meta.slots) && meta.slots.length > 0;
            if (hasEquipSlots && !meta.autoActiveBoon && (hasMulti || (act && (act.type === 'itemSpell' || act.type === 'magicPower' || act.keepItem))) && !equippedKeySet.has(itemKey)) {
                return;
            }
            const p = parseItem(raw);
            if (hasMulti) {
                const pool = (meta.chargePool && meta.chargePool.max > 0) ? meta.chargePool : null;
                const poolRem = pool ? getItemRemainingCharges(itemKey, null, null, pool) : null;
                meta.multiActions.forEach((sub, sIdx) => {
                    const qbSlot = getConsumableTurnSlot(sub);
                    const subRem = pool ? poolRem : (sub.maxCharges > 0 ? getItemRemainingCharges(itemKey, sub, sIdx, null) : null);
                    const maxVal = pool ? pool.max : (sub.maxCharges || 0);
                    const chgPill = maxVal > 0
                        ? ` <span style="color:${subRem > 0 ? '#d8b4fe' : '#f87171'}; font-family:'JetBrains Mono',monospace;">(${subRem}/${maxVal})</span>`
                        : '';
                    const btnStyle = meta.autoActiveBoon
                        ? 'border-color:rgba(192,132,252,0.75); color:#f3e8ff; background:rgba(88,28,135,0.28);'
                        : 'border-color:rgba(250,204,21,0.58); color:#fef08a;';
                    quickBtns.push(`
                        <button type="button" class="rpg-qb-btn" style="${btnStyle}" data-rpg-turn-slot="${qbSlot}" onclick="COS_RPG.useConsumableByIndex(${idx}, ${sIdx})" title="${esc(p.name)}: ${esc(sub.effect || sub.label)}">
                            ${esc(sub.label)}${chgPill}
                        </button>
                    `);
                });
                return;
            }
            if (meta.coatMelee && !act) {
                quickBtns.push(`
                    <button type="button" class="rpg-qb-btn" onclick="COS_RPG.openAmmoLoaderModal({ invIndex: ${idx} })" title="Coat Weapon or Magazine (${esc(p.name)})">
                        Coat: ${esc(meta.coatMelee.label)}${p.qty > 1 ? ` <span style="color:#6ee7b7; font-family:'JetBrains Mono',monospace;">(${p.qty}x)</span>` : ''}
                    </button>
                `);
                return;
            }
            if (!act) return;
            const qbSlot = getConsumableTurnSlot(act);
            const remChg = act.maxCharges > 0 ? getItemRemainingCharges(itemKey, act) : null;
            const chgPill = remChg !== null
                ? ` <span style="color:${remChg > 0 ? '#d8b4fe' : '#f87171'}; font-family:'JetBrains Mono',monospace;">(${remChg}/${act.maxCharges})</span>`
                : (p.qty > 1 ? ` <span style="color:#6ee7b7; font-family:'JetBrains Mono',monospace;">(${p.qty}x)</span>` : '');
            const btnStyle = meta.autoActiveBoon
                ? 'border-color:rgba(192,132,252,0.75); color:#f3e8ff; background:rgba(88,28,135,0.28);'
                : (act.type === 'spellScroll'
                    ? 'border-color:rgba(250,204,21,0.55); color:#fef08a;'
                    : (act.type === 'itemSpell' ? 'border-color:rgba(192,132,252,0.6); color:#e9d5ff;' : ''));
            const lblPrefix = (act.type === 'spellScroll' || meta.autoActiveBoon) ? '' : (act.type === 'itemSpell' ? '✨ ' : p.emoji);
            quickBtns.push(`
                <button type="button" class="rpg-qb-btn" style="${btnStyle}" data-rpg-turn-slot="${qbSlot}" onclick="COS_RPG.useConsumableByIndex(${idx})" title="${act.type === 'spellScroll' ? 'Cast Single-Use Spell Scroll' : (act.type === 'itemSpell' ? 'Cast Item Spell (keeps item)' : '1-Tap Combat Use')} (${esc(p.name)})">
                    ${lblPrefix}${esc(act.label || act.spellName || p.name)}${chgPill}
                </button>
            `);
        });

        const inCombat = (typeof isCombatActive === 'function') && isCombatActive();
        const beltHtml = quickBtns.length > 0
            ? `<span class="rpg-quickbelt-lbl">⚡ Belt:</span>${quickBtns.join('')}`
            : '';

        mount.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <span style="font-family:'Cinzel',serif; font-size:0.84rem; font-weight:700; color:var(--accent-gold, #f59e0b); letter-spacing:0.4px;">🎒 ADVENTURE INVENTORY &amp; EQUIPMENT</span>
                <span style="font-size:0.68rem; color:var(--text-dim, #94a3b8);">
                    ✨ Attuned: <strong style="color:#d8b4fe;">${bonuses.attunedCount}/3</strong> • ${firebaseReady ? '<span style="color:#4ade80;">🟢 Live Table Sync</span>' : '<span style="color:#fbbf24;">📲 Offline Ready</span>'}
                </span>
            </div>

            <div class="rpg-hub-btn-grid">
                <button type="button" class="rpg-hub-tile tile-backpack" onclick="COS_RPG.openBackpackModal()">
                    <div class="rpg-hub-tile-top">
                        <span>🎒 Backpack</span>
                        <span class="rpg-badge-count">${items.length}</span>
                    </div>
                    <span class="rpg-hub-tile-sub">Search, filter &amp; manage all items</span>
                </button>

                <button type="button" class="rpg-hub-tile tile-equip" onclick="COS_RPG.openEquipModal()">
                    <div class="rpg-hub-tile-top">
                        <span>🛡️ Equipment</span>
                        <span class="rpg-badge-count">${bonuses.equippedCount}/${activeSlots.length}</span>
                    </div>
                    <span class="rpg-hub-tile-sub">Paper-doll slots &amp; live stats</span>
                </button>

                <button type="button" class="rpg-hub-tile tile-craft" onclick="COS_RPG.openCraftModal()">
                    <div class="rpg-hub-tile-top">
                        <span>⚗️ Craft</span>
                        <span class="rpg-badge-count ${craftReady > 0 ? 'pulse-alert' : ''}">${craftReady} ready</span>
                    </div>
                    <span class="rpg-hub-tile-sub">Brew potions &amp; bandages</span>
                </button>
            </div>

            <div class="rpg-equipped-strip">
                ${chips.length > 0 ? chips.join('') : '<span style="font-size:0.71rem; color:#64748b; font-style:italic;">No gear equipped yet — click 🛡️ Equipment to slot your loadout!</span>'}
            </div>

            <div id="rpg-hub-quickbelt" class="rpg-hub-quickbelt">${inCombat ? '' : beltHtml}</div>
        `;

        // Smart Repositioning Belt: Top with Action Bar during Active Combat; down in Adventure Gear Hub during Free Roam!
        const topQb = document.getElementById('rpg-top-quickbelt');
        if (topQb) {
            topQb.innerHTML = inCombat ? beltHtml : '';
        }
        const mobQb = document.getElementById('rpg-mobile-combat-belt');
        if (mobQb) {
            mobQb.innerHTML = (!inCombat && beltHtml) ? beltHtml : '';
        }
        if (typeof syncCombatActionLocks === 'function') syncCombatActionLocks();
    }

    // =========================================================================
    // 🛡️ RENDER 11-SLOT PAPER-DOLL EQUIPMENT MODAL
    // =========================================================================
    function renderSlotBox(slot, eq, bonuses) {
        const isLocked2H = (slot.id === 'offHand' && bonuses.mainHand2H);
        const key = eq[slot.id];
        const raw = key ? findInventoryRawByKey(key) : null;
        const meta = raw ? getItemMeta(raw) : null;
        const isSel = selectedSlot === slot.id;

        if (isLocked2H) {
            const mhRaw = findInventoryRawByKey(eq.mainHand);
            return `
                <button type="button" class="rpg-slot-box slot-locked-2h ${isSel ? 'slot-selected' : ''}" onclick="COS_RPG.selectEquipSlot('offHand')">
                    <div class="rpg-slot-hdr"><span>${slot.icon} ${slot.label}</span><span style="color:#c4b5fd;">🔗 2H</span></div>
                    <div class="rpg-slot-item-name" style="color:#d8b4fe; font-size:0.7rem;">Held by ${esc(mhRaw ? shortLabel(mhRaw) : '2H Weapon')}</div>
                    <div class="rpg-slot-bonus-txt" style="color:#a78bfa;">Both hands occupied</div>
                </button>
            `;
        }

        const gripBadge = (slot.id === 'mainHand' && bonuses.mainHand2H) ? '<span style="color:#c4b5fd;">2H</span>'
            : (meta && meta.attune ? '<span style="color:#d8b4fe;">✨</span>' : '');

        return `
            <button type="button" class="rpg-slot-box ${raw ? 'slot-filled' : ''} ${isSel ? 'slot-selected' : ''}" onclick="COS_RPG.selectEquipSlot('${slot.id}')">
                <div class="rpg-slot-hdr"><span>${slot.icon} ${slot.label}</span>${gripBadge}</div>
                ${raw
                    ? `<div class="rpg-slot-item-name">${esc(shortLabel(raw))}</div>
                       ${meta && meta.summary ? `<div class="rpg-slot-bonus-txt">${esc(meta.summary)}</div>` : ''}`
                    : `<div class="rpg-slot-empty-txt">Empty — click to equip</div>`}
            </button>
        `;
    }

    function renderEquipModal() {
        const body = document.getElementById('rpg-equip-body');
        if (!body) return;
        const bonuses = getGearBonuses();
        const eq = bonuses.equippedMap;
        const items = adapter.getItems();
        const activeSlots = getActiveSlots();
        const curSlotObj = activeSlots.find(s => s.id === selectedSlot) || activeSlots[2];

        // Live Stat Pills + Active Preset + Unified Preset Builder/Editor
        const acTxt = document.getElementById('ac-disp')?.innerText || '--';
        const allPresets = getAllPresets();
        const activePreset = getActivePresetInfo(eq);
        const currentTargetPreset = activePreset.preset || activePreset.contextPreset || null;

        const presetsHtml = allPresets.length > 0
            ? allPresets.map((p, idx) => {
                const isAct = activePreset.isMatch && activePreset.preset && activePreset.preset.id === p.id;
                const isCtx = !isAct && currentTargetPreset && currentTargetPreset.id === p.id;
                return `<span class="rpg-preset-wrap"><button type="button" class="rpg-preset-btn ${isAct ? 'preset-active' : ''}" onclick="COS_RPG.applyLoadoutPreset(${idx})">${esc(p.label)}${isCtx ? ' •' : ''}</button><button type="button" class="rpg-preset-edit" onclick="COS_RPG.openEditPresetForm(${idx})" aria-label="Edit preset ${esc(p.label)}" title="Edit preset name &amp; gear">✏️</button><button type="button" class="rpg-preset-del" onclick="COS_RPG.deletePreset(${idx})" aria-label="Delete preset ${esc(p.label)}" title="Delete preset">✕</button></span>`;
            }).join('')
            : `<button type="button" class="rpg-mini-btn" style="min-block-size:28px;" onclick="COS_RPG.restoreStarterPresets()">↺ Restore Starter Presets</button>`;

        const contextSaveBtnHtml = currentTargetPreset
            ? `<button type="button" class="rpg-mini-btn btn-equip" onclick="COS_RPG.openSavePresetForm('${esc(currentTargetPreset.id).replace(/'/g, "\\'")}')">💾 Save to: &ldquo;${esc(currentTargetPreset.label)}&rdquo;</button>`
            : (allPresets.length > 0
                ? `<button type="button" class="rpg-mini-btn btn-equip" onclick="COS_RPG.openSavePresetForm('${esc(allPresets[0].id).replace(/'/g, "\\'")}')">💾 Save to: Preset...</button>`
                : '');

        let presetFormHtml = '';
        if (presetEditor) {
            const isEditMode = presetEditor.mode === 'edit';
            const editingTargetObj = (presetEditor.targetId && presetEditor.targetId !== '__new__')
                ? allPresets.find(p => p.id === presetEditor.targetId)
                : null;
            const formTitle = isEditMode && editingTargetObj
                ? `✏️ Edit Preset: ${editingTargetObj.label}`
                : (editingTargetObj ? `💾 Update Existing Preset: ${editingTargetObj.label}` : '💾 Save New Equipment Preset');
            const submitLabel = editingTargetObj ? '💾 Save Changes' : '💾 Save Preset';

            const targetSelectHtml = !isEditMode ? `
                <div class="rpg-preset-field-grp" style="flex:0.9 1 190px;">
                    <label for="rpg-preset-target" class="rpg-preset-field-lbl">Save Target</label>
                    <select id="rpg-preset-target" name="presetTarget" class="rpg-select" onchange="COS_RPG.onPresetTargetChange(this.value)">
                        <option value="__new__" ${presetEditor.targetId === '__new__' ? 'selected' : ''}>➕ Create New Preset</option>
                        ${allPresets.map(p => `<option value="${esc(p.id)}" ${presetEditor.targetId === p.id ? 'selected' : ''}>💾 Update: ${esc(p.label)}</option>`).join('')}
                    </select>
                </div>
            ` : '';

            const slotRowsHtml = activeSlots.map(s => {
                const draft = presetEditor.slotDrafts[s.id];
                if (!draft) return '';
                const compatible = items.filter(r => (getItemMeta(r).slots || []).includes(s.id));
                const eqKey = eq[s.id] || '';
                const hasPreservedRaw = String(draft.val || '').startsWith('__raw__:');
                if (compatible.length === 0 && !eqKey && !draft.checked) return '';

                const seenKeys = new Set();
                const optionItems = [];
                compatible.forEach(raw => {
                    const k = normKey(raw);
                    if (seenKeys.has(k)) return;
                    seenKeys.add(k);
                    const suffix = eqKey === k ? ' (Equipped)' : '';
                    optionItems.push(`<option value="${esc(k)}" ${draft.val === k ? 'selected' : ''}>${esc(shortLabel(raw))}${suffix}</option>`);
                });
                if (eqKey && !seenKeys.has(eqKey)) {
                    const eqRaw = findInventoryRawByKey(eqKey);
                    if (eqRaw) {
                        seenKeys.add(eqKey);
                        optionItems.push(`<option value="${esc(eqKey)}" ${draft.val === eqKey ? 'selected' : ''}>${esc(shortLabel(eqRaw))} (Equipped)</option>`);
                    }
                }
                if (hasPreservedRaw) {
                    const rawSpec = String(draft.val).slice(8);
                    optionItems.push(`<option value="${esc(draft.val)}" selected>Saved: ${esc(rawSpec)}</option>`);
                }
                optionItems.push(`<option value="__clear__" ${draft.val === '__clear__' ? 'selected' : ''}>— Clear / Unequip Slot —</option>`);

                let gripHtml = '';
                if (s.id === 'mainHand') {
                    const selRaw = (draft.val && draft.val !== '__clear__' && !hasPreservedRaw)
                        ? findInventoryRawByKey(draft.val)
                        : (hasPreservedRaw ? findInventoryRawByPresetSpec(String(draft.val).slice(8), items) : null);
                    const selMeta = selRaw ? getItemMeta(selRaw) : null;
                    if (selMeta && selMeta.versatile) {
                        gripHtml = `
                            <select id="rpg-preset-grip-sel" class="rpg-preset-grip-sel" aria-label="Main Hand grip mode">
                                <option value="1h" ${(draft.grip || '1h') === '1h' ? 'selected' : ''}>1H</option>
                                <option value="2h" ${draft.grip === '2h' ? 'selected' : ''}>2H</option>
                            </select>
                        `;
                    } else if (selMeta && selMeta.hands === 2) {
                        gripHtml = `<span style="font-size:0.65rem; color:#c4b5fd; font-weight:800;">2H</span>`;
                    }
                }

                return `
                    <div class="rpg-preset-slot-row ${draft.checked ? 'is-checked' : ''}" data-slot-row="${s.id}">
                        <input type="checkbox" id="rpg-pslot-chk-${s.id}" class="rpg-preset-slot-chk" data-slot-id="${s.id}" ${draft.checked ? 'checked' : ''}>
                        <label for="rpg-pslot-chk-${s.id}" class="rpg-preset-slot-chk-lbl">${s.icon} ${esc(s.label)}</label>
                        <select id="rpg-pslot-sel-${s.id}" class="rpg-preset-slot-sel" data-slot-id="${s.id}" aria-label="${esc(s.label)} item for preset">
                            ${optionItems.join('')}
                        </select>
                        ${gripHtml}
                    </div>
                `;
            }).join('');

            presetFormHtml = `
                <form id="rpg-preset-form" class="rpg-preset-form" aria-labelledby="rpg-preset-form-title" novalidate>
                    <div class="rpg-preset-form-head">
                        <span id="rpg-preset-form-title" style="font-size:0.78rem; font-weight:800; color:#fde68a;">${esc(formTitle)}</span>
                        <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closePresetForm()" aria-label="Cancel preset editor">✕ Cancel</button>
                    </div>
                    <div class="rpg-preset-form-fields">
                        ${targetSelectHtml}
                        <div class="rpg-preset-field-grp" style="flex:1.4 1 220px;">
                            <label for="rpg-new-preset-name" class="rpg-preset-field-lbl">Preset Name <span aria-hidden="true" style="color:#f87171;">*</span></label>
                            <input type="text" id="rpg-new-preset-name" name="presetName" class="rpg-input rpg-preset-name-input" maxlength="36" required enterkeyhint="done" placeholder="e.g. Boss Fight, Stealth, Vampire Raid" value="${esc(presetEditor.draftName)}" aria-describedby="rpg-preset-error" ${presetEditor.errorMsg ? 'aria-invalid="true"' : ''}>
                        </div>
                    </div>
                    <fieldset class="rpg-preset-fieldset">
                        <legend>Certain Gear Slots to Save (uncheck any slot to leave untouched)</legend>
                        <div class="rpg-preset-scope-bar">
                            <span style="font-size:0.66rem; color:#94a3b8;">Checked slots are saved when you apply this preset.</span>
                            <div style="display:flex; gap:4px; flex-wrap:wrap;">
                                <button type="button" id="rpg-preset-pull-btn" class="rpg-mini-btn btn-equip" style="min-block-size:24px; padding:2px 6px; font-size:0.65rem;" onclick="COS_RPG.pullEquippedIntoPresetEditor()">⚡ Pull Equipped Gear</button>
                                <button type="button" class="rpg-mini-btn" style="min-block-size:24px; padding:2px 6px; font-size:0.65rem;" onclick="COS_RPG.togglePresetSlotScope('all')">All Gear</button>
                                <button type="button" class="rpg-mini-btn" style="min-block-size:24px; padding:2px 6px; font-size:0.65rem;" onclick="COS_RPG.togglePresetSlotScope('combat')">Combat Only</button>
                                <button type="button" class="rpg-mini-btn" style="min-block-size:24px; padding:2px 6px; font-size:0.65rem;" onclick="COS_RPG.togglePresetSlotScope('none')">Clear</button>
                            </div>
                        </div>
                        <div id="rpg-preset-slots-container" class="rpg-preset-slots-grid">
                            ${slotRowsHtml || '<span style="font-size:0.72rem; color:#94a3b8;">No equippable gear found in Backpack yet.</span>'}
                        </div>
                    </fieldset>
                    <div class="rpg-preset-form-foot">
                        <div id="rpg-preset-error" class="rpg-preset-form-error" role="status" aria-live="polite">${esc(presetEditor.errorMsg || '')}</div>
                        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-left:auto;">
                            ${hasMissingOrModifiedStarters() ? `<button type="button" class="rpg-mini-btn" onclick="COS_RPG.restoreStarterPresets()">↺ Restore Starters</button>` : ''}
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.closePresetForm()">Cancel</button>
                            <button type="submit" class="rpg-mini-btn btn-use">${submitLabel}</button>
                        </div>
                    </div>
                </form>
            `;
        }

        // Filter inventory items that fit selectedSlot
        const compatible = [];
        items.forEach((raw, idx) => {
            const meta = getItemMeta(raw);
            if (meta.slots && meta.slots.includes(selectedSlot)) {
                compatible.push({ raw, idx, key: normKey(raw), meta });
            }
        });

        const equippedKeyInSlot = eq[selectedSlot] || null;
        const mhRaw = eq.mainHand ? findInventoryRawByKey(eq.mainHand) : null;
        const mhVersatile = mhRaw && getItemMeta(mhRaw).versatile;
        const dmOverrideOn = isDmOverrideActive();

        let pickerItemsHtml = '';
        if (compatible.length === 0) {
            pickerItemsHtml = `
                <div style="font-size:0.75rem; color:#94a3b8; padding:12px 6px; text-align:center;">
                    No items in your Backpack are tagged for <strong>${curSlotObj.icon} ${curSlotObj.label}</strong> yet.<br>
                    <small style="color:#64748b;">Found custom DM loot? Click <strong>[Tag Custom]</strong> above to assign any item to this slot!</small>
                </div>
            `;
        } else {
            pickerItemsHtml = compatible.map(item => {
                const isEqHere = equippedKeyInSlot === item.key;
                const profCheck = checkItemProficiency(item.raw, item.meta);
                const isRestricted = !profCheck.allowed && !dmOverrideOn;
                const isOverrideUnlocked = !profCheck.allowed && dmOverrideOn;

                const gripToggleHtml = isRestricted
                    ? `<button type="button" class="rpg-mini-btn btn-restricted" disabled title="Requires ${esc(profCheck.requirement)}">Restricted</button>`
                    : ((selectedSlot === 'mainHand' && item.meta.versatile)
                        ? `<button type="button" class="rpg-mini-btn btn-equip" onclick="COS_RPG.equipItemToSlot('mainHand', '${esc(item.key).replace(/'/g, "\\'")}', '1h')">Equip 1H</button>
                           <button type="button" class="rpg-mini-btn btn-equip" onclick="COS_RPG.equipItemToSlot('mainHand', '${esc(item.key).replace(/'/g, "\\'")}', '2h')">Equip 2H</button>`
                        : `<button type="button" class="rpg-mini-btn btn-equip" onclick="COS_RPG.equipItemToSlot('${selectedSlot}', '${esc(item.key).replace(/'/g, "\\'")}')">Equip${item.meta.hands === 2 && selectedSlot === 'mainHand' ? ' (2H)' : ''}</button>`);

                const restrictTagHtml = isRestricted
                    ? ` <span class="rpg-restrict-tag">Requires ${esc(profCheck.requirement)}</span>`
                    : (isOverrideUnlocked ? ` <span class="rpg-restrict-tag is-override">DM Override (${esc(profCheck.requirement)})</span>` : '');

                const safeKeyAttr = esc(item.key).replace(/'/g, "\\'");
                return `
                    <div class="rpg-picker-item ${isEqHere ? 'is-equipped' : (isRestricted ? 'is-restricted' : (isOverrideUnlocked ? 'is-override' : ''))}">
                        <div class="rpg-picker-item-top">
                            <div>
                                <div class="rpg-picker-item-name">${esc(shortLabel(item.raw))}${item.meta.isCustom ? ' <span class="rpg-card-unequipped-pill" style="color:#fde68a; border-color:rgba(245,158,11,0.45);">CUSTOM</span>' : ''}${restrictTagHtml}</div>
                                <div class="rpg-picker-item-meta">${esc(item.meta.summary || 'Equippable Gear')}${item.meta.attune ? ' • Attune' : ''}</div>
                            </div>
                            ${isEqHere ? '<span class="rpg-card-equipped-pill">WORN</span>' : ''}
                        </div>
                        <div class="rpg-picker-actions">
                            ${isEqHere
                                ? `<button type="button" class="rpg-mini-btn btn-danger" onclick="COS_RPG.unequipSlot('${selectedSlot}')">Unequip</button>`
                                : gripToggleHtml}
                            ${isEqHere && selectedSlot === 'mainHand' && item.meta.versatile
                                ? `<button type="button" class="rpg-mini-btn" onclick="COS_RPG.toggleMainHandGrip()">Switch to ${bonuses.mainHand2H ? '1H' : '2H'}</button>`
                                : ''}
                            ${item.meta.isCustom
                                ? `<button type="button" class="rpg-mini-btn btn-danger" onclick="COS_RPG.removeCustomGearTag('${safeKeyAttr}')" title="Remove custom tag and restore item's original behavior">Reset Tag</button>`
                                : ''}
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.openItemDetails(${item.idx})">Info</button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Context-Aware Custom Gear Tagger & Builder (+ active custom overrides reset list)
        const untaggedOptions = items.map(r => `<option value="${esc(normKey(r))}">${esc(shortLabel(r))}</option>`).join('');
        const customMap = getCustomGearMap();
        const customEntries = Object.entries(customMap);
        const customListHtml = customEntries.length > 0 ? `
            <div style="border-top:1px solid #1e293b; padding-top:6px; margin-top:2px; display:flex; flex-direction:column; gap:4px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:0.66rem; font-weight:800; color:#94a3b8; text-transform:uppercase;">Custom Tagged Items (${customEntries.length})</span>
                    <button type="button" class="rpg-mini-btn btn-danger" style="min-block-size:22px; padding:1px 6px; font-size:0.65rem;" onclick="COS_RPG.clearAllCustomGearTags()">Reset All</button>
                </div>
                ${customEntries.map(([ck, cm]) => {
                    const rawFound = findInventoryRawByKey(ck);
                    const disp = rawFound ? shortLabel(rawFound) : ck;
                    const slotLbl = (cm.slots || []).map(sid => activeSlots.find(s => s.id === sid)?.label || sid).join('/') || cm.category || 'Custom';
                    const safeCk = esc(ck).replace(/'/g, "\\'");
                    return `
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; background:#090e1a; border:1px solid #1e293b; border-radius:5px; padding:4px 7px;">
                            <div style="font-size:0.7rem; color:#e2e8f0; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                                <strong>${esc(disp)}</strong> <span style="color:#94a3b8;">(${esc(slotLbl)}${cm.summary ? ' • ' + esc(cm.summary) : ''})</span>
                            </div>
                            <button type="button" class="rpg-mini-btn btn-danger" style="min-block-size:22px; padding:1px 6px; font-size:0.65rem; flex-shrink:0;" onclick="COS_RPG.removeCustomGearTag('${safeCk}')">Reset</button>
                        </div>
                    `;
                }).join('')}
            </div>
        ` : '';

        let kindFieldsHtml = '';
        if (customTagKind === 'weapon') {
            const handSlotOpts = activeSlots.filter(s => s.group === 'hand').map(s =>
                `<option value="${s.id}" ${s.id === selectedSlot ? 'selected' : ''}>${s.icon} ${s.label}</option>`
            ).join('') + `<option value="both_1h">⚔️ Main or Off-Hand (1H)</option>`;
            const defAbil = adapter.heroId === 'yvaine' ? 4 : (adapter.heroId === 'jacomir' ? 3 : 2);
            kindFieldsHtml = `
                <div class="rpg-form-grid">
                    <label class="rpg-field-lbl">Weapon Type / Ammunition
                        <select id="rpg-tag-wpn-ammo" class="rpg-select">
                            <option value="">Melee Blade / Polearm (Coatable)</option>
                            <option value="blunt">Melee Blunt / Staff</option>
                            <option value="crossbow">Crossbow (Loads Crossbow Bolts)</option>
                            <option value="bow">Bow (Loads Bow Arrows)</option>
                            <option value="firearm">Firearm / Sling (Loads Bullets)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Weapon Slot
                        <select id="rpg-tag-slot" class="rpg-select">${handSlotOpts}</select>
                    </label>
                    <label class="rpg-field-lbl">Hands / Grip
                        <select id="rpg-tag-hands" class="rpg-select">
                            <option value="1">1-Handed</option>
                            <option value="2">2-Handed (Locks Off-Hand)</option>
                            <option value="versatile">Versatile (1H or 2H)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Base Damage Dice
                        <select id="rpg-tag-wpn-dice" class="rpg-select">
                            <option value="1d4">1d4 (Dagger / Whip)</option>
                            <option value="1d6">1d6 (Shortsword / Staff / Revolver)</option>
                            <option value="1d8" selected>1d8 (Longsword / Rapier / Bow)</option>
                            <option value="1d10">1d10 (Halberd / Pike / 2H)</option>
                            <option value="1d12">1d12 (Greataxe / Heavy Rifle)</option>
                            <option value="2d6">2d6 (Greatsword / Maul)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Damage Type
                        <select id="rpg-tag-wpn-type" class="rpg-select">
                            <option value="Slashing">Slashing</option>
                            <option value="Piercing">Piercing</option>
                            <option value="Bludgeoning">Bludgeoning</option>
                            <option value="Silvered Slashing">Silvered Slashing</option>
                            <option value="Silvered Piercing">Silvered Piercing</option>
                            <option value="Radiant">Radiant</option>
                            <option value="Fire">Fire</option>
                            <option value="Necrotic">Necrotic</option>
                            <option value="Cold">Cold</option>
                            <option value="Force">Force</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Total Attack Bonus (+Hit)
                        <input type="number" id="rpg-tag-wpn-atk" class="rpg-input" value="${defAbil + 2}" min="-2" max="18">
                    </label>
                    <label class="rpg-field-lbl">Flat Damage Bonus (+Mod)
                        <input type="number" id="rpg-tag-wpn-dmgmod" class="rpg-input" value="${defAbil}" min="-2" max="15">
                    </label>
                    <label class="rpg-field-lbl">Extra Elemental Dice (optional)
                        <select id="rpg-tag-wpn-extradice" class="rpg-select">
                            <option value="">None</option>
                            <option value="1d4|Fire">+1d4 Fire</option>
                            <option value="1d6|Fire">+1d6 Fire</option>
                            <option value="1d4|Radiant">+1d4 Radiant</option>
                            <option value="1d6|Radiant">+1d6 Radiant</option>
                            <option value="2d6|Radiant">+2d6 Radiant</option>
                            <option value="1d6|Necrotic">+1d6 Necrotic</option>
                            <option value="1d6|Cold">+1d6 Cold</option>
                            <option value="1d8|Force">+1d8 Force</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Requires Attunement?
                        <select id="rpg-tag-attune" class="rpg-select">
                            <option value="no">No</option>
                            <option value="yes">Yes (Uses 1/3 Slot)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Proficiency Required
                        <select id="rpg-tag-prof" class="rpg-select">
                            <option value="">None / Standard</option>
                            <option value="weapon:simple">Simple Weapons</option>
                            <option value="weapon:martial">Martial Weapons</option>
                            <option value="weapon:firearm">Firearms (Gunner Feat)</option>
                        </select>
                    </label>
                </div>
                <label class="rpg-field-lbl">Weapon Mastery / Special Effect Note (optional)
                    <input type="text" id="rpg-tag-note" class="rpg-input" placeholder="e.g. Sap Mastery, Bypasses Undead Resistance, +2d6 Temp HP on Kill...">
                </label>
            `;
        } else if (customTagKind === 'caster') {
            kindFieldsHtml = `
                <div class="rpg-form-grid">
                    <label class="rpg-field-lbl">Equip Slot
                        <select id="rpg-tag-slot" class="rpg-select">
                            <option value="mainHand">⚔️ Main Hand (Staff / Wand / Rod)</option>
                            <option value="offHand">🛡️ Off-Hand (Vial / Focus)</option>
                            <option value="amulet">📿 Amulet (Arcane Talisman)</option>
                            <option value="body">🛡️ Body (Enchanted Caster Robe)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">+Spell Save DC &amp; Spell Hit
                        <input type="number" id="rpg-tag-spell" class="rpg-input" value="1" min="0" max="5">
                    </label>
                    <label class="rpg-field-lbl">Bonus Fire/Spell Damage
                        <select id="rpg-tag-spellfire" class="rpg-select">
                            <option value="">None</option>
                            <option value="1d4">+1d4 Spell Damage</option>
                            <option value="1d4+1">+1d4+1 Fire (Red Robe)</option>
                            <option value="1d6">+1d6 Spell Damage</option>
                            <option value="1d8">+1d8 Spell Damage</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">+AC / +Saves Bonus
                        <input type="number" id="rpg-tag-ac" class="rpg-input" value="0" min="0" max="5">
                    </label>
                    <label class="rpg-field-lbl">Skill Advantage
                        <select id="rpg-tag-skilladv" class="rpg-select">
                            <option value="">None</option>
                            <option value="Arcana">Arcana</option>
                            <option value="Religion">Religion</option>
                            <option value="History">History</option>
                            <option value="Perception">Perception</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Requires Attunement?
                        <select id="rpg-tag-attune" class="rpg-select">
                            <option value="no">No</option>
                            <option value="yes">Yes (Uses 1/3 Slot)</option>
                        </select>
                    </label>
                </div>
                <label class="rpg-field-lbl">Granted Spells / Charges / Custom Perk
                    <input type="text" id="rpg-tag-note" class="rpg-input" placeholder="e.g. 1/LR Speak with Dead, +5 Sorcery Points on Short Rest...">
                </label>
            `;
        } else if (customTagKind === 'food') {
            kindFieldsHtml = `
                <div class="rpg-form-grid">
                    <label class="rpg-field-lbl">Food / Drink Effect
                        <select id="rpg-tag-food-type" class="rpg-select">
                            <option value="heal">💚 Restore HP (Caps at Max HP)</option>
                            <option value="overheal">✨ Hearty Overheal (Heal + Excess ➔ Temp HP • 1 hr)</option>
                            <option value="tempHp">🛡️ Pure Temporary HP (1 hr • Non-Stacking)</option>
                            <option value="utilityLog">🌟 Buff / Stamina / Cure Exhaustion</option>
                            <option value="flavor">🍽️ Normal Food / Flavor Only (No Dice)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Verb
                        <select id="rpg-tag-food-verb" class="rpg-select">
                            <option value="Ate">🍖 Ate (Food / Meal / Snack)</option>
                            <option value="Drank">🍷 Drank (Wine / Ale / Tea)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Dice Rolled (if Heal/Temp)
                        <select id="rpg-tag-cons-dice" class="rpg-select">
                            <option value="0|1">Flat Bonus Only (No Dice)</option>
                            <option value="1|4" selected>1d4 (Apple / Croissant / Snack)</option>
                            <option value="1|6">1d6 (Roast / Hearty Stew)</option>
                            <option value="2|4">2d4 (Tavern Feast)</option>
                            <option value="2|6">2d6 (Rich Banquet)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Flat Bonus (+HP)
                        <input type="number" id="rpg-tag-cons-bonus" class="rpg-input" value="1" min="0" max="20">
                    </label>
                    <label class="rpg-field-lbl">Pin to 1-Tap Quick-Belt?
                        <select id="rpg-tag-cons-qb" class="rpg-select">
                            <option value="yes">Yes (Show on Main Sheet)</option>
                            <option value="no">No (Backpack Only)</option>
                        </select>
                    </label>
                </div>
                <label class="rpg-field-lbl">Food Effect / Buff / Flavor Note
                    <input type="text" id="rpg-tag-note" class="rpg-input" placeholder="e.g. Cures 1 Exhaustion, Adv vs Cold 2 hrs, Warm tavern roast...">
                </label>
            `;
        } else if (customTagKind === 'loot_mat') {
            kindFieldsHtml = `
                <div class="rpg-form-grid">
                    <label class="rpg-field-lbl">Backpack Category
                        <select id="rpg-tag-loot-cat" class="rpg-select">
                            <option value="gear">🪙 Normal Loot / Valuable / Everyday Gear</option>
                            <option value="crafting">🌿 Crafting Material / Reagent</option>
                            <option value="quest">📜 Quest Relic / Book / Clue</option>
                        </select>
                    </label>
                </div>
                <label class="rpg-field-lbl">Value / Lore / Purpose Note
                    <input type="text" id="rpg-tag-note" class="rpg-input" placeholder="e.g. Worth 5 GP, Morninglord ritual chalice, Alchemy herb...">
                </label>
            `;
        } else if (customTagKind === 'consumable') {
            kindFieldsHtml = `
                <div class="rpg-form-grid">
                    <label class="rpg-field-lbl">Consumable Effect
                        <select id="rpg-tag-cons-type" class="rpg-select">
                            <option value="heal">Restore Hit Points (Standard Heal — Caps at Max HP)</option>
                            <option value="tempHp">Pure Temporary HP Potion (Non-Stacking)</option>
                            <option value="overheal">Overheal Elixir (Heal + Excess ➔ Temp HP)</option>
                            <option value="holyWater">Radiant / Fire Splash Damage</option>
                            <option value="dreamPastry">Dream Pastry (+1d6 Temp HP + Hag Trance)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Dice Rolled
                        <select id="rpg-tag-cons-dice" class="rpg-select">
                            <option value="1|4">1d4 (Croissant / Snack)</option>
                            <option value="1|6">1d6 (Bandage / Salve)</option>
                            <option value="2|4">2d4</option>
                            <option value="2|6" selected>2d6 (Healing Potion / Holy Water)</option>
                            <option value="4|4">4d4 (Greater Healing)</option>
                            <option value="8|4">8d4 (Superior Healing)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Flat Bonus (+HP)
                        <input type="number" id="rpg-tag-cons-bonus" class="rpg-input" value="1" min="0" max="20">
                    </label>
                    <label class="rpg-field-lbl">Pin to 1-Tap Quick-Belt?
                        <select id="rpg-tag-cons-qb" class="rpg-select">
                            <option value="yes">Yes (Show on Main Sheet)</option>
                            <option value="no">No (Backpack Only)</option>
                        </select>
                    </label>
                </div>
                <label class="rpg-field-lbl">Consumable Effect Note
                    <input type="text" id="rpg-tag-note" class="rpg-input" placeholder="e.g. Halts Vampire Regen, Advantage vs Poison 1 hr...">
                </label>
            `;
        } else {
            // 'armor' or 'accessory'
            const slotOpts = customTagKind === 'accessory'
                ? `<option value="amulet" ${selectedSlot === 'amulet' ? 'selected' : ''}>📿 Amulet / Neck</option>
                   <option value="ring1" ${selectedSlot === 'ring1' || selectedSlot === 'ring2' ? 'selected' : ''}>💍 Ring (Ring 1 / Ring 2)</option>`
                : activeSlots.filter(s => s.group === 'body' || s.id === 'offHand').map(s =>
                    `<option value="${s.id}" ${s.id === selectedSlot ? 'selected' : ''}>${s.icon} ${s.label}${s.id === 'offHand' ? ' (Shield)' : ''}</option>`
                ).join('');
            kindFieldsHtml = `
                <div class="rpg-form-grid">
                    <label class="rpg-field-lbl">Equip Slot
                        <select id="rpg-tag-slot" class="rpg-select">${slotOpts}</select>
                    </label>
                    <label class="rpg-field-lbl">+AC Bonus
                        <input type="number" id="rpg-tag-ac" class="rpg-input" value="1" min="-5" max="10">
                    </label>
                    <label class="rpg-field-lbl">+All Saving Throws Bonus
                        <input type="number" id="rpg-tag-saves" class="rpg-input" value="0" min="-5" max="10">
                    </label>
                    <label class="rpg-field-lbl">Base Armor AC (Body Armor Only)
                        <select id="rpg-tag-baseac" class="rpg-select">
                            <option value="0">None (Use +AC Bonus Above)</option>
                            <option value="12|full">12 + Full DEX (Studded Leather)</option>
                            <option value="14|2">14 + DEX max 2 (Breastplate)</option>
                            <option value="15|2">15 + DEX max 2 (Half Plate)</option>
                            <option value="16|0">16 Heavy (Chain Mail)</option>
                            <option value="18|0">18 Heavy (Full Plate)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Skill Advantage
                        <select id="rpg-tag-skilladv" class="rpg-select">
                            <option value="">None</option>
                            <option value="Arcana">Arcana</option>
                            <option value="Stealth">Stealth</option>
                            <option value="Perception">Perception</option>
                            <option value="Athletics">Athletics</option>
                            <option value="Intimidation">Intimidation</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Requires Attunement?
                        <select id="rpg-tag-attune" class="rpg-select">
                            <option value="no">No</option>
                            <option value="yes">Yes (Uses 1/3 Slot)</option>
                        </select>
                    </label>
                    <label class="rpg-field-lbl">Armor / Shield Proficiency
                        <select id="rpg-tag-prof" class="rpg-select">
                            <option value="">Auto (From Base Armor / None)</option>
                            <option value="armor:robe">Cloth / Robe (Any)</option>
                            <option value="armor:light">Light Armor</option>
                            <option value="armor:medium">Medium Armor</option>
                            <option value="armor:heavy">Heavy Armor</option>
                            <option value="armor:shield">Shield Proficiency</option>
                        </select>
                    </label>
                </div>
                <label class="rpg-field-lbl">Custom Gear Perk / Resistance Note (optional)
                    <input type="text" id="rpg-tag-note" class="rpg-input" placeholder="e.g. Cold Resistance, 30ft Fly Speed, +2 Initiative...">
                </label>
            `;
        }

        const customTaggerHtml = showCustomTagger ? `
            <div class="rpg-custom-tagger">
                <div style="font-size:0.72rem; font-weight:800; color:#fde68a;">Customize Item Type &amp; Stats</div>
                <label class="rpg-field-lbl">1. Select Item from Backpack
                    <select id="rpg-tag-item" class="rpg-select">${untaggedOptions}</select>
                </label>
                <div>
                    <div style="font-size:0.65rem; font-weight:800; color:#94a3b8; text-transform:uppercase; margin-bottom:4px;">2. Choose What Kind of Item It Is</div>
                    <div class="rpg-filter-pills">
                        <button type="button" class="rpg-filter-pill" aria-pressed="${customTagKind === 'weapon' ? 'true' : 'false'}" onclick="COS_RPG.setCustomTagKind('weapon')">⚔️ Weapon</button>
                        <button type="button" class="rpg-filter-pill" aria-pressed="${customTagKind === 'armor' ? 'true' : 'false'}" onclick="COS_RPG.setCustomTagKind('armor')">🛡️ Armor / Gear</button>
                        <button type="button" class="rpg-filter-pill" aria-pressed="${customTagKind === 'caster' ? 'true' : 'false'}" onclick="COS_RPG.setCustomTagKind('caster')">🔮 Caster Focus</button>
                        <button type="button" class="rpg-filter-pill" aria-pressed="${customTagKind === 'accessory' ? 'true' : 'false'}" onclick="COS_RPG.setCustomTagKind('accessory')">💍 Magic / Relic</button>
                        <button type="button" class="rpg-filter-pill" aria-pressed="${customTagKind === 'food' ? 'true' : 'false'}" onclick="COS_RPG.setCustomTagKind('food')">🍖 Food &amp; Drink</button>
                        <button type="button" class="rpg-filter-pill" aria-pressed="${customTagKind === 'consumable' ? 'true' : 'false'}" onclick="COS_RPG.setCustomTagKind('consumable')">🧪 Potion / Bomb</button>
                        <button type="button" class="rpg-filter-pill" aria-pressed="${customTagKind === 'loot_mat' ? 'true' : 'false'}" onclick="COS_RPG.setCustomTagKind('loot_mat')">🪙 Loot / Material</button>
                    </div>
                </div>
                ${kindFieldsHtml}
                <div style="display:flex; gap:6px; justify-content:flex-end;">
                    <button type="button" class="rpg-mini-btn" onclick="COS_RPG.toggleCustomTagger()">Cancel</button>
                    <button type="button" class="rpg-mini-btn btn-use" onclick="COS_RPG.saveCustomGearTag()">Save${['consumable', 'food', 'loot_mat'].includes(customTagKind) ? ' Tag' : ' &amp; Equip'}</button>
                </div>
                ${customListHtml}
            </div>
        ` : '';

        const bodySlots = activeSlots.filter(s => s.group === 'body');
        const accSlot = activeSlots.find(s => s.id === 'amulet');
        const ringSlots = activeSlots.filter(s => s.group === 'ring');
        const handSlots = activeSlots.filter(s => s.group === 'hand');

        body.innerHTML = `
            <div class="rpg-equip-topstats">
                <div class="rpg-stat-pills">
                    <span class="rpg-stat-pill gold">Live AC: ${esc(acTxt)}</span>
                    <span class="rpg-stat-pill" style="border-color:#60a5fa; color:#bfdbfe;">Preset: ${esc(activePreset.label)}${!activePreset.isMatch && activePreset.contextPreset ? ` (from ${esc(activePreset.contextPreset.label)})` : ''}</span>
                    ${bonuses.saveBonus ? `<span class="rpg-stat-pill blue">Saves: ${bonuses.saveBonus > 0 ? '+' : ''}${bonuses.saveBonus}</span>` : ''}
                    ${bonuses.spellDcBonus ? `<span class="rpg-stat-pill purple">Spell DC: ${bonuses.spellDcBonus > 0 ? '+' : ''}${bonuses.spellDcBonus}</span>` : ''}
                    ${bonuses.spellAtkBonus ? `<span class="rpg-stat-pill purple">Spell Atk: ${bonuses.spellAtkBonus > 0 ? '+' : ''}${bonuses.spellAtkBonus}</span>` : ''}
                    ${bonuses.initBonus ? `<span class="rpg-stat-pill gold">Init: ${bonuses.initBonus > 0 ? '+' : ''}${bonuses.initBonus}</span>` : ''}
                    ${bonuses.maxHpBonus ? `<span class="rpg-stat-pill" style="border-color:#f43f5e; color:#fecdd3;">Boon Max HP: +${bonuses.maxHpBonus}</span>` : ''}
                    ${bonuses.spellFireBonus ? `<span class="rpg-stat-pill" style="border-color:#ef4444; color:#fca5a5;">Spell Fire: +${esc(bonuses.spellFireBonus)}</span>` : ''}
                    ${bonuses.skillAdv.length ? `<span class="rpg-stat-pill green">Adv: ${esc(bonuses.skillAdv.join(', '))}</span>` : ''}
                    ${bonuses.resistances && bonuses.resistances.length ? `<span class="rpg-stat-pill blue">Resist: ${esc(bonuses.resistances.join(', '))}</span>` : ''}
                    ${(bonuses.activeSets || []).map(st => `<span class="rpg-stat-pill" style="border-color:#f59e0b; background:rgba(245,158,11,0.16); color:#fde68a;" title="${esc(st.summary)}">⚡ ${esc(st.name)} (${st.tier}-Pc)</span>`).join('')}
                    ${(bonuses.activeBoons || []).length ? `<span class="rpg-stat-pill purple" title="${esc(bonuses.activeBoons.map(b => b.name).join(' • '))}">🌑 Active Boons: ${bonuses.activeBoons.length}</span>` : ''}
                    <span class="rpg-stat-pill purple" title="D&D 5e Attunement Limit: You can bond with at most 3 powerful magic items at the same time (e.g. Cloak of Protection, Sunsword, Bloodwell Vial).">Attuned: ${bonuses.attunedCount} / 3</span>
                </div>
                <div class="rpg-override-bar">
                    <span style="font-size:0.68rem; color:#94a3b8;">
                        <strong style="color:#cbd5e1;">Proficiency Rules:</strong> ${esc(getHeroProficiencies().label || 'Class & Feat Enforced')}
                    </span>
                    <button type="button" class="rpg-override-btn ${dmOverrideOn ? 'is-active' : ''}" onclick="COS_RPG.toggleDmOverride()" title="Allow equipping restricted armor or weapons for special DM scenarios">${dmOverrideOn ? 'DM Override: ON' : 'DM Override: OFF'}</button>
                </div>
                <div class="rpg-presets-bar">
                    <span style="font-size:0.66rem; font-weight:800; color:#94a3b8;">PRESETS:</span>
                    ${presetsHtml}
                    <button type="button" class="rpg-mini-btn btn-use" style="min-block-size:28px;" onclick="COS_RPG.openSavePresetForm('__new__')">+ New Preset</button>
                </div>
                ${presetFormHtml}
            </div>

            <div class="rpg-equip-split">
                <!-- LEFT: PAPER-DOLL -->
                <div class="rpg-paperdoll-board">
                    <div class="rpg-doll-upper">
                        <div class="rpg-doll-col">
                            <div class="rpg-doll-col-title">Armor &amp; Attire (Head ➔ Feet)</div>
                            ${bodySlots.map(s => renderSlotBox(s, eq, bonuses)).join('')}
                        </div>
                        <div class="rpg-doll-col">
                            <div class="rpg-doll-col-title">Relics &amp; Jewelry</div>
                            ${accSlot ? renderSlotBox(accSlot, eq, bonuses) : ''}
                            <div class="rpg-rings-row">
                                ${ringSlots.map(s => renderSlotBox(s, eq, bonuses)).join('')}
                            </div>
                            <div class="rpg-active-bonuses-box" style="margin-top:auto;">
                                <div style="font-size:0.66rem; font-weight:800; color:#6ee7b7; text-transform:uppercase; margin-bottom:4px;">Active Equipped Perks</div>
                                ${bonuses.activePerks.length > 0
                                    ? bonuses.activePerks.map(p => `<div>• ${p}</div>`).join('')
                                    : '<div style="color:#64748b; font-style:italic;">Equip gear to activate passive bonuses!</div>'}
                            </div>
                        </div>
                    </div>

                    <div>
                        <div class="rpg-doll-col-title" style="margin-bottom:6px; display:flex; justify-content:space-between; align-items:center;">
                            <span>Combat Hands &amp; ${handSlots.length > 3 ? 'Holsters / Leg Sheath' : 'Ranged Holster'}</span>
                            ${mhVersatile ? `<button type="button" class="rpg-mini-btn" style="padding:1px 7px; min-block-size:22px; font-size:0.65rem;" onclick="COS_RPG.toggleMainHandGrip()">Grip: ${bonuses.mainHand2H ? '2-Handed' : '1-Handed'}</button>` : ''}
                        </div>
                        <div class="rpg-hands-row ${handSlots.length >= 4 ? 'hands-4' : ''}">
                            ${handSlots.map(s => renderSlotBox(s, eq, bonuses)).join('')}
                        </div>
                    </div>
                </div>

                <!-- RIGHT: CONTEXT SLOT PICKER -->
                <div class="rpg-slot-picker">
                    <div class="rpg-picker-head">
                        <span style="font-size:0.82rem; font-weight:800; color:#fde68a;">${curSlotObj.icon} ${curSlotObj.label} Slot</span>
                        <div style="display:flex; gap:4px;">
                            ${equippedKeyInSlot ? `<button type="button" class="rpg-mini-btn btn-danger" onclick="COS_RPG.unequipSlot('${selectedSlot}')">Unequip</button>` : ''}
                            <button type="button" class="rpg-mini-btn" onclick="COS_RPG.toggleCustomTagger()">Tag Custom</button>
                        </div>
                    </div>
                    ${customTaggerHtml}
                    <div style="display:flex; flex-direction:column; gap:6px; overflow-y:auto; max-height:360px;">
                        ${pickerItemsHtml}
                    </div>
                </div>
            </div>
        `;
        const footSaveMount = document.getElementById('rpg-equip-foot-save-mount');
        if (footSaveMount) footSaveMount.innerHTML = contextSaveBtnHtml;
        if (presetEditor) {
            if (presetFocusTargetId === 'rpg-new-preset-name') body.scrollTop = 0;
            const pForm = document.getElementById('rpg-preset-form');
            const pInp = document.getElementById('rpg-new-preset-name');
            const pErr = document.getElementById('rpg-preset-error');
            if (pForm) {
                pForm.addEventListener('submit', e => {
                    e.preventDefault();
                    submitPresetEditorForm();
                });
            }
            if (pInp) {
                if (presetFocusTargetId === 'rpg-new-preset-name') {
                    pInp.focus();
                    if (presetEditor.mode === 'edit' && typeof pInp.select === 'function') pInp.select();
                }
                pInp.addEventListener('input', () => {
                    if (presetEditor) presetEditor.draftName = pInp.value;
                    if (pInp.value.trim()) {
                        pInp.removeAttribute('aria-invalid');
                        if (presetEditor) presetEditor.errorMsg = '';
                        if (pErr) pErr.textContent = '';
                    }
                });
                pInp.addEventListener('keydown', e => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        if (e.isComposing || e.keyCode === 229) return;
                        if (pForm && typeof pForm.requestSubmit === 'function') pForm.requestSubmit();
                        else submitPresetEditorForm();
                    }
                });
            }
            if (presetFocusTargetId && presetFocusTargetId !== 'rpg-new-preset-name') {
                const focusEl = document.getElementById(presetFocusTargetId);
                if (focusEl && typeof focusEl.focus === 'function') focusEl.focus();
            }
            presetFocusTargetId = null;

            const slotsContainer = document.getElementById('rpg-preset-slots-container');
            if (slotsContainer) {
                slotsContainer.addEventListener('change', e => {
                    if (!presetEditor) return;
                    const t = e.target;
                    const slotId = t?.getAttribute?.('data-slot-id');
                    if (slotId && presetEditor.slotDrafts[slotId]) {
                        const row = slotsContainer.querySelector(`[data-slot-row="${slotId}"]`);
                        const chk = document.getElementById(`rpg-pslot-chk-${slotId}`);
                        if (t.classList.contains('rpg-preset-slot-chk')) {
                            presetEditor.slotDrafts[slotId].checked = !!t.checked;
                            if (row) row.classList.toggle('is-checked', !!t.checked);
                        } else if (t.classList.contains('rpg-preset-slot-sel')) {
                            presetEditor.slotDrafts[slotId].val = t.value;
                            if (chk && !chk.checked) {
                                chk.checked = true;
                                presetEditor.slotDrafts[slotId].checked = true;
                                if (row) row.classList.toggle('is-checked', true);
                            }
                            if (slotId === 'mainHand') {
                                syncPresetDraftsFromDom();
                                presetFocusTargetId = `rpg-pslot-sel-mainHand`;
                                renderEquipModal();
                                return;
                            }
                        }
                        if (pErr) pErr.textContent = '';
                    } else if (t && t.id === 'rpg-preset-grip-sel' && presetEditor.slotDrafts.mainHand) {
                        presetEditor.slotDrafts.mainHand.grip = t.value;
                    }
                });
            }
        }
    }

    function saveCustomGearTag() {
        const key = document.getElementById('rpg-tag-item')?.value;
        if (!key) return;
        const raw = findInventoryRawByKey(key) || key;
        const note = (document.getElementById('rpg-tag-note')?.value || '').trim();
        const attune = document.getElementById('rpg-tag-attune')?.value === 'yes';

        let meta = null;
        let equipTargetSlot = null;

        if (customTagKind === 'weapon') {
            const ammoSel = document.getElementById('rpg-tag-wpn-ammo')?.value || '';
            const ammoKind = ['crossbow', 'bow', 'firearm'].includes(ammoSel) ? ammoSel : null;
            const slotVal = document.getElementById('rpg-tag-slot')?.value || (ammoKind ? 'ranged' : 'mainHand');
            const handsVal = document.getElementById('rpg-tag-hands')?.value || '1';
            const dmgDice = document.getElementById('rpg-tag-wpn-dice')?.value || '1d8';
            const dmgType = document.getElementById('rpg-tag-wpn-type')?.value || 'Slashing';
            const atkBonus = parseInt(document.getElementById('rpg-tag-wpn-atk')?.value) || 5;
            const dmgBonus = parseInt(document.getElementById('rpg-tag-wpn-dmgmod')?.value) || 3;
            const extraRaw = document.getElementById('rpg-tag-wpn-extradice')?.value || '';
            const [extraDice, extraType] = extraRaw ? extraRaw.split('|') : ['', ''];
            const profRaw = document.getElementById('rpg-tag-prof')?.value || '';
            const reqWeapon = profRaw.startsWith('weapon:') ? profRaw.slice(7) : null;

            const slots = slotVal === 'both_1h' ? ['mainHand', 'offHand'] : [slotVal];
            equipTargetSlot = slots[0];
            const ammoHint = ammoKind === 'crossbow' ? 'Bolts' : (ammoKind === 'bow' ? 'Arrows' : (ammoKind === 'firearm' ? 'Bullets' : ''));
            const summaryParts = [
                `${handsVal === '2' ? '2H' : (handsVal === 'versatile' ? 'Versatile' : '1H')} • +${atkBonus} Hit`,
                `${dmgDice}${dmgBonus ? (dmgBonus > 0 ? '+' + dmgBonus : dmgBonus) : ''} ${dmgType}`,
                ammoHint ? `Loads ${ammoHint}` : '',
                extraDice ? `+${extraDice} ${extraType}` : '',
                note,
                attune ? 'Attune' : ''
            ].filter(Boolean);

            meta = {
                category: 'weapon',
                slots,
                reqWeapon,
                ammoKind,
                weaponClasses: ammoKind ? ['ranged', ammoKind] : (ammoSel === 'blunt' ? ['melee', 'blunt'] : ['melee', 'slashing_piercing']),
                hands: handsVal === '2' ? 2 : 1,
                versatile: handsVal === 'versatile',
                attune,
                isLegDagger: slots.includes('legSheath'),
                weaponStats: { atkBonus, dmgDice, dmgBonus, dmgType, extraDice, extraType },
                summary: summaryParts.join(' • ')
            };
        } else if (customTagKind === 'food') {
            const fType = document.getElementById('rpg-tag-food-type')?.value || 'heal';
            const verb = document.getElementById('rpg-tag-food-verb')?.value || 'Ate';
            const [diceCnt, diceSides] = (document.getElementById('rpg-tag-cons-dice')?.value || '1|4').split('|').map(Number);
            const bonus = parseInt(document.getElementById('rpg-tag-cons-bonus')?.value) || 0;
            const qb = document.getElementById('rpg-tag-cons-qb')?.value === 'yes';
            const fStr = diceCnt > 0 ? `${diceCnt}d${diceSides}${bonus ? '+' + bonus : ''}` : `+${bonus}`;
            const sLbl = shortLabel(raw).replace(/^[^\w"]+/, '').split(' ').slice(0, 2).join(' ') || 'Food';
            let actObj = null;
            let baseSum = '';
            if (fType === 'heal') {
                actObj = { type: 'heal', dice: diceCnt, sides: diceSides, bonus, verb, actionCost: 'action', label: `${sLbl} (${fStr})`, extraNote: note || '' };
                baseSum = `${verb === 'Drank' ? 'Drink' : 'Eat'} (Action): Heal ${fStr} HP`;
            } else if (fType === 'overheal') {
                actObj = { type: 'overheal', dice: diceCnt, sides: diceSides, bonus, verb, actionCost: 'action', duration: '1 hour', label: `${sLbl} (${fStr}➔Temp)`, extraNote: note || '' };
                baseSum = `${verb === 'Drank' ? 'Drink' : 'Eat'} (Action): Heal ${fStr} HP; excess ➔ Temp HP (1 hr)`;
            } else if (fType === 'tempHp') {
                actObj = { type: 'tempHp', dice: diceCnt, sides: diceSides, bonus, verb, actionCost: 'action', duration: '1 hour', label: `${sLbl} (+${fStr} Temp)`, extraNote: note || '' };
                baseSum = `${verb === 'Drank' ? 'Drink' : 'Eat'} (Action): +${fStr} Temp HP (1 hr)`;
            } else if (fType === 'utilityLog') {
                actObj = { type: 'utilityLog', verb, actionCost: 'action', label: sLbl, effect: note || 'Hearty Barovian meal buff!' };
                baseSum = `${verb === 'Drank' ? 'Drink' : 'Eat'}: ${note || 'Meal Buff'}`;
            } else {
                actObj = { type: 'flavor', verb, actionCost: 'none', label: sLbl, effect: note || 'Consumed normal Barovian provision.' };
                baseSum = `Normal Food / Provision`;
            }
            meta = {
                category: 'food',
                slots: [],
                quickBelt: qb && fType !== 'flavor',
                useAction: actObj,
                summary: `${baseSum}${note && fType !== 'utilityLog' ? ' • ' + note : ''}`
            };
        } else if (customTagKind === 'loot_mat') {
            const lCat = document.getElementById('rpg-tag-loot-cat')?.value || 'gear';
            meta = {
                category: lCat,
                slots: [],
                summary: note || (lCat === 'crafting' ? 'Crafting Material' : (lCat === 'quest' ? 'Quest / Lore Item' : 'Normal Loot / Valuable'))
            };
        } else if (customTagKind === 'caster') {
            const slot = document.getElementById('rpg-tag-slot')?.value || 'mainHand';
            const spellBonus = parseInt(document.getElementById('rpg-tag-spell')?.value) || 0;
            const spellFireBonus = document.getElementById('rpg-tag-spellfire')?.value || null;
            const acBonus = parseInt(document.getElementById('rpg-tag-ac')?.value) || 0;
            const skillAdvVal = document.getElementById('rpg-tag-skilladv')?.value || '';
            equipTargetSlot = slot;
            const parts = [
                spellBonus ? `+${spellBonus} Spell DC & Hit` : '',
                spellFireBonus ? `+${spellFireBonus} Spell Dmg` : '',
                acBonus ? `+${acBonus} AC & Saves` : '',
                skillAdvVal ? `Adv ${skillAdvVal}` : '',
                note,
                attune ? 'Attune' : ''
            ].filter(Boolean);
            meta = {
                category: slot === 'body' ? 'armor' : (slot === 'amulet' ? 'accessory' : 'weapon'),
                slots: [slot],
                hands: 1,
                acBonus,
                saveBonus: acBonus,
                spellDcBonus: spellBonus,
                spellAtkBonus: spellBonus,
                spellFireBonus,
                skillAdv: skillAdvVal ? [skillAdvVal] : [],
                attune,
                summary: parts.join(' • ') || 'Arcane Focus'
            };
        } else if (customTagKind === 'consumable') {
            const cType = document.getElementById('rpg-tag-cons-type')?.value || 'heal';
            const [diceCnt, diceSides] = (document.getElementById('rpg-tag-cons-dice')?.value || '2|6').split('|').map(Number);
            const bonus = parseInt(document.getElementById('rpg-tag-cons-bonus')?.value) || 0;
            const qb = document.getElementById('rpg-tag-cons-qb')?.value !== 'no';
            const fStr = `${diceCnt}d${diceSides}${bonus ? '+' + bonus : ''}`;
            const sLbl = shortLabel(raw).replace(/^[^\w"]+/, '').split(' ').slice(0, 2).join(' ') || 'Item';
            const actObj = cType === 'heal'
                ? { type: 'heal', dice: diceCnt, sides: diceSides, bonus, verb: 'Used', label: `${sLbl} (${fStr})` }
                : (cType === 'tempHp'
                    ? { type: 'tempHp', dice: diceCnt, sides: diceSides, bonus, verb: 'Drank', duration: '1 hour', label: `${sLbl} (+${fStr} Temp)` }
                    : (cType === 'overheal'
                        ? { type: 'overheal', dice: diceCnt, sides: diceSides, bonus, verb: 'Drank', duration: '1 hour', label: `${sLbl} (${fStr}➔Temp)` }
                        : (cType === 'holyWater'
                            ? { type: 'holyWater', label: `${sLbl} (2d6 Rad)` }
                            : { type: 'dreamPastry', label: `${sLbl} (+1d6 Temp)` })));
            const baseSum = cType === 'heal'
                ? `Heal ${fStr} HP (Caps at Max HP)`
                : (cType === 'tempHp'
                    ? `Grant ${fStr} Temp HP (1 hr • Non-Stacking)`
                    : (cType === 'overheal'
                        ? `Heal ${fStr} HP; excess ➔ Temp HP (1 hr)`
                        : (cType === 'holyWater' ? '2d6 Radiant Splash' : '+1d6 Temp HP (Hag Trance)')));
            meta = {
                category: 'consumable',
                slots: [],
                quickBelt: qb,
                useAction: actObj,
                summary: `${baseSum}${note ? ' • ' + note : ''}`
            };
        } else {
            // 'armor' or 'accessory'
            const slot = document.getElementById('rpg-tag-slot')?.value || 'body';
            const acBonus = parseInt(document.getElementById('rpg-tag-ac')?.value) || 0;
            const saveBonus = parseInt(document.getElementById('rpg-tag-saves')?.value) || 0;
            const baseAcRaw = document.getElementById('rpg-tag-baseac')?.value || '0';
            const skillAdvVal = document.getElementById('rpg-tag-skilladv')?.value || '';
            const slots = (slot === 'ring1' || slot === 'ring2') ? ['ring1', 'ring2'] : [slot];
            equipTargetSlot = slot;

            let baseAC = null, addDex = false, maxDex = null, armorWorn = false, heavyArmor = false;
            if (slot === 'body' && baseAcRaw !== '0') {
                const [bVal, dexMode] = baseAcRaw.split('|');
                baseAC = parseInt(bVal) || 12;
                armorWorn = true;
                if (dexMode === 'full') addDex = true;
                else if (dexMode === '2') { addDex = true; maxDex = 2; }
                else { heavyArmor = true; }
            }
            const profRaw = document.getElementById('rpg-tag-prof')?.value || '';
            const reqArmor = profRaw.startsWith('armor:') ? profRaw.slice(6) : null;

            const parts = [
                baseAC ? `Base AC ${baseAC}` : '',
                acBonus ? `${acBonus > 0 ? '+' : ''}${acBonus} AC` : '',
                saveBonus ? `${saveBonus > 0 ? '+' : ''}${saveBonus} Saves` : '',
                skillAdvVal ? `Adv ${skillAdvVal}` : '',
                note,
                attune ? 'Attune' : ''
            ].filter(Boolean);

            meta = {
                category: customTagKind === 'accessory' ? 'accessory' : 'armor',
                slots,
                reqArmor,
                hands: 1,
                baseAC,
                addDex,
                maxDex,
                armorWorn,
                heavyArmor,
                acBonus,
                saveBonus,
                skillAdv: skillAdvVal ? [skillAdvVal] : [],
                attune,
                isShield: slot === 'offHand' && acBonus > 0,
                summary: parts.join(' • ') || 'Custom Equippable Gear'
            };
        }

        const map = getCustomGearMap();
        map[key] = meta;
        saveCustomGearMap(map);
        showCustomTagger = false;
        if (equipTargetSlot) {
            selectedSlot = equipTargetSlot;
            equipItemToSlot(equipTargetSlot, key);
        } else {
            adapter.log(`🧪 <strong>Saved Custom Consumable:</strong> <strong>${esc(shortLabel(raw))}</strong> (${esc(meta.summary)})!`);
            applyEquipmentToSheet();
        }
    }

    function removeCustomGearTag(itemKey) {
        const map = getCustomGearMap();
        if (!map[itemKey]) return;
        const raw = findInventoryRawByKey(itemKey);
        delete map[itemKey];
        saveCustomGearMap(map);
        reconcileEquippedWithInventory();
        adapter.log(`🔄 <strong>Custom Tag Removed:</strong> <strong>${esc(raw ? shortLabel(raw) : itemKey)}</strong> restored to its original default properties!`);
        applyEquipmentToSheet();
    }

    function clearAllCustomGearTags() {
        const map = getCustomGearMap();
        const cnt = Object.keys(map).length;
        if (cnt === 0) return;
        saveCustomGearMap({});
        reconcileEquippedWithInventory();
        adapter.log(`🔄 <strong>Cleared ${cnt} Custom Tag${cnt === 1 ? '' : 's'}:</strong> All items restored to their original default properties!`);
        applyEquipmentToSheet();
    }

    // =========================================================================
    // 🎒 RENDER SEARCHABLE BACKPACK MODAL
    // =========================================================================
    const BP_CATS = [
        { id: 'all',        label: '📦 All' },
        { id: 'equipped',   label: '✓ Equipped' },
        { id: 'weapon',     label: '⚔️ Weapons' },
        { id: 'armor',      label: '🛡️ Armor' },
        { id: 'accessory',  label: '💍 Magic & Relics' },
        { id: 'consumable', label: '🧪 Potions & Bombs' },
        { id: 'food',       label: '🍖 Food & Drink' },
        { id: 'crafting',   label: '🌿 Crafting' },
        { id: 'quest',      label: '📜 Quest & Clues' },
        { id: 'gear',       label: '🪙 Gear & Loot' }
    ];

    function renderBackpackModal() {
        const body = document.getElementById('rpg-bp-body');
        if (!body) return;
        const items = adapter.getItems();
        const eq = reconcileEquippedWithInventory();
        const q = bpSearchQuery.trim().toLowerCase();

        // Preserve focus if search input already exists
        let existingSearch = document.getElementById('rpg-bp-search');
        if (!existingSearch) {
            body.innerHTML = `
                <div class="rpg-bp-toolbar">
                    <search class="rpg-search-wrap" aria-label="Search Backpack">
                        <span aria-hidden="true">🔍</span>
                        <input type="search" id="rpg-bp-search" class="rpg-search-input" placeholder="Search weapons, robes, herbs, potions, keys..." autocorrect="off" autocapitalize="none" spellcheck="false">
                        <button type="button" class="rpg-mini-btn" style="min-block-size:24px; padding:1px 6px;" onclick="COS_RPG.clearBackpackSearch()" aria-label="Clear search">✕</button>
                    </search>
                    <div class="rpg-filter-pills" id="rpg-bp-filters" role="group" aria-label="Filter backpack by category"></div>
                </div>
                <div id="rpg-bp-meta" style="font-size:0.7rem; color:#94a3b8;"></div>
                <div class="rpg-bp-list" id="rpg-bp-list"></div>
            `;
            existingSearch = document.getElementById('rpg-bp-search');
            existingSearch.value = bpSearchQuery;
            existingSearch.addEventListener('input', e => {
                bpSearchQuery = e.target.value;
                renderBackpackRows();
            });
        }

        const filtersEl = document.getElementById('rpg-bp-filters');
        if (filtersEl) {
            filtersEl.innerHTML = BP_CATS.map(c => `
                <button type="button" class="rpg-filter-pill" aria-pressed="${bpCategoryFilter === c.id ? 'true' : 'false'}" onclick="COS_RPG.setBackpackCategory('${c.id}')">${c.label}</button>
            `).join('');
        }
        renderBackpackRows();
    }

    function renderBackpackRows() {
        const listEl = document.getElementById('rpg-bp-list');
        const metaEl = document.getElementById('rpg-bp-meta');
        if (!listEl) return;
        const items = adapter.getItems();
        const eq = reconcileEquippedWithInventory();
        const q = bpSearchQuery.trim().toLowerCase();

        const rows = [];
        const activeSlots = getActiveSlots();
        const activeIds = new Set(activeSlots.map(s => s.id));
        const dmOverrideOn = isDmOverrideActive();
        items.forEach((raw, idx) => {
            const p = parseItem(raw);
            const meta = getItemMeta(raw);
            const key = normKey(raw);
            const eqSlot = activeSlots.find(s => eq[s.id] === key);
            const isEquipped = !!eqSlot;

            if (q && !raw.toLowerCase().includes(q) && !(meta.summary || '').toLowerCase().includes(q)) return;
            if (bpCategoryFilter === 'equipped' && !isEquipped) return;
            if (bpCategoryFilter !== 'all' && bpCategoryFilter !== 'equipped' && meta.category !== bpCategoryFilter) return;

            const canEquip = meta.slots && meta.slots.some(sid => activeIds.has(sid));
            const profCheck = canEquip ? checkItemProficiency(raw, meta) : { allowed: true, requirement: '' };
            const isRestricted = canEquip && !profCheck.allowed && !dmOverrideOn;
            const hasLoadableAmmo = Boolean(meta.ammoMeta && AMMO_CATALOG[meta.ammoMeta.ammoId]);
            const isCoatingVial = Boolean(hasLoadableAmmo && meta.ammoMeta.isCoating);
            const isAttachMod = Boolean(meta.attachMeta);
            const ammoNeedsContainer = Boolean(hasLoadableAmmo && !isCoatingVial && meta.ammoMeta.ammoKind === 'firearm' && !hasBulletContainerInBag());
            const isStudyAction = Boolean(meta.useAction && meta.useAction.type === 'learnRecipe');
            const hasMulti = Array.isArray(meta.multiActions) && meta.multiActions.length > 0;
            const pool = (hasMulti && meta.chargePool && meta.chargePool.max > 0) ? meta.chargePool : null;
            const poolRem = pool ? getItemRemainingCharges(key, null, null, pool) : null;
            const multiBtnsHtml = hasMulti ? meta.multiActions.map((sub, sIdx) => {
                const subRem = pool ? poolRem : (sub.maxCharges > 0 ? getItemRemainingCharges(key, sub, sIdx, null) : null);
                const maxV = pool ? pool.max : (sub.maxCharges || 0);
                const tag = maxV > 0 ? ` (${subRem}/${maxV})` : '';
                return `<button type="button" class="rpg-mini-btn btn-equip" data-rpg-turn-slot="${getConsumableTurnSlot(sub)}" onclick="COS_RPG.useConsumableByIndex(${idx}, ${sIdx})">${esc(sub.label)}${tag}</button>`;
            }).join('') : '';
            const bpRemChg = (!hasMulti && meta.useAction && meta.useAction.maxCharges > 0) ? getItemRemainingCharges(key, meta.useAction) : null;
            const useBtnLbl = !meta.useAction ? ''
                : (isStudyAction ? 'Study'
                : (meta.useAction.type === 'spellScroll' ? '📜 Cast Scroll'
                : (meta.useAction.type === 'itemSpell' ? `✨ Cast${bpRemChg !== null ? ` (${bpRemChg}/${meta.useAction.maxCharges})` : ''}`
                : (['magicPower', 'bagOfTricks', 'deckOfIllusions'].includes(meta.useAction.type) ? `Activate${bpRemChg !== null ? ` (${bpRemChg}/${meta.useAction.maxCharges})` : ''}`
                : (['customBomb', 'holyWater', 'alchemistsFire', 'phosphorBomb'].includes(meta.useAction.type) ? 'Throw'
                : (meta.useAction.verb === 'Ate' ? 'Eat'
                : (meta.useAction.verb === 'Drank' ? 'Drink' : 'Use')))))));
            const catLbl = BP_CATS.find(c => c.id === meta.category)?.label || '🪙 Gear & Loot';

            rows.push(`
                <div class="rpg-bp-row ${isEquipped ? 'row-equipped' : ''}">
                    <div class="rpg-bp-main">
                        <div>
                            <button type="button" class="rpg-bp-name-btn" onclick="COS_RPG.openItemDetails(${idx})">
                                ${p.hasQty ? `${p.emoji}${p.name}` : esc(raw)}
                            </button>
                            ${isEquipped ? `<span class="rpg-card-equipped-pill">✓ ${eqSlot.icon} ${eqSlot.label}</span>` : ''}
                            ${meta.autoActiveBoon ? ` <span class="rpg-card-equipped-pill" style="background:rgba(126,34,206,0.28); color:#e9d5ff; border-color:rgba(192,132,252,0.55);">🌑 AUTO-ACTIVE</span>` : ''}
                            ${isRestricted ? ` <span class="rpg-restrict-tag">Requires ${esc(profCheck.requirement)}</span>` : ''}
                            ${canEquip && !profCheck.allowed && dmOverrideOn ? ` <span class="rpg-restrict-tag is-override">DM Override</span>` : ''}
                        </div>
                        <div class="rpg-bp-tags">
                            <span class="rpg-bp-cat-tag">${catLbl}</span>
                            ${meta.summary ? `<span>${esc(meta.summary)}</span>` : ''}
                        </div>
                    </div>
                    <div class="rpg-bp-actions">
                        ${canEquip
                            ? (isRestricted
                                ? `<button type="button" class="rpg-mini-btn btn-restricted" disabled title="Requires ${esc(profCheck.requirement)} (or enable DM Override)">Restricted</button>`
                                : `<button type="button" class="rpg-mini-btn ${isEquipped ? 'btn-equipped' : 'btn-equip'}" onclick="COS_RPG.quickToggleEquipByIndex(${idx})">${isEquipped ? 'Unequip' : 'Equip'}</button>`)
                            : ''}
                        ${isAttachMod ? `<button type="button" class="rpg-mini-btn btn-equip" onclick="COS_RPG.openAttachmentModal({ invIndex: ${idx} })">Attach</button>` : ''}
                        ${hasLoadableAmmo
                            ? (isCoatingVial
                                ? `<button type="button" class="rpg-mini-btn btn-use" onclick="COS_RPG.openAmmoLoaderModal({ invIndex: ${idx} })">Coat</button>`
                                : (ammoNeedsContainer
                                    ? `<button type="button" class="rpg-mini-btn btn-restricted" disabled title="Buy a Partitioned Bullet Sling &amp; Pouch (15 GP in any shop) first">Load (Locked)</button>`
                                    : `<button type="button" class="rpg-mini-btn btn-use" onclick="COS_RPG.openAmmoLoaderModal({ invIndex: ${idx} })">Load</button>`))
                            : ''}
                        ${multiBtnsHtml}
                        ${!hasMulti && meta.useAction ? `<button type="button" class="rpg-mini-btn ${isStudyAction || ['magicPower', 'bagOfTricks', 'deckOfIllusions'].includes(meta.useAction.type) ? 'btn-equip' : 'btn-use'}" data-rpg-turn-slot="${getConsumableTurnSlot(meta.useAction)}" onclick="COS_RPG.useConsumableByIndex(${idx})">${useBtnLbl}</button>` : ''}
                        <button type="button" class="rpg-mini-btn btn-send" onclick="COS_RPG.openSendForItem(${idx})" title="Send to party member">Send</button>
                        <div class="inv-stepper" style="display:inline-flex; align-items:center; gap:3px; background:#090e1a; border:1px solid #334155; border-radius:5px; padding:1px 4px;">
                            ${p.qty > 1 ? `<button type="button" class="rpg-mini-btn" style="min-block-size:22px; padding:0 5px; border:none;" onclick="COS_RPG.stepBackpackQty(${idx}, -1)" aria-label="Decrease quantity">−</button><span style="font-family:'JetBrains Mono',monospace; font-size:0.72rem; font-weight:800; color:#fde68a; min-width:22px; text-align:center;">${p.qty}x</span>` : ''}
                            <button type="button" class="rpg-mini-btn" style="min-block-size:22px; padding:0 5px; border:none;" onclick="COS_RPG.stepBackpackQty(${idx}, 1)" aria-label="Increase quantity">+</button>
                        </div>
                        <button type="button" class="rpg-mini-btn btn-danger" onclick="COS_RPG.deleteBackpackItem(${idx})" aria-label="Remove item">✕</button>
                    </div>
                </div>
            `);
        });

        if (metaEl) metaEl.innerHTML = `Showing <strong>${rows.length}</strong> of <strong>${items.length}</strong> items in Backpack${q ? ` matching "<em>${esc(bpSearchQuery)}</em>"` : ''}.`;
        listEl.innerHTML = rows.length > 0
            ? rows.join('')
            : `<div style="text-align:center; padding:18px; color:#64748b; font-size:0.78rem;">No items match this filter or search.</div>`;
        if (typeof syncCombatActionLocks === 'function') syncCombatActionLocks();
    }

    function stepBackpackQty(idx, delta) {
        const items = adapter.getItems();
        if (!items[idx]) return;
        const p = parseItem(items[idx]);
        const next = p.qty + delta;
        if (next <= 0) {
            items.splice(idx, 1);
            adapter.log(`🗑️ <strong>Consumed last:</strong> ${esc(p.name)} removed from Backpack.`);
        } else {
            items[idx] = `${p.emoji}${next > 1 ? next + 'x ' : ''}${p.name}`.trim();
        }
        adapter.saveItems(items);
        applyEquipmentToSheet(true);
    }

    function deleteBackpackItem(idx) {
        const items = adapter.getItems();
        if (!items[idx]) return;
        const removed = items.splice(idx, 1);
        adapter.saveItems(items);
        adapter.log(`🗑️ Removed <strong>"${esc(removed[0])}"</strong> from Backpack.`);
        applyEquipmentToSheet(true);
    }

    function addBackpackItem() {
        const inp = document.getElementById('rpg-bp-add-input');
        const txt = (inp?.value || '').trim();
        if (!txt) return;
        const items = adapter.getItems();
        items.unshift(txt);
        adapter.saveItems(items);
        inp.value = '';
        adapter.log(`🎒 Added <strong>"${esc(txt)}"</strong> to Backpack.`);
        applyEquipmentToSheet(true);
    }

    function resetBackpack() {
        adapter.resetItems();
        localStorage.removeItem(getEquipStorageKey());
        applyEquipmentToSheet(true);
        adapter.log(`🎒 Backpack &amp; Equipment reset to official synced loadout.`);
    }

    // =========================================================================
    // ⚗️ RENDER CRAFTING MODAL (UNLOCKED FORMULAS + LOCKED MYSTERY RECIPES)
    // =========================================================================
    function renderCraftModal() {
        const body = document.getElementById('rpg-craft-body');
        if (!body) return;
        const items = adapter.getItems();
        const herbs = countIngredientQty('medicinal herb');

        // Only show reagents the player actually carries (+ Medicinal Herbs baseline) — zero spoilers!
        const carriedReagents = [`🌿 Medicinal Herbs: <strong>${herbs}x</strong>`];
        const seenReagentKeys = new Set(['medicinal herb']);
        items.forEach(raw => {
            const meta = getItemMeta(raw);
            if (meta.category !== 'crafting') return;
            const p = parseItem(raw);
            const low = p.name.toLowerCase();
            if (low.includes('medicinal herb')) return;
            const rk = low.trim();
            if (seenReagentKeys.has(rk)) return;
            seenReagentKeys.add(rk);
            carriedReagents.push(`${p.emoji || '🧪 '}${esc(shortLabel(raw).replace(/^[^\w"]+/, '').trim())}: <strong>${p.qty}x</strong>`);
        });

        const unlockedRecipes = CRAFTING_RECIPES.filter(r => isRecipeUnlocked(r));
        const lockedRecipes = CRAFTING_RECIPES.filter(r => !isRecipeUnlocked(r));

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; background:#090e1a; border:1px solid #1e293b; border-radius:6px; padding:7px 10px;">
                <span style="font-size:0.74rem; color:#6ee7b7; font-weight:700;">${carriedReagents.join(' &nbsp;•&nbsp; ')}</span>
                <span style="font-size:0.68rem; color:#94a3b8;">Known: ${unlockedRecipes.length} / ${CRAFTING_RECIPES.length}</span>
            </div>

            ${unlockedRecipes.map(r => {
                const canCraft = r.ingredients.every(ing => countIngredientQty(ing.keyword) >= ing.qty);
                const reqs = r.ingredients.map(ing => {
                    const have = countIngredientQty(ing.keyword);
                    const ok = have >= ing.qty;
                    return `<span style="color:${ok ? '#86efac' : '#f87171'}; font-family:'JetBrains Mono',monospace; font-size:0.7rem; font-weight:700;">${ok ? '✓' : '✕'} ${ing.qty}x ${esc(ing.label)} (Have ${have})</span>`;
                }).join(' &nbsp;•&nbsp; ');
                return `
                    <div class="rpg-craft-card ${canCraft ? '' : 'locked'}">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                            <strong style="font-size:0.84rem; color:#f8fafc;">${esc(r.name)}</strong>
                            <span class="rpg-badge-count">${esc(r.badge)}</span>
                        </div>
                        <div style="font-size:0.73rem; color:#cbd5e1; line-height:1.4;">${esc(r.desc)}</div>
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:2px;">
                            <div>${reqs}</div>
                            <button type="button" class="rpg-mini-btn btn-use ${canCraft ? '' : 'rpg-craft-disabled'}" aria-disabled="${canCraft ? 'false' : 'true'}" onclick="COS_RPG.craftRecipe('${r.id}')">Craft 1x</button>
                        </div>
                    </div>
                `;
            }).join('')}

            ${lockedRecipes.length > 0 ? `
                <div style="margin-top:4px; display:flex; flex-direction:column; gap:6px;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:0.7rem; font-weight:800; color:#94a3b8; text-transform:uppercase; letter-spacing:0.5px;">Locked &amp; Undiscovered Recipes (${lockedRecipes.length})</span>
                        <span style="font-size:0.66rem; color:#64748b;">Discover in Barovia to unlock</span>
                    </div>
                    <div class="rpg-craft-mystery-grid">
                        ${lockedRecipes.map((r, i) => `
                            <div class="rpg-craft-mystery">
                                <div class="rpg-craft-mystery-title">🔒 ??? — Unknown Formula #${i + 1}</div>
                                <div class="rpg-craft-mystery-sub">Locked • Ingredients &amp; recipe unknown</div>
                            </div>
                        `).join('')}
                    </div>
                    <details style="background:#090e1a; border:1px solid #1e293b; border-radius:6px; padding:6px 9px; margin-top:2px;">
                        <summary style="cursor:pointer; font-size:0.7rem; font-weight:700; color:#93c5fd;">Learned a new recipe from the DM? Enter Recipe Code</summary>
                        <div style="display:flex; gap:6px; margin-top:6px;">
                            <input type="text" id="rpg-unlock-recipe-input" class="rpg-input" style="flex:1;" placeholder="Enter DM Recipe Code...">
                            <button type="button" class="rpg-mini-btn btn-equip" onclick="COS_RPG.unlockRecipeByCode()">Unlock</button>
                        </div>
                    </details>
                </div>
            ` : ''}
        `;
    }

    // =========================================================================
    // 🤝 RENDER LIVE TRANSFER & TRADE MODAL
    // =========================================================================
    let preselectedSendIdx = 0;

    function getSelectedTradeItemMaxQty() {
        const items = adapter ? adapter.getItems() : [];
        const selEl = document.getElementById('rpg-trade-item-select');
        const idx = selEl ? parseInt(selEl.value) : preselectedSendIdx;
        if (isNaN(idx) || !items[idx]) return 1;
        return Math.max(1, parseItem(items[idx]).qty || 1);
    }

    function clampTradeItemQty(explicitMax) {
        const inp = document.getElementById('rpg-trade-item-qty');
        if (!inp) return 1;
        const maxQty = explicitMax || getSelectedTradeItemMaxQty();
        inp.max = String(maxQty);
        let val = parseInt(inp.value);
        if (isNaN(val) || val < 1) val = 1;
        if (val > maxQty) val = maxQty;
        inp.value = String(val);
        const minusBtn = document.getElementById('rpg-trade-qty-minus');
        const plusBtn = document.getElementById('rpg-trade-qty-plus');
        if (minusBtn) minusBtn.disabled = val <= 1;
        if (plusBtn) plusBtn.disabled = val >= maxQty;
        return val;
    }

    function stepTradeItemQty(delta) {
        const inp = document.getElementById('rpg-trade-item-qty');
        if (!inp) return;
        const maxQty = getSelectedTradeItemMaxQty();
        const cur = parseInt(inp.value) || 1;
        inp.value = String(Math.min(maxQty, Math.max(1, cur + delta)));
        clampTradeItemQty(maxQty);
    }

    function setTradeItemMaxQty() {
        const inp = document.getElementById('rpg-trade-item-qty');
        if (!inp) return;
        const maxQty = getSelectedTradeItemMaxQty();
        inp.value = String(maxQty);
        clampTradeItemQty(maxQty);
    }

    function onTradeItemChange(newIdxVal) {
        const idx = parseInt(newIdxVal);
        if (!isNaN(idx)) preselectedSendIdx = idx;
        const maxQty = getSelectedTradeItemMaxQty();
        const lbl = document.getElementById('rpg-trade-qty-max-lbl');
        if (lbl) lbl.textContent = `(Max in Bag: ${maxQty})`;
        const maxBtn = document.getElementById('rpg-trade-qty-max-btn');
        if (maxBtn) maxBtn.style.display = maxQty > 1 ? 'inline-flex' : 'none';
        const inp = document.getElementById('rpg-trade-item-qty');
        if (inp) {
            if ((parseInt(inp.value) || 1) > maxQty) inp.value = String(maxQty);
            clampTradeItemQty(maxQty);
        }
    }

    function isTradeInlineVisible() {
        const p = document.getElementById('rpg-trade-panel');
        if (!p) return false;
        return !p.classList.contains('rpg-tab-hidden') && !p.classList.contains('rpg-mobile-tab-hidden');
    }

    function isTradeViewActive() {
        const m = document.getElementById('rpg-trade-modal');
        return Boolean((m && m.open) || isTradeInlineVisible());
    }

    function renderTradeModal() {
        const modalEl = document.getElementById('rpg-trade-modal');
        const modalOpen = Boolean(modalEl && modalEl.open);
        const modalBody = document.getElementById('rpg-trade-body');
        const inlineBody = document.getElementById('rpg-trade-inline-body');
        const body = modalOpen ? modalBody : (inlineBody || modalBody);
        const pill = document.getElementById('rpg-trade-status-pill');
        const inlinePill = document.getElementById('rpg-trade-inline-status-pill');
        if (!body) return;

        [pill, inlinePill].forEach(pEl => {
            if (!pEl) return;
            pEl.className = `rpg-status-dot ${firebaseReady ? 'online' : 'offline'}`;
            pEl.innerText = firebaseReady ? '🟢 Live Table Sync' : '🟡 Offline Trade Codes';
        });

        // Keep interactive form/input IDs strictly single-homed across modal vs inline tab panel
        if (modalOpen && inlineBody) {
            inlineBody.innerHTML = `<div style="font-size:0.75rem; color:var(--text-dim, #94a3b8); padding:10px 4px;">Trade &amp; Chat is currently open in the popup window.</div>`;
        } else if (!modalOpen && modalBody && inlineBody) {
            modalBody.innerHTML = '';
        }

        const others = PARTY_MEMBERS.filter(m => m.id !== adapter.heroId);
        if (!tradeRecipient || tradeRecipient === adapter.heroId) tradeRecipient = others[0].id;

        const items = adapter.getItems();
        if (preselectedSendIdx < 0 || preselectedSendIdx >= items.length) preselectedSendIdx = 0;
        const selectedParsed = items[preselectedSendIdx] ? parseItem(items[preselectedSendIdx]) : { qty: 1 };
        const maxAvailQty = Math.max(1, selectedParsed.qty || 1);
        const wallet = adapter.getGold();

        const sendTabHtml = `
            <div style="display:flex; flex-direction:column; gap:10px;">
                <div>
                    <div style="font-size:0.68rem; font-weight:800; color:#94a3b8; text-transform:uppercase; margin-bottom:5px;">1. Select Recipient</div>
                    <div class="rpg-recipient-grid">
                        ${others.map(m => `
                            <button type="button" class="rpg-recip-btn" aria-pressed="${tradeRecipient === m.id ? 'true' : 'false'}" onclick="COS_RPG.setTradeRecipient('${m.id}')">${m.label}</button>
                        `).join('')}
                    </div>
                </div>

                <div style="display:flex; gap:6px;">
                    <button type="button" class="rpg-tab-btn" aria-pressed="${tradeMode === 'item' ? 'true' : 'false'}" onclick="COS_RPG.setTradeMode('item')">Send Item</button>
                    <button type="button" class="rpg-tab-btn" aria-pressed="${tradeMode === 'gold' ? 'true' : 'false'}" onclick="COS_RPG.setTradeMode('gold')">Send Gold / Silver</button>
                </div>

                ${tradeMode === 'item' ? `
                    <div class="rpg-form-grid">
                        <label class="rpg-field-lbl" style="grid-column: span 2;">Item from Your Backpack
                            <select id="rpg-trade-item-select" class="rpg-select" onchange="COS_RPG.onTradeItemChange(this.value)">
                                ${items.map((raw, i) => {
                                    const p = parseItem(raw);
                                    const cleanName = `${p.emoji}${p.name}`.trim();
                                    return `<option value="${i}" ${i === preselectedSendIdx ? 'selected' : ''}>${esc(cleanName)}</option>`;
                                }).join('')}
                            </select>
                        </label>
                        <div class="rpg-field-lbl">
                            <span>Quantity to Send <strong id="rpg-trade-qty-max-lbl" style="color:#fde68a;">(Max in Bag: ${maxAvailQty})</strong></span>
                            <div style="display:flex; align-items:center; gap:5px; margin-top:2px;">
                                <button type="button" id="rpg-trade-qty-minus" class="rpg-mini-btn" style="min-block-size:32px; padding:0 10px; font-weight:800;" onclick="COS_RPG.stepTradeItemQty(-1)" ${maxAvailQty <= 1 ? 'disabled' : ''} aria-label="Decrease send quantity">−</button>
                                <input type="number" id="rpg-trade-item-qty" class="rpg-input" style="text-align:center; font-weight:800; width:64px;" value="1" min="1" max="${maxAvailQty}" oninput="COS_RPG.clampTradeItemQty()" onchange="COS_RPG.clampTradeItemQty()">
                                <button type="button" id="rpg-trade-qty-plus" class="rpg-mini-btn" style="min-block-size:32px; padding:0 10px; font-weight:800;" onclick="COS_RPG.stepTradeItemQty(1)" ${maxAvailQty <= 1 ? 'disabled' : ''} aria-label="Increase send quantity">+</button>
                                <button type="button" id="rpg-trade-qty-max-btn" class="rpg-mini-btn btn-equip" style="min-block-size:32px; padding:0 8px; display:${maxAvailQty > 1 ? 'inline-flex' : 'none'};" onclick="COS_RPG.setTradeItemMaxQty()" title="Send all ${maxAvailQty} in your bag">Max</button>
                            </div>
                        </div>
                        <label class="rpg-field-lbl">Note (optional)
                            <input type="text" id="rpg-trade-note" class="rpg-input" placeholder="e.g. Drink this before Doru!">
                        </label>
                    </div>
                ` : `
                    <div class="rpg-form-grid">
                        <label class="rpg-field-lbl">Gold Pieces (You have ${wallet.gp} GP)
                            <input type="number" id="rpg-trade-gp" class="rpg-input" value="0" min="0" max="${wallet.gp}">
                        </label>
                        <label class="rpg-field-lbl">Silver Pieces (You have ${wallet.sp} SP)
                            <input type="number" id="rpg-trade-sp" class="rpg-input" value="0" min="0" max="999">
                        </label>
                        <label class="rpg-field-lbl" style="grid-column: span 2;">Note (optional)
                            <input type="text" id="rpg-trade-note" class="rpg-input" placeholder="e.g. For silvering weapons at Tser Pool">
                        </label>
                    </div>
                `}

                <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                    ${firebaseReady
                        ? `<button type="button" class="rpg-mini-btn btn-use" style="padding:7px 14px; font-size:0.78rem;" onclick="COS_RPG.sendTransfer(false)">Send Live</button>`
                        : ''}
                    <button type="button" class="rpg-mini-btn btn-send" style="padding:7px 14px; font-size:0.78rem;" onclick="COS_RPG.sendTransfer(true)">Generate Trade Code</button>
                </div>

                ${lastGeneratedCode ? `
                    <div style="display:flex; flex-direction:column; gap:5px; background:#0b1120; border:1px solid #38bdf8; border-radius:7px; padding:8px 10px;">
                        <div style="font-size:0.72rem; color:#bae6fd;">${lastGeneratedMsg}</div>
                        <div class="rpg-code-box">${esc(lastGeneratedCode)}</div>
                        <button type="button" class="rpg-mini-btn btn-equip" style="align-self:flex-start;" onclick="navigator.clipboard?.writeText('${esc(lastGeneratedCode)}')">Copy Code</button>
                    </div>
                ` : ''}

                ${outgoingTrades.length > 0 ? `
                    <div style="display:flex; flex-direction:column; gap:5px; margin-top:4px;">
                        <div style="font-size:0.7rem; font-weight:800; color:#fde68a; text-transform:uppercase;">Outgoing Pending Transfers (${outgoingTrades.length})</div>
                        ${outgoingTrades.map(t => `
                            <div class="rpg-bp-row">
                                <span style="font-size:0.75rem; color:#f8fafc;">To <strong>${esc(t.toName)}</strong>: ${t.kind === 'gold' ? `${t.gp} GP ${t.sp} SP` : esc(formatTradeItemDisplay(t.itemRaw, t.qty))}</span>
                                <button type="button" class="rpg-mini-btn btn-danger" onclick="COS_RPG.cancelOutgoingTransfer('${t.id}')">Cancel &amp; Reclaim</button>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;

        const inboxTabHtml = `
            <div style="display:flex; flex-direction:column; gap:10px;">
                <div>
                    <div style="font-size:0.7rem; font-weight:800; color:#86efac; text-transform:uppercase; margin-bottom:5px;">Live Incoming Transfers (${incomingTrades.length})</div>
                    ${incomingTrades.length === 0
                        ? `<div style="font-size:0.76rem; color:#64748b; background:#090e1a; border:1px solid #1e293b; border-radius:6px; padding:12px; text-align:center;">No pending live transfers right now.${!firebaseReady ? ' Paste your Firebase config below to enable instant cross-device push!' : ''}</div>`
                        : incomingTrades.map(tr => `
                            <div class="rpg-bp-row row-equipped">
                                <div style="font-size:0.78rem; color:#f8fafc;">
                                    <strong>${esc(tr.fromName)}</strong> sent: <strong>${tr.kind === 'gold' ? `${tr.gp || 0} GP, ${tr.sp || 0} SP` : esc(formatTradeItemDisplay(tr.itemRaw, tr.qty))}</strong>
                                    ${tr.note ? `<div style="font-size:0.7rem; color:#cbd5e1; font-style:italic;">"${esc(tr.note)}"</div>` : ''}
                                </div>
                                <div style="display:flex; gap:5px;">
                                    <button type="button" class="rpg-mini-btn btn-use" onclick="COS_RPG.acceptLiveTransfer('${tr.id}')">Accept</button>
                                    <button type="button" class="rpg-mini-btn btn-danger" onclick="COS_RPG.declineLiveTransfer('${tr.id}')">Decline</button>
                                </div>
                            </div>
                        `).join('')}
                </div>

                <div style="background:#090e1a; border:1px solid #334155; border-radius:7px; padding:9px 10px; display:flex; flex-direction:column; gap:6px;">
                    <div style="font-size:0.72rem; font-weight:800; color:#93c5fd;">Claim Offline Trade Code (COSTRADE:...)</div>
                    <div style="display:flex; gap:6px;">
                        <input type="text" id="rpg-claim-code-input" class="rpg-input" style="flex:1;" placeholder="Paste COSTRADE:... code from another player or DM">
                        <button type="button" class="rpg-mini-btn btn-use" onclick="COS_RPG.claimOfflineTradeCode()">Claim</button>
                    </div>
                </div>

                ${!firebaseReady ? `
                    <details style="background:#0b1120; border:1px solid #334155; border-radius:7px; padding:8px 10px;">
                        <summary style="cursor:pointer; font-size:0.72rem; font-weight:700; color:#fde68a;">Connect Firebase Live Sync (Project: project-9c271700-748f-41b4-bfb)</summary>
                        <div style="margin-top:6px; display:flex; flex-direction:column; gap:6px;">
                            <div style="font-size:0.7rem; color:#94a3b8; line-height:1.4;">Paste your <code>firebaseConfig</code> object from Firebase Console (or put it inside <code>cos_firebase_config.js</code> for the whole table):</div>
                            <textarea id="rpg-fb-json-input" class="rpg-input" rows="4" placeholder='{ "apiKey": "...", "projectId": "project-9c271700-748f-41b4-bfb", "appId": "..." }'></textarea>
                            <button type="button" class="rpg-mini-btn btn-equip" style="align-self:flex-start;" onclick="COS_RPG.saveBrowserFirebaseConfig()">Connect Live Sync</button>
                        </div>
                    </details>
                ` : ''}
            </div>
        `;

        if (tradeActiveTab === 'messages') {
            ensureDefaultMsgSelection(isTradeViewActive());
        }
        const unreadTotal = getTotalUnreadMessages();
        const msgPeers = PARTY_MEMBERS.filter(m => m.id !== adapter.heroId).map(m => ({
            id: m.id,
            label: m.id === 'dm' ? '🏰 DM' : `${m.emoji ? m.emoji + ' ' : ''}${m.name}`
        }));
        const myThreadsList = Object.entries(msgThreads)
            .map(([tid, t]) => {
                const mList = getThreadMessagesList(t);
                const lastMsg = mList.length > 0 ? mList[mList.length - 1] : null;
                return {
                    tid,
                    ...t,
                    msgCount: mList.length,
                    lastMsg,
                    unread: getThreadUnreadCount(tid)
                };
            })
            .filter(th => th.msgCount > 0 || th.tid === msgActiveThreadId)
            .sort((a, b) => {
                if (b.unread !== a.unread) return b.unread - a.unread;
                return (b.updatedAt || 0) - (a.updatedAt || 0);
            });
        const activeThreadObj = msgActiveThreadId ? msgThreads[msgActiveThreadId] : null;
        const activeMsgs = getThreadMessagesList(activeThreadObj);
        const selArr = Array.from(msgSelectedRecips).filter(id => id !== adapter.heroId);
        const activeLabel = selArr.length > 0
            ? formatThreadTitle([adapter.heroId, ...selArr])
            : 'Select 1 or more recipients above';
        const isDmInThread = selArr.includes('dm');
        const partyOnlyIds = PARTY_MEMBERS.map(m => m.id).filter(id => id !== adapter.heroId && id !== 'dm');
        const isDmOnly = selArr.length === 1 && selArr[0] === 'dm';
        const isPartyOnly = selArr.length === partyOnlyIds.length && partyOnlyIds.every(id => msgSelectedRecips.has(id)) && !msgSelectedRecips.has('dm');
        const isAllTable = selArr.length === (partyOnlyIds.length + 1) && partyOnlyIds.every(id => msgSelectedRecips.has(id)) && msgSelectedRecips.has('dm');

        const messagesTabHtml = `
            <div style="display:flex; flex-direction:column; gap:10px;">
                <div style="display:flex; flex-direction:column; gap:6px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                        <span style="font-size:0.68rem; font-weight:800; color:var(--text-muted, #94a3b8); text-transform:uppercase;">
                            1-Tap Channels &amp; Multi-Select Recipients
                        </span>
                        <div style="display:flex; flex-wrap:wrap; gap:4px;">
                            <button type="button" class="rpg-mini-btn ${isDmOnly ? 'btn-equip' : ''}" style="min-block-size:23px; padding:2px 8px; font-size:0.68rem;" onclick="COS_RPG.setQuickMsgThread('dm')">🏰 DM Only</button>
                            <button type="button" class="rpg-mini-btn ${isPartyOnly ? 'btn-equip' : ''}" style="min-block-size:23px; padding:2px 8px; font-size:0.68rem;" onclick="COS_RPG.setQuickMsgThread('party')" title="Secret party chat hidden from DM">🕵️ Party (No DM)</button>
                            <button type="button" class="rpg-mini-btn ${isAllTable ? 'btn-equip' : ''}" style="min-block-size:23px; padding:2px 8px; font-size:0.68rem;" onclick="COS_RPG.setQuickMsgThread('all')">🌐 Whole Table</button>
                        </div>
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:6px;">
                        ${msgPeers.map(peer => {
                            const checked = msgSelectedRecips.has(peer.id);
                            return `<button type="button" class="rpg-tab-btn" style="padding:5px 10px; font-size:0.74rem;" aria-pressed="${checked ? 'true' : 'false'}" onclick="COS_RPG.toggleMsgRecipient('${peer.id}')">${checked ? '✓ ' : ''}${esc(peer.label)}</button>`;
                        }).join('')}
                    </div>
                </div>

                <div style="display:flex; flex-direction:column; gap:4px; background:var(--bg-card, rgba(15,23,42,0.55)); border:1px solid var(--border-subtle, #26344b); border-radius:7px; padding:7px 9px;">
                    <div style="font-size:0.65rem; color:var(--text-muted, #94a3b8); font-weight:800; text-transform:uppercase;">
                        📜 Message History (${myThreadsList.filter(t => t.msgCount > 0).length} Saved Conversation${myThreadsList.filter(t => t.msgCount > 0).length === 1 ? '' : 's'})
                    </div>
                    ${myThreadsList.filter(t => t.msgCount > 0).length > 0 ? `
                        <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
                            ${myThreadsList.filter(t => t.msgCount > 0).map(th => {
                                const isCur = th.tid === msgActiveThreadId;
                                return `<button type="button" class="rpg-mini-btn ${isCur ? 'btn-equip' : ''}" style="min-block-size:25px; padding:3px 9px; font-size:0.7rem;" onclick="COS_RPG.selectMsgThread('${esc(th.tid)}')">${esc(formatThreadTitle(th.participants))} <span style="opacity:0.75; font-size:0.64rem;">(${th.msgCount})</span>${th.unread > 0 ? ` <strong style="color:var(--accent-gold-bright, #fde68a);">• ${th.unread} new</strong>` : ''}</button>`;
                            }).join('')}
                        </div>
                    ` : `<div style="font-size:0.7rem; color:var(--text-dim, #64748b);">No saved conversations yet — send a whisper below to start your message history.</div>`}
                </div>

                <div style="background:var(--bg-input, #080d18); border:1px solid var(--border-card, #26344b); border-radius:8px; padding:10px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; border-bottom:1px solid var(--border-subtle, #1e293b); padding-bottom:6px; margin-bottom:8px;">
                        <div>
                            <div style="font-size:0.78rem; font-weight:700; color:var(--text-main, #f8fafc);">💬 ${esc(activeLabel)} <span style="font-size:0.68rem; color:var(--text-dim, #94a3b8); font-weight:500;">(${activeMsgs.length} msg${activeMsgs.length === 1 ? '' : 's'})</span></div>
                            ${selArr.length > 0 ? `<div style="font-size:0.65rem; color:${isDmInThread ? 'var(--accent-blue, #93c5fd)' : 'var(--accent-green, #6ee7b7)'};">${isDmInThread ? '🏰 Includes DM (Discreet DM Whisper)' : '🕵️ Private Party Chat (Hidden from DM)'}</div>` : ''}
                        </div>
                        ${msgActiveThreadId && activeMsgs.length > 0 ? `<button type="button" class="rpg-mini-btn btn-danger" style="min-block-size:24px; padding:2px 8px; font-size:0.66rem;" onclick="COS_RPG.clearWhisperThread('${esc(msgActiveThreadId)}')">Clear Thread</button>` : ''}
                    </div>
                    <div id="rpg-msg-log" style="max-height:250px; min-height:110px; overflow-y:auto; display:flex; flex-direction:column; gap:6px; padding-right:4px; margin-bottom:8px;">
                        ${selArr.length === 0
                            ? `<div style="font-size:0.74rem; color:var(--text-dim, #64748b); text-align:center; padding:22px 12px;">Tick one or more names above to start a private message or group chat.</div>`
                            : (activeMsgs.length === 0
                                ? `<div style="font-size:0.74rem; color:var(--text-dim, #64748b); text-align:center; padding:22px 12px;">No messages in <strong>${esc(activeLabel)}</strong> yet. Type a whisper below!</div>`
                                : activeMsgs.map(m => {
                                    const mine = m.senderId === adapter.heroId;
                                    const timeStr = m.ts ? new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
                                    return `
                                        <div style="align-self:${mine ? 'flex-end' : 'flex-start'}; max-width:85%; background:${mine ? 'rgba(37, 99, 235, 0.22)' : 'var(--bg-card, #141f35)'}; border:1px solid ${mine ? 'rgba(96, 165, 250, 0.55)' : 'var(--border-card, #334155)'}; border-radius:8px; padding:6px 10px;">
                                            <div style="font-size:0.65rem; color:${mine ? 'var(--accent-blue, #93c5fd)' : 'var(--accent-gold, #fde68a)'}; font-weight:700; margin-bottom:2px;">${esc(m.senderName || m.senderId)} <span style="color:var(--text-dim, #64748b); font-weight:400; margin-left:4px;">${esc(timeStr)}</span></div>
                                            <div style="font-size:0.8rem; color:var(--text-main, #f8fafc); line-height:1.4; word-break:break-word;">${esc(m.text)}</div>
                                        </div>
                                    `;
                                }).join(''))}
                    </div>
                    <div style="display:flex; gap:6px;">
                        <input type="text" id="rpg-msg-input" class="rpg-input" style="flex:1;" placeholder="${selArr.length > 0 ? `Whisper to ${activeLabel.replace(/^[^\w]+/, '')}...` : 'Select recipients first...'}" ${selArr.length === 0 ? 'disabled' : ''} onkeydown="if(event.key==='Enter'){event.preventDefault();COS_RPG.sendWhisperMessage();}">
                        <button type="button" class="rpg-mini-btn btn-use" style="padding:6px 14px; font-size:0.76rem;" ${selArr.length === 0 ? 'disabled' : ''} onclick="COS_RPG.sendWhisperMessage()">Send</button>
                    </div>
                    <div style="font-size:0.65rem; color:var(--text-dim, #64748b); margin-top:5px;">Whisper history is saved automatically across sessions &amp; synced live with your recipients.</div>
                </div>
            </div>
        `;

        body.innerHTML = `
            <div class="rpg-tab-bar">
                <button type="button" class="rpg-tab-btn" aria-pressed="${tradeActiveTab === 'send' ? 'true' : 'false'}" onclick="COS_RPG.setTradeTab('send')">Send Item / Gold</button>
                <button type="button" class="rpg-tab-btn" aria-pressed="${tradeActiveTab === 'inbox' ? 'true' : 'false'}" onclick="COS_RPG.setTradeTab('inbox')">Inbox &amp; Claim Code ${incomingTrades.length > 0 ? `(${incomingTrades.length})` : ''}</button>
                <button type="button" class="rpg-tab-btn" aria-pressed="${tradeActiveTab === 'messages' ? 'true' : 'false'}" onclick="COS_RPG.setTradeTab('messages')">Messages ${unreadTotal > 0 ? `(${unreadTotal})` : ''}</button>
            </div>
            ${tradeActiveTab === 'send' ? sendTabHtml : (tradeActiveTab === 'messages' ? messagesTabHtml : inboxTabHtml)}
        `;
        if (tradeActiveTab === 'messages' && isTradeViewActive()) {
            scrollMsgLogToBottom(false);
        }
    }

    // =========================================================================
    // MODAL OPEN / CLOSE & PUBLIC API
    // =========================================================================
    function openEquipModal(slotId) {
        if (slotId) selectedSlot = slotId;
        showCustomTagger = false;
        presetEditor = null;
        renderEquipModal();
        const m = document.getElementById('rpg-equip-modal');
        if (m && !m.open) m.showModal();
    }

    function openBackpackModal() {
        renderBackpackModal();
        const m = document.getElementById('rpg-backpack-modal');
        if (m && !m.open) m.showModal();
    }

    function openCraftModal() {
        renderCraftModal();
        const m = document.getElementById('rpg-craft-modal');
        if (m && !m.open) m.showModal();
    }

    function openTradeModal(tab = 'send') {
        tradeActiveTab = tab;
        lastGeneratedCode = '';
        const m = document.getElementById('rpg-trade-modal');
        if (m && !m.open) m.showModal();
        renderTradeModal();
        renderHeaderBadges();
    }

    function openSendForItem(invIdx) {
        preselectedSendIdx = invIdx;
        tradeMode = 'item';
        openTradeModal('send');
    }

    function closeModal(id) {
        const m = document.getElementById(id);
        if (m && m.open) m.close();
    }

    function getExportEquippedSummary() {
        const bonuses = getGearBonuses();
        const eq = bonuses.equippedMap;
        const activeSlots = getActiveSlots();
        const activePreset = getActivePresetInfo(eq);
        const parts = [];
        for (const s of activeSlots) {
            if (!eq[s.id]) continue;
            const raw = findInventoryRawByKey(eq[s.id]);
            if (raw) {
                const grip = (s.id === 'mainHand' && bonuses.mainHand2H) ? ' (2H)' : '';
                parts.push(`${s.label}=${shortLabel(raw)}${grip}`);
            }
        }
        const presetStr = `Preset: ${activePreset.label}${activePreset.isCustom ? ' [Custom]' : ''}`;
        const eqStr = parts.length > 0 ? `Equipped: ${parts.join(', ')}` : 'Equipped: None';

        // Include any newly saved Custom Presets with their full equipped gear breakdown!
        const customPresets = getCustomPresets();
        let customStr = '';
        if (customPresets.length > 0) {
            const pSummaries = customPresets.map(cp => {
                let pairs = [];
                if (cp.slotLabels && Object.keys(cp.slotLabels).length > 0) {
                    pairs = Object.entries(cp.slotLabels).map(([k, v]) => `${k}=${v}`);
                } else if (cp.slots) {
                    for (const s of activeSlots) {
                        if (!cp.slots[s.id]) continue;
                        const r = findInventoryRawByKey(cp.slots[s.id]);
                        pairs.push(`${s.label}=${r ? shortLabel(r) : cp.slots[s.id]}`);
                    }
                }
                return `{${cp.label}: ${pairs.length ? pairs.join(', ') : 'Empty'}}`;
            });
            customStr = ` | Saved Presets: ${pSummaries.join(' ; ')}`;
        }
        return `${presetStr} | ${eqStr}${customStr}`;
    }

    function exportEquippedGear() {
        const exportStr = `${adapter.heroEmoji || '🛡️'} ${String(adapter.heroName || 'Hero').toUpperCase()} GEAR EXPORT | ${getExportEquippedSummary()}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(exportStr).then(() => {
                adapter.log(`📋 <strong>Equipped Gear &amp; Presets Exported!</strong><br><small style="color:#cbd5e1;">${esc(exportStr)}</small>`);
            }).catch(() => {
                prompt('Copy Equipped Gear & Presets export:', exportStr);
            });
        } else {
            prompt('Copy Equipped Gear & Presets export:', exportStr);
        }
    }

    function checkUrlClaimParam() {
        try {
            const params = new URLSearchParams(window.location.search);
            const code = params.get('claim');
            if (code) {
                claimOfflineTradeCode(code);
                if (window.history && window.history.replaceState) {
                    window.history.replaceState({}, '', window.location.pathname);
                }
            }
        } catch (e) {}
    }

    // =========================================================================
    // 🎮 VIDEO-GAME RPG HUD ENGINE (TURN BAR, CONCENTRATION, STATUS, DEATH SAVES,
    //    LIVE PARTY FRAMES, FOG-OF-WAR COMBAT STRIP, TABS, SKILLS FILTER & CRITS)
    // =========================================================================
    const STATUS_CATALOG = [
        { id: 'blessed',     kind: 'buff',   label: '✨ Blessed (+1d4)',      rule: 'Add +1d4 to all Attack Rolls and Saving Throws while Blessed.' },
        { id: 'invisible',   kind: 'buff',   label: '👻 Invisible',           rule: 'Attacks against you have Disadvantage; your attacks have Advantage.' },
        { id: 'dodging',     kind: 'buff',   label: '🛡️ Dodging',             rule: 'Until start of next turn, attacks against you have Disadvantage & you have Advantage on DEX Saves.' },
        { id: 'half_cover',  kind: 'buff',   label: '🧱 Half Cover (+2 AC)',  rule: '+2 Bonus to AC (applied automatically!) and +2 to Dexterity Saving Throws.' },
        { id: 'surge_ac',    kind: 'buff',   label: '✨ Spectral Shield (+2 AC)', rule: 'Wild Magic Surge #51: +2 AC & immune to Magic Missile for 1 minute.' },
        { id: 'poisoned',    kind: 'debuff', label: '🤢 Poisoned',            rule: 'Disadvantage on all Attack Rolls and Ability Checks.' },
        { id: 'frightened',  kind: 'debuff', label: '😱 Frightened',          rule: 'Disadvantage on Ability Checks & Attack Rolls while source is in sight; cannot move closer to source.' },
        { id: 'prone',       kind: 'debuff', label: '💫 Prone',               rule: 'Crawl only (standing costs half speed). Disadvantage on attacks; melee attacks within 5 ft vs you have Advantage, ranged have Disadvantage.' },
        { id: 'restrained',  kind: 'debuff', label: '🕸️ Restrained',          rule: 'Speed 0. Attacks vs you have Advantage; your attacks & DEX Saves have Disadvantage.' },
        { id: 'grappled',    kind: 'debuff', label: '🪢 Grappled',            rule: 'Speed becomes 0 until you break free (Action: Athletics/Acrobatics vs Escape DC).' },
        { id: 'blinded',     kind: 'debuff', label: '🕶️ Blinded',             rule: 'Auto-fail sight checks. Attacks vs you have Advantage; your attacks have Disadvantage.' },
        { id: 'charmed',     kind: 'debuff', label: '💖 Charmed',             rule: 'Cannot attack or harm the charmer; charmer has Advantage on social checks vs you.' },
        { id: 'stunned',     kind: 'debuff', label: '😵 Stunned',             rule: 'Incapacitated, cannot move, auto-fail STR & DEX saves, attacks vs you have Advantage.' },
        { id: 'burning',     kind: 'debuff', label: '🔥 Burning',             rule: 'Takes fire damage at start/end of turn until spending an Action to douse flames.' },
        { id: 'bane',        kind: 'debuff', label: '🩸 Bane (-1d4)',         rule: 'Subtract 1d4 from all Attack Rolls and Saving Throws while under Bane.' },
        { id: 'silenced',    kind: 'debuff', label: '🔇 Silenced',            rule: 'Cannot speak or cast spells with Verbal (V) components (Subtle Spell bypasses!).' }
    ];

    let hudState = {
        conc: null,
        statuses: [],
        deathSaves: { succ: 0, fail: 0 },
        turn: { action: true, bonus: true, reaction: true, move: true },
        advLocked: false,
        rightTab: 'combat',
        mobileTab: 'combat',
        tabPrefV3: true,
        skillsTrainedOnly: false,
        showPartyHud: false
    };
    let statusPickerOpen = false;
    let inspectedStatusId = null;
    let livePartyMap = {};
    let liveCombatState = null;
    let lastCombatTurnToken = '';
    let prevTrackedHp = null;
    let pendingRollFollowup = null;
    let pendingConcAlert = null;
    let pendingConcFallbackTimer = null;

    function getHudStorageKey() {
        return `cos_rpg_hud_${adapter ? adapter.heroId : 'hero'}_v1`;
    }

    function normalizeRightTabId(tabId) {
        if (tabId === 'magic') return 'combat';
        if (tabId === 'gear') return 'inventory';
        return ['combat', 'inventory', 'trade', 'all'].includes(tabId) ? tabId : 'combat';
    }

    function normalizeMobileTabId(tabId) {
        if (tabId === 'magic') return 'combat';
        if (tabId === 'gear') return 'inventory';
        return ['combat', 'checks', 'inventory', 'trade', 'notes', 'all'].includes(tabId) ? tabId : 'combat';
    }

    function loadHudState() {
        try {
            const raw = localStorage.getItem(getHudStorageKey());
            if (!raw) return;
            const p = JSON.parse(raw);
            if (!p || typeof p !== 'object') return;
            hudState.conc = typeof p.conc === 'string' && p.conc.trim() ? p.conc.trim() : null;
            hudState.statuses = Array.isArray(p.statuses) ? p.statuses.filter(id => STATUS_CATALOG.some(s => s.id === id)) : [];
            if (p.deathSaves && typeof p.deathSaves === 'object') {
                hudState.deathSaves = {
                    succ: Math.max(0, Math.min(3, parseInt(p.deathSaves.succ) || 0)),
                    fail: Math.max(0, Math.min(3, parseInt(p.deathSaves.fail) || 0))
                };
            }
            if (p.turn && typeof p.turn === 'object') {
                hudState.turn = {
                    action: p.turn.action !== false,
                    bonus: p.turn.bonus !== false,
                    reaction: p.turn.reaction !== false,
                    move: p.turn.move !== false
                };
            }
            hudState.advLocked = Boolean(p.advLocked);
            hudState.rightTab = (p.tabPrefV3 && typeof p.rightTab === 'string') ? normalizeRightTabId(p.rightTab) : 'combat';
            hudState.mobileTab = (typeof p.mobileTab === 'string') ? normalizeMobileTabId(p.mobileTab) : 'combat';
            hudState.tabPrefV3 = true;
            hudState.skillsTrainedOnly = Boolean(p.skillsTrainedOnly);
            hudState.showPartyHud = Boolean(p.showPartyHud);
        } catch (e) {}
    }

    function saveHudState() {
        try { localStorage.setItem(getHudStorageKey(), JSON.stringify(hudState)); } catch (e) {}
    }

    function parseCurrentVitalsFromDom() {
        const hpTxt = (document.getElementById('hp-disp')?.innerText || '').replace(/\s+/g, ' ').trim();
        let cur = 10, max = 10, temp = 0;
        const m1 = hpTxt.match(/(\d+)\s*(?:\(\+(\d+)T?\)|\+\s*(\d+))\s*\/\s*(\d+)/i);
        const m2 = hpTxt.match(/(\d+)\s*\/\s*(\d+)/);
        if (m1) {
            cur = parseInt(m1[1], 10) || 0;
            temp = parseInt(m1[2] || m1[3], 10) || 0;
            max = parseInt(m1[4], 10) || 10;
        } else if (m2) {
            cur = parseInt(m2[1], 10) || 0;
            max = parseInt(m2[2], 10) || 10;
        }
        const statusTxt = (document.getElementById('hp-status-header')?.innerText || '');
        const mt = statusTxt.match(/\+(\d+)\s*Temp/i);
        if (mt) temp = parseInt(mt[1], 10) || temp;
        const acTxt = (document.getElementById('ac-disp')?.innerText || '10').trim();
        return { cur, max, temp, ac: acTxt };
    }

    function getLiveConSaveBonus() {
        const el = document.getElementById('save-val-con');
        if (!el) return 0;
        const m = String(el.innerText || '').match(/[+-]?\d+/);
        return m ? parseInt(m[0], 10) : 0;
    }

    function getLiveHeroSpeed() {
        const speedEl = document.getElementById('sub-speed-disp') || document.getElementById('badge-speed-toggle');
        if (speedEl) {
            const m = String(speedEl.innerText || '').match(/(\d+)\s*ft/i);
            if (m) return `${m[1]} ft`;
        }
        return (adapter && adapter.speed) ? adapter.speed : '30 ft';
    }

    // Modern Web Guidance: Toolbar roving-tabindex fallback ONLY when focusgroup is unsupported
    function installToolbarRovingFallback(bar) {
        if (!bar || ('focusGroup' in HTMLElement.prototype) || bar.dataset.rovingWired) return;
        bar.dataset.rovingWired = '1';
        const getItems = () => Array.from(bar.querySelectorAll('button:not([disabled])'));
        const initTabs = () => {
            const items = getItems();
            items.forEach((b, i) => { b.tabIndex = i === 0 ? 0 : -1; });
        };
        initTabs();
        bar.addEventListener('focusin', (e) => {
            const items = getItems();
            if (items.includes(e.target)) {
                items.forEach(b => { b.tabIndex = (b === e.target) ? 0 : -1; });
            }
        });
        bar.addEventListener('keydown', (e) => {
            const items = getItems();
            const idx = items.indexOf(document.activeElement);
            if (idx === -1 || items.length < 2) return;
            let nextIdx = -1;
            if (e.key === 'ArrowRight') nextIdx = (idx + 1) % items.length;
            else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length;
            else if (e.key === 'Home') nextIdx = 0;
            else if (e.key === 'End') nextIdx = items.length - 1;
            if (nextIdx !== -1) {
                e.preventDefault();
                items[nextIdx].focus();
            }
        });
    }

    // 👥 RENDER LIVE PARTY MINI-HUD (Teammates ONLY — no redundant self-HP & clean names without emojis!)
    function renderPartyMiniHud() {
        const host = document.getElementById('rpg-party-hud');
        if (!host || !adapter) return;
        const roster = [
            { id: 'jacomir', name: 'Jacomir', defCur: 23, defMax: 31, defAc: '17' },
            { id: 'piper',   name: 'Piper',   defCur: 17, defMax: 17, defAc: '13' },
            { id: 'yvaine',  name: 'Yvaine',  defCur: 28, defMax: 28, defAc: '16' },
            { id: 'cael',    name: 'Cael',    defCur: 24, defMax: 24, defAc: '14' }
        ].filter(r => r.id !== adapter.heroId);
        const chipsHtml = roster.map(r => {
            const remote = livePartyMap[r.id] || null;
            const cur = (remote && typeof remote.curHp === 'number') ? remote.curHp : r.defCur;
            const max = (remote && typeof remote.maxHp === 'number') ? remote.maxHp : r.defMax;
            const temp = (remote && typeof remote.tempHp === 'number') ? remote.tempHp : 0;
            const ac = (remote && remote.acDisplay) ? remote.acDisplay : r.defAc;
            const conc = (remote && remote.concentration) ? remote.concentration : null;
            const pct = Math.max(0, Math.min(100, Math.round((cur / Math.max(1, max)) * 100)));
            const isDown = cur <= 0;
            const fillCol = isDown ? '#ef4444' : (pct > 50 ? '#22c55e' : (pct > 25 ? '#f59e0b' : '#ef4444'));
            const hpColor = isDown ? '#f87171' : (temp > 0 ? '#38bdf8' : (pct > 50 ? '#86efac' : (pct > 25 ? '#fde68a' : '#fca5a5')));
            return `
                <button type="button" class="rpg-party-chip ${isDown ? 'is-down' : ''}" onclick="COS_RPG.openDirectWhisper('${r.id}')" title="Click to whisper or trade directly with ${esc(r.name)}">
                    <div class="rpg-party-chip-main">
                        <div class="rpg-party-chip-top">
                            <span class="rpg-party-chip-name">${esc(r.name)}</span>
                            <span class="rpg-party-chip-stats" style="color:${hpColor};">${isDown ? '💀 0/' + max : `${cur}${temp > 0 ? `+${temp}` : ''}/${max}`}</span>
                        </div>
                        <div class="rpg-party-hp-track">
                            <div class="rpg-party-hp-fill" style="width:${pct}%; background:${fillCol};"></div>
                        </div>
                        <div class="rpg-party-meta-tags">
                            <span>🛡️ AC ${esc(ac)}</span>
                            ${conc ? `<span class="rpg-party-conc-dot">• 🧠 ${esc(conc)}</span>` : `<span style="color:#64748b;">• 💬 Whisper</span>`}
                        </div>
                    </div>
                </button>
            `;
        }).join('');
        host.innerHTML = `<span class="rpg-party-hud-lbl">👥 Party</span>${chipsHtml}`;
    }

    function openDirectWhisper(targetHeroId) {
        if (!targetHeroId || !adapter || targetHeroId === adapter.heroId) return;
        msgSelectedRecips = new Set([targetHeroId]);
        msgActiveThreadId = computeThreadId([adapter.heroId, targetHeroId]);
        if (msgActiveThreadId) markThreadRead(msgActiveThreadId);
        tradeRecipient = targetHeroId;
        openTradeModal('messages');
    }

    let prevCombatActiveFlag = false;
    let lastAllowedTurnSpend = null;

    function isCombatActive() {
        return Boolean(liveCombatState && liveCombatState.active && Array.isArray(liveCombatState.combatants) && liveCombatState.combatants.length > 0);
    }

    function syncCombatModeLayout() {
        const active = isCombatActive();
        const wrap = document.getElementById('rpg-action-bar-wrap');
        if (wrap) {
            wrap.classList.toggle('is-combat-active', active);
        }
        if (active !== prevCombatActiveFlag) {
            prevCombatActiveFlag = active;
            hudState.turn = { action: true, bonus: true, reaction: true, move: true };
            saveHudState();
            renderActionEconomyBar();
        }
        renderHubPanel();
        syncCombatActionLocks();
    }

    function getButtonTurnSlot(btn) {
        if (!btn) return null;
        if (btn.closest('#rpg-action-bar, #rpg-party-hud, #rpg-combat-strip, #rpg-dice-fab-wrap, #floating-roll-hud, .hp-ctrl-container, .gold-pouch-card')) {
            return null;
        }
        const explicit = btn.getAttribute('data-rpg-turn-slot');
        if (explicit === 'none') return null;
        if (explicit === 'action' || explicit === 'bonus' || explicit === 'reaction') return explicit;

        const oc = btn.getAttribute('onclick') || '';
        if (!oc) return null;
        // Always free / damage rolls / Action Surge / utility triggers
        if (/useActionSurge|rollSavage|rollFormulaDamage|rollFireBoltDamage|rollLamentDamage|rollMercyDamage|rollLessDamage|rollKnifeDamage|rollStrappedDaggerDamage|rollSlayerDieOnly|execRiposteDamage|execRiposteSilverLongswordDamage|rollDynamicWeaponDamage|useTacticalMind|useTidesOfChaos|useMetamagic|triggerWildMagicSurge|open.*Modal|close.*Modal|toggleAdvantage|rollCustomDie|rollD20|rollSkill|rollSave|rollInitiative|rollJacomirInitiative|stepHP|applyDamage|applyHeal|applyTempHP|clearTempHP|shortRest|longRest|modSup|refillSup|modSorcery|refillSorcery|modSpellSlots|refillSpellSlots|rollHelpToken|modHelpToken|resetHelpTokens|useHeroicInspiration/i.test(oc)) {
            return null;
        }
        // Reactions
        if (/useBendFate/i.test(oc)) return 'reaction';
        // Bonus Actions
        if (/toggleSlayersPreyManual/i.test(oc)) {
            // Untoggling Slayer's Prey when an enemy dies is free; designating a target costs Bonus Action!
            return /Untoggle/i.test(btn.innerText || '') ? null : 'bonus';
        }
        if (/useSecondWindHeal|reloadLament|reloadBothRevolvers|useHuntersSense|castTracerRoundFree|fireLessShot|rollStrappedDaggerAttack|castPhosphorGrenade|convertSlotToSP|convertSPToSlot/i.test(oc)) {
            return 'bonus';
        }
        // Standard 1-Action combat attacks & spells
        if (/rollWeaponAttack|rollDynamicWeaponAttack|fireLamentShot|fireMercyShot|rollKnifeAttack|rollSpellAttack|castFriendsCantrip|castLongstriderStim|castProtectionEvilGood|castSmokescreen|castSpeakWithDeadAmulet|castFiernaFreeCharmPerson|castUtility/i.test(oc)) {
            return 'action';
        }
        return null;
    }

    function flashSpentTurnPip(slot) {
        const pip = document.querySelector(`#rpg-action-bar .pip-${slot}`);
        if (!pip) return;
        pip.classList.remove('pip-shake');
        void pip.offsetWidth;
        pip.classList.add('pip-shake');
        setTimeout(() => pip.classList.remove('pip-shake'), 420);
    }

    function syncCombatActionLocks() {
        const active = isCombatActive();
        const slotMeta = {
            action:   { label: '🟢 Action',   hint: 'Action already spent this turn — click 🟢 Action above to refund (or use Action Surge)' },
            bonus:    { label: '🟠 Bonus',    hint: 'Bonus Action already spent this turn — click 🟠 Bonus above to refund' },
            reaction: { label: '🟣 Reaction', hint: 'Reaction already spent this round — click 🟣 Reaction above to refund' }
        };
        const buttons = document.querySelectorAll('button, .toggle-btn-card');
        buttons.forEach(btn => {
            const slot = getButtonTurnSlot(btn);
            const shouldLock = Boolean(active && slot && hudState.turn && hudState.turn[slot] === false);
            if (shouldLock) {
                if (!btn.dataset.rpgOrigTitle && btn.hasAttribute('title')) {
                    btn.dataset.rpgOrigTitle = btn.getAttribute('title');
                }
                btn.classList.add('rpg-turn-locked');
                btn.setAttribute('aria-disabled', 'true');
                btn.dataset.rpgLockSlot = slot;
                btn.setAttribute('title', slotMeta[slot].hint);
            } else if (btn.classList.contains('rpg-turn-locked')) {
                btn.classList.remove('rpg-turn-locked');
                btn.removeAttribute('aria-disabled');
                delete btn.dataset.rpgLockSlot;
                if (btn.dataset.rpgOrigTitle) {
                    btn.setAttribute('title', btn.dataset.rpgOrigTitle);
                    delete btn.dataset.rpgOrigTitle;
                } else {
                    btn.removeAttribute('title');
                }
            }
        });
    }

    // ⚔️ RENDER SANITIZED FOG-OF-WAR COMBAT TURN-ORDER STRIP
    function renderPublicCombatStrip() {
        const host = document.getElementById('rpg-combat-strip');
        if (!host || !adapter) return;
        const st = liveCombatState;
        if (!st || !st.active || !Array.isArray(st.combatants) || st.combatants.length === 0) {
            host.classList.remove('is-active', 'is-my-turn');
            host.innerHTML = '';
            lastCombatTurnToken = '';
            syncCombatModeLayout();
            return;
        }
        const list = st.combatants;
        const activeIdx = list.findIndex(c => c.isCurrent);
        const curUnit = activeIdx >= 0 ? list[activeIdx] : null;
        const isMyTurn = Boolean(curUnit && curUnit.heroId && curUnit.heroId === adapter.heroId);

        // Determine if this player is directly "UP NEXT" (skipping defeated combatants)
        let isUpNext = false;
        if (!isMyTurn && activeIdx >= 0 && list.length > 1) {
            for (let step = 1; step < list.length; step++) {
                const cand = list[(activeIdx + step) % list.length];
                if (cand && !cand.isDefeated) {
                    isUpNext = Boolean(cand.heroId && cand.heroId === adapter.heroId);
                    break;
                }
            }
        }

        // Auto-refresh player's BG3 Action Economy pips once per new turn when spotlight lands on them!
        const turnToken = `${st.round || 1}:${st.activeUid || ''}`;
        if (isMyTurn && turnToken !== lastCombatTurnToken) {
            lastCombatTurnToken = turnToken;
            resetTurnActions(true);
            announceStatus(`Round ${st.round || 1}: It is your turn! Action, Bonus Action, and Reaction refreshed.`);
        } else if (!isMyTurn && st.activeUid) {
            lastCombatTurnToken = turnToken;
        }

        host.classList.add('is-active');
        host.classList.toggle('is-my-turn', isMyTurn);

        const tierClass = (tier) => {
            const t = String(tier || '').toLowerCase();
            if (t.includes('defeat')) return 'tier-defeated';
            if (t.includes('near') || t.includes('crit')) return 'tier-critical';
            if (t.includes('blood')) return 'tier-bloodied';
            if (t.includes('wound')) return 'tier-wounded';
            if (t.includes('unharm') || t.includes('health')) return 'tier-unharmed';
            return 'tier-unknown';
        };

        const calloutHtml = isMyTurn
            ? `<span class="rpg-combat-banner-call is-now">⚔️ YOUR TURN! (Actions Refreshed)</span>`
            : (isUpNext
                ? `<span class="rpg-combat-banner-call is-next">⚡ UP NEXT — Prep Your Move!</span>`
                : `<span style="font-size:0.71rem; color:#94a3b8;">Current: <strong style="color:#fde68a;">${esc(curUnit ? curUnit.label : 'Combat Active')}</strong></span>`);

        const tilesHtml = list.map(c => {
            const kindCls = c.kind === 'enemy' ? 'kind-enemy' : (c.kind === 'party' ? 'kind-party' : 'kind-ally');
            const conds = Array.isArray(c.conditions) ? c.conditions : [];
            const tierHtml = c.tier
                ? `<div class="rpg-combat-tier ${tierClass(c.tier)}">${c.isDefeated ? '💀' : '●'} ${esc(c.tier)}</div>`
                : (c.isDefeated ? `<div class="rpg-combat-tier tier-defeated">💀 Down</div>` : '');
            const condsHtml = conds.length > 0
                ? `<div class="rpg-combat-conds">${conds.map(cd => `<span class="rpg-combat-cond-pill">${esc(cd)}</span>`).join('')}</div>`
                : '';
            return `
                <div class="rpg-combat-tile ${kindCls} ${c.isCurrent ? 'is-current' : ''} ${c.isDefeated ? 'is-defeated' : ''}">
                    <div class="rpg-combat-tile-top">
                        <span class="rpg-combat-tile-name">${esc(c.label)}</span>
                        ${c.isCurrent ? `<span class="rpg-combat-now-tag">▶ NOW</span>` : ''}
                    </div>
                    ${tierHtml}
                    ${condsHtml}
                </div>
            `;
        }).join('');

        host.innerHTML = `
            <div class="rpg-combat-strip-head">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span class="rpg-combat-round-pill">⚔️ COMBAT • ROUND ${st.round || 1}</span>
                    ${calloutHtml}
                </div>
                <span style="font-size:0.65rem; color:#94a3b8;">Turn Order (Fog of War)</span>
            </div>
            <div class="rpg-combat-ribbon">${tilesHtml}</div>
        `;
        syncCombatModeLayout();
    }

    // ⚡ BG3 TURN ACTION ECONOMY BAR + RIGHT-COLUMN TABS (Shown ONLY during Active Combat!)
    function renderActionEconomyBar() {
        const bar = document.getElementById('rpg-action-bar');
        if (!bar) return;
        const speedStr = getLiveHeroSpeed();
        const t = hudState.turn;
        bar.innerHTML = `
            <div class="rpg-action-pips-group" role="group" aria-label="Turn Resources">
                <button type="button" class="rpg-act-pip pip-action" aria-pressed="${t.action ? 'true' : 'false'}" onclick="COS_RPG.toggleTurnAction('action')" title="Click to toggle or refund Action (Ready / Used)">🟢 Action</button>
                <button type="button" class="rpg-act-pip pip-bonus" aria-pressed="${t.bonus ? 'true' : 'false'}" onclick="COS_RPG.toggleTurnAction('bonus')" title="Click to toggle or refund Bonus Action (Ready / Used)">🟠 Bonus</button>
                <button type="button" class="rpg-act-pip pip-reaction" aria-pressed="${t.reaction ? 'true' : 'false'}" onclick="COS_RPG.toggleTurnAction('reaction')" title="Click to toggle or refund Reaction (Ready / Used)">🟣 Reaction</button>
                <button type="button" class="rpg-act-pip pip-move" aria-pressed="${t.move ? 'true' : 'false'}" onclick="COS_RPG.toggleTurnAction('move')" title="Click to mark Movement used / available">🥾 ${esc(speedStr)}</button>
            </div>
            <button type="button" class="rpg-act-reset-btn" onclick="COS_RPG.resetTurnActions(false)" title="Refresh Action, Bonus Action, Reaction &amp; Movement for your next turn">⏭️ New Turn</button>
        `;
        installToolbarRovingFallback(bar);
        syncCombatActionLocks();
    }

    function toggleTurnAction(slot) {
        if (!hudState.turn || typeof hudState.turn[slot] === 'undefined') return;
        hudState.turn[slot] = !hudState.turn[slot];
        saveHudState();
        renderActionEconomyBar();
    }

    function isTurnActionAvailable(slot) {
        if (!slot || slot === 'none') return true;
        if (!isCombatActive()) return true;
        return !hudState.turn || hudState.turn[slot] !== false;
    }

    function spendTurnAction(slot) {
        if (!isCombatActive()) return;
        if (!hudState.turn || typeof hudState.turn[slot] === 'undefined') return;
        if (!hudState.turn[slot]) return;
        hudState.turn[slot] = false;
        saveHudState();
        renderActionEconomyBar();
    }

    function restoreTurnAction(slot) {
        if (!hudState.turn || typeof hudState.turn[slot] === 'undefined') return;
        hudState.turn[slot] = true;
        saveHudState();
        renderActionEconomyBar();
    }

    function resetTurnActions(silent = false) {
        hudState.turn = { action: true, bonus: true, reaction: true, move: true };
        saveHudState();
        renderActionEconomyBar();
        if (!silent) announceStatus('New turn: Action, Bonus Action, Reaction, and Movement refreshed.');
    }

    function classifyRightColumnPanels() {
        const leftCol = document.querySelector('.main-layout > div:nth-child(1)');
        const rightCol = document.querySelector('.main-layout > div:nth-child(2)');

        if (leftCol) {
            Array.from(leftCol.children).forEach(el => {
                if (!el.classList) return;
                if (el.classList.contains('vitals-plate')) {
                    el.dataset.mobileAlways = '1';
                    el.dataset.mobileOrder = '10';
                } else if (el.classList.contains('perks-compact-panel')) {
                    el.dataset.mobileCats = 'combat checks';
                    el.dataset.mobileOrder = '25';
                } else if (el.classList.contains('rpg-gold-panel')) {
                    el.dataset.mobileCats = 'inventory';
                    el.dataset.mobileOrder = '55';
                } else if (el.id === 'player-notes-panel' || el.classList.contains('notes-panel')) {
                    el.dataset.mobileCats = 'notes';
                    el.dataset.mobileOrder = '60';
                } else if (el.classList.contains('panel') && (el.querySelector('.saves-grid-2x3') || el.querySelector('.stat-row-list'))) {
                    el.dataset.mobileCats = 'checks';
                    el.dataset.mobileOrder = '40';
                } else if (el.classList.contains('panel')) {
                    el.dataset.mobileCats = 'checks';
                    el.dataset.mobileOrder = '42';
                }
            });
        }

        if (!rightCol) return;
        const panels = Array.from(rightCol.children).filter(el => el.classList && el.classList.contains('panel'));
        panels.forEach((p, idx) => {
            if (p.querySelector('#rpg-hub-mount')) {
                p.dataset.rpgCats = 'inventory';
                p.dataset.mobileCats = 'inventory';
                p.dataset.mobileOrder = '50';
                return;
            }
            if (p.id === 'rpg-trade-panel' || p.querySelector('#rpg-trade-inline-body')) {
                p.dataset.rpgCats = 'trade';
                p.dataset.mobileCats = 'trade';
                p.dataset.mobileOrder = '58';
                return;
            }
            const titleTxt = (p.querySelector('.panel-title')?.innerText || '').toLowerCase();
            p.dataset.rpgCats = 'combat';
            p.dataset.mobileCats = 'combat';
            if (titleTxt.includes('weapon') || titleTxt.includes('firearm') || titleTxt.includes('arsenal')) {
                p.dataset.mobileOrder = '30';
            } else if (titleTxt.includes('wild magic') || titleTxt.includes('starry form') || titleTxt.includes('circle of the stars')) {
                p.dataset.mobileOrder = '28';
            } else if (titleTxt.includes('maneuver') || titleTxt.includes('monster slayer')) {
                p.dataset.mobileOrder = '32';
            } else if (titleTxt.includes('spell') || titleTxt.includes('occult')) {
                p.dataset.mobileOrder = '33';
            } else if (titleTxt.includes('fighter')) {
                p.dataset.mobileOrder = '34';
            } else if (titleTxt.includes('font of magic') || titleTxt.includes('metamagic')) {
                p.dataset.mobileOrder = '36';
            } else {
                p.dataset.mobileOrder = String(35 + idx);
            }
        });
    }

    function isUnifiedTabMode() {
        const vm = document.documentElement.getAttribute('data-view-mode') || 'pc';
        if (vm === 'mobile') return true;
        if (vm === 'tablet' && document.documentElement.getAttribute('data-tablet-orient') !== 'landscape') return true;
        return false;
    }

    function activateInlineTradeTabIfNeeded(tabId) {
        if (tabId !== 'trade' && tabId !== 'all') return;
        if (tabId === 'trade') {
            if (incomingTrades.length > 0) tradeActiveTab = 'inbox';
            else if (getTotalUnreadMessages() > 0) tradeActiveTab = 'messages';
        }
        renderTradeModal();
        renderHeaderBadges();
    }

    function setRightColumnTab(tabId) {
        hudState.rightTab = normalizeRightTabId(tabId || 'all');
        saveHudState();
        classifyRightColumnPanels();
        const unifiedMode = isUnifiedTabMode();
        const rightCol = document.querySelector('.main-layout > div:nth-child(2)');
        if (rightCol) {
            Array.from(rightCol.children).forEach(el => {
                if (!el.classList || !el.classList.contains('panel')) return;
                if (unifiedMode) {
                    el.classList.remove('rpg-tab-hidden');
                    return;
                }
                const cats = (el.dataset.rpgCats || 'combat inventory trade').split(/\s+/);
                const show = (hudState.rightTab === 'all') || cats.includes(hudState.rightTab);
                el.classList.toggle('rpg-tab-hidden', !show);
            });
        }
        const tabsBar = document.getElementById('rpg-right-tabs');
        if (tabsBar) {
            tabsBar.querySelectorAll('.rpg-view-tab').forEach(btn => {
                btn.setAttribute('aria-pressed', btn.dataset.tab === hudState.rightTab ? 'true' : 'false');
            });
        }
        if (unifiedMode) {
            applyMobileTabLayout();
        } else {
            activateInlineTradeTabIfNeeded(hudState.rightTab);
        }
    }

    function applyMobileTabLayout() {
        classifyRightColumnPanels();
        const vm = document.documentElement.getAttribute('data-view-mode') || 'pc';
        const isPortraitTablet = (vm === 'tablet' && document.documentElement.getAttribute('data-tablet-orient') !== 'landscape');
        const unifiedMode = isUnifiedTabMode();
        const mobTab = normalizeMobileTabId(hudState.mobileTab || 'combat');

        // Clear desktop right-tab hiding when in Mobile / Portrait-Tablet mode; clear mobile-tab hiding when in PC / Landscape-Tablet mode
        document.querySelectorAll('.main-layout [data-mobile-cats]').forEach(el => {
            if (!unifiedMode) {
                el.classList.remove('rpg-mobile-tab-hidden');
                return;
            }
            el.classList.remove('rpg-tab-hidden');
            // In Portrait Tablet mode, Perks/Help & Dossier Bar stay permanently docked in the top-right Hero Cockpit!
            if (isPortraitTablet && (el.classList.contains('perks-compact-panel') || el.id === 'rpg-mobile-dossier-bar')) {
                el.classList.remove('rpg-mobile-tab-hidden');
                return;
            }
            const cats = (el.dataset.mobileCats || '').split(/\s+/).filter(Boolean);
            const show = (mobTab === 'all') || cats.includes(mobTab);
            el.classList.toggle('rpg-mobile-tab-hidden', !show);
        });

        if (!unifiedMode) {
            const rightCol = document.querySelector('.main-layout > div:nth-child(2)');
            if (rightCol) {
                Array.from(rightCol.children).forEach(el => {
                    if (!el.classList || !el.classList.contains('panel')) return;
                    const cats = (el.dataset.rpgCats || 'combat inventory trade').split(/\s+/);
                    const show = (hudState.rightTab === 'all') || cats.includes(hudState.rightTab);
                    el.classList.toggle('rpg-tab-hidden', !show);
                });
            }
        }

        const mobBar = document.getElementById('rpg-mobile-tabs');
        if (mobBar) {
            mobBar.querySelectorAll('.rpg-mobile-tab').forEach(btn => {
                const active = btn.dataset.mobTab === mobTab;
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
                if (active && unifiedMode && typeof btn.scrollIntoView === 'function') {
                    try { btn.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' }); } catch (e) {}
                }
            });
        }
        if (unifiedMode) {
            activateInlineTradeTabIfNeeded(mobTab);
        }
    }

    function setMobileTab(tabId) {
        hudState.mobileTab = normalizeMobileTabId(tabId);
        saveHudState();
        applyMobileTabLayout();
    }

    // 🧠 AUTO-CONCENTRATION & QUICK STATUS PILLS
    function setConcentration(spellName, silent = false) {
        const clean = String(spellName || '').trim();
        if (!clean) return;
        const prev = hudState.conc;
        hudState.conc = clean;
        saveHudState();
        renderStatusStrip();
        renderPartyMiniHud();
        syncHeroStateToFirebase(false);
        if (!silent && prev && prev.toLowerCase() !== clean.toLowerCase()) {
            announceStatus(`Switched concentration from ${prev} to ${clean}.`);
        }
    }

    function dropConcentration(silent = false) {
        const prev = hudState.conc;
        if (!prev) return;
        hudState.conc = null;
        pendingConcAlert = null;
        saveHudState();
        renderStatusStrip();
        renderPartyMiniHud();
        syncHeroStateToFirebase(false);
        if (!silent && adapter && adapter.log) {
            adapter.log(`🧠 <strong>Concentration Ended:</strong> Stopped concentrating on <strong>${esc(prev)}</strong>.`);
        }
    }

    function promptManualConcentration() {
        const val = window.prompt('Which spell or effect are you concentrating on?', hudState.conc || '');
        if (val && val.trim()) {
            setConcentration(val.trim(), false);
            if (adapter && adapter.log) {
                adapter.log(`🧠 <strong>Concentrating on ${esc(val.trim())}</strong> — taking damage will automatically prompt a CON Save!`);
            }
        }
    }

    function buildConcAlertHtml(info) {
        const conMod = getLiveConSaveBonus();
        const modStr = conMod >= 0 ? `+${conMod}` : `${conMod}`;
        return `
            <div class="rpg-hud-conc-alert">
                <div>
                    <strong>🧠 CONCENTRATION CHECK!</strong> Took <strong>${info.dmg} dmg</strong> while concentrating on <strong style="color:#fde68a;">${esc(info.spell)}</strong> ➔ <strong>DC ${info.dc} CON Save</strong>
                </div>
                <button type="button" class="rpg-hud-crit-btn" style="padding:4px 10px; font-size:0.75rem;" onclick="COS_RPG.rollConcentrationSave(${info.dc})">🎲 Roll CON Save (${modStr})</button>
            </div>
        `;
    }

    function triggerConcentrationCheck(dmgAmount) {
        if (!hudState.conc || dmgAmount <= 0) return;
        const dc = Math.max(10, Math.floor(dmgAmount / 2));
        pendingConcAlert = { spell: hudState.conc, dc, dmg: dmgAmount, ts: Date.now() };
        const cBar = document.querySelector('#rpg-status-strip .rpg-conc-bar');
        if (cBar) {
            cBar.classList.add('needs-check');
            setTimeout(() => cBar.classList.remove('needs-check'), 4000);
        }
        clearTimeout(pendingConcFallbackTimer);
        pendingConcFallbackTimer = setTimeout(() => {
            if (!pendingConcAlert) return;
            const info = pendingConcAlert;
            pendingConcAlert = null;
            if (typeof window.__origLogRoll === 'function') {
                window.__origLogRoll(buildConcAlertHtml(info));
            }
        }, 70);
    }

    function rollConcentrationSave(dc) {
        const targetDc = Math.max(10, parseInt(dc) || 10);
        const spell = hudState.conc || 'Spell';
        const conMod = getLiveConSaveBonus();
        const mode = (typeof window.rollMode === 'string') ? window.rollMode : 'norm';
        const minDie = (adapter && typeof adapter.getConSaveMinDie === 'function') ? (parseInt(adapter.getConSaveMinDie()) || 1) : 1;

        if (isManualDiceMode()) {
            const extraCues = [{ text: `🎯 Beat DC ${targetDc} to keep ${spell}`, cls: 'is-save' }];
            if (minDie > 1) extraCues.push({ text: `🐉 Starry Dragon: Treat natural 1–${minDie - 1} on d20 as ${minDie}!`, cls: 'is-adv' });
            if (hudState.statuses.includes('blessed')) extraCues.push({ text: '✨ Blessed: Add +1d4!', cls: 'is-adv' });
            if (hudState.statuses.includes('bane')) extraCues.push({ text: '💀 Bane: Subtract -1d4!', cls: 'is-dis' });
            consumeTempRollMode();
            logManualD20({
                label: `🧠 Concentration CON Save — ${spell}`,
                mod: conMod,
                mode,
                extraCues,
                suppressPendingFollowup: true,
                extraButtons: [
                    {
                        label: '✅ Held! (Beat DC ' + targetDc + ')',
                        cls: 'btn-help',
                        onClick: () => {
                            if (adapter && adapter.log) adapter.log(`🧠 <strong>Concentration Held (🎲 DC ${targetDc}):</strong> <strong style="color:#4ade80;">${esc(spell)}</strong> remains active!`);
                        }
                    },
                    {
                        label: '💔 Failed! Drop Concentration',
                        cls: 'btn-hit',
                        onClick: () => dropConcentration()
                    }
                ],
                onDigitalRoll: () => runManualDigitalFallback(() => rollConcentrationSave(targetDc))
            });
            return;
        }

        let d20 = Math.floor(Math.random() * 20) + 1;
        let modeNote = '';
        if (mode === 'adv' || mode === 'dis') {
            const d2 = Math.floor(Math.random() * 20) + 1;
            const chosen = mode === 'adv' ? Math.max(d20, d2) : Math.min(d20, d2);
            modeNote = ` (${mode === 'adv' ? 'Adv' : 'Dis'} [${d20}, ${d2}])`;
            d20 = chosen;
            consumeTempRollMode();
        }
        let blessNote = '';
        let blessVal = 0;
        if (hudState.statuses.includes('blessed')) {
            blessVal = Math.floor(Math.random() * 4) + 1;
            blessNote += ` + Bless(${blessVal})`;
        }
        if (hudState.statuses.includes('bane')) {
            const b = Math.floor(Math.random() * 4) + 1;
            blessVal -= b;
            blessNote += ` - Bane(${b})`;
        }
        const total = (() => {
            const eff = Math.max(minDie, d20);
            if (minDie > 1 && d20 < minDie) {
                modeNote += ` [🐉 Dragon: ${d20} ➔ ${eff}]`;
                d20 = eff;
            }
            return d20 + conMod + blessVal;
        })();
        const passed = total >= targetDc;
        const modStr = conMod >= 0 ? `+ ${conMod}` : `- ${Math.abs(conMod)}`;
        if (!passed) {
            hudState.conc = null;
            saveHudState();
            renderStatusStrip();
            renderPartyMiniHud();
            syncHeroStateToFirebase(false);
        }
        const resultBadge = passed
            ? `<span style="color:#4ade80; font-weight:900;">✅ CONCENTRATION HELD!</span>`
            : `<span style="color:#f87171; font-weight:900;">💔 CONCENTRATION BROKEN! (${esc(spell)} ends)</span>`;
        if (adapter && adapter.log) {
            adapter.log(`🧠 <strong>Concentration CON Save (DC ${targetDc} — ${esc(spell)}):</strong> d20[${d20}]${modeNote} ${modStr}${blessNote} = <strong style="font-size:1.1rem; color:${passed ? '#4ade80' : '#f87171'};">${total}</strong> ➔ ${resultBadge}`);
        }
    }

    function toggleStatus(statusId) {
        const idx = hudState.statuses.indexOf(statusId);
        if (idx === -1) {
            hudState.statuses.push(statusId);
            inspectedStatusId = statusId;
        } else {
            hudState.statuses.splice(idx, 1);
            if (inspectedStatusId === statusId) inspectedStatusId = null;
        }
        saveHudState();
        renderStatusStrip();
        if (statusId === 'half_cover' || statusId === 'surge_ac') {
            applyEquipmentToSheet(true);
            if (typeof window.updateACDisplay === 'function') window.updateACDisplay();
        }
        syncHeroStateToFirebase(false);
    }

    function toggleStatusPicker() {
        statusPickerOpen = !statusPickerOpen;
        renderStatusStrip();
    }

    function inspectStatus(statusId) {
        inspectedStatusId = (inspectedStatusId === statusId) ? null : statusId;
        renderStatusStrip();
    }

    function renderStatusStrip() {
        const host = document.getElementById('rpg-status-strip');
        if (!host) return;
        const conMod = getLiveConSaveBonus();
        const modStr = conMod >= 0 ? `+${conMod}` : `${conMod}`;
        const concHtml = hudState.conc
            ? `
                <div class="rpg-conc-bar">
                    <span class="rpg-conc-title">🧠 Conc: <span style="color:#fde68a;">${esc(hudState.conc)}</span></span>
                    <div style="display:flex; gap:4px; align-items:center;">
                        <button type="button" class="rpg-mini-btn btn-equip" style="min-block-size:22px; padding:1px 7px; font-size:0.65rem;" onclick="COS_RPG.rollConcentrationSave(10)" title="Roll DC 10 Constitution Save">🎲 CON (${modStr})</button>
                        <button type="button" class="rpg-mini-btn btn-danger" style="min-block-size:22px; padding:1px 6px; font-size:0.65rem;" onclick="COS_RPG.dropConcentration(false)" title="End Concentration">✕</button>
                    </div>
                </div>
            `
            : '';

        const activeChipsHtml = hudState.statuses.map(id => {
            const def = STATUS_CATALOG.find(s => s.id === id);
            if (!def) return '';
            return `<button type="button" class="rpg-status-chip ${def.kind === 'buff' ? 'is-buff' : 'is-debuff'}" onclick="COS_RPG.inspectStatus('${def.id}')" title="${esc(def.rule)}">${esc(def.label)}</button>`;
        }).join('');

        const inspDef = inspectedStatusId ? STATUS_CATALOG.find(s => s.id === inspectedStatusId) : null;
        const ruleHtml = (inspDef && hudState.statuses.includes(inspDef.id))
            ? `
                <div class="rpg-status-rule-box">
                    <div><strong style="color:#fde68a;">${esc(inspDef.label)}:</strong> ${esc(inspDef.rule)}</div>
                    <button type="button" class="rpg-mini-btn btn-danger" style="min-block-size:22px; padding:1px 6px; font-size:0.64rem; flex-shrink:0;" onclick="COS_RPG.toggleStatus('${inspDef.id}')">Remove</button>
                </div>
            `
            : '';

        const pickerHtml = `
            <div class="rpg-status-picker ${statusPickerOpen ? 'is-open' : ''}">
                <div style="font-size:0.64rem; font-weight:800; color:#86efac; text-transform:uppercase;">Buffs &amp; Cover</div>
                <div class="rpg-status-picker-grid">
                    ${STATUS_CATALOG.filter(s => s.kind === 'buff').map(s => `
                        <button type="button" class="rpg-status-opt opt-buff" aria-pressed="${hudState.statuses.includes(s.id) ? 'true' : 'false'}" onclick="COS_RPG.toggleStatus('${s.id}')" title="${esc(s.rule)}">${esc(s.label)}</button>
                    `).join('')}
                </div>
                <div style="font-size:0.64rem; font-weight:800; color:#fca5a5; text-transform:uppercase; margin-top:2px;">Conditions &amp; Debuffs</div>
                <div class="rpg-status-picker-grid">
                    ${STATUS_CATALOG.filter(s => s.kind === 'debuff').map(s => `
                        <button type="button" class="rpg-status-opt opt-debuff" aria-pressed="${hudState.statuses.includes(s.id) ? 'true' : 'false'}" onclick="COS_RPG.toggleStatus('${s.id}')" title="${esc(s.rule)}">${esc(s.label)}</button>
                    `).join('')}
                </div>
            </div>
        `;

        host.innerHTML = `
            ${concHtml}
            <div class="rpg-status-row">
                ${activeChipsHtml || (!hudState.conc ? '<span style="font-size:0.67rem; color:#64748b;">No active conditions</span>' : '')}
                <button type="button" class="rpg-status-add-btn" onclick="COS_RPG.toggleStatusPicker()" aria-expanded="${statusPickerOpen ? 'true' : 'false'}">${statusPickerOpen ? '▴ Done' : '+ Status'}</button>
                ${!hudState.conc ? `<button type="button" class="rpg-status-add-btn" style="color:#c4b5fd; border-color:rgba(167,139,250,0.45);" onclick="COS_RPG.promptManualConcentration()" title="Set a Concentration spell manually">+ 🧠 Conc</button>` : ''}
            </div>
            ${ruleHtml}
            ${pickerHtml}
        `;
    }

    // 💀 STANDARD D&D 5E DEATH SAVES (3 Successes / 3 Failures, Nat 20 = 1 HP, Nat 1 = 2 Fails)
    function renderDeathSavesBox(curHp) {
        const box = document.getElementById('rpg-death-saves-box');
        if (!box) return;
        const isDying = (curHp <= 0);
        if (!isDying) {
            if (hudState.deathSaves.succ > 0 || hudState.deathSaves.fail > 0) {
                hudState.deathSaves = { succ: 0, fail: 0 };
                saveHudState();
            }
            box.classList.remove('is-dying');
            return;
        }
        box.classList.add('is-dying');
        const { succ, fail } = hudState.deathSaves;
        const locked = succ >= 3 || fail >= 3;
        const statusBanner = succ >= 3
            ? `<span style="color:#4ade80; font-weight:800;">✅ STABILIZED (0 HP)</span>`
            : (fail >= 3
                ? `<span style="color:#f87171; font-weight:900;">💀 3 FAILURES — FALLEN</span>`
                : `<span style="color:#fecaca; font-weight:800;">💀 DYING — 5e DEATH SAVES</span>`);

        const succPips = [1, 2, 3].map(n => `
            <button type="button" class="rpg-ds-pip ${succ >= n ? 'is-succ' : ''}" onclick="COS_RPG.setDeathSavePip('succ', ${n})" aria-label="Death Save Success ${n}" title="Toggle Success ${n}">${succ >= n ? '✓' : ''}</button>
        `).join('');
        const failPips = [1, 2, 3].map(n => `
            <button type="button" class="rpg-ds-pip ${fail >= n ? 'is-fail' : ''}" onclick="COS_RPG.setDeathSavePip('fail', ${n})" aria-label="Death Save Failure ${n}" title="Toggle Failure ${n}">${fail >= n ? '✕' : ''}</button>
        `).join('');

        const actionControls = isManualDiceMode()
            ? `<button type="button" class="rpg-mini-btn" style="min-block-size:24px; padding:2px 8px; font-size:0.66rem;" onclick="COS_RPG.runManualDigitalFallback(() => COS_RPG.rollDeathSave())" ${locked ? 'disabled' : ''}>💻 Roll</button>`
            : `<button type="button" class="rpg-mini-btn btn-danger" style="min-block-size:24px; padding:2px 9px; font-size:0.7rem;" onclick="COS_RPG.rollDeathSave()" ${locked ? 'disabled' : ''}>🎲 Roll Death Save</button>`;

        const manualGrid = isManualDiceMode() && !locked
            ? `<div class="rpg-ds-manual-grid" role="group" aria-label="Physical d20 Death Save Result">
                <button type="button" class="rpg-ds-man-btn is-nat20" onclick="COS_RPG.recordManualDeathSave('nat20')">🌟 Nat 20 (+1 HP!)</button>
                <button type="button" class="rpg-ds-man-btn is-pass" onclick="COS_RPG.recordManualDeathSave('pass')">✅ 10+ (Pass)</button>
                <button type="button" class="rpg-ds-man-btn is-fail" onclick="COS_RPG.recordManualDeathSave('fail')">❌ 2–9 (Fail)</button>
                <button type="button" class="rpg-ds-man-btn is-nat1" onclick="COS_RPG.recordManualDeathSave('nat1')">💀 Nat 1 (2 Fails)</button>
            </div>`
            : '';

        box.innerHTML = `
            <div class="rpg-ds-row">
                ${statusBanner}
                ${actionControls}
            </div>
            <div class="rpg-ds-row">
                <span style="color:#86efac;">Successes (${succ}/3)</span>
                <div class="rpg-ds-pips">${succPips}</div>
            </div>
            <div class="rpg-ds-row">
                <span style="color:#fca5a5;">Failures (${fail}/3)</span>
                <div class="rpg-ds-pips">${failPips}</div>
            </div>
            ${manualGrid}
        `;
    }

    function setDeathSavePip(kind, n) {
        const cur = hudState.deathSaves[kind] || 0;
        hudState.deathSaves[kind] = Math.max(0, Math.min(3, (cur === n) ? n - 1 : n));
        saveHudState();
        renderDeathSavesBox(parseCurrentVitalsFromDom().cur);
        syncHeroStateToFirebase(false);
    }

    function recordManualDeathSave(outcome) {
        if (outcome === 'nat20') {
            hudState.deathSaves = { succ: 0, fail: 0 };
            saveHudState();
            if (adapter && adapter.healHP) adapter.healHP(1, false);
            if (adapter && adapter.log) {
                adapter.log(`🌟 <strong>NAT 20 DEATH SAVE (🎲 Real Dice)!</strong> You gasp back to consciousness and immediately regain <strong style="color:#4ade80;">1 HP</strong>!`);
            }
            return;
        }
        if (outcome === 'nat1') {
            hudState.deathSaves.fail = Math.min(3, (hudState.deathSaves.fail || 0) + 2);
            saveHudState();
            renderDeathSavesBox(0);
            syncHeroStateToFirebase(true);
            if (adapter && adapter.log) {
                adapter.log(`💀 <strong>NAT 1 DEATH SAVE (🎲 Real Dice)!</strong> Suffers <strong style="color:#f87171;">2 Failures</strong> (${hudState.deathSaves.fail}/3 Fails, ${hudState.deathSaves.succ}/3 Successes)!${hudState.deathSaves.fail >= 3 ? ' <strong>CHARACTER HAS FALLEN!</strong>' : ''}`);
            }
            return;
        }
        if (outcome === 'pass') {
            hudState.deathSaves.succ = Math.min(3, (hudState.deathSaves.succ || 0) + 1);
            saveHudState();
            renderDeathSavesBox(0);
            syncHeroStateToFirebase(true);
            if (adapter && adapter.log) {
                adapter.log(`💚 <strong>Death Save SUCCESS (🎲 10+):</strong> ${hudState.deathSaves.succ}/3 Successes, ${hudState.deathSaves.fail}/3 Failures.${hudState.deathSaves.succ >= 3 ? ' <strong style="color:#4ade80;">✅ STABILIZED AT 0 HP!</strong>' : ''}`);
            }
            return;
        }
        hudState.deathSaves.fail = Math.min(3, (hudState.deathSaves.fail || 0) + 1);
        saveHudState();
        renderDeathSavesBox(0);
        syncHeroStateToFirebase(true);
        if (adapter && adapter.log) {
            adapter.log(`🩸 <strong>Death Save FAILURE (🎲 2–9):</strong> ${hudState.deathSaves.fail}/3 Failures, ${hudState.deathSaves.succ}/3 Successes.${hudState.deathSaves.fail >= 3 ? ' <strong style="color:#f87171;">💀 3 FAILURES — CHARACTER HAS FALLEN!</strong>' : ''}`);
        }
    }

    function rollDeathSave() {
        const d20 = Math.floor(Math.random() * 20) + 1;
        if (d20 === 20) {
            hudState.deathSaves = { succ: 0, fail: 0 };
            saveHudState();
            if (adapter && adapter.healHP) adapter.healHP(1, false);
            if (adapter && adapter.log) {
                adapter.log(`🌟 <strong>NAT 20 DEATH SAVE!</strong> You gasp back to consciousness and immediately regain <strong style="color:#4ade80;">1 HP</strong>!`);
            }
            return;
        }
        if (d20 === 1) {
            hudState.deathSaves.fail = Math.min(3, (hudState.deathSaves.fail || 0) + 2);
            saveHudState();
            renderDeathSavesBox(0);
            syncHeroStateToFirebase(true);
            if (adapter && adapter.log) {
                adapter.log(`💀 <strong>NAT 1 DEATH SAVE!</strong> Suffers <strong style="color:#f87171;">2 Failures</strong> (${hudState.deathSaves.fail}/3 Fails, ${hudState.deathSaves.succ}/3 Successes)!${hudState.deathSaves.fail >= 3 ? ' <strong>CHARACTER HAS FALLEN!</strong>' : ''}`);
            }
            return;
        }
        if (d20 >= 10) {
            hudState.deathSaves.succ = Math.min(3, (hudState.deathSaves.succ || 0) + 1);
            saveHudState();
            renderDeathSavesBox(0);
            syncHeroStateToFirebase(true);
            if (adapter && adapter.log) {
                adapter.log(`💚 <strong>Death Save SUCCESS (d20: ${d20}):</strong> ${hudState.deathSaves.succ}/3 Successes, ${hudState.deathSaves.fail}/3 Failures.${hudState.deathSaves.succ >= 3 ? ' <strong style="color:#4ade80;">✅ STABILIZED AT 0 HP!</strong>' : ''}`);
            }
        } else {
            hudState.deathSaves.fail = Math.min(3, (hudState.deathSaves.fail || 0) + 1);
            saveHudState();
            renderDeathSavesBox(0);
            syncHeroStateToFirebase(true);
            if (adapter && adapter.log) {
                adapter.log(`🩸 <strong>Death Save FAILURE (d20: ${d20}):</strong> ${hudState.deathSaves.fail}/3 Failures, ${hudState.deathSaves.succ}/3 Successes.${hudState.deathSaves.fail >= 3 ? ' <strong style="color:#f87171;">💀 3 FAILURES — CHARACTER HAS FALLEN!</strong>' : ''}`);
            }
        }
    }

    // ✨ TACTILE HP FLOATING NUMBERS & BLOODIED PULSE
    function spawnHpFloat(delta, isTemp = false) {
        if (!delta) return;
        const hpBox = document.getElementById('hp-bar')?.closest('.hp-ctrl-container, .panel');
        if (!hpBox) return;
        hpBox.classList.add('rpg-hp-host');
        const el = document.createElement('span');
        el.className = `rpg-hp-float ${isTemp ? 'is-temp' : (delta > 0 ? 'is-heal' : 'is-dmg')}`;
        el.textContent = isTemp ? `+${delta} TEMP` : (delta > 0 ? `+${delta} HP` : `${delta} HP`);
        hpBox.appendChild(el);
        setTimeout(() => el.remove(), 1100);
    }

    function handleHpUpdateEffects() {
        const v = parseCurrentVitalsFromDom();
        const hpBox = document.getElementById('hp-bar')?.closest('.hp-ctrl-container, .panel');
        if (hpBox) {
            hpBox.classList.toggle('hp-critical-pulse', v.cur > 0 && (v.cur / Math.max(1, v.max)) <= 0.25);
        }
        // Smart Clear Temp visibility (show ONLY when temp > 0!)
        const clrBtn = document.getElementById('btn-clear-temp');
        if (clrBtn) clrBtn.style.display = v.temp > 0 ? 'inline-flex' : 'none';

        if (prevTrackedHp && !isApplyingRemoteHeroState) {
            const prevTot = prevTrackedHp.cur + prevTrackedHp.temp;
            const nextTot = v.cur + v.temp;
            const diff = nextTot - prevTot;
            if (diff < 0) {
                spawnHpFloat(diff, false);
                if (hudState.conc) triggerConcentrationCheck(Math.abs(diff));
            } else if (diff > 0) {
                const onlyTemp = (v.cur === prevTrackedHp.cur && v.temp > prevTrackedHp.temp);
                spawnHpFloat(diff, onlyTemp);
            }
        }
        prevTrackedHp = { cur: v.cur, max: v.max, temp: v.temp };
        renderDeathSavesBox(v.cur);
        renderPartyMiniHud();
    }

    // 🎯 SKILLS QUICK-FILTER (Search + Trained-Only Toggle)
    function applySkillsFilter() {
        const q = (document.getElementById('rpg-skills-search')?.value || '').trim().toLowerCase();
        const trainedOnly = Boolean(hudState.skillsTrainedOnly);
        const list = document.querySelector('.stat-row-list');
        if (!list) return;
        list.querySelectorAll('li.stat-row-item').forEach(li => {
            const isTrained = li.classList.contains('prof-item') || li.classList.contains('exp-item');
            const matchesTrained = !trainedOnly || isTrained;
            const matchesQuery = !q || (li.innerText || '').toLowerCase().includes(q);
            li.style.display = (matchesTrained && matchesQuery) ? '' : 'none';
        });
        const btn = document.getElementById('rpg-skills-trained-btn');
        if (btn) btn.setAttribute('aria-pressed', trainedOnly ? 'true' : 'false');
    }

    function toggleSkillsTrainedFilter() {
        hudState.skillsTrainedOnly = !hudState.skillsTrainedOnly;
        saveHudState();
        applySkillsFilter();
    }

    // 🎮 BOTTOM-RIGHT RPG SPEED-DIAL (FLOATING BUBBLES + DICE TRAY + LIVE PARTY TOGGLE)
    function syncPartyHudVisibility() {
        const host = document.getElementById('rpg-party-hud');
        const btn = document.getElementById('rpg-fab-party-btn');
        const visible = Boolean(hudState.showPartyHud);
        if (host) host.classList.toggle('is-visible', visible);
        if (btn) {
            btn.setAttribute('aria-pressed', visible ? 'true' : 'false');
            btn.innerHTML = visible ? `👥 Live Party <span style="color:#6ee7b7; font-size:0.64rem;">ON</span>` : `👥 Live Party`;
        }
    }

    function togglePartyHud(forceState) {
        hudState.showPartyHud = typeof forceState === 'boolean' ? forceState : !hudState.showPartyHud;
        saveHudState();
        syncPartyHudVisibility();
        if (hudState.showPartyHud) renderPartyMiniHud();
        announceStatus(hudState.showPartyHud ? 'Live Party vitals bar shown.' : 'Live Party vitals bar hidden.');
    }

    const THEME_STORAGE_KEY = 'cos_sheet_theme_v1';
    const THEME_CATALOG = [
        {
            id: 'obsidian',
            name: 'Obsidian Brass',
            desc: 'Smoked charcoal & antique brass',
            scheme: 'dark',
            swatches: ['#0c0d10', '#c8a45c', '#5eb88a']
        },
        {
            id: 'midnight',
            name: 'Midnight Slate',
            desc: 'Deep indigo Ravenloft twilight',
            scheme: 'dark',
            swatches: ['#0c1220', '#7ea8dc', '#c8a45c']
        },
        {
            id: 'velvet',
            name: 'Barovian Velvet',
            desc: 'Smoked plum & candlelight gold',
            scheme: 'dark',
            swatches: ['#150d14', '#d48b9c', '#c8a45c']
        },
        {
            id: 'pine',
            name: 'Pine Forest Slate',
            desc: 'Svalich evergreen & moss brass',
            scheme: 'dark',
            swatches: ['#0c1512', '#6fa884', '#c2a65c']
        },
        {
            id: 'parchment',
            name: 'Warm Parchment',
            desc: 'Soft aged vellum (Light Mode)',
            scheme: 'light',
            swatches: ['#f1eadc', '#8a5d1c', '#9c3333']
        }
    ];

    function getStoredThemeId() {
        try {
            const raw = localStorage.getItem(THEME_STORAGE_KEY);
            return THEME_CATALOG.some(t => t.id === raw) ? raw : null;
        } catch (e) {
            return null;
        }
    }

    function syncThemeTrayUI() {
        const currentId = getStoredThemeId();
        const sysDark = typeof window.matchMedia === 'function'
            ? window.matchMedia('(prefers-color-scheme: dark)').matches
            : true;
        document.querySelectorAll('#rpg-theme-list .rpg-theme-option').forEach(btn => {
            const active = btn.dataset.themeId === currentId;
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        const sysBtn = document.getElementById('rpg-theme-system-btn');
        if (sysBtn) {
            sysBtn.setAttribute('aria-pressed', currentId === null ? 'true' : 'false');
        }
        const sysLabel = document.getElementById('rpg-theme-system-mode');
        if (sysLabel) {
            sysLabel.textContent = sysDark ? 'Currently Dark' : 'Currently Light';
        }
    }

    function applySheetTheme(themeId, persist = true) {
        const root = document.documentElement;
        const meta = document.querySelector('meta[name="color-scheme"]');
        const entry = THEME_CATALOG.find(t => t.id === themeId) || null;
        if (entry) {
            root.setAttribute('data-theme', entry.id);
            if (meta) meta.setAttribute('content', entry.scheme);
            if (persist) {
                try { localStorage.setItem(THEME_STORAGE_KEY, entry.id); } catch (e) {}
            }
        } else {
            root.removeAttribute('data-theme');
            if (meta) meta.setAttribute('content', 'light dark');
            if (persist) {
                try { localStorage.removeItem(THEME_STORAGE_KEY); } catch (e) {}
            }
        }
        syncThemeTrayUI();
    }

    function setSheetTheme(themeId) {
        applySheetTheme(themeId === 'system' ? null : themeId, true);
    }

    const VIEW_MODE_STORAGE_KEY = 'cos_sheet_view_mode_v1';
    const TABLET_ORIENT_STORAGE_KEY = 'cos_sheet_tablet_orient_v1';
    const VIEW_MODE_CATALOG = [
        {
            id: 'pc',
            icon: '🖥️',
            shortLabel: 'PC',
            name: 'PC (Default)',
            desc: 'Full 2-column desktop command sheet'
        },
        {
            id: 'tablet',
            icon: '📟',
            shortLabel: 'Tablet',
            name: 'Tablet (Portrait & Landscape)',
            desc: 'Portrait Bento Cockpit · Landscape 2-Col PC'
        },
        {
            id: 'mobile',
            icon: '📱',
            shortLabel: 'Mobile',
            name: 'Mobile Phone',
            desc: 'Thumb-first 5-tab mobile RPG app'
        }
    ];

    function getStoredViewMode() {
        try {
            const raw = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
            return VIEW_MODE_CATALOG.some(v => v.id === raw) ? raw : 'pc';
        } catch (e) {
            return 'pc';
        }
    }

    function getStoredTabletOrientPref() {
        try {
            const raw = localStorage.getItem(TABLET_ORIENT_STORAGE_KEY);
            return (raw === 'portrait' || raw === 'landscape' || raw === 'auto') ? raw : 'auto';
        } catch (e) {
            return 'auto';
        }
    }

    function resolveEffectiveTabletOrient(pref) {
        const p = pref || getStoredTabletOrientPref();
        if (p === 'portrait' || p === 'landscape') return p;
        const isCoarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
        const w = window.innerWidth || 1024;
        const h = window.innerHeight || 768;
        // On an actual touch tablet or <=1220px screen, follow physical landscape (>=920px & wider than tall) vs portrait
        if (isCoarse || w <= 1220) {
            return (w >= 920 && w > h) ? 'landscape' : 'portrait';
        }
        // When previewing Tablet mode on a wide desktop monitor (>1220px mouse), default to Portrait Tablet Cockpit
        return 'portrait';
    }

    function syncTabletOrientation() {
        const pref = getStoredTabletOrientPref();
        const eff = resolveEffectiveTabletOrient(pref);
        document.documentElement.setAttribute('data-tablet-orient', eff);
        document.querySelectorAll('#rpg-tablet-orient-bar [data-tab-orient]').forEach(btn => {
            btn.setAttribute('aria-pressed', btn.dataset.tabOrient === pref ? 'true' : 'false');
        });
        const subLbl = document.getElementById('rpg-tablet-orient-live');
        if (subLbl) {
            subLbl.textContent = eff === 'landscape' ? 'Active: Landscape (2-Col PC)' : 'Active: Portrait Cockpit';
        }
    }

    function setTabletOrientationPref(pref) {
        const clean = (pref === 'portrait' || pref === 'landscape') ? pref : 'auto';
        try { localStorage.setItem(TABLET_ORIENT_STORAGE_KEY, clean); } catch (e) {}
        if (getStoredViewMode() !== 'tablet') {
            applySheetViewMode('tablet', true);
        } else {
            syncTabletOrientation();
            syncFormatTrayUI();
            applyMobileTabLayout();
        }
        const eff = document.documentElement.getAttribute('data-tablet-orient') || 'portrait';
        announceStatus(`Tablet orientation set to ${clean} (${eff}).`);
    }

    function syncFormatTrayUI() {
        const curMode = document.documentElement.getAttribute('data-view-mode') || getStoredViewMode();
        const entry = VIEW_MODE_CATALOG.find(v => v.id === curMode) || VIEW_MODE_CATALOG[0];
        document.querySelectorAll('#rpg-format-tray [data-format-id]').forEach(btn => {
            const active = btn.dataset.formatId === entry.id;
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        const orientBox = document.getElementById('rpg-tablet-orient-box');
        if (orientBox) {
            orientBox.style.display = entry.id === 'tablet' ? 'flex' : 'none';
        }
        syncTabletOrientation();
        const effOrient = document.documentElement.getAttribute('data-tablet-orient') || 'portrait';
        const fabFormatBtn = document.getElementById('rpg-fab-format-btn');
        if (fabFormatBtn) {
            const subTag = entry.id === 'tablet' ? ` (${effOrient === 'landscape' ? 'Land' : 'Port'})` : '';
            fabFormatBtn.innerHTML = `${entry.icon} Format: <strong style="color:var(--accent-gold-bright, #fde68a);">${esc(entry.shortLabel + subTag)}</strong>`;
        }
    }

    function applySheetViewMode(modeId, persist = true) {
        const entry = VIEW_MODE_CATALOG.find(v => v.id === modeId) || VIEW_MODE_CATALOG[0];
        document.documentElement.setAttribute('data-view-mode', entry.id);
        if (persist) {
            try { localStorage.setItem(VIEW_MODE_STORAGE_KEY, entry.id); } catch (e) {}
        }
        syncTabletOrientation();
        syncFormatTrayUI();
        applyMobileTabLayout();
    }

    function setSheetViewMode(modeId) {
        const entry = VIEW_MODE_CATALOG.find(v => v.id === modeId) || VIEW_MODE_CATALOG[0];
        applySheetViewMode(entry.id, true);
        announceStatus(`Switched display format to ${entry.name}.`);
    }

    function initThemeListeners() {
        applySheetTheme(getStoredThemeId(), false);
        applySheetViewMode(getStoredViewMode(), false);
        if (window.__cosThemeListenersAttached) return;
        window.__cosThemeListenersAttached = true;
        window.addEventListener('storage', (e) => {
            if (e.key === THEME_STORAGE_KEY) {
                applySheetTheme(e.newValue, false);
            } else if (e.key === VIEW_MODE_STORAGE_KEY || e.key === TABLET_ORIENT_STORAGE_KEY) {
                applySheetViewMode(getStoredViewMode(), false);
            }
        });
        let resizeRaf = 0;
        const onViewportChange = () => {
            if (resizeRaf) cancelAnimationFrame(resizeRaf);
            resizeRaf = requestAnimationFrame(() => {
                if ((document.documentElement.getAttribute('data-view-mode') || getStoredViewMode()) === 'tablet') {
                    const prev = document.documentElement.getAttribute('data-tablet-orient');
                    syncTabletOrientation();
                    const next = document.documentElement.getAttribute('data-tablet-orient');
                    if (prev !== next) {
                        syncFormatTrayUI();
                        applyMobileTabLayout();
                    }
                }
            });
        };
        window.addEventListener('resize', onViewportChange, { passive: true });
        window.addEventListener('orientationchange', onViewportChange, { passive: true });
        if (typeof window.matchMedia === 'function') {
            const mql = window.matchMedia('(prefers-color-scheme: dark)');
            const onSysChange = () => syncThemeTrayUI();
            if (typeof mql.addEventListener === 'function') mql.addEventListener('change', onSysChange);
            else if (typeof mql.addListener === 'function') mql.addListener(onSysChange);
        }
    }

    function toggleFabMenu(forceState) {
        const bubbles = document.getElementById('rpg-fab-bubbles');
        const mainBtn = document.getElementById('rpg-dice-fab-btn');
        const tray = document.getElementById('rpg-dice-tray');
        const themeTray = document.getElementById('rpg-theme-tray');
        const formatTray = document.getElementById('rpg-format-tray');
        if (!bubbles) return;
        if (typeof forceState !== 'boolean' && ((tray && tray.classList.contains('is-open')) || (themeTray && themeTray.classList.contains('is-open')) || (formatTray && formatTray.classList.contains('is-open')))) {
            toggleDiceTray(false);
            toggleThemeTray(false);
            toggleFormatTray(false);
            return;
        }
        const next = typeof forceState === 'boolean' ? forceState : !bubbles.classList.contains('is-open');
        bubbles.classList.toggle('is-open', next);
        if (next && tray) tray.classList.remove('is-open');
        if (next && themeTray) themeTray.classList.remove('is-open');
        if (next && formatTray) formatTray.classList.remove('is-open');
        if (mainBtn) {
            mainBtn.classList.toggle('is-open', next);
            mainBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
        }
        syncDiceFabBadge();
    }

    function toggleDiceTray(forceState) {
        const tray = document.getElementById('rpg-dice-tray');
        const themeTray = document.getElementById('rpg-theme-tray');
        const formatTray = document.getElementById('rpg-format-tray');
        const bubbles = document.getElementById('rpg-fab-bubbles');
        const mainBtn = document.getElementById('rpg-dice-fab-btn');
        if (!tray) return;
        const next = typeof forceState === 'boolean' ? forceState : !tray.classList.contains('is-open');
        tray.classList.toggle('is-open', next);
        if (next && bubbles) bubbles.classList.remove('is-open');
        if (next && themeTray) themeTray.classList.remove('is-open');
        if (next && formatTray) formatTray.classList.remove('is-open');
        if (mainBtn) {
            const anyOpen = next || Boolean(bubbles && bubbles.classList.contains('is-open')) || Boolean(themeTray && themeTray.classList.contains('is-open')) || Boolean(formatTray && formatTray.classList.contains('is-open'));
            mainBtn.classList.toggle('is-open', anyOpen);
            mainBtn.setAttribute('aria-expanded', anyOpen ? 'true' : 'false');
        }
        syncDiceFabBadge();
    }

    function toggleThemeTray(forceState) {
        const themeTray = document.getElementById('rpg-theme-tray');
        const tray = document.getElementById('rpg-dice-tray');
        const formatTray = document.getElementById('rpg-format-tray');
        const bubbles = document.getElementById('rpg-fab-bubbles');
        const mainBtn = document.getElementById('rpg-dice-fab-btn');
        if (!themeTray) return;
        const next = typeof forceState === 'boolean' ? forceState : !themeTray.classList.contains('is-open');
        themeTray.classList.toggle('is-open', next);
        if (next && bubbles) bubbles.classList.remove('is-open');
        if (next && tray) tray.classList.remove('is-open');
        if (next && formatTray) formatTray.classList.remove('is-open');
        if (next) syncThemeTrayUI();
        syncDiceFabBadge();
        if (mainBtn) {
            const anyOpen = next || Boolean(bubbles && bubbles.classList.contains('is-open')) || Boolean(tray && tray.classList.contains('is-open')) || Boolean(formatTray && formatTray.classList.contains('is-open'));
            mainBtn.classList.toggle('is-open', anyOpen);
            mainBtn.setAttribute('aria-expanded', anyOpen ? 'true' : 'false');
        }
    }

    function toggleFormatTray(forceState) {
        const formatTray = document.getElementById('rpg-format-tray');
        const themeTray = document.getElementById('rpg-theme-tray');
        const tray = document.getElementById('rpg-dice-tray');
        const bubbles = document.getElementById('rpg-fab-bubbles');
        const mainBtn = document.getElementById('rpg-dice-fab-btn');
        if (!formatTray) return;
        const next = typeof forceState === 'boolean' ? forceState : !formatTray.classList.contains('is-open');
        formatTray.classList.toggle('is-open', next);
        if (next && bubbles) bubbles.classList.remove('is-open');
        if (next && tray) tray.classList.remove('is-open');
        if (next && themeTray) themeTray.classList.remove('is-open');
        if (next) syncFormatTrayUI();
        syncDiceFabBadge();
        if (mainBtn) {
            const anyOpen = next || Boolean(bubbles && bubbles.classList.contains('is-open')) || Boolean(tray && tray.classList.contains('is-open')) || Boolean(themeTray && themeTray.classList.contains('is-open'));
            mainBtn.classList.toggle('is-open', anyOpen);
            mainBtn.setAttribute('aria-expanded', anyOpen ? 'true' : 'false');
        }
    }

    function syncDiceFabBadge() {
        const mainBtn = document.getElementById('rpg-dice-fab-btn');
        const diceBubble = document.getElementById('rpg-fab-dice-btn');
        const bubblesOpen = Boolean(document.getElementById('rpg-fab-bubbles')?.classList.contains('is-open'));
        const trayOpen = Boolean(document.getElementById('rpg-dice-tray')?.classList.contains('is-open'));
        const themeOpen = Boolean(document.getElementById('rpg-theme-tray')?.classList.contains('is-open'));
        const formatOpen = Boolean(document.getElementById('rpg-format-tray')?.classList.contains('is-open'));
        const mode = (typeof window.rollMode === 'string') ? window.rollMode : 'norm';
        if (diceBubble) {
            diceBubble.classList.toggle('is-adv', mode === 'adv');
            diceBubble.classList.toggle('is-dis', mode === 'dis');
            if (mode === 'adv') diceBubble.textContent = hudState.advLocked ? '🎲 Quick Dice (ADV 🔒)' : '🎲 Quick Dice (ADV)';
            else if (mode === 'dis') diceBubble.textContent = hudState.advLocked ? '🎲 Quick Dice (DIS 🔒)' : '🎲 Quick Dice (DIS)';
            else diceBubble.textContent = '🎲 Quick Dice';
        }
        if (mainBtn) {
            mainBtn.classList.toggle('is-adv', mode === 'adv');
            mainBtn.classList.toggle('is-dis', mode === 'dis');
            const lbl = document.getElementById('rpg-fab-label') || mainBtn;
            if (bubblesOpen || trayOpen || themeOpen || formatOpen) {
                lbl.textContent = mode === 'adv' ? '✕ ADV' : (mode === 'dis' ? '✕ DIS' : '✕ Close');
            } else if (mode === 'adv') {
                lbl.textContent = hudState.advLocked ? '✦ ADV 🔒' : '✦ ADV';
            } else if (mode === 'dis') {
                lbl.textContent = hudState.advLocked ? '✦ DIS 🔒' : '✦ DIS';
            } else {
                lbl.textContent = '✦ Menu';
            }
        }
    }

    function toggleAdvLock() {
        hudState.advLocked = !hudState.advLocked;
        saveHudState();
        const btn = document.getElementById('rpg-adv-lock-btn');
        if (btn) {
            btn.setAttribute('aria-pressed', hudState.advLocked ? 'true' : 'false');
            btn.textContent = hudState.advLocked ? '🔒' : '🔓';
            btn.title = hudState.advLocked
                ? 'Adv/Dis LOCKED (stays active across rolls) — click to unlock'
                : 'Adv/Dis auto-resets after 1 roll — click to lock for multi-turn buffs/debuffs';
        }
        syncDiceFabBadge();
    }

    function consumeTempRollMode() {
        if (hudState.advLocked) return;
        if (typeof window.rollMode === 'string' && window.rollMode !== 'norm' && typeof window.toggleAdvantage === 'function') {
            window.toggleAdvantage(window.rollMode);
        }
    }

    // =========================================================================
    // 🎲 REAL DICE (MANUAL TABLE MODE) & LIVE INITIATIVE SYNC ENGINE
    // =========================================================================
    let manualDiceMode = false;
    let manualDiceBypassDepth = 0;
    let latestRolledInit = null;
    let manualActionSeq = 0;
    const manualActionRegistry = new Map();

    function getDiceModeStorageKey() {
        return `cos_dice_mode_${adapter ? adapter.heroId : 'hero'}_v1`;
    }

    function loadManualDiceMode() {
        try {
            manualDiceMode = localStorage.getItem(getDiceModeStorageKey()) === 'manual';
        } catch (e) {
            manualDiceMode = false;
        }
        if (typeof document !== 'undefined' && document.documentElement) {
            if (typeof document.documentElement.setAttribute === 'function') {
                document.documentElement.setAttribute('data-dice-mode', manualDiceMode ? 'manual' : 'digital');
            }
        }
    }

    function isManualDiceMode() {
        return Boolean(manualDiceMode && manualDiceBypassDepth === 0);
    }

    function syncDiceModeUI() {
        if (typeof document === 'undefined') return;
        if (document.documentElement && typeof document.documentElement.setAttribute === 'function') {
            document.documentElement.setAttribute('data-dice-mode', manualDiceMode ? 'manual' : 'digital');
        }
        const hdrBtn = document.getElementById('rpg-hdr-dicemode-btn');
        if (hdrBtn) {
            hdrBtn.setAttribute('aria-pressed', manualDiceMode ? 'true' : 'false');
            hdrBtn.innerHTML = manualDiceMode ? `🎲 Real Dice` : `💻 Digital`;
        }
        const fabBtn = document.getElementById('rpg-fab-dicemode-btn');
        if (fabBtn) {
            fabBtn.setAttribute('aria-pressed', manualDiceMode ? 'true' : 'false');
            fabBtn.textContent = manualDiceMode ? '🎲 Mode: Real Dice' : '💻 Mode: Digital';
        }
        const trayBtn = document.getElementById('rpg-tray-dicemode-btn');
        if (trayBtn) {
            trayBtn.setAttribute('aria-pressed', manualDiceMode ? 'true' : 'false');
            trayBtn.textContent = manualDiceMode ? '🎲 Real Dice ON' : '💻 Digital';
        }
        const vitals = parseCurrentVitalsFromDom();
        if (vitals && vitals.cur <= 0) {
            renderDeathSavesBox(vitals.cur);
        }
    }

    function setManualDiceMode(enabled, silent = false) {
        manualDiceMode = Boolean(enabled);
        try {
            localStorage.setItem(getDiceModeStorageKey(), manualDiceMode ? 'manual' : 'digital');
        } catch (e) {}
        syncDiceModeUI();
        if (!silent && adapter && adapter.log) {
            if (manualDiceMode) {
                adapter.log(`🎲 <strong>Real Dice Mode ENABLED!</strong> Clicking weapons, spells, skills, potions &amp; initiative now tracks your slots/ammo automatically and shows exact physical dice guides + Brutal Crit totals — with a <code>💻 Roll</code> fallback whenever you need it.`);
            } else {
                adapter.log(`💻 <strong>Digital Dice Mode ENABLED!</strong> All attacks, spells, checks &amp; potions will roll automatically on screen.`);
            }
        }
    }

    function toggleManualDiceMode() {
        setManualDiceMode(!manualDiceMode, false);
    }

    function runManualDigitalFallback(fn) {
        if (typeof fn !== 'function') return;
        manualDiceBypassDepth++;
        try {
            return fn();
        } finally {
            manualDiceBypassDepth = Math.max(0, manualDiceBypassDepth - 1);
        }
    }

    function registerManualAction(fn) {
        if (typeof fn !== 'function') return 0;
        const id = ++manualActionSeq;
        manualActionRegistry.set(id, fn);
        if (manualActionRegistry.size > 48) {
            const oldest = manualActionRegistry.keys().next().value;
            if (oldest !== undefined) manualActionRegistry.delete(oldest);
        }
        return id;
    }

    function runManualAction(id, btnEl, ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        const fn = manualActionRegistry.get(Number(id));
        if (typeof fn === 'function') fn(btnEl || null);
        if (typeof syncCombatActionLocks === 'function') syncCombatActionLocks();
        if (!isCapturingExports) syncHeroStateToFirebase(false);
    }

    function parseManualDicePart(expr) {
        const str = String(expr || '').trim();
        const m = str.match(/^(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?$/i);
        if (!m) return { count: 0, sides: 0, flat: 0, max: 0, expr: str };
        const count = Math.max(1, parseInt(m[1], 10) || 1);
        const sides = Math.max(2, parseInt(m[2], 10) || 6);
        const flat = m[4] ? (m[3] === '-' ? -parseInt(m[4], 10) : parseInt(m[4], 10)) : 0;
        return { count, sides, flat, max: count * sides, expr: `${count}d${sides}` };
    }

    function diePillClass(sides) {
        const allowed = [4, 6, 8, 10, 12, 20, 100];
        return allowed.includes(Number(sides)) ? `die-d${Number(sides)}` : 'die-flat';
    }

    function formatDicePillsHtml(diceParts = [], flatMod = 0) {
        const pills = [];
        let extraFlat = 0;
        (diceParts || []).forEach(part => {
            if (!part) return;
            const rawExpr = typeof part === 'string' ? part : part.expr;
            const parsed = parseManualDicePart(rawExpr);
            const subTxt = (typeof part === 'object' && (part.label || part.type)) ? String(part.label || part.type) : '';
            if (parsed.count > 0) {
                extraFlat += parsed.flat;
                pills.push(`<span class="rpg-die-pill ${diePillClass(parsed.sides)}">${esc(parsed.expr)}${subTxt ? ` <span class="rpg-die-sub">${esc(subTxt)}</span>` : ''}</span>`);
            } else if (rawExpr) {
                pills.push(`<span class="rpg-die-pill die-flat">${esc(rawExpr)}</span>`);
            }
        });
        const totalFlat = (parseInt(flatMod, 10) || 0) + extraFlat;
        if (totalFlat !== 0) {
            const sign = totalFlat > 0 ? `+${totalFlat}` : `${totalFlat}`;
            pills.push(`<span class="rpg-die-pill die-flat">${sign}</span>`);
        }
        return pills.join(' <span style="color:#64748b; font-weight:800;">+</span> ');
    }

    function computeBrutalCritGuide(diceParts = [], flatMod = 0) {
        let maxSum = 0;
        let extraFlat = 0;
        const maxBits = [];
        const cleanParts = [];
        (diceParts || []).forEach(part => {
            if (!part) return;
            const rawExpr = typeof part === 'string' ? part : part.expr;
            const parsed = parseManualDicePart(rawExpr);
            const subTxt = (typeof part === 'object' && (part.label || part.type)) ? String(part.label || part.type) : '';
            if (parsed.count > 0) {
                maxSum += parsed.max;
                extraFlat += parsed.flat;
                maxBits.push(`${parsed.max} (${parsed.expr} Max)`);
                cleanParts.push({ expr: parsed.expr, label: subTxt });
            }
        });
        const totalFlat = (parseInt(flatMod, 10) || 0) + extraFlat;
        if (totalFlat !== 0) {
            maxBits.push(`${totalFlat > 0 ? '+' : ''}${totalFlat} Mod`);
        }
        return {
            staticStart: maxSum + totalFlat,
            breakdownStr: maxBits.join(' + '),
            diceToRollHtml: formatDicePillsHtml(cleanParts, 0)
        };
    }

    function detectGearRollHints(label) {
        const advReasons = [];
        const disReasons = [];
        const s = String(label || '').toLowerCase();
        const gb = getGearBonuses();
        if (gb && Array.isArray(gb.skillAdv)) {
            gb.skillAdv.forEach(entry => {
                const lowE = String(entry || '').toLowerCase();
                if (!lowE) return;
                const skillWord = lowE.split(/[\s:(]/)[0];
                if (skillWord && skillWord.length >= 4 && s.includes(skillWord)) {
                    advReasons.push(`Gear Advantage (${entry})`);
                }
            });
        }
        if (gb && gb.stealthDisadv && s.includes('stealth')) {
            disReasons.push('Heavy Armor Stealth Disadvantage');
        }
        return { advReasons, disReasons };
    }

    function publishInitiativeRoll(total, source = 'digital') {
        const val = parseInt(total, 10);
        if (Number.isNaN(val)) return null;
        latestRolledInit = {
            total: val,
            rolledAt: Date.now(),
            source: source === 'manual' ? 'manual' : 'digital'
        };
        syncHeroStateToFirebase(true);
        return latestRolledInit;
    }

    function submitManualInitForm(event, formEl) {
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        if (!formEl) return false;
        const inp = formEl.querySelector('.rpg-manual-num');
        const errEl = formEl.querySelector('.rpg-manual-err');
        const btn = formEl.querySelector('button[type="submit"]');
        const rawVal = inp ? String(inp.value || '').trim() : '';
        const parsed = parseInt(rawVal, 10);
        if (!rawVal || !/^-?\d+$/.test(rawVal) || Number.isNaN(parsed) || parsed < -10 || parsed > 60) {
            if (inp) {
                inp.setAttribute('aria-invalid', 'true');
                inp.focus();
            }
            if (errEl) errEl.textContent = 'Enter your final d20 + mod total (e.g. 14).';
            return false;
        }
        if (inp) inp.removeAttribute('aria-invalid');
        if (errEl) errEl.textContent = '';
        if (btn) {
            btn.disabled = true;
            btn.textContent = `✓ Sent (${parsed})`;
        }
        publishInitiativeRoll(parsed, 'manual');
        if (adapter && adapter.log) {
            adapter.log(`⚡ <strong>Initiative Locked (${parsed})!</strong> Sent live to the DM's Encounter Board${firebaseReady ? ' via Firebase' : ' (local only — offline)'}!`);
        }
        return false;
    }

    function submitManualHealForm(event, formEl, actionId) {
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        if (!formEl) return false;
        const inp = formEl.querySelector('.rpg-manual-num');
        const errEl = formEl.querySelector('.rpg-manual-err');
        const btn = formEl.querySelector('button[type="submit"]');
        const rawVal = inp ? String(inp.value || '').trim() : '';
        const parsed = parseInt(rawVal, 10);
        if (!rawVal || !/^\d+$/.test(rawVal) || Number.isNaN(parsed) || parsed <= 0 || parsed > 500) {
            if (inp) {
                inp.setAttribute('aria-invalid', 'true');
                inp.focus();
            }
            if (errEl) errEl.textContent = 'Enter rolled HP total (1+).';
            return false;
        }
        if (inp) inp.removeAttribute('aria-invalid');
        if (errEl) errEl.textContent = '';
        if (btn) {
            btn.disabled = true;
            btn.textContent = `✓ Applied (+${parsed})`;
        }
        const cb = manualActionRegistry.get(Number(actionId));
        if (typeof cb === 'function') cb(parsed);
        return false;
    }

    function clearManualInputError(inpEl) {
        if (!inpEl) return;
        inpEl.removeAttribute('aria-invalid');
        const errEl = inpEl.closest('form')?.querySelector('.rpg-manual-err');
        if (errEl) errEl.textContent = '';
    }

    function inferAttackKind(explicitKind, label = '') {
        if (explicitKind && ['ranged', 'melee', 'spell', 'weapon', 'any'].includes(explicitKind)) {
            return explicitKind;
        }
        const s = String(label || '').toLowerCase();
        if (/(fire bolt|chaos bolt|guiding bolt|starry wisp|produce flame|moonbeam|archer|spell|scroll|wand|ray of|scorching|witch bolt|eldritch|cantrip)/i.test(s)) {
            return 'spell';
        }
        if (/(lament|mercy|less|revolver|rifle|crossbow|longbow|shortbow|bow\b|sling|pistol|musket|firearm|gun|dart|thrown)/i.test(s)) {
            return 'ranged';
        }
        return 'melee';
    }

    function matchesAttackKind(allowedKinds, actualKind) {
        const list = Array.isArray(allowedKinds) ? allowedKinds : [allowedKinds || 'weapon'];
        if (list.includes('any')) return true;
        if (list.includes(actualKind)) return true;
        if (list.includes('weapon') && (actualKind === 'melee' || actualKind === 'ranged')) return true;
        return false;
    }

    function resolveEligibleFollowups(rawCtx = {}) {
        if (!adapter) return [];
        const appliedIds = Array.isArray(rawCtx.appliedIds) ? rawCtx.appliedIds : [];
        const ctx = {
            phase: rawCtx.phase || 'damage',
            isCrit: Boolean(rawCtx.isCrit),
            isManual: Boolean(rawCtx.isManual),
            label: String(rawCtx.label || ''),
            lastDamageTotal: typeof rawCtx.lastDamageTotal === 'number' ? rawCtx.lastDamageTotal : null,
            attackKind: inferAttackKind(rawCtx.attackKind, rawCtx.label),
            appliedIds,
            mergeManualAddon: typeof rawCtx.mergeManualAddon === 'function' ? rawCtx.mergeManualAddon : null,
            appendDigitalAddon: typeof rawCtx.appendDigitalAddon === 'function' ? rawCtx.appendDigitalAddon : null
        };
        const out = [];

        // 1. Declarative Future-Proof postAttackFollowups rules (Damage Phase by default!)
        const declSource = typeof adapter.postAttackFollowups === 'function'
            ? adapter.postAttackFollowups(ctx)
            : adapter.postAttackFollowups;
        if (Array.isArray(declSource)) {
            declSource.forEach(rule => {
                if (!rule) return;
                if (rule.id && appliedIds.includes(rule.id)) return;
                const phases = Array.isArray(rule.phases) ? rule.phases : ['damage'];
                if (!phases.includes(ctx.phase)) return;
                if (!matchesAttackKind(rule.attackKinds || ['weapon'], ctx.attackKind)) return;
                if (rule.requiresActionSlot && !isTurnActionAvailable(rule.requiresActionSlot)) return;
                if (typeof rule.isAvailable === 'function' && !rule.isAvailable(ctx)) return;
                const labelTxt = typeof rule.label === 'function' ? rule.label(ctx) : String(rule.label || 'Follow-Up');
                const clsTxt = typeof rule.cls === 'function' ? rule.cls(ctx) : String(rule.cls || 'btn-hit');
                const triggerFn = rule.onTrigger || rule.onClick;
                const hasEffect = Boolean(rule.effect);
                if (!hasEffect && typeof triggerFn !== 'function') return;
                out.push({
                    id: rule.id || '',
                    label: labelTxt,
                    cls: clsTxt,
                    onClick: () => {
                        pendingRollFollowup = null;
                        if (typeof rule.spend === 'function') {
                            const ok = rule.spend(ctx);
                            if (ok === false) return;
                        }
                        if (rule.spendActionSlot) spendTurnAction(rule.spendActionSlot);
                        if (hasEffect) {
                            executeDeclarativeAddonEffect(rule, ctx);
                        } else {
                            triggerFn(ctx);
                        }
                    }
                });
            });
        }

        // 2. Backwards-compatible legacy getOnHitAddons hook
        if (typeof adapter.getOnHitAddons === 'function') {
            const legacy = adapter.getOnHitAddons(ctx) || [];
            legacy.forEach(item => {
                if (!item || typeof item.onClick !== 'function') return;
                if (item.id && appliedIds.includes(item.id)) return;
                if (item.requiresActionSlot && !isTurnActionAvailable(item.requiresActionSlot)) return;
                if (item.attackKinds && !matchesAttackKind(item.attackKinds, ctx.attackKind)) return;
                out.push({
                    id: item.id || '',
                    label: item.label,
                    cls: item.cls || 'btn-hit',
                    onClick: () => {
                        pendingRollFollowup = null;
                        if (item.spendActionSlot) spendTurnAction(item.spendActionSlot);
                        item.onClick(ctx);
                    }
                });
            });
        }

        return out;
    }

    function toggleFollowupDrawer(btnEl, ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        if (!btnEl) return;
        const host = btnEl.closest('.rpg-followup-host');
        const drawer = host ? host.querySelector('.rpg-followup-drawer') : null;
        if (!drawer) return;
        const willOpen = drawer.hasAttribute('hidden');
        if (willOpen) drawer.removeAttribute('hidden');
        else drawer.setAttribute('hidden', '');
        btnEl.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    }

    function buildFollowupPillAndDrawer(items, ctx = {}) {
        if (!Array.isArray(items) || items.length === 0) {
            return { pillHtml: '', drawerHtml: '' };
        }
        // Smart 1-vs-Many: 1 legal follow-up renders as a direct 1-click pill (zero extra dropdown click!)
        if (items.length === 1) {
            const spec = items[0];
            const aid = registerManualAction(spec.onClick);
            const critCls = ctx.isCrit ? ' is-crit' : '';
            const pillHtml = `<button type="button" class="rpg-followup-pill is-direct${critCls}" onclick="COS_RPG.runManualAction(${aid}, this, event)">${esc(spec.label)}</button>`;
            return { pillHtml, drawerHtml: '' };
        }
        const customBase = (adapter && typeof adapter.followupPillLabel === 'string' && adapter.followupPillLabel.trim())
            ? adapter.followupPillLabel.trim()
            : '+ Add-On';
        const pillHtml = `<button type="button" class="rpg-followup-pill ${ctx.isCrit ? 'is-crit' : ''}" aria-expanded="false" onclick="COS_RPG.toggleFollowupDrawer(this, event)">${esc(customBase)} (${items.length}) <span class="rpg-followup-caret" aria-hidden="true">▾</span></button>`;
        const btnsHtml = items.map(spec => {
            const aid = registerManualAction(spec.onClick);
            const cls = spec.cls ? `rpg-manual-btn ${spec.cls}` : 'rpg-manual-btn';
            return `<button type="button" class="${cls}" onclick="COS_RPG.runManualAction(${aid}, this, event)">${esc(spec.label)}</button>`;
        }).join('');
        const drawerHtml = `<div class="rpg-followup-drawer" hidden><span class="rpg-followup-drawer-lbl">On Hit:</span>${btnsHtml}</div>`;
        return { pillHtml, drawerHtml };
    }

    function buildManualButtonsHtml(btnSpecs = [], followupPack = null) {
        const items = (btnSpecs || []).filter(Boolean).map(spec => {
            const aid = registerManualAction(spec.onClick);
            const cls = spec.cls ? `rpg-manual-btn ${spec.cls}` : 'rpg-manual-btn';
            return `<button type="button" class="${cls}" onclick="COS_RPG.runManualAction(${aid}, this, event)">${esc(spec.label)}</button>`;
        });
        const pillHtml = (followupPack && followupPack.pillHtml) ? followupPack.pillHtml : '';
        const drawerHtml = (followupPack && followupPack.drawerHtml) ? followupPack.drawerHtml : '';
        if (!items.length && !pillHtml) return '';
        // Place escape-hatch (Roll) at the far right, with Follow-Up pill cleanly inline!
        const escapeIdx = items.findIndex(h => h.includes('btn-escape'));
        if (pillHtml) {
            if (escapeIdx >= 0) items.splice(escapeIdx, 0, pillHtml);
            else items.push(pillHtml);
        }
        return `<div class="rpg-manual-actions">${items.join('')}</div>${drawerHtml}`;
    }

    function logManualD20(opts = {}) {
        const label = String(opts.label || 'd20 Roll');
        const mod = parseInt(opts.mod, 10) || 0;
        const mode = opts.mode || (typeof window.rollMode === 'string' ? window.rollMode : 'norm');
        const gearHints = detectGearRollHints(label);
        const advList = [...(opts.advReasons || []), ...gearHints.advReasons];
        const disList = [...(opts.disReasons || []), ...gearHints.disReasons];
        if (mode === 'adv' && !advList.some(x => /adv/i.test(x))) advList.unshift('Advantage Active (Roll 2d20, keep HIGHER)');
        if (mode === 'dis' && !disList.some(x => /dis/i.test(x))) disList.unshift('Disadvantage Active (Roll 2d20, keep LOWER)');

        const isAdv = advList.length > 0 && disList.length === 0;
        const isDis = disList.length > 0 && advList.length === 0;
        const dieExpr = (isAdv || isDis) ? '2d20' : '1d20';
        const dieSub = isAdv ? 'keep HIGH' : (isDis ? 'keep LOW' : '');

        // Absorb fresh pendingRollFollowup from sheet attacks so Hit & Brutal Crit live inline on the guide card!
        let capturedFollowup = null;
        if (!opts.suppressPendingFollowup && pendingRollFollowup && (Date.now() - pendingRollFollowup.ts < 500)) {
            capturedFollowup = pendingRollFollowup;
            pendingRollFollowup = null;
        }

        const cues = [];
        advList.forEach(r => cues.push(`<span class="rpg-manual-cue is-adv">▲ ${esc(r)}</span>`));
        disList.forEach(r => cues.push(`<span class="rpg-manual-cue is-dis">▼ ${esc(r)}</span>`));
        if (advList.length > 0 && disList.length > 0) {
            cues.push(`<span class="rpg-manual-cue">Adv &amp; Dis Cancel ➔ Roll 1d20 Normal</span>`);
        }
        if (opts.extraCues && opts.extraCues.length) {
            opts.extraCues.forEach(c => cues.push(`<span class="rpg-manual-cue ${esc(c.cls || '')}">${esc(c.text)}</span>`));
        }

        const actionBtns = [];
        const hitFn = opts.onHit || (capturedFollowup && capturedFollowup.onDamage);
        const critFn = opts.onCrit || (capturedFollowup && capturedFollowup.onCrit);
        if (typeof hitFn === 'function') {
            actionBtns.push({
                label: opts.hitLabel || 'Hit',
                cls: 'btn-hit',
                onClick: hitFn
            });
        }
        if (typeof critFn === 'function') {
            actionBtns.push({
                label: opts.critLabel || 'Nat 20 Crit',
                cls: 'btn-crit',
                onClick: critFn
            });
        }
        if (typeof opts.onGraze === 'function') {
            actionBtns.push({
                label: opts.grazeLabel || 'Graze (Miss)',
                onClick: opts.onGraze
            });
        }
        (opts.extraButtons || []).forEach(b => actionBtns.push(b));
        if (typeof opts.onDigitalRoll === 'function') {
            actionBtns.push({
                label: '💻 Roll',
                cls: 'btn-escape',
                onClick: () => {
                    if (capturedFollowup) setRollFollowup(capturedFollowup);
                    opts.onDigitalRoll();
                }
            });
        }

        const initFormHtml = opts.isInitiative
            ? `<form class="rpg-manual-inline-form" onsubmit="return COS_RPG.submitManualInitForm(event, this)">
                <label class="rpg-manual-inline-lbl">Final Init Total:</label>
                <input type="text" inputmode="numeric" pattern="-?\\d+" enterkeyhint="done" class="rpg-manual-num" placeholder="e.g. ${10 + mod}" aria-label="Rolled Initiative Total" oninput="COS_RPG.clearManualInputError(this)">
                <button type="submit" class="rpg-manual-submit-btn is-init">Send to DM Board</button>
                <span class="rpg-manual-err" aria-live="polite"></span>
            </form>`
            : '';

        const pillsHtml = formatDicePillsHtml([{ expr: dieExpr, label: dieSub }], mod);
        const cardTone = opts.isInitiative ? 'tone-init' : '';
        const badgeTxt = opts.isInitiative ? 'INITIATIVE' : 'REAL DICE';
        const html = `
            <div class="rpg-manual-card ${cardTone}">
                <div class="rpg-manual-head">
                    <span class="rpg-manual-title">${esc(label)}</span>
                    <span class="rpg-manual-badge">${badgeTxt}</span>
                </div>
                <div class="rpg-manual-tray-row">
                    <span class="rpg-manual-tray-lbl">Roll:</span>
                    ${pillsHtml}
                </div>
                ${cues.length ? `<div class="rpg-manual-hints">${cues.join('')}</div>` : ''}
                ${opts.notes ? `<div class="rpg-manual-notes">${esc(opts.notes)}</div>` : ''}
                ${initFormHtml}
                ${buildManualButtonsHtml(actionBtns)}
            </div>
        `;
        if (adapter && adapter.log) adapter.log(html);
    }

    let pendingDamageAddons = null;
    let activeDigitalDamageState = null;

    function setLastDamageContext(ctx) {
        if (ctx) pendingRollFollowup = null;
        pendingDamageAddons = ctx ? { ...ctx, ts: Date.now() } : null;
    }

    function resolveRuleVal(val, ctx) {
        return typeof val === 'function' ? val(ctx) : val;
    }

    function rollDicePartsSummary(diceParts = [], flatMod = 0, shouldCrit = false) {
        let total = parseInt(flatMod, 10) || 0;
        const chunks = [];
        (diceParts || []).forEach(part => {
            if (!part) return;
            const rawExpr = typeof part === 'string' ? part : part.expr;
            const parsed = parseManualDicePart(rawExpr);
            if (!parsed) return;
            if (parsed.isFlat) {
                total += parsed.flat;
                chunks.push(`${parsed.flat >= 0 ? '+' : ''}${parsed.flat}`);
            } else {
                const arr = [];
                let sum = 0;
                for (let i = 0; i < parsed.count; i++) {
                    const r = Math.floor(Math.random() * parsed.sides) + 1;
                    arr.push(r);
                    sum += r;
                }
                total += (shouldCrit ? parsed.max : 0) + sum + parsed.flat;
                const flatBit = parsed.flat > 0 ? `+${parsed.flat}` : (parsed.flat < 0 ? `${parsed.flat}` : '');
                if (shouldCrit) {
                    chunks.push(`Max(<strong>${parsed.max}</strong>) + ${esc(parsed.expr)}[<strong>${arr.join('+')}</strong>]${flatBit}`);
                } else {
                    chunks.push(`${esc(parsed.expr)}[<strong>${arr.join('+')}</strong>]${flatBit}`);
                }
            }
        });
        if (flatMod > 0) chunks.push(`+${flatMod}`);
        else if (flatMod < 0) chunks.push(`${flatMod}`);
        return { total, formulaHtml: chunks.join(' + ') };
    }

    function executeDeclarativeAddonEffect(rule, ctx = {}) {
        const eff = resolveRuleVal(rule.effect, ctx);
        if (!eff || typeof eff !== 'object') return;
        const id = rule.id || eff.id || '';
        const name = String(resolveRuleVal(eff.name, ctx) || 'Bonus Effect');
        const badge = resolveRuleVal(eff.badge, ctx) ? String(resolveRuleVal(eff.badge, ctx)) : '';
        const saveText = resolveRuleVal(eff.saveText, ctx) ? String(resolveRuleVal(eff.saveText, ctx)) : '';
        const dmgType = resolveRuleVal(eff.dmgType, ctx) ? String(resolveRuleVal(eff.dmgType, ctx)) : '';
        const note = resolveRuleVal(eff.note, ctx) ? String(resolveRuleVal(eff.note, ctx)) : '';
        const cueText = resolveRuleVal(eff.cueText, ctx) ? String(resolveRuleVal(eff.cueText, ctx)) : '';
        const halfOnSave = Boolean(resolveRuleVal(eff.halfOnSave, ctx));
        const aoe = Boolean(resolveRuleVal(eff.aoe, ctx));
        const separateTarget = Boolean(resolveRuleVal(eff.separateTarget, ctx));
        const explicitCrit = resolveRuleVal(eff.critMultiplies, ctx);

        // Smart Auto-Classification: Save-for-damage / AoE / secondary-target effects render as a dedicated 'separate' row;
        // direct on-hit attack riders (Smite, Menacing, Sneak Attack) merge straight into 'direct' damage!
        let kind = resolveRuleVal(eff.kind, ctx);
        if (kind !== 'direct' && kind !== 'separate') {
            const isSeparateSaveOrAoe = Boolean(
                aoe
                || separateTarget
                || explicitCrit === false
                || (saveText && halfOnSave)
            );
            kind = isSeparateSaveOrAoe ? 'separate' : 'direct';
        }
        const critMultiplies = explicitCrit !== undefined ? Boolean(explicitCrit) : (kind === 'direct');

        const rawParts = resolveRuleVal(eff.diceParts, ctx);
        const rawDice = resolveRuleVal(eff.dice || eff.diceExpr, ctx);
        const flatMod = parseInt(resolveRuleVal(eff.flatMod, ctx), 10) || 0;
        let diceParts = [];
        if (Array.isArray(rawParts)) {
            diceParts = rawParts.map(p => (typeof p === 'string' ? { expr: p, type: dmgType || name } : { ...p }));
        } else if (rawDice) {
            diceParts = [{ expr: String(rawDice), type: dmgType || name }];
        }

        if (ctx.isManual && typeof ctx.mergeManualAddon === 'function') {
            if (kind === 'separate') {
                ctx.mergeManualAddon({
                    id,
                    separateRow: {
                        id,
                        title: name,
                        badge,
                        saveText,
                        halfOnSave,
                        critMultiplies,
                        diceParts,
                        flatMod,
                        dmgType,
                        note
                    }
                });
            } else {
                const resolvedCue = cueText
                    ? { text: cueText, cls: eff.cueCls || 'is-save' }
                    : (saveText ? { text: `${name}: Tell DM — ${saveText}`, cls: eff.cueCls || 'is-save' } : null);
                ctx.mergeManualAddon({
                    id,
                    diceParts,
                    flatDelta: flatMod,
                    cue: resolvedCue,
                    note
                });
            }
            return;
        }

        const shouldCrit = Boolean(ctx.isCrit && critMultiplies);
        const rolled = rollDicePartsSummary(diceParts, flatMod, shouldCrit);
        if (!ctx.isManual && typeof ctx.appendDigitalAddon === 'function') {
            ctx.appendDigitalAddon({
                id,
                kind,
                name: shouldCrit ? `Crit ${name}` : name,
                badge,
                formulaHtml: rolled.formulaHtml,
                bonusDmg: rolled.total,
                dmgType,
                saveText,
                halfOnSave,
                noteHtml: note ? esc(note) : ''
            });
            return;
        }

        // Graceful standalone fallback if somehow triggered without an active Damage card
        if (adapter && adapter.log) {
            const dmgLbl = dmgType ? ` ${esc(dmgType)}` : '';
            const savePart = saveText ? ` (${esc(saveText)}${halfOnSave ? ', half on save' : ''})` : '';
            adapter.log(`<strong>${esc(name)}${savePart}:</strong> ${rolled.formulaHtml} = <strong style="color:#f87171;">${rolled.total}${dmgLbl} Damage</strong>${note ? ` <small style="color:#cbd5e1;">(${esc(note)})</small>` : ''}`);
        }
    }

    function appendDigitalDamageAddonToHud(addon) {
        const st = activeDigitalDamageState;
        if (!st || !st.bodyEl || !addon) return false;
        if (addon.id && st.appliedIds.includes(addon.id)) return false;
        if (addon.id) st.appliedIds.push(addon.id);
        const bonusVal = typeof addon.bonusDmg === 'number' ? addon.bonusDmg : 0;
        const isSeparate = addon.kind === 'separate';

        const line = document.createElement('div');
        line.className = isSeparate ? 'rpg-dmg-addon-line is-separate' : 'rpg-dmg-addon-line';
        const badgePart = addon.badge ? `<span class="rpg-dmg-save-chip">${esc(addon.badge)}</span>` : '';
        const saveChip = addon.saveText ? `<span class="rpg-dmg-save-chip is-save">${esc(addon.saveText)}${addon.halfOnSave ? ' • Half' : ''}</span>` : '';
        const formulaPart = addon.formulaHtml ? ` <span class="rpg-dmg-addon-formula">${addon.formulaHtml}</span>` : '';
        const dmgTypeStr = addon.dmgType ? ` ${esc(addon.dmgType)}` : '';

        if (isSeparate) {
            const savedVal = addon.halfOnSave ? Math.floor(bonusVal / 2) : 0;
            const halfTag = addon.halfOnSave && bonusVal > 0 ? ` <span class="rpg-dmg-addon-formula">(${savedVal} on save)</span>` : '';
            const valPart = bonusVal > 0 ? ` <strong class="rpg-dmg-addon-bonus is-sep">${bonusVal}${dmgTypeStr}</strong>${halfTag}` : '';
            let targetLine = '';
            if (bonusVal > 0 && typeof st.runningTotal === 'number') {
                const failTotal = st.runningTotal + bonusVal;
                const saveTotal = st.runningTotal + savedVal;
                targetLine = `<div class="rpg-dmg-sep-targets">Primary Target Total: <strong class="rpg-dmg-grand-total">${failTotal}</strong> <span>(failed save)</span> / <strong class="rpg-dmg-grand-total is-saved">${saveTotal}</strong> <span>(${addon.halfOnSave ? 'saved = half' : 'saved = 0'})</span></div>`;
            }
            const notePart = addon.noteHtml ? `<div class="rpg-dmg-addon-note">${addon.noteHtml}</div>` : '';
            line.innerHTML = `<div class="rpg-dmg-addon-main"><span class="rpg-dmg-addon-name">+ ${esc(addon.name || 'Secondary Effect')}</span>${badgePart}${saveChip}${formulaPart}${valPart}</div>${targetLine}${notePart}`;
        } else {
            st.runningTotal += bonusVal;
            const bonusPart = bonusVal > 0 ? ` <strong class="rpg-dmg-addon-bonus">+${bonusVal}${dmgTypeStr}</strong>` : '';
            const totalPart = bonusVal > 0 ? ` <span class="rpg-dmg-addon-arrow">➔</span> <strong class="rpg-dmg-grand-total">${st.runningTotal} Total Damage</strong>` : '';
            const notePart = addon.noteHtml ? `<div class="rpg-dmg-addon-note">${addon.noteHtml}</div>` : '';
            line.innerHTML = `<div class="rpg-dmg-addon-main"><span class="rpg-dmg-addon-name">+ ${esc(addon.name || 'Add-On')}</span>${badgePart}${saveChip}${formulaPart}${bonusPart}${totalPart}</div>${notePart}`;
        }

        if (st.wrapEl && st.wrapEl.parentNode === st.bodyEl) {
            st.bodyEl.insertBefore(line, st.wrapEl);
        } else {
            st.bodyEl.appendChild(line);
        }

        // Mirror appended add-on line into static #roll-res console when present so both trays stay in sync
        const rollResEl = document.getElementById('roll-res');
        if (rollResEl && rollResEl !== st.bodyEl) {
            const mirrorLine = document.createElement('div');
            mirrorLine.className = line.className;
            mirrorLine.innerHTML = line.innerHTML;
            rollResEl.appendChild(mirrorLine);
        }

        // Re-evaluate remaining eligible follow-ups on this Damage result
        if (st.wrapEl) {
            const nextEligible = resolveEligibleFollowups({
                phase: 'damage',
                isCrit: st.isCrit,
                lastDamageTotal: st.runningTotal,
                label: st.label,
                attackKind: st.attackKind,
                isManual: false,
                appliedIds: st.appliedIds,
                appendDigitalAddon: appendDigitalDamageAddonToHud
            });
            const pack = buildFollowupPillAndDrawer(nextEligible, { isCrit: st.isCrit });
            if (pack.pillHtml) {
                st.wrapEl.innerHTML = pack.pillHtml + pack.drawerHtml;
            } else {
                st.wrapEl.remove();
                st.wrapEl = null;
            }
        }
        return true;
    }

    function rollDigitalDamageFromManualSpec(opts = {}, forceCrit = false) {
        const label = String(opts.label || 'Damage');
        const diceParts = Array.isArray(opts.diceParts) ? opts.diceParts : [];
        const flatMod = parseInt(opts.flatMod, 10) || 0;
        const dmgType = String(opts.dmgType || '').trim();
        const isCrit = Boolean(forceCrit);
        const isSavage = Boolean(opts.isSavage);

        let total = flatMod;
        let extraFlatSum = 0;
        const chunks = [];

        diceParts.forEach((part, idx) => {
            if (!part) return;
            const rawExpr = typeof part === 'string' ? part : part.expr;
            const parsed = parseManualDicePart(rawExpr);
            const subLbl = (typeof part === 'object' && (part.label || part.type)) ? String(part.label || part.type) : '';
            if (parsed.count > 0) {
                extraFlatSum += parsed.flat;
                const rollSet = () => {
                    const arr = [];
                    let s = 0;
                    for (let i = 0; i < parsed.count; i++) {
                        const r = Math.floor(Math.random() * parsed.sides) + 1;
                        arr.push(r);
                        s += r;
                    }
                    return { arr, sum: s };
                };
                let rolled = rollSet();
                let savageTag = '';
                if (isSavage && idx === 0) {
                    const set2 = rollSet();
                    if (set2.sum > rolled.sum) {
                        savageTag = ` <em>(Savage: [${rolled.arr.join('+')}] vs <strong>[${set2.arr.join('+')}]</strong>)</em>`;
                        rolled = set2;
                    } else {
                        savageTag = ` <em>(Savage: <strong>[${rolled.arr.join('+')}]</strong> vs [${set2.arr.join('+')}])</em>`;
                    }
                }
                total += (isCrit ? parsed.max : 0) + rolled.sum + parsed.flat;
                const typeHint = (subLbl && subLbl.toLowerCase() !== dmgType.toLowerCase()) ? ` ${esc(subLbl)}` : '';
                const flatInline = parsed.flat > 0 ? `+${parsed.flat}` : (parsed.flat < 0 ? `${parsed.flat}` : '');
                if (isCrit) {
                    chunks.push(`<span style="color:#fde68a;">Max(${parsed.max})</span> + ${esc(parsed.expr)}[<strong>${rolled.arr.join('+')}</strong>]${savageTag}${flatInline}${typeHint}`);
                } else {
                    chunks.push(`${esc(parsed.expr)}[<strong>${rolled.arr.join('+')}</strong>]${savageTag}${flatInline}${typeHint}`);
                }
            }
        });

        const modStr = flatMod > 0 ? ` + ${flatMod}` : (flatMod < 0 ? ` - ${Math.abs(flatMod)}` : '');
        const cueBits = (opts.extraCues || []).map(c => c && c.text ? `<span style="color:#fde68a; font-weight:700;">${esc(c.text)}</span>` : '').filter(Boolean);
        const noteBits = [];
        if (opts.notes) noteBits.push(esc(opts.notes));
        if (opts.htmlNote) noteBits.push(opts.htmlNote);
        const detailTail = (cueBits.length || noteBits.length)
            ? `<br><small style="color:#cbd5e1;">${[...cueBits, ...noteBits].join(' • ')}</small>`
            : '';

        if (opts.allowOnHitAddons !== false) {
            setLastDamageContext({
                total,
                isCrit,
                label,
                attackKind: opts.attackKind || inferAttackKind(null, label),
                appliedIds: Array.isArray(opts.appliedAddonIds) ? [...opts.appliedAddonIds] : [],
                allowOnHitAddons: true
            });
        }

        const header = isCrit
            ? `<strong style="color:#facc15;">NAT 20 BRUTAL CRIT — ${esc(label)}:</strong>`
            : `<strong>${esc(label)}:</strong>`;
        const dmgSuffix = dmgType ? ` ${esc(dmgType)}` : '';
        const msg = `${header} ${chunks.join(' + ')}${modStr} = <span style="font-size:1.15rem; color:#f87171; font-weight:900;">${total}${dmgSuffix} Damage</span>!${detailTail}`;
        if (adapter && adapter.log) adapter.log(msg);
        if (Array.isArray(opts.separateRows) && opts.separateRows.length) {
            opts.separateRows.forEach(row => {
                if (!row) return;
                const rowCrit = Boolean(isCrit && row.critMultiplies);
                const rSum = rollDicePartsSummary(row.diceParts || [], row.flatMod || 0, rowCrit);
                appendDigitalDamageAddonToHud({
                    id: null,
                    kind: 'separate',
                    name: rowCrit ? `Crit ${row.title || 'Bonus Effect'}` : (row.title || 'Bonus Effect'),
                    badge: row.badge || '',
                    formulaHtml: rSum.formulaHtml,
                    bonusDmg: rSum.total,
                    dmgType: row.dmgType || '',
                    saveText: row.saveText || '',
                    halfOnSave: Boolean(row.halfOnSave),
                    noteHtml: row.note ? esc(row.note) : ''
                });
            });
        }
        return total;
    }

    function logManualDamage(opts = {}) {
        pendingRollFollowup = null;
        const spec = {
            ...opts,
            diceParts: Array.isArray(opts.diceParts) ? opts.diceParts.map(p => (typeof p === 'object' && p ? { ...p } : p)) : [],
            separateRows: Array.isArray(opts.separateRows) ? opts.separateRows.map(r => (r ? { ...r, diceParts: Array.isArray(r.diceParts) ? r.diceParts.map(p => (typeof p === 'object' && p ? { ...p } : p)) : [] } : r)).filter(Boolean) : [],
            extraCues: Array.isArray(opts.extraCues) ? opts.extraCues.map(c => (typeof c === 'object' && c ? { ...c } : c)) : [],
            appliedAddonIds: Array.isArray(opts.appliedAddonIds) ? [...opts.appliedAddonIds] : []
        };
        const label = String(spec.label || 'Damage');
        const diceParts = spec.diceParts;
        const flatMod = parseInt(spec.flatMod, 10) || 0;
        const dmgType = String(spec.dmgType || '').trim();
        const isCrit = Boolean(spec.isCrit);
        const isSavage = Boolean(spec.isSavage);

        let trayHtml = '';
        if (isCrit) {
            const crit = computeBrutalCritGuide(diceParts, flatMod);
            trayHtml = `
                <div class="rpg-manual-tray-row">
                    <span class="rpg-manual-tray-lbl">Brutal Crit:</span>
                    <span class="rpg-die-pill die-static">Start at ${crit.staticStart}</span>
                    <span style="color:#fde68a; font-weight:800;">+ Roll</span>
                    ${crit.diceToRollHtml}
                </div>
                <div class="rpg-manual-notes" style="color:#fde68a;"><strong>Auto-Base (${crit.staticStart}):</strong> ${esc(crit.breakdownStr)} — roll the physical dice above and add.</div>
            `;
        } else {
            trayHtml = `
                <div class="rpg-manual-tray-row">
                    <span class="rpg-manual-tray-lbl">Grab &amp; Roll:</span>
                    ${formatDicePillsHtml(diceParts, flatMod)}
                    ${dmgType ? `<span style="color:#fca5a5; font-weight:800; font-size:0.78rem; margin-inline-start:3px;">${esc(dmgType)}</span>` : ''}
                </div>
            `;
        }

        const separateRowsHtml = spec.separateRows.map(row => {
            const rParts = Array.isArray(row.diceParts) ? row.diceParts : [];
            const rFlat = parseInt(row.flatMod, 10) || 0;
            const rCrit = Boolean(isCrit && row.critMultiplies);
            let rDiceHtml = '';
            if (rCrit && rParts.length) {
                const rc = computeBrutalCritGuide(rParts, rFlat);
                rDiceHtml = `<span class="rpg-die-pill die-static">Start at ${rc.staticStart}</span> <span style="color:#fde68a; font-weight:800;">+ Roll</span> ${rc.diceToRollHtml}`;
            } else {
                rDiceHtml = formatDicePillsHtml(rParts, rFlat);
            }
            const badges = [];
            if (row.badge) badges.push(`<span class="rpg-sep-badge">${esc(row.badge)}</span>`);
            if (row.saveText) badges.push(`<span class="rpg-sep-badge is-save">${esc(row.saveText)}${row.halfOnSave ? ' • Half' : ''}</span>`);
            if (isCrit && !row.critMultiplies) badges.push(`<span class="rpg-sep-badge is-nocrit">No Crit</span>`);
            return `
                <div class="rpg-manual-tray-row is-separate">
                    <div class="rpg-sep-row-head">
                        <span class="rpg-sep-row-title">+ ${esc(row.title || 'Secondary Effect')}</span>
                        ${badges.join('')}
                    </div>
                    <div class="rpg-sep-row-dice">
                        <span class="rpg-manual-tray-lbl">Also Roll:</span>
                        ${rDiceHtml}
                        ${row.dmgType ? `<span style="color:#fb923c; font-weight:800; font-size:0.78rem; margin-inline-start:3px;">${esc(row.dmgType)}</span>` : ''}
                    </div>
                    ${row.note ? `<div class="rpg-sep-row-note">${esc(row.note)}</div>` : ''}
                </div>
            `;
        }).join('');

        const cues = [];
        if (isSavage) {
            cues.push(`<span class="rpg-manual-cue is-savage">Savage Attacker: Roll weapon dice twice &amp; keep higher</span>`);
        }
        spec.extraCues.forEach(c => cues.push(`<span class="rpg-manual-cue ${esc(c.cls || '')}">${esc(c.text)}</span>`));

        const actionBtns = [...(spec.extraButtons || [])];
        if (!isCrit && spec.allowCritSwitch !== false && diceParts.length > 0) {
            actionBtns.push({
                label: 'Brutal Crit',
                cls: 'btn-crit',
                onClick: () => logManualDamage({ ...spec, isCrit: true })
            });
        }

        const mergeManualAddon = (addon = {}) => {
            const nextSpec = {
                ...spec,
                diceParts: [...spec.diceParts],
                separateRows: [...spec.separateRows],
                extraCues: [...spec.extraCues],
                appliedAddonIds: [...spec.appliedAddonIds],
                flatMod: (parseInt(spec.flatMod, 10) || 0) + (parseInt(addon.flatDelta, 10) || 0),
                // Clear legacy single-weapon digital fallbacks so 💻 Roll / Roll Crit rolls the FULL merged dice pool + separate rows!
                onDigitalRoll: null,
                onDigitalCritRoll: null
            };
            if (addon.id && !nextSpec.appliedAddonIds.includes(addon.id)) {
                nextSpec.appliedAddonIds.push(addon.id);
            }
            if (addon.dicePart) nextSpec.diceParts.push(addon.dicePart);
            if (Array.isArray(addon.diceParts)) addon.diceParts.forEach(dp => nextSpec.diceParts.push(dp));
            if (addon.separateRow) nextSpec.separateRows.push(addon.separateRow);
            if (Array.isArray(addon.separateRows)) addon.separateRows.forEach(sr => nextSpec.separateRows.push(sr));
            if (addon.cue) nextSpec.extraCues.push(addon.cue);
            if (addon.note) {
                nextSpec.notes = nextSpec.notes ? `${nextSpec.notes} • ${addon.note}` : addon.note;
            }
            logManualDamage(nextSpec);
        };

        let followupPack = null;
        if (spec.allowOnHitAddons !== false) {
            const eligible = resolveEligibleFollowups({
                phase: 'damage',
                isCrit,
                isManual: true,
                label,
                attackKind: spec.attackKind || inferAttackKind(null, label),
                appliedIds: spec.appliedAddonIds,
                mergeManualAddon
            });
            followupPack = buildFollowupPillAndDrawer(eligible, { isCrit });
        }

        // Universal Crit-Accurate "Roll": when isCrit is true, ALWAYS roll Brutal Crit math on ALL dice (including merged add-ons)!
        const digitalHandler = isCrit
            ? (typeof spec.onDigitalCritRoll === 'function'
                ? () => runManualDigitalFallback(spec.onDigitalCritRoll)
                : (diceParts.length > 0 ? () => runManualDigitalFallback(() => rollDigitalDamageFromManualSpec(spec, true)) : null))
            : (typeof spec.onDigitalRoll === 'function'
                ? () => runManualDigitalFallback(spec.onDigitalRoll)
                : (diceParts.length > 0 ? () => runManualDigitalFallback(() => rollDigitalDamageFromManualSpec(spec, false)) : null));

        if (typeof digitalHandler === 'function') {
            actionBtns.push({
                label: isCrit ? '💻 Roll Crit' : '💻 Roll',
                cls: 'btn-escape',
                onClick: digitalHandler
            });
        }

        const html = `
            <div class="rpg-manual-card rpg-followup-host ${isCrit ? 'tone-crit' : 'tone-dmg'}">
                <div class="rpg-manual-head">
                    <span class="rpg-manual-title">${isCrit ? 'BRUTAL CRIT — ' : ''}${esc(label)}${dmgType && isCrit ? ` (${esc(dmgType)})` : ''}</span>
                    <span class="rpg-manual-badge">${isCrit ? 'NAT 20 CRIT' : 'REAL DICE'}</span>
                </div>
                ${trayHtml}
                ${separateRowsHtml}
                ${cues.length ? `<div class="rpg-manual-hints">${cues.join('')}</div>` : ''}
                ${spec.notes ? `<div class="rpg-manual-notes">${esc(spec.notes)}</div>` : ''}
                ${spec.htmlNote ? `<div class="rpg-manual-notes">${spec.htmlNote}</div>` : ''}
                ${buildManualButtonsHtml(actionBtns, followupPack)}
            </div>
        `;
        if (adapter && adapter.log) adapter.log(html);
    }

    function logManualHeal(opts = {}) {
        const label = String(opts.label || 'Healing');
        const diceParts = Array.isArray(opts.diceParts) ? opts.diceParts : [];
        const flatMod = parseInt(opts.flatMod, 10) || 0;
        const healMode = opts.healMode || false; // false | 'temp' | 'overheal'
        const isTemp = healMode === 'temp';
        const applyLabel = opts.applyLabel || (isTemp ? '🛡️ Apply Temp HP' : (healMode === 'overheal' ? '✨ Apply Overheal' : '💚 Apply Heal'));
        const actionId = registerManualAction((val) => {
            if (typeof opts.onApplyCustom === 'function') {
                opts.onApplyCustom(val);
                return;
            }
            if (!adapter || typeof adapter.healHP !== 'function') return;
            const res = adapter.healHP(val, healMode);
            if (isTemp) {
                const kept = (res && res.keptExisting) ? ` <small style="color:#94a3b8;">(kept higher existing +${res.prevTemp} Temp HP — 5e non-stacking)</small>` : '';
                adapter.log(`🛡️ <strong>${esc(label)} (🎲 Real Dice):</strong> Applied <span style="color:#38bdf8; font-weight:800;">+${val} Temp HP</span>!${kept}`);
            } else if (healMode === 'overheal') {
                adapter.log(`✨ <strong>${esc(label)} (🎲 Real Dice):</strong> Applied <span style="color:#4ade80; font-weight:800;">+${val} Overheal</span>!`);
            } else {
                const capNote = (res && typeof res.healed === 'number' && res.healed < val)
                    ? ` <small style="color:#94a3b8;">(+${res.healed} restored, capped at Max HP)</small>`
                    : '';
                adapter.log(`💚 <strong>${esc(label)} (🎲 Real Dice):</strong> Restored <span style="color:#4ade80; font-weight:800;">+${val} HP</span>${capNote}!`);
            }
        });

        const actionBtns = [...(opts.extraButtons || [])];
        if (typeof opts.onDigitalRoll === 'function') {
            actionBtns.push({
                label: '💻 Roll',
                cls: 'btn-escape',
                onClick: opts.onDigitalRoll
            });
        }

        const html = `
            <div class="rpg-manual-card ${isTemp ? 'tone-temp' : 'tone-heal'}">
                <div class="rpg-manual-head">
                    <span class="rpg-manual-title">${esc(label)}</span>
                    <span class="rpg-manual-badge">REAL DICE</span>
                </div>
                <div class="rpg-manual-tray-row">
                    <span class="rpg-manual-tray-lbl">Roll:</span>
                    ${formatDicePillsHtml(diceParts, flatMod)}
                </div>
                ${opts.notes ? `<div class="rpg-manual-notes">${esc(opts.notes)}</div>` : ''}
                ${opts.extraNote ? `<div class="rpg-manual-notes" style="color:#fde68a;">✨ ${esc(opts.extraNote)}</div>` : ''}
                <form class="rpg-manual-inline-form" onsubmit="return COS_RPG.submitManualHealForm(event, this, ${actionId})">
                    <label class="rpg-manual-inline-lbl">Rolled Total:</label>
                    <input type="text" inputmode="numeric" pattern="\\d+" enterkeyhint="done" class="rpg-manual-num" placeholder="Total" aria-label="Rolled Healing Total" oninput="COS_RPG.clearManualInputError(this)">
                    <button type="submit" class="rpg-manual-submit-btn ${isTemp ? 'is-temp' : ''}">${esc(applyLabel)}</button>
                    <span class="rpg-manual-err" aria-live="polite"></span>
                </form>
                ${buildManualButtonsHtml(actionBtns)}
            </div>
        `;
        if (adapter && adapter.log) adapter.log(html);
    }

    function logManualSpell(opts = {}) {
        const icon = opts.icon || '✨';
        const title = String(opts.title || 'Spell');
        const diceParts = Array.isArray(opts.diceParts) ? opts.diceParts : [];
        const flatMod = parseInt(opts.flatMod, 10) || 0;
        const dmgType = String(opts.dmgType || '').trim();
        const cues = [];
        if (opts.saveText) cues.push(`<span class="rpg-manual-cue is-save">🛡️ ${esc(opts.saveText)}</span>`);
        if (opts.conc) cues.push(`<span class="rpg-manual-cue">⚡ Concentration Active</span>`);
        if (opts.rangeText) cues.push(`<span class="rpg-manual-cue">📏 ${esc(opts.rangeText)}</span>`);
        if (opts.subtitle) cues.push(`<span class="rpg-manual-cue">${esc(opts.subtitle)}</span>`);

        const actionBtns = [...(opts.extraButtons || [])];
        if (typeof opts.onDigitalRoll === 'function') {
            actionBtns.push({
                label: '💻 Roll',
                cls: 'btn-escape',
                onClick: opts.onDigitalRoll
            });
        }

        const html = `
            <div class="rpg-manual-card tone-spell">
                <div class="rpg-manual-head">
                    <span class="rpg-manual-title">${icon ? `${icon} ` : ''}${esc(title)}</span>
                    <span class="rpg-manual-badge">REAL DICE</span>
                </div>
                ${cues.length ? `<div class="rpg-manual-hints">${cues.join('')}</div>` : ''}
                ${diceParts.length ? `<div class="rpg-manual-tray-row"><span class="rpg-manual-tray-lbl">Roll:</span> ${formatDicePillsHtml(diceParts, flatMod)} ${dmgType ? `<span style="color:#fca5a5; font-weight:800; font-size:0.78rem; margin-inline-start:3px;">${esc(dmgType)}</span>` : ''}</div>` : ''}
                ${opts.notes ? `<div class="rpg-manual-notes">${esc(opts.notes)}</div>` : ''}
                ${opts.htmlNote ? `<div class="rpg-manual-notes">${opts.htmlNote}</div>` : ''}
                ${buildManualButtonsHtml(actionBtns)}
            </div>
        `;
        if (adapter && adapter.log) adapter.log(html);
    }

    // 💥 1-CLICK ATTACK ➔ DAMAGE & BRUTAL CRIT ENGINE INSIDE FLOATING ROLL HUD
    function setRollFollowup(spec) {
        if (spec) pendingDamageAddons = null;
        pendingRollFollowup = spec ? { ...spec, ts: Date.now() } : null;
    }

    function triggerRollFollowup(useCrit, ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        const f = pendingRollFollowup;
        pendingRollFollowup = null;
        if (!f) return;
        if (useCrit && typeof f.onCrit === 'function') f.onCrit();
        else if (typeof f.onDamage === 'function') f.onDamage();
    }

    function rollBrutalCrit(opts) {
        const diceCount = Math.max(1, parseInt(opts.diceCount) || 1);
        const sides = Math.max(4, parseInt(opts.sides) || 6);
        const flatMod = parseInt(opts.flatMod) || 0;
        if (isManualDiceMode()) {
            const diceParts = [{ expr: `${diceCount}d${sides}`, type: opts.dmgType || '' }];
            (opts.extras || []).forEach(ex => {
                if (ex && ex.dice) diceParts.push({ expr: ex.dice, type: ex.type || 'Bonus' });
            });
            logManualDamage({
                label: opts.label || 'Attack',
                diceParts,
                flatMod,
                dmgType: opts.dmgType || '',
                attackKind: opts.attackKind || inferAttackKind(null, opts.label || ''),
                isCrit: true,
                isSavage: Boolean(opts.isSavage),
                notes: opts.notes || '',
                allowOnHitAddons: opts.allowOnHitAddons !== false,
                onDigitalCritRoll: () => runManualDigitalFallback(() => rollBrutalCrit(opts))
            });
            return;
        }
        const maxBase = diceCount * sides;
        const rollOneSet = () => {
            const arr = [];
            let sum = 0;
            for (let i = 0; i < diceCount; i++) {
                const r = Math.floor(Math.random() * sides) + 1;
                arr.push(r); sum += r;
            }
            return { arr, sum };
        };
        let rolled = rollOneSet();
        let savageNote = '';
        if (opts.isSavage) {
            const set2 = rollOneSet();
            if (set2.sum > rolled.sum) {
                savageNote = ` <em>(Savage: [${rolled.arr.join('+')}] vs <strong>[${set2.arr.join('+')}]</strong>)</em>`;
                rolled = set2;
            } else {
                savageNote = ` <em>(Savage: <strong>[${rolled.arr.join('+')}]</strong> vs [${set2.arr.join('+')}])</em>`;
            }
        }
        let total = maxBase + rolled.sum + flatMod;
        let extraHtml = '';
        (opts.extras || []).forEach(ex => {
            if (!ex || !ex.dice) return;
            const r = rollDiceExpr(ex.dice);
            total += r.max + r.sum;
            extraHtml += ` + <span style="color:#fde68a;">${r.max}+[${r.rolls.join('+')}] ${esc(ex.type || 'Bonus')}</span>`;
        });
        const modStr = flatMod > 0 ? ` + ${flatMod}` : (flatMod < 0 ? ` - ${Math.abs(flatMod)}` : '');
        const msg = `<strong style="color:#facc15;">BRUTAL CRIT — ${esc(opts.label || 'Attack')}:</strong> Max(<strong>${maxBase}</strong>) + Roll([<strong>${rolled.arr.join('+')}</strong>])${savageNote}${modStr}${extraHtml} = <span style="font-size:1.18rem; color:#f87171; font-weight:900;">${total} ${esc(opts.dmgType || '')} Damage!</span>`;
        if (opts.allowOnHitAddons !== false) {
            setLastDamageContext({
                total,
                isCrit: true,
                label: opts.label || 'Attack',
                attackKind: opts.attackKind || inferAttackKind(null, opts.label || ''),
                allowOnHitAddons: true
            });
        }
        if (adapter && adapter.log) adapter.log(msg);
    }

    function openRulesModal() {
        const m = document.getElementById('rpg-rules-modal');
        if (m && !m.open) m.showModal();
    }

    function openRestModal() {
        const m = document.getElementById('rpg-rest-modal');
        const body = document.getElementById('rpg-rest-body');
        if (!m || !body || !adapter) return;
        const v = parseCurrentVitalsFromDom();
        const shortHeal = Math.max(1, Math.ceil((v.max || 20) * 0.25));
        const hid = adapter.heroId;
        const shortBullets = hid === 'jacomir'
            ? [
                `Restore <strong>+${shortHeal} HP</strong> (25% Max HP, capped at Max)`,
                `Refill all <strong>4/4 Superiority Dice (d8)</strong>`,
                `Recharge <strong>Action Surge</strong> &amp; regain <strong>+1 Second Wind</strong>`,
                `Regain <strong>+1 Help Token</strong> (up to 2/day)`
            ]
            : (hid === 'piper'
                ? [
                    `Restore <strong>+${shortHeal} HP</strong> (25% Max HP, capped at Max)`,
                    `Regain <strong>+1 Help Token</strong> (up to 2/day)`,
                    `Good time to craft Potions or Bandages in <strong>Craft</strong>`
                ]
                : (hid === 'cael'
                    ? [
                        `Restore <strong>+${shortHeal} HP</strong> (25% Max HP, capped at Max)`,
                        `Recharge all <strong>2/2 Starry Form &amp; Wild Shape</strong> uses`,
                        `Regain <strong>+1 Help Token</strong> (up to 2/day)`,
                        `Good time to brew Potions or Bandages in <strong>Craft</strong>`
                    ]
                    : [
                        `Restore <strong>+${shortHeal} HP</strong> (25% Max HP, capped at Max)`,
                        `Top off all <strong>Firearm Chambers</strong> (Lament, Mercy &amp; Less)`,
                        `Regain <strong>+1 Help Token</strong>`
                    ]));
        const longBullets = hid === 'jacomir'
            ? [
                `Restore full <strong>${v.max}/${v.max} HP</strong> &amp; clear Temporary HP`,
                `Restore all <strong>Superiority Dice</strong>, <strong>Second Wind (3/3)</strong> &amp; <strong>Action Surge</strong>`,
                `Restore <strong>Heroic Inspiration</strong>, <strong>Help Tokens (2/2)</strong> &amp; Short Rests`
            ]
            : (hid === 'piper'
                ? [
                    `Restore full <strong>${v.max}/${v.max} HP</strong> &amp; clear Temporary HP`,
                    `Restore all <strong>Spell Slots</strong>, <strong>Sorcery Points (3/3)</strong> &amp; <strong>Tides of Chaos</strong>`,
                    `Restore <strong>Fierna Charm (1/1)</strong>, <strong>Help Tokens (2/2)</strong> &amp; Short Rests`
                ]
                : (hid === 'cael'
                    ? [
                        `Restore full <strong>${v.max}/${v.max} HP</strong> &amp; clear Temporary HP`,
                        `Restore all <strong>Spell Slots</strong>, <strong>Starry Form &amp; Wild Shape (2/2)</strong>`,
                        `Refill <strong>Star Map Guiding Bolts (3/3)</strong> &amp; <strong>Vow of the Night Sky (1/1)</strong>`,
                        `Restore <strong>Help Tokens (2/2)</strong> &amp; Short Rests`
                    ]
                    : [
                        `Restore full <strong>${v.max}/${v.max} HP</strong> &amp; clear Temporary HP`,
                        `Restore all <strong>Spell Slots</strong>, <strong>Hunter's Mark</strong> &amp; <strong>Hunter's Sense (2/2)</strong>`,
                        `Refill all <strong>Ammo Reserves</strong>, <strong>Whispering Grave</strong>, <strong>Inspiration</strong> &amp; <strong>Help (2/2)</strong>`
                    ]));

        body.innerHTML = `
            <div class="rpg-rest-grid">
                <div class="rpg-rest-card">
                    <h3><span>☕ Short Rest</span><span class="pill-badge pill-blue">1 Hour</span></h3>
                    <ul>${shortBullets.map(b => `<li>${b}</li>`).join('')}</ul>
                    <button type="button" class="btn-act btn-act-temp" style="width:100%; min-block-size:34px;" onclick="COS_RPG.closeModal('rpg-rest-modal'); COS_RPG.rechargeItemCharges('short'); if(typeof shortRest==='function'){shortRest();}">☕ Take Short Rest</button>
                </div>
                <div class="rpg-rest-card" style="border-color: rgba(63, 185, 128, 0.32);">
                    <h3><span>⛺ Long Rest</span><span class="pill-badge" style="color:#86efac; border-color:rgba(63,185,128,0.4);">8 Hours</span></h3>
                    <ul>${longBullets.map(b => `<li>${b}</li>`).join('')}</ul>
                    <button type="button" class="btn-act btn-act-heal" style="width:100%; min-block-size:34px;" onclick="COS_RPG.closeModal('rpg-rest-modal'); COS_RPG.rechargeItemCharges('long'); if(typeof longRest==='function'){longRest();}">⛺ Take Long Rest</button>
                </div>
            </div>
        `;
        if (!m.open) m.showModal();
    }

    function mountVideoGameHudWidgets() {
        loadHudState();

        // 1. Mount BG3 Action Economy Toolbar + Pinned Quick-Belt + Right-Column View Tabs + Mobile 5-Tab Navigation
        const leftCol = document.querySelector('.main-layout > div:nth-child(1)');
        const rightCol = document.querySelector('.main-layout > div:nth-child(2)');
        if (rightCol && !document.getElementById('rpg-action-bar-wrap')) {
            const wrap = document.createElement('div');
            wrap.id = 'rpg-action-bar-wrap';
            wrap.className = 'rpg-action-bar-wrap';
            wrap.innerHTML = `
                <div id="rpg-action-bar" class="rpg-action-toolbar" role="toolbar" focusgroup="toolbar wrap" aria-label="Turn Action Economy"></div>
                <div id="rpg-top-quickbelt" class="rpg-top-quickbelt"></div>
            `;
            const tabs = document.createElement('div');
            tabs.id = 'rpg-right-tabs';
            tabs.className = 'rpg-view-tabs';
            tabs.setAttribute('role', 'toolbar');
            tabs.setAttribute('focusgroup', 'toolbar wrap');
            tabs.setAttribute('aria-label', 'Sheet View Filter');
            tabs.innerHTML = `
                <button type="button" class="rpg-view-tab" data-tab="combat" aria-pressed="true" onclick="COS_RPG.setRightColumnTab('combat')">⚔️ Combat &amp; Magic</button>
                <button type="button" class="rpg-view-tab" data-tab="inventory" aria-pressed="false" onclick="COS_RPG.setRightColumnTab('inventory')">🎒 Inventory</button>
                <button type="button" class="rpg-view-tab" data-tab="trade" aria-pressed="false" onclick="COS_RPG.setRightColumnTab('trade')">💬 Trade &amp; Chat <span id="rpg-tab-trade-badge" class="rpg-tab-alert-badge" style="display:none;"></span></button>
                <button type="button" class="rpg-view-tab" data-tab="all" aria-pressed="false" onclick="COS_RPG.setRightColumnTab('all')">📋 All</button>
            `;
            const mobTabs = document.createElement('div');
            mobTabs.id = 'rpg-mobile-tabs';
            mobTabs.className = 'rpg-mobile-tabs';
            mobTabs.setAttribute('role', 'toolbar');
            mobTabs.setAttribute('focusgroup', 'toolbar wrap');
            mobTabs.setAttribute('aria-label', 'Mobile Sheet Sections');
            mobTabs.innerHTML = `
                <button type="button" class="rpg-mobile-tab" data-mob-tab="combat" aria-pressed="true" onclick="COS_RPG.setMobileTab('combat')">
                    <span class="mob-tab-ico" aria-hidden="true">⚔️</span>
                    <span class="mob-tab-lbl">Combat</span>
                </button>
                <button type="button" class="rpg-mobile-tab" data-mob-tab="checks" aria-pressed="false" onclick="COS_RPG.setMobileTab('checks')">
                    <span class="mob-tab-ico" aria-hidden="true">🎯</span>
                    <span class="mob-tab-lbl">Checks</span>
                </button>
                <button type="button" class="rpg-mobile-tab" data-mob-tab="inventory" aria-pressed="false" onclick="COS_RPG.setMobileTab('inventory')">
                    <span class="mob-tab-ico" aria-hidden="true">🎒</span>
                    <span class="mob-tab-lbl">Inventory</span>
                </button>
                <button type="button" class="rpg-mobile-tab" data-mob-tab="trade" aria-pressed="false" onclick="COS_RPG.setMobileTab('trade')">
                    <span class="mob-tab-ico" aria-hidden="true">💬</span>
                    <span class="mob-tab-lbl">Trade &amp; Chat</span>
                    <span id="rpg-mob-trade-badge" class="rpg-tab-alert-badge" style="display:none;"></span>
                </button>
                <button type="button" class="rpg-mobile-tab" data-mob-tab="notes" aria-pressed="false" onclick="COS_RPG.setMobileTab('notes')">
                    <span class="mob-tab-ico" aria-hidden="true">📓</span>
                    <span class="mob-tab-lbl">Notes</span>
                </button>
                <button type="button" class="rpg-mobile-tab" data-mob-tab="all" aria-pressed="false" onclick="COS_RPG.setMobileTab('all')" title="View all sections stacked">
                    <span class="mob-tab-ico" aria-hidden="true">📋</span>
                    <span class="mob-tab-lbl">All</span>
                </button>
            `;
            const mobCombatBelt = document.createElement('div');
            mobCombatBelt.id = 'rpg-mobile-combat-belt';
            mobCombatBelt.className = 'rpg-mobile-combat-belt';
            mobCombatBelt.dataset.mobileCats = 'combat';
            mobCombatBelt.dataset.mobileOrder = '29';

            rightCol.insertBefore(mobCombatBelt, rightCol.firstChild);
            rightCol.insertBefore(mobTabs, rightCol.firstChild);
            rightCol.insertBefore(tabs, rightCol.firstChild);
            rightCol.insertBefore(wrap, rightCol.firstChild);
            installToolbarRovingFallback(tabs);
            installToolbarRovingFallback(mobTabs);
        }

        // 1b. Mount Mobile Ability Scores, Passives & Origin Quick-Launch Card (shown on Mobile Checks & Notes tabs)
        if (leftCol && !document.getElementById('rpg-mobile-dossier-bar')) {
            const dossierBar = document.createElement('div');
            dossierBar.id = 'rpg-mobile-dossier-bar';
            dossierBar.className = 'rpg-mobile-dossier-bar';
            dossierBar.dataset.mobileCats = 'checks notes';
            dossierBar.dataset.mobileOrder = '38';
            dossierBar.innerHTML = `
                <button type="button" class="rpg-mobile-dossier-btn" onclick="if(typeof openSpellDetailsModal==='function') openSpellDetailsModal('backstory_full')">
                    <span class="rpg-mobile-dossier-left">
                        <span class="rpg-mobile-dossier-ico" aria-hidden="true">📜</span>
                        <span class="rpg-mobile-dossier-txt">
                            <strong>6 Ability Scores (STR–CHA), Passives &amp; Origin</strong>
                            <span>Tap to view core attributes, traits, resistances &amp; backstory</span>
                        </span>
                    </span>
                    <span class="rpg-mobile-dossier-arrow" aria-hidden="true">➔</span>
                </button>
            `;
            leftCol.appendChild(dossierBar);
        }

        // 2. Mount Concentration & Quick Status Strip seamlessly inside Unified Vitals Plate (or below buffsBar fallback)
        const vitalsPlate = document.querySelector('.vitals-plate');
        const buffsBar = document.querySelector('.buffs-toggle-bar');
        if ((vitalsPlate || buffsBar) && !document.getElementById('rpg-status-strip')) {
            const strip = document.createElement('div');
            strip.id = 'rpg-status-strip';
            strip.className = 'rpg-status-panel';
            if (vitalsPlate) vitalsPlate.appendChild(strip);
            else buffsBar.insertAdjacentElement('afterend', strip);
        }

        // 3. Mount Standard 5e Death Saves Overlay inside the HP box (hidden unless curHP === 0)
        const hpBox = document.getElementById('hp-bar')?.closest('.hp-ctrl-container, .panel');
        if (hpBox && !document.getElementById('rpg-death-saves-box')) {
            const ds = document.createElement('div');
            ds.id = 'rpg-death-saves-box';
            ds.className = 'rpg-death-saves-box';
            hpBox.appendChild(ds);
        }

        // 4. Mount Skills Quick-Filter Bar inside the 18 Skills panel
        const skillsList = document.querySelector('.stat-row-list');
        if (skillsList && !document.getElementById('rpg-skills-filter-bar')) {
            const fBar = document.createElement('div');
            fBar.id = 'rpg-skills-filter-bar';
            fBar.className = 'rpg-skills-filter-bar';
            fBar.innerHTML = `
                <input type="search" id="rpg-skills-search" class="rpg-skills-search" placeholder="🔍 Filter skills..." aria-label="Filter skills" oninput="COS_RPG.applySkillsFilter()">
                <button type="button" id="rpg-skills-trained-btn" class="rpg-skills-mode-btn" aria-pressed="${hudState.skillsTrainedOnly ? 'true' : 'false'}" onclick="COS_RPG.toggleSkillsTrainedFilter()" title="Toggle showing only proficient / expertise skills">★ Trained</button>
            `;
            skillsList.insertAdjacentElement('beforebegin', fBar);
        }

        // 5. Mount Bottom-Right Video-Game Speed-Dial (Floating Bubbles: Dice, Live Party Toggle, Rules, Portal)
        if (!document.getElementById('rpg-dice-fab-wrap')) {
            const specialDieBtn = adapter.heroId === 'piper'
                ? `<button type="button" class="dice-btn" style="grid-column: span 4; border-color:#7c3aed; color:#fde68a; background:#1e1633;" onclick="triggerWildMagicSurge('Manual d100 Surge Roll')">💥 Wild Surge (d100)</button>`
                : (adapter.heroId === 'jacomir'
                    ? `<button type="button" class="dice-btn" style="grid-column: span 4; border-color:#f59e0b; color:#fde68a; background:#271a0c;" onclick="rollSuperiorityDieRaw()">⚔️ Superiority Die (1d8)</button>`
                    : '');
            const fabWrap = document.createElement('div');
            fabWrap.id = 'rpg-dice-fab-wrap';
            fabWrap.className = 'rpg-dice-fab-wrap';
            fabWrap.innerHTML = `
                <div id="rpg-dice-tray" class="rpg-dice-tray" role="region" aria-label="Quick Dice Roller">
                    <div class="rpg-dice-tray-head">
                        <span>🎲 Quick Dice &amp; Modifiers</span>
                        <span style="display:inline-flex; align-items:center; gap:5px;">
                            <button type="button" id="rpg-tray-dicemode-btn" class="rpg-tray-mode-pill" aria-pressed="${manualDiceMode ? 'true' : 'false'}" onclick="COS_RPG.toggleManualDiceMode()" title="Switch sheet between Digital Rolls and Real Physical Dice Mode">${manualDiceMode ? '🎲 Real Dice ON' : '💻 Digital'}</button>
                            <button type="button" class="btn-act btn-act-pre" style="padding:1px 6px; font-size:0.66rem;" onclick="COS_RPG.toggleDiceTray(false)" aria-label="Close Dice Tray">✕</button>
                        </span>
                    </div>
                    <div class="rpg-dice-tray-grid">
                        <button type="button" class="dice-btn" onclick="rollCustomDie(20)">d20</button>
                        <button type="button" class="dice-btn" onclick="rollCustomDie(12)">d12</button>
                        <button type="button" class="dice-btn" onclick="rollCustomDie(10)">d10</button>
                        <button type="button" class="dice-btn" onclick="rollCustomDie(8)">d8</button>
                        <button type="button" class="dice-btn" onclick="rollCustomDie(6)">d6</button>
                        <button type="button" class="dice-btn" onclick="rollCustomDie(4)">d4</button>
                        <button type="button" class="dice-btn" style="grid-column: span 2;" onclick="rollCustomDie(100)">d100</button>
                        ${specialDieBtn}
                    </div>
                    <div class="rpg-dice-tray-modrow">
                        <div style="display:flex; align-items:center; gap:3px;">
                            <span style="font-size:0.7rem; font-weight:700; color:#94a3b8;">Mod:</span>
                            <input type="number" id="dice-mod" class="hp-input-num" value="0" style="width:40px; height:24px; padding:1px 3px; font-size:0.76rem; text-align:center;">
                            <button type="button" class="btn-act btn-act-pre" style="padding:2px 6px; font-size:0.7rem;" onclick="modDiceMod(-1)">−1</button>
                            <button type="button" class="btn-act btn-act-pre" style="padding:2px 6px; font-size:0.7rem;" onclick="modDiceMod(1)">+1</button>
                            <button type="button" class="btn-act btn-act-pre" style="padding:2px 6px; font-size:0.7rem;" onclick="document.getElementById('dice-mod').value=0">0</button>
                        </div>
                        <div style="display:flex; align-items:center; gap:3px;">
                            <button type="button" class="btn-act btn-act-pre" id="btn-adv" style="padding:3px 7px; font-size:0.7rem;" onclick="toggleAdvantage('adv')">Adv</button>
                            <button type="button" class="btn-act btn-act-pre" id="btn-dis" style="padding:3px 7px; font-size:0.7rem;" onclick="toggleAdvantage('dis')">Dis</button>
                            <button type="button" id="rpg-adv-lock-btn" class="rpg-adv-lock-btn" aria-pressed="${hudState.advLocked ? 'true' : 'false'}" onclick="COS_RPG.toggleAdvLock()" title="${hudState.advLocked ? 'Adv/Dis LOCKED (stays active across rolls) — click to unlock' : 'Adv/Dis auto-resets after 1 roll — click to lock'}">${hudState.advLocked ? '🔒' : '🔓'}</button>
                        </div>
                    </div>
                </div>
                <div id="rpg-theme-tray" class="rpg-theme-tray" role="region" aria-label="Sheet Color Themes">
                    <div class="rpg-dice-tray-head">
                        <span>🎨 Sheet Theme</span>
                        <button type="button" class="btn-act btn-act-pre" style="padding:1px 6px; font-size:0.66rem;" onclick="COS_RPG.toggleThemeTray(false)" aria-label="Close Theme Picker">✕</button>
                    </div>
                    <div id="rpg-theme-list" class="rpg-theme-list">
                        ${THEME_CATALOG.map(t => `
                            <button type="button" class="rpg-theme-option" data-theme-id="${esc(t.id)}" aria-pressed="false" onclick="COS_RPG.setSheetTheme('${esc(t.id)}')">
                                <span class="rpg-theme-opt-left">
                                    <span class="rpg-theme-swatches">${t.swatches.map(c => `<span class="rpg-theme-dot" style="background:${c};"></span>`).join('')}</span>
                                    <span class="rpg-theme-meta">
                                        <span class="rpg-theme-name">${esc(t.name)}</span>
                                        <span class="rpg-theme-desc">${esc(t.desc)}</span>
                                    </span>
                                </span>
                                <span class="rpg-theme-check" aria-hidden="true">✓</span>
                            </button>
                        `).join('')}
                    </div>
                    <button type="button" id="rpg-theme-system-btn" class="rpg-theme-option rpg-theme-system-btn" aria-pressed="false" onclick="COS_RPG.setSheetTheme('system')">
                        <span>🌓 Follow System</span>
                        <span id="rpg-theme-system-mode" class="rpg-theme-desc">Currently Dark</span>
                    </button>
                </div>
                <div id="rpg-format-tray" class="rpg-theme-tray rpg-format-tray" role="region" aria-label="Display Format Switcher">
                    <div class="rpg-dice-tray-head">
                        <span>📱 Display Format</span>
                        <button type="button" class="btn-act btn-act-pre" style="padding:1px 6px; font-size:0.66rem;" onclick="COS_RPG.toggleFormatTray(false)" aria-label="Close Display Format Switcher">✕</button>
                    </div>
                    <div class="rpg-format-pill-bar" role="group" aria-label="Quick Format Switch">
                        ${VIEW_MODE_CATALOG.map(v => `
                            <button type="button" class="rpg-format-seg-btn" data-format-id="${esc(v.id)}" aria-pressed="false" onclick="COS_RPG.setSheetViewMode('${esc(v.id)}')">
                                <span aria-hidden="true">${v.icon}</span>
                                <span>${esc(v.shortLabel)}</span>
                            </button>
                        `).join('')}
                    </div>
                    <div id="rpg-format-list" class="rpg-theme-list">
                        ${VIEW_MODE_CATALOG.map(v => `
                            <button type="button" class="rpg-theme-option rpg-format-option" data-format-id="${esc(v.id)}" aria-pressed="false" onclick="COS_RPG.setSheetViewMode('${esc(v.id)}')">
                                <span class="rpg-theme-opt-left">
                                    <span class="rpg-format-ico" aria-hidden="true">${v.icon}</span>
                                    <span class="rpg-theme-meta">
                                        <span class="rpg-theme-name">${esc(v.name)}</span>
                                        <span class="rpg-theme-desc">${esc(v.desc)}</span>
                                    </span>
                                </span>
                                <span class="rpg-theme-check" aria-hidden="true">✓</span>
                            </button>
                        `).join('')}
                    </div>
                    <div id="rpg-tablet-orient-box" class="rpg-tablet-orient-box" style="display:none;">
                        <div class="rpg-tablet-orient-head">
                            <span>📟 Tablet Orientation</span>
                            <span id="rpg-tablet-orient-live" class="rpg-theme-desc">Active: Portrait Cockpit</span>
                        </div>
                        <div id="rpg-tablet-orient-bar" class="rpg-format-pill-bar" role="group" aria-label="Tablet Orientation Mode">
                            <button type="button" class="rpg-format-seg-btn" data-tab-orient="auto" aria-pressed="true" onclick="COS_RPG.setTabletOrientationPref('auto')" title="Automatically switch between Portrait Cockpit and Landscape 2-Col PC when rotating your tablet">🔄 Auto</button>
                            <button type="button" class="rpg-format-seg-btn" data-tab-orient="portrait" aria-pressed="false" onclick="COS_RPG.setTabletOrientationPref('portrait')" title="Portrait Tablet Bento Cockpit (840px)">📐 Portrait</button>
                            <button type="button" class="rpg-format-seg-btn" data-tab-orient="landscape" aria-pressed="false" onclick="COS_RPG.setTabletOrientationPref('landscape')" title="Landscape Tablet 2-Column PC Dashboard">🖥️ Landscape</button>
                        </div>
                    </div>
                </div>
                <div id="rpg-fab-bubbles" class="rpg-fab-bubbles" role="menu" aria-label="Quick Utility Menu">
                    <a href="index.html" class="rpg-fab-bubble bubble-portal" role="menuitem" title="Back to Campaign Portal">🏰 Portal</a>
                    <button type="button" class="rpg-fab-bubble bubble-reset" role="menuitem" onclick="COS_RPG.toggleFabMenu(false); COS_RPG.resetSheetToOfficialBaseline(false);" title="Undo unsaved changes &amp; restore last ☁️ Sync checkpoint">🔄 Reset</button>
                    <button type="button" class="rpg-fab-bubble bubble-rules" role="menuitem" onclick="COS_RPG.toggleFabMenu(false); COS_RPG.openRulesModal();" title="Open Combat Controls &amp; Table House Rules">❓ Rules</button>
                    <button type="button" id="rpg-fab-format-btn" class="rpg-fab-bubble bubble-format" role="menuitem" onclick="COS_RPG.toggleFormatTray(true)" title="Swap sheet display format between PC (Default), Tablet, and Mobile">🖥️ Format: PC</button>
                    <button type="button" id="rpg-fab-theme-btn" class="rpg-fab-bubble bubble-theme" role="menuitem" onclick="COS_RPG.toggleThemeTray(true)" title="Choose Sheet Color Theme (Obsidian, Midnight, Velvet, Pine Forest, Parchment, System)">🎨 Theme</button>
                    <button type="button" id="rpg-fab-dice-btn" class="rpg-fab-bubble bubble-dice" role="menuitem" onclick="COS_RPG.toggleDiceTray(true)" title="Open Quick Dice Roller &amp; Adv/Dis Modifiers">🎲 Quick Dice</button>
                    <button type="button" id="rpg-fab-dicemode-btn" class="rpg-fab-bubble bubble-dicemode" role="menuitemcheckbox" aria-pressed="${manualDiceMode ? 'true' : 'false'}" onclick="COS_RPG.toggleManualDiceMode()" title="Switch between Digital Rolls and Real Physical Dice Table Mode">${manualDiceMode ? '🎲 Mode: Real Dice' : '💻 Mode: Digital'}</button>
                    <button type="button" id="rpg-fab-trade-btn" class="rpg-fab-bubble bubble-trade" role="menuitem" onclick="COS_RPG.toggleFabMenu(false); COS_RPG.openTradeModal('messages');" title="Open Party Chat, Whispers &amp; Item/Gold Trade">💬 Chat <span id="rpg-fab-trade-badge" class="rpg-badge-count pulse-alert" style="display:none;"></span></button>
                    <button type="button" id="rpg-fab-party-btn" class="rpg-fab-bubble bubble-party" role="menuitemcheckbox" aria-pressed="false" onclick="COS_RPG.togglePartyHud()" title="Toggle Live Teammate HP &amp; Status Row">👥 Live Party</button>
                </div>
                <button type="button" id="rpg-dice-fab-btn" class="rpg-dice-fab" aria-expanded="false" aria-controls="rpg-fab-bubbles" onclick="COS_RPG.toggleFabMenu()" title="Open Quick Menu (Live Party, Chat, Dice Mode, Theme, Format, Rules, Reset &amp; Portal)"><span id="rpg-fab-label">✦ Menu</span> <span id="rpg-fab-alert-dot" class="rpg-fab-dot" style="display:none;"></span></button>
            `;
            document.body.appendChild(fabWrap);
            syncThemeTrayUI();
            syncFormatTrayUI();
            syncDiceModeUI();

            // Light-dismiss floating speed-dial, theme tray, format tray & dice tray on outside click or Escape
            document.addEventListener('click', (e) => {
                const tray = document.getElementById('rpg-dice-tray');
                const themeTray = document.getElementById('rpg-theme-tray');
                const formatTray = document.getElementById('rpg-format-tray');
                const bubbles = document.getElementById('rpg-fab-bubbles');
                const openAny = (tray && tray.classList.contains('is-open')) || (themeTray && themeTray.classList.contains('is-open')) || (formatTray && formatTray.classList.contains('is-open')) || (bubbles && bubbles.classList.contains('is-open'));
                if (!openAny) return;
                if (!fabWrap.contains(e.target)) {
                    toggleDiceTray(false);
                    toggleThemeTray(false);
                    toggleFormatTray(false);
                    toggleFabMenu(false);
                }
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    toggleDiceTray(false);
                    toggleThemeTray(false);
                    toggleFormatTray(false);
                    toggleFabMenu(false);
                }
            });
        }
        syncPartyHudVisibility();
        syncDiceFabBadge();

        renderActionEconomyBar();
        renderStatusStrip();
        setRightColumnTab(hudState.rightTab || 'all');
        applyMobileTabLayout();
        renderHubPanel();
        renderTradeModal();
        renderHeaderBadges();
        applySkillsFilter();
        // Initialize HP baseline silently before first diff so boot doesn't spawn a fake float
        prevTrackedHp = parseCurrentVitalsFromDom();
        handleHpUpdateEffects();
        renderPartyMiniHud();
    }

    function startLiveSheetWatcher() {
        // Wrap updateHPUI so any HP decrease/increase triggers floating deltas, Concentration Check, Death Saves & Firebase sync!
        if (typeof window.updateHPUI === 'function' && !window.__origUpdateHPUI) {
            window.__origUpdateHPUI = window.updateHPUI;
            window.updateHPUI = function () {
                window.__origUpdateHPUI();
                handleHpUpdateEffects();
                if (!isCapturingExports && !isApplyingRemoteHeroState) syncHeroStateToFirebase(true);
            };
        }
        // Wrap logRoll to append 1-click Damage / Brutal Crit follow-up & Auto-Concentration Check banners cleanly!
        if (typeof window.logRoll === 'function' && !window.__origLogRoll) {
            window.__origLogRoll = window.logRoll;
            window.logRoll = function (htmlMsg) {
                activeDigitalDamageState = null;
                window.__origLogRoll(htmlMsg);
                const hudBody = document.getElementById('floating-roll-body');
                if (!hudBody) return;
                if (pendingRollFollowup && (Date.now() - pendingRollFollowup.ts < 350)) {
                    const f = pendingRollFollowup;
                    const isNat20 = /NAT 20|CRITICAL/i.test(String(htmlMsg || ''));
                    const wrap = document.createElement('div');
                    wrap.className = 'rpg-hud-followup-wrap';
                    let btnsHtml = '';
                    if (isNat20 && typeof f.onCrit === 'function') {
                        btnsHtml += `<button type="button" class="rpg-hud-crit-btn" onclick="COS_RPG.triggerRollFollowup(true, event)">${esc(f.critLabel || 'Roll Brutal Crit')}</button>`;
                    } else if (typeof f.onDamage === 'function') {
                        btnsHtml += `<button type="button" class="rpg-hud-followup-btn" onclick="COS_RPG.triggerRollFollowup(false, event)">${esc(f.label || 'Roll Damage')}</button>`;
                    }
                    if (btnsHtml) {
                        wrap.innerHTML = btnsHtml;
                        hudBody.appendChild(wrap);
                    }
                } else if (pendingDamageAddons && (Date.now() - pendingDamageAddons.ts < 350)) {
                    const dCtx = pendingDamageAddons;
                    pendingDamageAddons = null;
                    const appliedIds = Array.isArray(dCtx.appliedIds) ? [...dCtx.appliedIds] : [];
                    const resolvedKind = dCtx.attackKind || inferAttackKind(null, dCtx.label || '');
                    let wrap = null;
                    if (dCtx.allowOnHitAddons !== false) {
                        const eligible = resolveEligibleFollowups({
                            phase: 'damage',
                            isCrit: Boolean(dCtx.isCrit),
                            lastDamageTotal: dCtx.total,
                            label: dCtx.label || '',
                            attackKind: resolvedKind,
                            isManual: false,
                            appliedIds,
                            appendDigitalAddon: appendDigitalDamageAddonToHud
                        });
                        const pack = buildFollowupPillAndDrawer(eligible, { isCrit: Boolean(dCtx.isCrit) });
                        if (pack.pillHtml) {
                            wrap = document.createElement('div');
                            wrap.className = 'rpg-hud-followup-wrap rpg-followup-host';
                            wrap.innerHTML = pack.pillHtml + pack.drawerHtml;
                            hudBody.appendChild(wrap);
                        }
                    }
                    activeDigitalDamageState = {
                        baseTotal: dCtx.total,
                        runningTotal: dCtx.total,
                        isCrit: Boolean(dCtx.isCrit),
                        label: dCtx.label || '',
                        attackKind: resolvedKind,
                        appliedIds,
                        wrapEl: wrap,
                        bodyEl: hudBody
                    };
                }
                if (pendingConcAlert && (Date.now() - pendingConcAlert.ts < 350)) {
                    const info = pendingConcAlert;
                    pendingConcAlert = null;
                    clearTimeout(pendingConcFallbackTimer);
                    const cDiv = document.createElement('div');
                    cDiv.style.width = '100%';
                    cDiv.innerHTML = buildConcAlertHtml(info);
                    hudBody.appendChild(cDiv);
                }
                if (adapter && typeof adapter.onAfterLogRoll === 'function') {
                    adapter.onAfterLogRoll(hudBody, htmlMsg);
                }
            };
            if (adapter && (!adapter.log || adapter.log === window.__origLogRoll)) {
                adapter.log = window.logRoll;
            }
        } else if (typeof window.logRoll === 'function' && adapter && adapter.log === window.__origLogRoll) {
            adapter.log = window.logRoll;
        }
        // Wrap rollD20 & rollCustomDie so unlocked Adv/Dis auto-resets cleanly after 1 d20 roll
        if (typeof window.rollD20 === 'function' && !window.__origRollD20) {
            window.__origRollD20 = window.rollD20;
            window.rollD20 = function () {
                const res = window.__origRollD20.apply(this, arguments);
                consumeTempRollMode();
                return res;
            };
        }
        if (typeof window.rollCustomDie === 'function' && !window.__origRollCustomDie) {
            window.__origRollCustomDie = window.rollCustomDie;
            window.rollCustomDie = function (sides) {
                const res = window.__origRollCustomDie.apply(this, arguments);
                if (sides === 20) consumeTempRollMode();
                return res;
            };
        }
        if (typeof window.toggleAdvantage === 'function' && !window.__origToggleAdvantage) {
            window.__origToggleAdvantage = window.toggleAdvantage;
            window.toggleAdvantage = function (mode) {
                const res = window.__origToggleAdvantage.apply(this, arguments);
                syncDiceFabBadge();
                return res;
            };
        }
        // Wrap native exportSheetState / exportPlayerNotes so clicking them ALSO pushes a Firebase checkpoint!
        if (typeof window.exportSheetState === 'function' && !window.__origExportSheetState) {
            window.__origExportSheetState = window.exportSheetState;
            window.exportSheetState = function () {
                window.__origExportSheetState();
                pushSyncedCheckpoint(true);
            };
        }
        if (typeof window.exportPlayerNotes === 'function' && !window.__origExportPlayerNotes) {
            window.__origExportPlayerNotes = window.exportPlayerNotes;
            window.exportPlayerNotes = function () {
                window.__origExportPlayerNotes();
                pushSyncedCheckpoint(true);
            };
        }
        // Option 1 Strict Combat Action Locking (Capture-Phase Guard — ONLY during Active Combat!)
        document.addEventListener('click', (e) => {
            lastAllowedTurnSpend = null;
            if (!isCombatActive()) return;
            const btn = e.target && e.target.closest ? e.target.closest('button, .toggle-btn-card') : null;
            if (!btn) return;
            const slot = getButtonTurnSlot(btn);
            if (!slot) return;
            if (hudState.turn && hudState.turn[slot] === false) {
                e.preventDefault();
                e.stopImmediatePropagation();
                e.stopPropagation();
                flashSpentTurnPip(slot);
                const labels = {
                    action: '🟢 Action',
                    bonus: '🟠 Bonus Action',
                    reaction: '🟣 Reaction'
                };
                const surgeHint = (slot === 'action' && adapter && adapter.heroId === 'jacomir')
                    ? ' or activate <strong>⚡ Action Surge</strong>'
                    : '';
                if (adapter && adapter.log) {
                    adapter.log(`⛔ <strong>${labels[slot]} Already Used This Turn!</strong> Click the greyed <strong>${labels[slot]}</strong> pip above to refund${surgeHint}.`);
                }
                announceStatus(`${labels[slot]} already used this turn. Click the pip above to refund.`);
                return;
            }
            lastAllowedTurnSpend = { btn, slot, ts: Date.now() };
        }, true);

        // Smart Action Economy Auto-Ticking on Combat Card Buttons + Refresh Speed on Longstrider toggle
        document.addEventListener('click', (e) => {
            const btn = e.target && e.target.closest ? e.target.closest('button, .toggle-btn-card') : null;
            if (btn) {
                const oc = btn.getAttribute('onclick') || '';
                if (isCombatActive()) {
                    if (lastAllowedTurnSpend && lastAllowedTurnSpend.btn === btn && (Date.now() - lastAllowedTurnSpend.ts < 300)) {
                        spendTurnAction(lastAllowedTurnSpend.slot);
                    }
                    setTimeout(syncCombatActionLocks, 25);
                }
                if (/toggleLongstriderBuff|castLongstriderStim/i.test(oc)) {
                    setTimeout(renderActionEconomyBar, 30);
                }
            }
            lastAllowedTurnSpend = null;
            if (!isCapturingExports && !isApplyingRemoteHeroState) syncHeroStateToFirebase(false);
        });
        document.addEventListener('change', () => {
            if (!isCapturingExports && !isApplyingRemoteHeroState) syncHeroStateToFirebase(false);
        });
        setInterval(() => {
            if (!isCapturingExports && !isApplyingRemoteHeroState) syncHeroStateToFirebase(false);
        }, 2500);
    }

    // =========================================================================
    // 📓 CAMPAIGN JOURNAL & ENHANCED PLAYER NOTES WORKSPACE
    // =========================================================================
    const JOURNAL_CATEGORIES = [
        { id: 'all', label: 'All' },
        { id: 'pinned', label: '★ Pinned' },
        { id: 'quest', label: 'Quest' },
        { id: 'npc', label: 'NPC' },
        { id: 'clue', label: 'Clue' },
        { id: 'lore', label: 'Lore' },
        { id: 'loot', label: 'Loot' },
        { id: 'session', label: 'Session' },
        { id: 'general', label: 'General' }
    ];
    const JOURNAL_EDIT_TAGS = JOURNAL_CATEGORIES.filter(c => c.id !== 'all' && c.id !== 'pinned');
    const MAX_JOURNAL_TITLE = 80;
    const MAX_JOURNAL_BODY = 1500;

    let supportsDisplayTransCache;
    function canTransitionDialogDisplay() {
        if (supportsDisplayTransCache !== undefined) return supportsDisplayTransCache;
        if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
            return false;
        }
        const probe = document.createElement('div');
        probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
        document.body.appendChild(probe);
        getComputedStyle(probe).display;
        probe.style.display = 'none';
        supportsDisplayTransCache = getComputedStyle(probe).display === 'block';
        probe.remove();
        return supportsDisplayTransCache;
    }

    function supportsDialogTopLayerExit() {
        return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDialogDisplay();
    }

    async function closeDialogTopLayer(dialog) {
        if (!dialog || !dialog.open) return;
        if (!supportsDialogTopLayerExit()) {
            dialog.setAttribute('data-closing', '');
            const animations = typeof dialog.getAnimations === 'function' ? dialog.getAnimations({ subtree: true }) : [];
            if (animations.length > 0) {
                await Promise.race([
                    Promise.allSettled(animations.map(a => a.finished)),
                    new Promise(r => setTimeout(r, 400))
                ]);
            }
            if (!dialog.hasAttribute('data-closing')) return;
            dialog.removeAttribute('data-closing');
        }
        if (dialog.open) dialog.close();
    }

    const journalState = {
        mounted: false,
        mode: 'read', // 'read' | 'edit'
        selectedId: null,
        editingId: null,
        editTag: 'general',
        editPinned: false,
        search: '',
        filter: 'all',
        mobileDetailOpen: false,
        snapshot: null,
        pendingDiscardAction: null,
        confirmDeleteId: null,
        resetArmed: false,
        resetTimer: null
    };

    function getNotesSafe() {
        try {
            const list = typeof window.getStoredNotes === 'function' ? window.getStoredNotes() : [];
            return Array.isArray(list) ? list.map(n => ({ ...n })) : [];
        } catch (e) {
            return [];
        }
    }

    function saveNotesSafe(notes) {
        if (typeof window.saveStoredNotes === 'function') {
            window.saveStoredNotes(notes);
        }
    }

    function getDefaultNotesList() {
        return Array.isArray(adapter?.defaultNotes) ? adapter.defaultNotes : [];
    }

    function isJournalNoteModified(note) {
        if (!note) return false;
        const base = getDefaultNotesList().find(b => b.id === note.id);
        return !base || base.title !== note.title || base.text !== note.text;
    }

    function getCategoryLabel(tagId) {
        const hit = JOURNAL_EDIT_TAGS.find(c => c.id === tagId);
        return hit ? hit.label : 'General';
    }

    function getSortedNotes(notes) {
        return [...notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    }

    function getFilteredNotes(notes) {
        const sorted = getSortedNotes(notes);
        const q = (journalState.search || '').trim().toLowerCase();
        return sorted.filter(n => {
            const tag = n.tag || 'general';
            if (journalState.filter === 'pinned' && !n.pinned) return false;
            if (journalState.filter !== 'all' && journalState.filter !== 'pinned' && tag !== journalState.filter) return false;
            if (q) {
                const hay = `${n.title || ''} ${n.text || ''} ${getCategoryLabel(tag)}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }

    function formatNoteRelativeTime(ts) {
        if (!ts || typeof ts !== 'number') return '';
        const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
        if (diffSec < 60) return 'Just now';
        if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
        if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
        return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }

    function isJournalEditorDirty() {
        if (journalState.mode !== 'edit' || !journalState.snapshot) return false;
        const tEl = document.getElementById('note-title-input');
        const bEl = document.getElementById('note-body-input');
        if (!tEl || !bEl) return false;
        return (
            tEl.value !== journalState.snapshot.title ||
            bEl.value !== journalState.snapshot.text ||
            journalState.editTag !== journalState.snapshot.tag ||
            journalState.editPinned !== journalState.snapshot.pinned
        );
    }

    function syncJournalModalDismissMode() {
        const modal = document.getElementById('player-notes-modal');
        if (!modal) return;
        modal.setAttribute('closedby', isJournalEditorDirty() ? 'none' : 'any');
    }

    function showJournalDirtyBanner(pendingAction) {
        journalState.pendingDiscardAction = typeof pendingAction === 'function' ? pendingAction : null;
        const banner = document.getElementById('notes-dirty-banner');
        if (banner) banner.classList.remove('is-hidden');
        document.getElementById('notes-keep-edit-btn')?.focus();
    }

    function hideJournalDirtyBanner() {
        journalState.pendingDiscardAction = null;
        const banner = document.getElementById('notes-dirty-banner');
        if (banner) banner.classList.add('is-hidden');
    }

    function guardJournalDirty(action) {
        if (isJournalEditorDirty()) {
            showJournalDirtyBanner(action);
            return false;
        }
        return true;
    }

    function buildFormattedNoteFragment(text, noteId) {
        const frag = document.createDocumentFragment();
        const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
        lines.forEach((rawLine, lineIdx) => {
            const trimmed = rawLine.trim();
            if (!trimmed) {
                const spacer = document.createElement('div');
                spacer.style.height = '4px';
                frag.appendChild(spacer);
                return;
            }
            if (/^(-{3,}|─{3,})$/.test(trimmed)) {
                const hr = document.createElement('hr');
                hr.className = 'note-divider';
                frag.appendChild(hr);
                return;
            }
            const checkMatch = rawLine.match(/^\s*(?:[-*•]\s*)?\[([ xX])\]\s*(.*)$/);
            if (checkMatch) {
                const isDone = checkMatch[1].toLowerCase() === 'x';
                const label = document.createElement('label');
                label.className = `note-check-line${isDone ? ' is-done' : ''}`;
                const cb = document.createElement('input');
                cb.type = 'checkbox';
                cb.checked = isDone;
                cb.dataset.noteId = noteId;
                cb.dataset.lineIdx = String(lineIdx);
                const span = document.createElement('span');
                span.className = 'note-check-text';
                span.textContent = checkMatch[2];
                label.appendChild(cb);
                label.appendChild(span);
                frag.appendChild(label);
                return;
            }
            const bulletMatch = rawLine.match(/^\s*[-*•]\s+(.+)$/);
            if (bulletMatch) {
                const row = document.createElement('div');
                row.className = 'note-bullet-line';
                const glyph = document.createElement('span');
                glyph.className = 'note-bullet-glyph';
                glyph.setAttribute('aria-hidden', 'true');
                glyph.textContent = '•';
                const txt = document.createElement('span');
                txt.textContent = bulletMatch[1];
                row.appendChild(glyph);
                row.appendChild(txt);
                frag.appendChild(row);
                return;
            }
            const p = document.createElement('p');
            p.className = 'note-para';
            p.textContent = rawLine;
            frag.appendChild(p);
        });
        return frag;
    }

    function toggleChecklistLine(noteId, lineIdx) {
        const notes = getNotesSafe();
        const note = notes.find(n => n.id === noteId);
        if (!note) return;
        const lines = String(note.text || '').replace(/\r\n/g, '\n').split('\n');
        const line = lines[lineIdx];
        if (typeof line !== 'string') return;
        const m = line.match(/^(\s*(?:[-*•]\s*)?)\[([ xX])\](\s*.*)$/);
        if (!m) return;
        const nextMark = m[2].toLowerCase() === 'x' ? ' ' : 'x';
        lines[lineIdx] = `${m[1]}[${nextMark}]${m[3]}`;
        note.text = lines.join('\n');
        note.updatedAt = Date.now();
        saveNotesSafe(notes);
        renderJournalWorkspace();
        if (!isCapturingExports) syncHeroStateToFirebase(false);
    }

    function togglePinJournalNote(noteId) {
        const notes = getNotesSafe();
        const note = notes.find(n => n.id === noteId);
        if (!note) return;
        note.pinned = !note.pinned;
        saveNotesSafe(notes);
        renderJournalWorkspace();
        if (!isCapturingExports) syncHeroStateToFirebase(false);
    }

    function commitDeleteJournalNote(noteId) {
        const notes = getNotesSafe();
        const idx = notes.findIndex(n => n.id === noteId);
        if (idx === -1) return;
        const removed = notes[idx];
        notes.splice(idx, 1);
        saveNotesSafe(notes);

        if (typeof window.getRemovedNoteTitles === 'function' && typeof window.saveRemovedNoteTitles === 'function') {
            const removedTitles = window.getRemovedNoteTitles();
            if (!removedTitles.includes(removed.title)) {
                removedTitles.push(removed.title);
                window.saveRemovedNoteTitles(removedTitles);
            }
        }

        journalState.confirmDeleteId = null;
        if (journalState.editingId === noteId) {
            journalState.mode = 'read';
            journalState.editingId = null;
            journalState.snapshot = null;
        }
        const remaining = getFilteredNotes(notes);
        journalState.selectedId = remaining[0]?.id || getSortedNotes(notes)[0]?.id || null;
        if (!journalState.selectedId) journalState.mobileDetailOpen = false;
        renderJournalWorkspace();
        syncJournalModalDismissMode();
        if (adapter?.log) {
            adapter.log(`🗑️ <strong>Removed Note:</strong> "${esc(removed.title)}"`);
        }
        if (!isCapturingExports) syncHeroStateToFirebase(false);
    }

    function saveJournalEditorNote() {
        const titleEl = document.getElementById('note-title-input');
        const bodyEl = document.getElementById('note-body-input');
        const errEl = document.getElementById('note-editor-error');
        if (!titleEl || !bodyEl) return;

        const rawTitle = (titleEl.value || '').trim().slice(0, MAX_JOURNAL_TITLE);
        const rawText = (bodyEl.value || '').replace(/\r\n/g, '\n').trim().slice(0, MAX_JOURNAL_BODY);
        if (!rawTitle || !rawText) {
            if (errEl) errEl.textContent = 'Please enter both a note title and some content before saving.';
            if (!rawTitle) titleEl.focus();
            else bodyEl.focus();
            return;
        }

        const notes = getNotesSafe();
        let savedId = journalState.editingId;
        if (savedId) {
            const idx = notes.findIndex(n => n.id === savedId);
            if (idx !== -1) {
                notes[idx] = {
                    ...notes[idx],
                    title: rawTitle,
                    text: rawText,
                    tag: journalState.editTag || 'general',
                    pinned: Boolean(journalState.editPinned),
                    updatedAt: Date.now()
                };
            }
        } else {
            savedId = 'note_' + Date.now();
            notes.unshift({
                id: savedId,
                title: rawTitle,
                text: rawText,
                tag: journalState.editTag || 'general',
                pinned: Boolean(journalState.editPinned),
                updatedAt: Date.now()
            });
            if (typeof window.getRemovedNoteTitles === 'function' && typeof window.saveRemovedNoteTitles === 'function') {
                const cleaned = window.getRemovedNoteTitles().filter(t => t.toLowerCase() !== rawTitle.toLowerCase());
                window.saveRemovedNoteTitles(cleaned);
            }
        }

        saveNotesSafe(notes);
        journalState.mode = 'read';
        journalState.selectedId = savedId;
        journalState.editingId = null;
        journalState.snapshot = null;
        journalState.confirmDeleteId = null;
        journalState.mobileDetailOpen = true;
        hideJournalDirtyBanner();
        renderJournalWorkspace();
        syncJournalModalDismissMode();
        if (adapter?.log) {
            adapter.log(`📓 <strong>Saved Note:</strong> "${esc(rawTitle)}"`);
        }
        if (!isCapturingExports) syncHeroStateToFirebase(false);
    }

    function quickJotNote(rawInput) {
        const cleaned = String(rawInput || '').trim();
        if (!cleaned) return false;
        let title = '';
        let text = cleaned;
        const colonIdx = cleaned.indexOf(':');
        if (colonIdx >= 2 && colonIdx <= 45) {
            const candidateTitle = cleaned.slice(0, colonIdx).trim();
            const candidateBody = cleaned.slice(colonIdx + 1).trim();
            if (candidateTitle && candidateBody) {
                title = candidateTitle;
                text = candidateBody;
            }
        }
        if (!title) {
            if (cleaned.length <= 44) {
                title = cleaned;
            } else {
                const cut = cleaned.slice(0, 44);
                const lastSpace = cut.lastIndexOf(' ');
                title = (lastSpace > 18 ? cut.slice(0, lastSpace) : cut).trim() + '...';
            }
        }
        const notes = getNotesSafe();
        const newNote = {
            id: 'note_' + Date.now(),
            title: title.slice(0, MAX_JOURNAL_TITLE),
            text: text.slice(0, MAX_JOURNAL_BODY),
            tag: 'general',
            pinned: false,
            updatedAt: Date.now()
        };
        notes.unshift(newNote);
        if (typeof window.getRemovedNoteTitles === 'function' && typeof window.saveRemovedNoteTitles === 'function') {
            const cleanedRemoved = window.getRemovedNoteTitles().filter(t => t.toLowerCase() !== newNote.title.toLowerCase());
            window.saveRemovedNoteTitles(cleanedRemoved);
        }
        saveNotesSafe(notes);
        journalState.selectedId = newNote.id;
        renderJournalWorkspace();
        if (adapter?.log) {
            adapter.log(`📓 <strong>Jotted Note:</strong> "${esc(newNote.title)}"`);
        }
        if (!isCapturingExports) syncHeroStateToFirebase(false);
        return true;
    }

    function insertToolbarSnippet(kind) {
        const ta = document.getElementById('note-body-input');
        if (!ta) return;
        const start = typeof ta.selectionStart === 'number' ? ta.selectionStart : ta.value.length;
        const end = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : ta.value.length;
        const before = ta.value.slice(0, start);
        const needsNewline = before.length > 0 && !before.endsWith('\n');
        let snippet = '';
        if (kind === 'bullet') snippet = `${needsNewline ? '\n' : ''}• `;
        else if (kind === 'task') snippet = `${needsNewline ? '\n' : ''}- [ ] `;
        else if (kind === 'divider') snippet = `${needsNewline ? '\n' : ''}---\n`;
        else if (kind === 'time') {
            const now = new Date();
            const hh = String(now.getHours()).padStart(2, '0');
            const mm = String(now.getMinutes()).padStart(2, '0');
            snippet = `[${hh}:${mm}] `;
        }
        const nextVal = (before + snippet + ta.value.slice(end)).slice(0, MAX_JOURNAL_BODY);
        ta.value = nextVal;
        const caret = Math.min(nextVal.length, start + snippet.length);
        ta.focus();
        ta.setSelectionRange(caret, caret);
        updateJournalCharCounter();
        syncJournalModalDismissMode();
    }

    function updateJournalCharCounter() {
        const bodyEl = document.getElementById('note-body-input');
        const counterEl = document.getElementById('note-char-counter');
        if (!bodyEl || !counterEl) return;
        const len = bodyEl.value.length;
        counterEl.textContent = `${len} / ${MAX_JOURNAL_BODY}`;
        counterEl.style.color = len >= MAX_JOURNAL_BODY ? 'var(--accent-red)' : (len >= 1350 ? 'var(--accent-gold)' : 'var(--text-muted)');
    }

    function renderJournalMiniPanel(notes) {
        const miniList = document.getElementById('player-notes-mini-list');
        const countBadge = document.getElementById('player-notes-count-badge');
        if (countBadge) countBadge.textContent = String(notes.length);
        if (!miniList) return;
        const prevScrollTop = miniList.scrollTop;

        const sorted = getSortedNotes(notes);
        if (sorted.length === 0) {
            miniList.innerHTML = `<div style="font-size:0.73rem; color:var(--text-muted); font-style:italic; padding:6px 2px;">No notes saved yet. Jot one below or click + New.</div>`;
            return;
        }
        miniList.innerHTML = sorted.map(n => {
            const tag = n.tag || 'general';
            const isNew = isJournalNoteModified(n);
            const snippet = String(n.text || '').replace(/\s+/g, ' ').trim();
            return `
                <button type="button" class="notes-mini-card${n.pinned ? ' is-pinned' : ''}" data-mini-note-id="${esc(n.id)}" title="Click to open in Campaign Journal">
                    <div class="notes-mini-top">
                        <span class="notes-mini-title-wrap">
                            <span class="notes-cat-dot cat-${esc(tag)}" aria-hidden="true"></span>
                            ${n.pinned ? '<span class="notes-pin-mark" aria-label="Pinned">★</span>' : ''}
                            <span class="notes-mini-title">${esc(n.title)}</span>
                        </span>
                        ${isNew ? '<span class="notes-new-dot">New</span>' : ''}
                        ${tag !== 'general' ? `<span class="notes-cat-tag cat-${esc(tag)}">${esc(getCategoryLabel(tag))}</span>` : ''}
                    </div>
                    <div class="notes-mini-snippet">${esc(snippet)}</div>
                </button>
            `;
        }).join('');
        miniList.scrollTop = prevScrollTop;
    }

    function renderJournalSidebar(notes) {
        const modalCount = document.getElementById('modal-notes-count');
        const filterRow = document.getElementById('notes-filter-pills');
        const listEl = document.getElementById('player-notes-full-list');
        const clearBtn = document.getElementById('notes-search-clear');
        if (modalCount) modalCount.textContent = String(notes.length);
        if (clearBtn) clearBtn.style.display = journalState.search ? 'inline-block' : 'none';

        if (filterRow) {
            filterRow.innerHTML = JOURNAL_CATEGORIES.map(c => {
                const active = journalState.filter === c.id;
                return `<button type="button" class="notes-filter-pill" data-filter-cat="${esc(c.id)}" aria-pressed="${active ? 'true' : 'false'}">${esc(c.label)}</button>`;
            }).join('');
        }

        if (!listEl) return;
        const prevScrollTop = listEl.scrollTop;
        const filtered = getFilteredNotes(notes);
        if (filtered.length === 0) {
            const q = (journalState.search || '').trim();
            listEl.innerHTML = `
                <div class="notes-empty-state">
                    <div>${notes.length === 0 ? 'Your Campaign Journal is empty.' : 'No notes match your search or filter.'}</div>
                    <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center;">
                        ${(journalState.search || journalState.filter !== 'all')
                            ? '<button type="button" class="btn-act btn-act-pre" id="notes-clear-filters-btn">Clear Filters</button>'
                            : ''}
                        <button type="button" class="btn-act btn-act-heal" id="notes-empty-create-btn">${q ? `+ Create "${esc(q.slice(0, 26))}"` : '+ New Note'}</button>
                    </div>
                </div>
            `;
            return;
        }

        listEl.innerHTML = filtered.map(n => {
            const tag = n.tag || 'general';
            const isActive = journalState.mode === 'read' && journalState.selectedId === n.id;
            const isNew = isJournalNoteModified(n);
            const snippet = String(n.text || '').replace(/\s+/g, ' ').trim();
            const rel = formatNoteRelativeTime(n.updatedAt);
            return `
                <button type="button" class="notes-list-card${n.pinned ? ' is-pinned' : ''}${isActive ? ' is-active' : ''}" data-sidebar-note-id="${esc(n.id)}">
                    <div class="notes-list-card-head">
                        <span class="notes-mini-title-wrap">
                            <span class="notes-cat-dot cat-${esc(tag)}" aria-hidden="true"></span>
                            ${n.pinned ? '<span class="notes-pin-mark" aria-label="Pinned">★</span>' : ''}
                            <span class="notes-list-card-title">${esc(n.title)}</span>
                        </span>
                        ${isNew ? '<span class="notes-new-dot">New</span>' : ''}
                    </div>
                    <div class="notes-list-card-snippet">${esc(snippet)}</div>
                    <div class="notes-list-card-foot">
                        <span class="notes-cat-tag cat-${esc(tag)}">${esc(getCategoryLabel(tag))}</span>
                        ${rel ? `<span style="font-size:0.64rem; color:var(--text-muted);">${esc(rel)}</span>` : ''}
                    </div>
                </button>
            `;
        }).join('');
        listEl.scrollTop = prevScrollTop;
    }

    function renderJournalDetail(notes) {
        const ws = document.getElementById('notes-journal-workspace');
        const detail = document.getElementById('notes-detail-scroll');
        if (ws) ws.classList.toggle('is-detail-open', Boolean(journalState.mobileDetailOpen));
        if (!detail) return;

        if (journalState.mode === 'edit') {
            const titleVal = journalState.snapshot ? journalState.snapshot.title : '';
            const bodyVal = journalState.snapshot ? journalState.snapshot.text : '';
            const isEdit = Boolean(journalState.editingId);
            detail.innerHTML = `
                <div class="notes-editor-pane">
                    <div id="notes-dirty-banner" class="notes-dirty-banner is-hidden" role="alert">
                        <span id="notes-dirty-msg">You have unsaved edits. Save or discard before leaving.</span>
                        <div style="display:inline-flex; gap:6px; align-items:center;">
                            <button type="button" class="btn-act btn-act-pre" id="notes-keep-edit-btn">Keep Editing</button>
                            <button type="button" class="btn-act btn-act-dmg" id="notes-discard-btn" aria-describedby="notes-dirty-msg">Discard</button>
                        </div>
                    </div>

                    <div class="notes-editor-head">
                        <strong style="font-size:0.86rem; color:var(--accent-gold-bright);">${isEdit ? '✏️ Edit Note' : '+ New Journal Entry'}</strong>
                        <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.74rem; color:var(--text-dim); cursor:pointer;">
                            <input type="checkbox" id="note-pin-checkbox" ${journalState.editPinned ? 'checked' : ''}>
                            <span>★ Pin to top</span>
                        </label>
                    </div>

                    <div>
                        <label for="note-title-input" class="notes-editor-label">Title</label>
                        <input type="text" id="note-title-input" class="notes-title-input" maxlength="${MAX_JOURNAL_TITLE}" placeholder="e.g., Madam Eva's Tarokka Reading, Vallaki Lead..." value="${esc(titleVal)}">
                    </div>

                    <div>
                        <span class="notes-editor-label">Category</span>
                        <div class="notes-cat-picker" id="note-editor-cat-picker">
                            ${JOURNAL_EDIT_TAGS.map(c => `
                                <button type="button" class="notes-filter-pill" data-edit-cat="${esc(c.id)}" aria-pressed="${journalState.editTag === c.id ? 'true' : 'false'}">${esc(c.label)}</button>
                            `).join('')}
                        </div>
                    </div>

                    <div>
                        <label for="note-body-input" class="sr-only">Note Content</label>
                        <div class="notes-toolbar">
                            <div class="notes-toolbar-btns">
                                <button type="button" class="notes-tool-btn" data-insert-tool="bullet">• Bullet</button>
                                <button type="button" class="notes-tool-btn" data-insert-tool="task">☑ Task</button>
                                <button type="button" class="notes-tool-btn" data-insert-tool="divider">— Divider</button>
                                <button type="button" class="notes-tool-btn" data-insert-tool="time">🕒 Time</button>
                            </div>
                            <span id="note-char-counter" style="font-size:0.69rem; font-family:var(--font-num); color:var(--text-muted);">${bodyVal.length} / ${MAX_JOURNAL_BODY}</span>
                        </div>
                        <textarea id="note-body-input" class="notes-body-textarea" maxlength="${MAX_JOURNAL_BODY}" placeholder="Write clues, NPC motives, checklist items (- [ ] ...), or session notes...">${esc(bodyVal)}</textarea>
                    </div>

                    <div id="note-editor-error" class="notes-error-msg" role="alert"></div>

                    <div class="notes-editor-foot">
                        <button type="button" class="btn-act btn-act-pre" id="note-cancel-edit-btn">Cancel</button>
                        <button type="button" class="btn-act btn-act-heal" id="btn-save-note">💾 ${isEdit ? 'Update Note' : 'Save Note'}</button>
                    </div>
                </div>
            `;
            const tEl = document.getElementById('note-title-input');
            const bEl = document.getElementById('note-body-input');
            const pEl = document.getElementById('note-pin-checkbox');
            tEl?.addEventListener('input', () => {
                const errEl = document.getElementById('note-editor-error');
                if (errEl) errEl.textContent = '';
                syncJournalModalDismissMode();
            });
            bEl?.addEventListener('input', () => {
                const errEl = document.getElementById('note-editor-error');
                if (errEl) errEl.textContent = '';
                updateJournalCharCounter();
                syncJournalModalDismissMode();
            });
            pEl?.addEventListener('change', () => {
                journalState.editPinned = Boolean(pEl.checked);
                syncJournalModalDismissMode();
            });
            const shortcutSave = (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    saveJournalEditorNote();
                }
            };
            tEl?.addEventListener('keydown', shortcutSave);
            bEl?.addEventListener('keydown', shortcutSave);
            updateJournalCharCounter();
            return;
        }

        // Reader Mode
        const sorted = getSortedNotes(notes);
        let activeNote = sorted.find(n => n.id === journalState.selectedId);
        if (!activeNote) {
            const filtered = getFilteredNotes(notes);
            activeNote = filtered[0] || sorted[0] || null;
            journalState.selectedId = activeNote ? activeNote.id : null;
        }

        if (!activeNote) {
            detail.innerHTML = `
                <div class="notes-empty-state" style="margin:auto;">
                    <div style="font-size:0.95rem; color:var(--text-light); font-weight:600;">No Journal Entries Yet</div>
                    <div>Capture NPC names, Barovian leads, quests, or checklists so your party never loses a thread.</div>
                    <button type="button" class="btn-act btn-act-heal" id="notes-detail-new-btn">+ Write First Note</button>
                </div>
            `;
            return;
        }

        const tag = activeNote.tag || 'general';
        const modified = isJournalNoteModified(activeNote);
        const rel = formatNoteRelativeTime(activeNote.updatedAt);
        const confirmingDelete = journalState.confirmDeleteId === activeNote.id;

        detail.innerHTML = `
            <div class="notes-reader-meta">
                <div class="notes-reader-meta-left">
                    <span class="notes-cat-tag cat-${esc(tag)}">${esc(getCategoryLabel(tag))}</span>
                    <span style="font-size:0.7rem; font-weight:600; color:${modified ? 'var(--accent-green)' : 'var(--text-muted)'};">
                        ${modified ? '● Unsynced Edit' : '● Synced'}
                    </span>
                    ${rel ? `<span style="font-size:0.69rem; color:var(--text-muted);">· ${esc(rel)}</span>` : ''}
                </div>
                <div class="notes-reader-actions">
                    <button type="button" class="btn-act btn-act-pre" id="reader-btn-pin" aria-pressed="${activeNote.pinned ? 'true' : 'false'}" style="${activeNote.pinned ? 'border-color:var(--border-gold); color:var(--accent-gold-bright); background:var(--accent-gold-soft);' : ''}">★ ${activeNote.pinned ? 'Pinned' : 'Pin'}</button>
                    <button type="button" class="btn-act btn-act-pre" id="reader-btn-copy">📋 Copy</button>
                    <button type="button" class="btn-act btn-act-pre" id="reader-btn-edit">✏️ Edit</button>
                    <button type="button" class="btn-act btn-act-dmg" id="reader-btn-delete">🗑️ Delete</button>
                </div>
            </div>

            <div class="notes-reader-canvas">
                <div class="notes-reader-title" id="reader-note-title">${esc(activeNote.title)}</div>
                <div class="notes-reader-body" id="reader-note-body"></div>
            </div>

            <div class="notes-confirm-strip${confirmingDelete ? '' : ' is-hidden'}" id="notes-delete-confirm-strip" role="region" aria-label="Confirm note deletion">
                <span>Remove <strong>"${esc(activeNote.title)}"</strong> from your journal?</span>
                <div style="display:inline-flex; gap:6px;">
                    <button type="button" class="btn-act btn-act-pre" id="notes-cancel-del-btn">Keep Note</button>
                    <button type="button" class="btn-act btn-act-dmg" id="notes-confirm-del-btn">Confirm Remove</button>
                </div>
            </div>
        `;

        const bodyContainer = document.getElementById('reader-note-body');
        if (bodyContainer) {
            bodyContainer.appendChild(buildFormattedNoteFragment(activeNote.text, activeNote.id));
        }
    }

    function renderJournalWorkspace() {
        const notes = getNotesSafe();
        renderJournalMiniPanel(notes);
        renderJournalSidebar(notes);
        renderJournalDetail(notes);
    }

    function openJournalEditor(noteId = null, prefillTitle = '') {
        const openWork = () => {
            const modal = document.getElementById('player-notes-modal');
            if (modal) {
                modal.removeAttribute('data-closing');
                if (!modal.open) modal.showModal();
            }
            const notes = getNotesSafe();
            const existing = noteId ? notes.find(n => n.id === noteId) : null;
            journalState.mode = 'edit';
            journalState.editingId = existing ? existing.id : null;
            journalState.selectedId = existing ? existing.id : journalState.selectedId;
            journalState.editTag = existing ? (existing.tag || 'general') : (journalState.filter !== 'all' && journalState.filter !== 'pinned' ? journalState.filter : 'general');
            journalState.editPinned = existing ? Boolean(existing.pinned) : false;
            journalState.confirmDeleteId = null;
            journalState.mobileDetailOpen = true;
            journalState.snapshot = {
                title: existing ? (existing.title || '') : (prefillTitle || ''),
                text: existing ? (existing.text || '') : '',
                tag: journalState.editTag,
                pinned: journalState.editPinned
            };
            renderJournalWorkspace();
            syncJournalModalDismissMode();
            const focusTarget = existing ? document.getElementById('note-body-input') : document.getElementById('note-title-input');
            focusTarget?.focus();
        };

        if (journalState.mode === 'edit' && !guardJournalDirty(openWork)) return;
        openWork();
    }

    function openJournalReader(noteId) {
        const openWork = () => {
            const modal = document.getElementById('player-notes-modal');
            if (modal) {
                modal.removeAttribute('data-closing');
                if (!modal.open) modal.showModal();
            }
            journalState.mode = 'read';
            journalState.editingId = null;
            journalState.snapshot = null;
            journalState.confirmDeleteId = null;
            if (noteId) journalState.selectedId = noteId;
            journalState.mobileDetailOpen = Boolean(noteId);
            renderJournalWorkspace();
            syncJournalModalDismissMode();
        };

        if (journalState.mode === 'edit' && !guardJournalDirty(openWork)) return;
        openWork();
    }

    function closeJournalModal(forceDiscard = false) {
        const modal = document.getElementById('player-notes-modal');
        if (!forceDiscard && !guardJournalDirty(() => closeJournalModal(true))) return;
        journalState.mode = 'read';
        journalState.editingId = null;
        journalState.snapshot = null;
        journalState.confirmDeleteId = null;
        hideJournalDirtyBanner();
        syncJournalModalDismissMode();
        if (modal && modal.open) closeDialogTopLayer(modal);
    }

    function performJournalBaselineReset() {
        const defaults = getDefaultNotesList().map(n => ({ ...n }));
        saveNotesSafe(defaults);
        if (typeof window.saveRemovedNoteTitles === 'function') window.saveRemovedNoteTitles([]);
        journalState.mode = 'read';
        journalState.editingId = null;
        journalState.snapshot = null;
        journalState.confirmDeleteId = null;
        journalState.filter = 'all';
        journalState.search = '';
        journalState.selectedId = defaults[0]?.id || null;
        const searchEl = document.getElementById('notes-search-input');
        if (searchEl) searchEl.value = '';
        renderJournalWorkspace();
        syncJournalModalDismissMode();
        if (adapter?.log) {
            adapter.log(`📓 <strong>Player Notes Reset</strong> to official baseline notes.`);
        }
    }

    function mountPlayerNotesJournal() {
        if (journalState.mounted) return;
        journalState.mounted = true;

        // 1. Upgrade Left-Column Notes Card
        const miniList = document.getElementById('player-notes-mini-list');
        const notesPanel = miniList?.closest('.panel');
        if (notesPanel && !notesPanel.dataset.journalUpgraded) {
            notesPanel.dataset.journalUpgraded = '1';
            notesPanel.id = 'player-notes-panel';
            notesPanel.className = 'panel notes-panel';
            notesPanel.removeAttribute('style');
            notesPanel.innerHTML = `
                <div class="notes-panel-head">
                    <button type="button" class="notes-panel-trigger" id="notes-panel-open-btn" title="Open Campaign Journal">
                        <span>📓 Player Notes</span>
                        <span id="player-notes-count-badge" class="notes-count-pill">0</span>
                    </button>
                    <button type="button" class="notes-quick-add-btn" id="notes-panel-new-btn" title="Write a new structured note">+ New</button>
                </div>
                <div id="player-notes-mini-list" class="notes-mini-list"></div>
                <form id="notes-quick-jot-form" class="notes-quick-jot-form">
                    <label for="notes-quick-jot-input" class="sr-only">Quick jot a note</label>
                    <input type="text" id="notes-quick-jot-input" class="notes-quick-jot-input" maxlength="300" placeholder="Quick jot (Title: Note) &amp; Enter...">
                    <button type="submit" class="notes-quick-jot-btn" title="Save quick note">+</button>
                </form>
            `;

            document.getElementById('notes-panel-open-btn')?.addEventListener('click', () => openJournalReader(null));
            document.getElementById('notes-panel-new-btn')?.addEventListener('click', () => openJournalEditor(null));

            const miniEl = document.getElementById('player-notes-mini-list');
            miniEl?.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-mini-note-id]');
                if (btn) openJournalReader(btn.dataset.miniNoteId);
            });

            const jotForm = document.getElementById('notes-quick-jot-form');
            const jotInput = document.getElementById('notes-quick-jot-input');
            jotInput?.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    if (event.isComposing || event.keyCode === 229) return;
                    jotForm?.requestSubmit();
                }
            });
            jotForm?.addEventListener('submit', (event) => {
                event.preventDefault();
                if (jotInput && quickJotNote(jotInput.value)) {
                    jotInput.value = '';
                }
            });
        }

        // 2. Upgrade #player-notes-modal into Split-Pane Campaign Journal
        const modal = document.getElementById('player-notes-modal');
        if (modal && !modal.dataset.journalUpgraded) {
            modal.dataset.journalUpgraded = '1';
            modal.className = 'sheet-dialog notes-journal-dialog';
            modal.setAttribute('closedby', 'any');
            modal.innerHTML = `
                <div class="modal-card notes-journal-card">
                    <div class="modal-header">
                        <h3 id="player-notes-modal-title">📓 Campaign Journal <span id="modal-notes-count" class="notes-count-pill">0</span></h3>
                        <div class="notes-journal-head-actions">
                            <button type="button" class="btn-act btn-act-heal" id="journal-head-new-btn">+ New Note</button>
                            <button type="button" class="modal-close-btn" id="journal-head-close-btn" aria-label="Close Campaign Journal">✕</button>
                        </div>
                    </div>
                    <div id="notes-journal-workspace" class="notes-journal-workspace">
                        <aside class="notes-sidebar" aria-label="Saved Notes">
                            <div class="notes-sidebar-controls">
                                <div class="notes-search-wrap">
                                    <span aria-hidden="true" style="font-size:0.78rem; color:var(--text-muted);">🔍</span>
                                    <label for="notes-search-input" class="sr-only">Search notes</label>
                                    <input type="search" id="notes-search-input" class="notes-search-input" placeholder="Search titles &amp; notes...">
                                    <button type="button" id="notes-search-clear" class="notes-search-clear" aria-label="Clear search" style="display:none;">✕</button>
                                </div>
                                <div class="notes-filter-pills" id="notes-filter-pills"></div>
                            </div>
                            <div id="player-notes-full-list" class="notes-sidebar-list"></div>
                        </aside>
                        <section class="notes-detail-pane" aria-label="Note Workspace">
                            <button type="button" id="notes-mobile-back-btn" class="btn-act btn-act-pre notes-mobile-back-btn">← Back to Notes</button>
                            <div id="notes-detail-scroll" class="notes-detail-scroll"></div>
                        </section>
                    </div>
                    <div class="notes-modal-foot">
                        <div style="display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap;">
                            <button type="button" class="btn-act btn-act-pre" id="journal-foot-sync-btn" style="color:var(--accent-green); border-color:rgba(94,184,138,0.38);">☁️ Sync to DM</button>
                            <button type="button" class="btn-act btn-act-pre" id="journal-foot-reset-btn" title="Restore baseline session notes">↺ Reset Baseline</button>
                        </div>
                        <div style="display:inline-flex; align-items:center; gap:10px;">
                            <span style="font-size:0.68rem; color:var(--text-muted);">Ctrl+Enter to save · Esc to close</span>
                            <button type="button" class="btn-act btn-act-pre" id="journal-foot-close-btn">Close</button>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('journal-head-new-btn')?.addEventListener('click', () => openJournalEditor(null));
            document.getElementById('journal-head-close-btn')?.addEventListener('click', () => closeJournalModal(false));
            document.getElementById('journal-foot-close-btn')?.addEventListener('click', () => closeJournalModal(false));
            document.getElementById('journal-foot-sync-btn')?.addEventListener('click', () => pushSyncedCheckpoint(false));

            const resetBtn = document.getElementById('journal-foot-reset-btn');
            resetBtn?.addEventListener('click', () => {
                if (!journalState.resetArmed) {
                    journalState.resetArmed = true;
                    resetBtn.textContent = 'Confirm Reset?';
                    resetBtn.classList.add('btn-act-dmg');
                    clearTimeout(journalState.resetTimer);
                    journalState.resetTimer = setTimeout(() => {
                        journalState.resetArmed = false;
                        resetBtn.textContent = '↺ Reset Baseline';
                        resetBtn.classList.remove('btn-act-dmg');
                    }, 4000);
                } else {
                    clearTimeout(journalState.resetTimer);
                    journalState.resetArmed = false;
                    resetBtn.textContent = '↺ Reset Baseline';
                    resetBtn.classList.remove('btn-act-dmg');
                    performJournalBaselineReset();
                    syncHeroStateToFirebase(false);
                }
            });

            document.getElementById('notes-mobile-back-btn')?.addEventListener('click', () => {
                const goBack = () => {
                    journalState.mode = 'read';
                    journalState.editingId = null;
                    journalState.snapshot = null;
                    journalState.mobileDetailOpen = false;
                    renderJournalWorkspace();
                    syncJournalModalDismissMode();
                };
                if (journalState.mode === 'edit' && !guardJournalDirty(goBack)) return;
                goBack();
            });

            const searchInp = document.getElementById('notes-search-input');
            searchInp?.addEventListener('input', () => {
                journalState.search = searchInp.value;
                renderJournalSidebar(getNotesSafe());
            });
            document.getElementById('notes-search-clear')?.addEventListener('click', () => {
                journalState.search = '';
                if (searchInp) searchInp.value = '';
                renderJournalSidebar(getNotesSafe());
                searchInp?.focus();
            });

            // Sidebar delegation
            document.getElementById('notes-filter-pills')?.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-filter-cat]');
                if (!btn) return;
                journalState.filter = btn.dataset.filterCat;
                renderJournalSidebar(getNotesSafe());
            });

            document.getElementById('player-notes-full-list')?.addEventListener('click', (e) => {
                const card = e.target.closest('[data-sidebar-note-id]');
                if (card) {
                    openJournalReader(card.dataset.sidebarNoteId);
                    return;
                }
                if (e.target.closest('#notes-clear-filters-btn')) {
                    journalState.search = '';
                    journalState.filter = 'all';
                    if (searchInp) searchInp.value = '';
                    renderJournalSidebar(getNotesSafe());
                } else if (e.target.closest('#notes-empty-create-btn')) {
                    openJournalEditor(null, (journalState.search || '').trim().slice(0, MAX_JOURNAL_TITLE));
                }
            });

            // Detail workspace delegation (Reader + Editor)
            const detailScroll = document.getElementById('notes-detail-scroll');
            detailScroll?.addEventListener('click', (e) => {
                const editCatBtn = e.target.closest('[data-edit-cat]');
                if (editCatBtn) {
                    journalState.editTag = editCatBtn.dataset.editCat;
                    detailScroll.querySelectorAll('[data-edit-cat]').forEach(el => {
                        el.setAttribute('aria-pressed', el === editCatBtn ? 'true' : 'false');
                    });
                    syncJournalModalDismissMode();
                    return;
                }
                const toolBtn = e.target.closest('[data-insert-tool]');
                if (toolBtn) {
                    insertToolbarSnippet(toolBtn.dataset.insertTool);
                    return;
                }
                if (e.target.closest('#reader-btn-pin')) {
                    if (journalState.selectedId) togglePinJournalNote(journalState.selectedId);
                } else if (e.target.closest('#reader-btn-edit')) {
                    if (journalState.selectedId) openJournalEditor(journalState.selectedId);
                } else if (e.target.closest('#reader-btn-copy')) {
                    const copyBtn = e.target.closest('#reader-btn-copy');
                    const note = getNotesSafe().find(n => n.id === journalState.selectedId);
                    if (note && navigator.clipboard?.writeText) {
                        navigator.clipboard.writeText(`${note.title}\n\n${note.text}`).then(() => {
                            if (copyBtn) {
                                copyBtn.textContent = '✓ Copied';
                                setTimeout(() => { if (copyBtn.isConnected) copyBtn.textContent = '📋 Copy'; }, 1400);
                            }
                        }).catch(() => {});
                    }
                } else if (e.target.closest('#reader-btn-delete')) {
                    journalState.confirmDeleteId = journalState.selectedId;
                    renderJournalDetail(getNotesSafe());
                } else if (e.target.closest('#notes-cancel-del-btn')) {
                    journalState.confirmDeleteId = null;
                    renderJournalDetail(getNotesSafe());
                } else if (e.target.closest('#notes-confirm-del-btn')) {
                    if (journalState.confirmDeleteId) commitDeleteJournalNote(journalState.confirmDeleteId);
                } else if (e.target.closest('#notes-detail-new-btn')) {
                    openJournalEditor(null);
                } else if (e.target.closest('#btn-save-note')) {
                    saveJournalEditorNote();
                } else if (e.target.closest('#note-cancel-edit-btn')) {
                    const backToRead = () => {
                        journalState.mode = 'read';
                        journalState.editingId = null;
                        journalState.snapshot = null;
                        hideJournalDirtyBanner();
                        renderJournalWorkspace();
                        syncJournalModalDismissMode();
                    };
                    if (!guardJournalDirty(backToRead)) return;
                    backToRead();
                } else if (e.target.closest('#notes-keep-edit-btn')) {
                    hideJournalDirtyBanner();
                    document.getElementById('note-body-input')?.focus();
                } else if (e.target.closest('#notes-discard-btn')) {
                    const pending = journalState.pendingDiscardAction;
                    journalState.mode = 'read';
                    journalState.editingId = null;
                    journalState.snapshot = null;
                    hideJournalDirtyBanner();
                    syncJournalModalDismissMode();
                    if (typeof pending === 'function') pending();
                    else renderJournalWorkspace();
                }
            });

            // Interactive checkboxes inside Reader View
            detailScroll?.addEventListener('change', (e) => {
                const cb = e.target;
                if (cb && cb.matches('input[type="checkbox"][data-note-id][data-line-idx]')) {
                    toggleChecklistLine(cb.dataset.noteId, parseInt(cb.dataset.lineIdx, 10));
                }
            });

            // Intercept Esc / cancel when editor has unsaved changes
            modal.addEventListener('cancel', (event) => {
                if (journalState.mode === 'edit' && isJournalEditorDirty()) {
                    event.preventDefault();
                    showJournalDirtyBanner(() => closeJournalModal(true));
                } else if (!supportsDialogTopLayerExit()) {
                    event.preventDefault();
                    closeDialogTopLayer(modal);
                }
            });

            // Intercept backdrop click when dirty so unsaved edits are protected
            let pressedBackdrop = false;
            modal.addEventListener('pointerdown', (e) => {
                const r = modal.getBoundingClientRect();
                pressedBackdrop = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            });
            modal.addEventListener('pointerup', (e) => {
                const r = modal.getBoundingClientRect();
                const releasedOutside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
                if (pressedBackdrop && releasedOutside && journalState.mode === 'edit' && isJournalEditorDirty()) {
                    showJournalDirtyBanner(() => closeJournalModal(true));
                }
                pressedBackdrop = false;
            });
        }

        // Override global sheet note hooks cleanly so Firebase restores & shortcuts stay unified
        window.renderPlayerNotes = renderJournalWorkspace;
        window.openPlayerNotesModal = () => openJournalReader(null);
        window.openNoteReader = (id) => openJournalReader(id);
        window.closePlayerNotesModal = () => closeJournalModal(false);
        window.resetPlayerNotes = performJournalBaselineReset;

        renderJournalWorkspace();
    }

    function init(sheetAdapter) {
        adapter = sheetAdapter;
        const autoUpgradedBaseline = applyAutoBaselineUpgradeOnBoot();
        loadManualDiceMode();
        hydrateCustomAmmoDefs();
        loadCachedMsgThreads();
        initThemeListeners();
        injectDialogsAndBanner();
        mountVideoGameHudWidgets();
        mountPlayerNotesJournal();
        startLiveSheetWatcher();
        initFirebaseSync();
        applyEquipmentToSheet(true);
        syncDiceModeUI();
        checkUrlClaimParam();
        if (autoUpgradedBaseline && adapter && typeof adapter.log === 'function') {
            const lbl = adapter.baselineLabel || 'New Official Sheet Baseline';
            adapter.log(`✨ <strong>Updated to ${esc(lbl)}!</strong> Previous-session cache was refreshed automatically.`);
        }
    }

    // Export public API
    window.COS_RPG = {
        init,
        SLOTS: BASE_SLOTS,
        getActiveSlots,
        getGearBonuses,
        getEquippedState,
        findInventoryRawByKey,
        shortLabel,
        applyEquipmentToSheet,
        syncExternalBodySlot,
        syncExternalWeaponStance,
        getExportEquippedSummary,
        exportEquippedGear,
        pushSyncedCheckpoint,
        resetSheetToOfficialBaseline,
        openEquipModal,
        openBackpackModal,
        openCraftModal,
        openTradeModal,
        openSendForItem,
        closeModal,
        selectEquipSlot: (slotId) => {
            selectedSlot = slotId;
            if (['mainHand', 'offHand', 'legSheath', 'ranged'].includes(slotId)) customTagKind = 'weapon';
            else if (['amulet', 'ring1', 'ring2'].includes(slotId)) customTagKind = 'accessory';
            else customTagKind = 'armor';
            showCustomTagger = false;
            renderEquipModal();
        },
        setCustomTagKind: (kind) => { customTagKind = kind; renderEquipModal(); },
        toggleDmOverride,
        isDmOverrideActive,
        checkItemProficiency,
        getAmmoState,
        getWeaponAmmoStore,
        getHeroWeaponsForAmmo,
        getActiveWeaponAmmoDef,
        getWeaponLastShotDef,
        hasBulletContainerInBag,
        openAmmoLoaderModal,
        selectLoaderAmmo: (idx) => { ammoLoaderState.invIndex = idx; renderAmmoLoaderModal(); },
        selectLoaderWeapon: (wid) => { ammoLoaderState.weaponId = wid; renderAmmoLoaderModal(); },
        stepLoaderQty: (delta) => {
            const loadable = getLoadableAmmoItemsFromBackpack(null);
            const a = loadable.find(it => it.invIndex === ammoLoaderState.invIndex);
            const w = getHeroWeaponsForAmmo(true).find(x => x.id === ammoLoaderState.weaponId);
            const mx = (a && w) ? computeMaxLoadUnits(a, w) : 1;
            const inp = document.getElementById('rpg-loader-qty-inp');
            const cur = inp ? (parseInt(inp.value) || ammoLoaderState.qty || 1) : (ammoLoaderState.qty || 1);
            const n = Math.max(1, Math.min(mx || 1, cur + (parseInt(delta) || 0)));
            ammoLoaderState.qty = n;
            if (inp) inp.value = String(n);
        },
        setLoaderQty: (val, skipInputDom = false) => {
            const loadable = getLoadableAmmoItemsFromBackpack(null);
            const a = loadable.find(it => it.invIndex === ammoLoaderState.invIndex);
            const w = getHeroWeaponsForAmmo(true).find(x => x.id === ammoLoaderState.weaponId);
            const mx = (a && w) ? computeMaxLoadUnits(a, w) : 1;
            const n = Math.max(1, Math.min(mx || 1, parseInt(val) || 1));
            ammoLoaderState.qty = n;
            if (!skipInputDom) {
                const inp = document.getElementById('rpg-loader-qty-inp');
                if (inp) inp.value = String(n);
            }
        },
        confirmLoadSpecialtyAmmo,
        selectWeaponAmmo,
        unloadWeaponAmmo,
        onWeaponReloaded,
        consumeWeaponAmmo,
        buildWeaponAmmoBarHtml,
        refreshAllAmmoDisplays,
        getHeroAllWeapons,
        isLegendaryArtifactWeapon,
        getWeaponSlotSchema,
        getWeaponSlotsMap,
        resolveWeaponIdFromRaw,
        buildWeaponModalActionButtonsHtml,
        getWeaponModsStore,
        getWeaponCoatingStore,
        getWeaponAttachmentInfo,
        getWeaponAttachmentBonuses,
        getWeaponMeleeCoating,
        clearWeaponMeleeCoating,
        getWeaponCombatMods,
        buildWeaponModAndCoatingBadgesHtml,
        openWeaponWorkbench,
        openCoatWeaponModal,
        openAttachmentModal,
        installAttachmentIntoSlot,
        selectWorkbenchSlot: (slotId) => { attachModalState.activeSlotId = slotId; renderAttachmentModal(); },
        selectAttachTargetWeapon: (wid) => { attachModalState.weaponId = wid; attachModalState.activeSlotId = null; renderAttachmentModal(); },
        confirmAttachWeaponMod,
        detachWeaponMod,
        applyRemoteItemUpgrade,
        getAwakenedWeaponsMap,
        applyRemoteWeaponAwakening,
        revertWeaponAwakening,
        applyRemoteShopPurchase,
        computeThreadId,
        toggleMsgRecipient,
        setQuickMsgThread,
        selectMsgThread,
        sendWhisperMessage,
        clearWhisperThread,
        clearAllMyWhisperThreads,
        getTotalUnreadMessages,
        getMsgThreads: () => msgThreads,
        rollDiceExpr,
        rollDynamicWeaponAttack,
        rollDynamicWeaponDamage,
        syncHeroStateToFirebase,
        applyRestoredCheckpoint,
        getClientId: () => HERO_CLIENT_ID,
        isCloudBootHydrated: () => cloudBootHydrated,
        getLivePartyMap: () => ({ ...livePartyMap }),
        equipItemToSlot,
        unequipSlot,
        toggleMainHandGrip,
        applyLoadoutPreset,
        openSavePresetForm,
        openEditPresetForm,
        closePresetForm,
        onPresetTargetChange,
        pullEquippedIntoPresetEditor,
        togglePresetSlotScope,
        submitPresetEditorForm,
        togglePresetForm: () => {
            if (presetEditor) closePresetForm();
            else openSavePresetForm(lastAppliedPresetId || '__new__');
        },
        saveCurrentAsPreset,
        deletePreset,
        deleteCustomPreset: deletePreset,
        restoreStarterPresets,
        quickToggleEquipByIndex,
        toggleCustomTagger: () => { showCustomTagger = !showCustomTagger; renderEquipModal(); },
        saveCustomGearTag,
        removeCustomGearTag,
        clearAllCustomGearTags,
        setBackpackCategory: (cat) => { bpCategoryFilter = cat; renderBackpackModal(); },
        clearBackpackSearch: () => {
            bpSearchQuery = '';
            const inp = document.getElementById('rpg-bp-search');
            if (inp) inp.value = '';
            renderBackpackRows();
        },
        stepBackpackQty,
        deleteBackpackItem,
        addBackpackItem,
        resetBackpack,
        rollDynamicWeaponMastery,
        rechargeItemCharges,
        SPELL_SCROLL_LIBRARY,
        useConsumableByIndex,
        openItemDetails: (idx) => {
            if (adapter && typeof adapter.openItemModal === 'function') {
                // Keep Backpack / Equipment modal open underneath in the Top Layer!
                const itemDlg = document.getElementById('item-modal');
                if (itemDlg) {
                    const onItemClose = () => {
                        itemDlg.removeEventListener('close', onItemClose);
                        applyEquipmentToSheet(true);
                    };
                    itemDlg.addEventListener('close', onItemClose);
                }
                adapter.openItemModal(idx);
            }
        },
        craftRecipe,
        unlockRecipeById,
        unlockRecipeByCode,
        setTradeTab: (tab) => {
            tradeActiveTab = tab;
            if (tab === 'messages' && msgActiveThreadId) markThreadRead(msgActiveThreadId);
            renderTradeModal();
        },
        setTradeRecipient: (id) => { tradeRecipient = id; renderTradeModal(); },
        setTradeMode: (mode) => { tradeMode = mode; renderTradeModal(); },
        onTradeItemChange,
        stepTradeItemQty,
        setTradeItemMaxQty,
        clampTradeItemQty,
        sendTransfer,
        acceptLiveTransfer,
        declineLiveTransfer,
        cancelOutgoingTransfer,
        claimOfflineTradeCode,
        saveBrowserFirebaseConfig,
        encodeTradeCode,
        lookupSharedItemLore,
        getSharedLootItemMeta: lookupSharedItemLore,
        getItemMeta,
        // Video-Game RPG HUD API
        openDirectWhisper,
        openRulesModal,
        openRestModal,
        isCombatActive,
        syncCombatModeLayout,
        syncCombatActionLocks,
        isTurnActionAvailable,
        toggleTurnAction,
        spendTurnAction,
        restoreTurnAction,
        resetTurnActions,
        renderActionEconomyBar,
        setRightColumnTab,
        setMobileTab,
        applyMobileTabLayout,
        setConcentration,
        dropConcentration,
        promptManualConcentration,
        triggerConcentrationCheck,
        rollConcentrationSave,
        toggleStatus,
        toggleStatusPicker,
        inspectStatus,
        renderStatusStrip,
        setDeathSavePip,
        recordManualDeathSave,
        rollDeathSave,
        isManualDiceMode,
        setManualDiceMode,
        toggleManualDiceMode,
        runManualDigitalFallback,
        registerManualAction,
        runManualAction,
        formatDicePillsHtml,
        computeBrutalCritGuide,
        logManualD20,
        logManualDamage,
        logManualHeal,
        logManualSpell,
        rollDigitalDamageFromManualSpec,
        setLastDamageContext,
        resolveEligibleFollowups,
        toggleFollowupDrawer,
        resolveWeaponCombatStats,
        getEquippedMeleeWeapons,
        publishInitiativeRoll,
        submitManualInitForm,
        submitManualHealForm,
        clearManualInputError,
        applySkillsFilter,
        toggleSkillsTrainedFilter,
        toggleAdvLock,
        toggleFabMenu,
        togglePartyHud,
        toggleDiceTray,
        toggleThemeTray,
        toggleFormatTray,
        setSheetTheme,
        setSheetViewMode,
        setTabletOrientationPref,
        getStoredViewMode,
        syncDiceFabBadge,
        consumeTempRollMode,
        setRollFollowup,
        triggerRollFollowup,
        rollBrutalCrit,
        renderPartyMiniHud,
        renderPublicCombatStrip,
        openPlayerNotesModal: () => openJournalReader(null),
        openNoteEditor: openJournalEditor,
        openNoteReader: openJournalReader
    };
})();
