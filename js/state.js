
function safeStorageGet(k, def) {
  try {
    const v = localStorage.getItem(k);
    return v !== null ? JSON.parse(v) : def;
  } catch (e) {
    return def;
  }
}
function safeStorageSet(k, val) {
  try {
    localStorage.setItem(k, JSON.stringify(val));
  } catch (e) {
    console.warn("Storage quota or access prevented:", e);
  }
}
// Persistent Game State & Expandable Real-TCG Card Registry Manager
(function () {
  const SAVE_KEY = "lucifer_chronicles_tcg_save_v1";

  const CARDS = window.CHRONICLE_CARDS || [];
  const CARDS_BY_ID = {};
  const CARDS_BY_SLUG = {};
  for (const c of CARDS) {
    CARDS_BY_ID[c.id] = c;
    CARDS_BY_SLUG[c.slug] = c;
  }
  const STARTER_DECKS = window.CHRONICLE_STARTER_DECKS || [];
  const BOSSES = window.CHRONICLE_BOSSES || [];

  const FACTIONS = [
    "REBORN",
    "WIXOSS",
    "BUILD_DIVIDE",
    "FORCE_OF_WILL",
    "SHADOWVERSE",
    "BLEACH",
    "FOOD_WARS",
    "MY_HERO_ACADEMIA",
    "DRAGON_BALL",
    "BATTLE_SPIRITS", "BUDDYFIGHT", "VANGUARD", "DUEL_MASTERS", "YUGIOH",
    "DIGIMON", "POKEMON", "NARUTO", "ONE_PIECE", "ONE_PUNCH_MAN",
    "BAKUGAN", "BEYBLADE", "IRUMA_KUN", "BLACK_CLOVER", "FARMING_LIFE", "DANMACHI", "ZATCH_BELL",
    "FAIRY_TAIL",
    "SPORTS_ANIME",
    "TORIKO",
  ];
  const FACTION_COLORS = {
    REBORN: "#f97316",
    WIXOSS: "#ec4899",
    BUILD_DIVIDE: "#e11d48",
    FORCE_OF_WILL: "#8b5cf6",
    SHADOWVERSE: "#06b6d4",
    FOOD_WARS: "#f59e0b",
    MY_HERO_ACADEMIA: "#38bdf8",
    DRAGON_BALL: "#f97316",
    SPORTS_ANIME: "#10b981",
    TORIKO: "#f59e0b",
    FAIRY_TAIL: "#f97316",
    BATTLE_SPIRITS: "#a855f7",
    BUDDYFIGHT: "#ec4899",
    VANGUARD: "#ef4444",
    DUEL_MASTERS: "#fbbf24",
    YUGIOH: "#38bdf8",
    DIGIMON: "#f97316",
    POKEMON: "#10b981",
    NARUTO: "#f97316",
    ONE_PIECE: "#eab308",
    ONE_PUNCH_MAN: "#ef4444",
    BAKUGAN: "#e11d48",
    BEYBLADE: "#0ea5e9",
    IRUMA_KUN: "#9333ea",
    BLACK_CLOVER: "#16a34a",
    FARMING_LIFE: "#84cc16",
    DANMACHI: "#f59e0b",
    ZATCH_BELL: "#eab308",
  };
  
  const RACES = [
    { code: "REBORN", label_tr: "Hitman Reborn! (Vongola & Alevler)", label_en: "Hitman Reborn!", icon: "🔥", desc_tr: "Tsuna, Reborn, Hibari, Mukuro ve Varia suikastçıları." },
    { code: "WIXOSS", label_tr: "WIXOSS (SIGNI & LRIG)", label_en: "WIXOSS", icon: "✨", desc_tr: "Seahorse, Poseidona, Baal ve WIXOSS SIGNI kartları." },
    { code: "BUILD_DIVIDE", label_tr: "Build Divide (Buster & Territory)", label_en: "Build Divide", icon: "⚔️", desc_tr: "Badratos, Deniz Ejderleri, Yılanlar ve Territoriler." },
    { code: "FORCE_OF_WILL", label_tr: "Force of Will (Resonator & Çan)", label_en: "Force of Will", icon: "📜", desc_tr: "Köpekbalıkları, İblisler, Böcekler ve Yargıçlar." },
    { code: "SHADOWVERSE", label_tr: "Shadowverse (Vanguard / Melek / Korsan)", label_en: "Shadowverse", icon: "🔮", desc_tr: "Alwida, Barbaros, Cerberus, Kaplumbağalar ve Melekler." },
    { code: "BLEACH", label_tr: "Bleach / Ruh Biçiciler & Quincy", label_en: "Bleach: Soul Reapers", icon: "⚔️", desc_tr: "Ichigo, Bankai kaptanları ve Sternritter." },
    { code: "FOOD_WARS", label_tr: "Food Wars / Gurme Şefler", label_en: "Food Wars", icon: "🍳", desc_tr: "Soma, Erina ve Totsuki Elitleri." },
    { code: "MY_HERO_ACADEMIA", label_tr: "My Hero Academia (Kahramanlar)", label_en: "My Hero Academia", icon: "💥", desc_tr: "Deku, All Might ve Bakugo." },
    { code: "SUPER_SAIYAN", label_tr: "Süper Saiyan / Ejder Savaşçısı (Dragon Ball)", label_en: "Super Saiyans", icon: "🐉", desc_tr: "Goku, Vegeta ve Saiyan savaşçıları." },
    { code: "DRAGON", label_tr: "Ejderha Irkı", label_en: "Dragons", icon: "🐲", desc_tr: "Kadim kanatlı ejderler, drago ve wyrmlar" },
    { code: "WARRIOR", label_tr: "Savaşçı / Şövalye", label_en: "Warriors & Knights", icon: "⚔️", desc_tr: "Savaşçılar, samuraylar, kılıç ustaları ve kahramanlar" },
    { code: "SPELLCASTER", label_tr: "Büyücü / Cadı", label_en: "Spellcasters & Mages", icon: "🧙", desc_tr: "Büyücüler, cadılar, rün ve lonca ustaları" },
    { code: "FIEND_DEMON", label_tr: "İblis / Şeytan", label_en: "Demons & Fiends", icon: "👿", desc_tr: "Yeraltı iblisleri, karanlık lordlar ve şeytanlar" },
    { code: "ANGEL_DIVINE", label_tr: "Melek / İlahi Varlık", label_en: "Angels & Divines", icon: "👼", desc_tr: "Işık melekleri, seraphlar ve kutsal tanrılar" },
    { code: "BEAST_MYTHIC", label_tr: "Vahşi / Efsanevi Canavar", label_en: "Beasts & Mythics", icon: "🦁", desc_tr: "Kurtlar, kimerolar, bakugan ve efsanevi yaratıklar" },
    { code: "CYBORG_MACHINE", label_tr: "Makine / Sibernetik", label_en: "Machines & Mechs", icon: "🤖", desc_tr: "Gelişmiş robotlar, battleroidler ve mecha birimler" },
    { code: "AQUA_MERMAID", label_tr: "Denizkızı / Su Halkı", label_en: "Mermaids & Aquatics", icon: "🧜", desc_tr: "Derin deniz yaratıkları, sirenler ve su ırkları" },
    { code: "SHINOBI_NINJA", label_tr: "Şinobi / Ninja Klanı", label_en: "Shinobi & Ninjas", icon: "🥷", desc_tr: "Gizli köy ninjaları, kage, anbu ve jutsu ustaları" },
    { code: "PIRATE_OUTLAW", label_tr: "Korsan / Denizci", label_en: "Pirates & Outlaws", icon: "🏴‍☠️", desc_tr: "Okyanus korsanları, denizciler ve devrimciler" },
    { code: "MAMODO_SPIRIT", label_tr: "Mamodo / Kadim Ruh", label_en: "Mamodo & Spirits", icon: "✨", desc_tr: "Büyü kitabı mamodoları, element ruhları ve sözleşmeliler" },
    { code: "ATHLETE_STRIKER", label_tr: "Sporcu / Forvet Efsanesi", label_en: "Athletes & Strikers", icon: "⚽", desc_tr: "Efsanevi futbolcular, smaçörler, koşucular ve boksörler" },
    { code: "ALIEN_COSMIC", label_tr: "Uzaylı / Kozmik Varlık", label_en: "Aliens & Cosmic", icon: "🛸", desc_tr: "Yıldızlararası varlıklar, galaksi gezginleri ve uzaylılar" },
    { code: "UNDEAD_GHOST", label_tr: "Zombi / Hayalet", label_en: "Undead & Ghosts", icon: "👻", desc_tr: "Ölümsüz hortlaklar, vampirler ve gölgeler" },
    { code: "INSECT_PLANT", label_tr: "Böcek / Doğa Halkı", label_en: "Insects & Flora", icon: "🦗", desc_tr: "Dev böcekler, orman koruyucuları ve bitkiler" },
    { code: "FAIRY_ELF", label_tr: "Peri / Elf Halkı", label_en: "Fairies & Elves", icon: "🧝", desc_tr: "Işık perileri, orman elfleri ve sylphler" },
    { code: "TITAN_GIANT", label_tr: "Dev / Golem", label_en: "Giants & Golems", icon: "🗿", desc_tr: "Dağ titanları, kadim golemler ve tepegözler" },
    { code: "HUMANKIND", label_tr: "İnsan Irkı / Faniler", label_en: "Humankind & Mortals", icon: "👤", desc_tr: "İnsan savaşçılar, stratejistler ve faniler" }
  ];

  const TYPES = ["CREATURE", "SPELL", "ARTIFACT", "TRAP"];
  const CIVS = ["RED", "YELLOW", "GREEN", "BLUE", "GRAY", "BLACK"];
  const CIV_COLORS = {
    RED: "#ef4444",
    YELLOW: "#eab308",
    GREEN: "#22c55e",
    BLUE: "#3b82f6",
    GRAY: "#cbd5e1",
    BLACK: "#7c3aed",
  };
  const CIV_ICONS = {
    RED: "🔴",
    YELLOW: "🟡",
    GREEN: "🟢",
    BLUE: "🔵",
    GRAY: "⚪",
    BLACK: "⚫",
  };
  const RARITIES = ["COMMON", "RARE", "EPIC", "LEGENDARY", "MYTHIC"];
  const RARITY_COLORS = {
    COMMON: "#94a3b8",
    RARE: "#38bdf8",
    EPIC: "#c084fc",
    LEGENDARY: "#fbbf24",
    MYTHIC: "#f43f5e",
  };

  const ACHIEVEMENTS = [
    { id: "first_blood", icon: "⚔️", tr: "İlk Zafer", en: "First Victory", desc_tr: "İlk düellonu kazan.", desc_en: "Win your first duel.", rewardGold: 150, check: s => s.stats.duelsWon >= 1 },
    { id: "duelist_5", icon: "🛡️", tr: "Beş Evren Gazisi", en: "Multiverse Veteran", desc_tr: "5 düello kazan.", desc_en: "Win 5 duels.", rewardGold: 300, check: s => s.stats.duelsWon >= 5 },
    { id: "pack_opener", icon: "📦", tr: "Paket Avcısı", en: "Pack Ripper", desc_tr: "3 booster paketi aç.", desc_en: "Open 3 booster packs.", rewardGold: 200, check: s => s.stats.packsOpened >= 3 },
    { id: "trap_master", icon: "⚡", tr: "Tuzak & Burst Ustası", en: "Trap & Burst Master", desc_tr: "Düelloda 2 Tuzak, Burst veya Shield Trigger patlat.", desc_en: "Trigger 2 Traps, Bursts or Shield Triggers.", rewardGold: 220, check: s => s.stats.trapsTriggered >= 2 },
    { id: "bs_slayer", icon: "🐉", tr: "Battle Spirits Galibi", en: "Battle Spirits Victor", desc_tr: "Cehennem Kralı Luciferd'ı yen.", desc_en: "Defeat HellRouseKing Luciferd.", rewardGold: 200, check: s => (s.bossWins["boss_bs"] || 0) > 0 },
    { id: "bf_slayer", icon: "🕰️", tr: "Buddyfight Galibi", en: "Buddyfight Victor", desc_tr: "Rucifiel Re:B'yi yen.", desc_en: "Defeat Rucifiel Re:B.", rewardGold: 250, check: s => (s.bossWins["boss_bf"] || 0) > 0 },
    { id: "vg_slayer", icon: "🏈", tr: "Vanguard Galibi", en: "Vanguard Victor", desc_tr: "Dudley Lucifer'ı yen.", desc_en: "Defeat Dudley Lucifer.", rewardGold: 300, check: s => (s.bossWins["boss_vg"] || 0) > 0 },
    { id: "dm_slayer", icon: "🌹", tr: "Duel Masters Galibi", en: "Duel Masters Victor", desc_tr: "Kara Lucifer'ı yen.", desc_en: "Defeat Black Lucifer.", rewardGold: 350, check: s => (s.bossWins["boss_dm"] || 0) > 0 },
    { id: "emperor_slayer", icon: "👑", tr: "İmparator Fatihi", en: "Emperor Conqueror", desc_tr: "Herhangi bir İmparator Boss'unu yen.", desc_en: "Defeat any Emperor Warlord Boss.", rewardGold: 400, check: s => ["boss_emp_bs", "boss_emp_bf", "boss_emp_vg", "boss_emp_dm", "boss_emp_ygo"].some(id => (s.bossWins[id] || 0) > 0) },
    { id: "ygo_slayer", icon: "👼", tr: "Darklord Fatihi", en: "Darklord Conqueror", desc_tr: "İlk Karanlık Lordu'nu yen.", desc_en: "Defeat The First Darklord.", rewardGold: 450, check: s => (s.bossWins["boss_ygo"] || 0) > 0 },
    { id: "pantheon_slayer", icon: "🌟", tr: "İmparator Panteonu Lordu", en: "Lord of the Sovereign Pantheon", desc_tr: "Beş Evrenin Hükümdarı Final Boss'unu yen.", desc_en: "Defeat the Final 5-World Sovereign Boss.", rewardGold: 1000, check: s => (s.bossWins["boss_pantheon"] || 0) > 0 },
    { id: "digimon_gods_slayer", icon: "🧬", tr: "Tanrı Digimon Fatihi", en: "Digimon Pantheon Victor", desc_tr: "İlahi Dijital Panteon Boss'unu yen.", desc_en: "Defeat the Digital Pantheon Sovereign Boss.", rewardGold: 650, check: s => (s.bossWins["boss_digimon_gods"] || 0) > 0 },
    { id: "pokemon_gods_slayer", icon: "✨", tr: "Pokémon Tanrıları Fatihi", en: "Pokémon Pantheon Victor", desc_tr: "Hall of Origin Boss'u Arceus VSTAR'ı yen.", desc_en: "Defeat Hall of Origin Arceus VSTAR & Creation Trio.", rewardGold: 750, check: s => (s.bossWins["boss_pokemon_gods"] || 0) > 0 },
    { id: "naruto_slayer", icon: "🍥", tr: "Uchiha Efsanesi", en: "Uchiha Legend", desc_tr: "Sasuke Uchiha & Taka Boss'unu yen.", desc_en: "Defeat Sasuke Uchiha & Taka Boss.", rewardGold: 800, check: s => (s.bossWins["boss_naruto_sasuke"] || 0) > 0 },
    { id: "one_piece_slayer", icon: "🏴‍☠️", tr: "Grand Line Fatihi", en: "Grand Line Conqueror", desc_tr: "Sanji, Senor Pink, Shaka & Shyarly İttifakını yen.", desc_en: "Defeat Grand Line Alliance Boss.", rewardGold: 850, check: s => (s.bossWins["boss_one_piece"] || 0) > 0 },
    { id: "opm_slayer", icon: "🥊", tr: "S-Class Kahraman", en: "S-Class Hero", desc_tr: "Tanktop Master, Tanktop Tiger & Saitama Boss'unu yen.", desc_en: "Defeat Tanktop Master, Tanktop Tiger & Saitama Boss.", rewardGold: 900, check: s => (s.bossWins["boss_opm_tanktop"] || 0) > 0 },
    { id: "bey_d_slayer", icon: "🌀", tr: "Bit-Beast Ustası", en: "Bit-Beast Champion", desc_tr: "Dragoon MS & Black Dranzer Boss'unu yen.", desc_en: "Defeat Dragoon MS & Black Dranzer Boss.", rewardGold: 1000, check: s => (s.bossWins["boss_beyblade_d"] || 0) > 0 },
    { id: "bakugan_d_slayer", icon: "🔥", tr: "Vestroia Fatihi", en: "Vestroia Conqueror", desc_tr: "Vestroia Devası Bakugan Boss'unu yen.", desc_en: "Defeat Bakugan Colossus of Vestroia Boss.", rewardGold: 1000, check: s => (s.bossWins["boss_bakugan_d"] || 0) > 0 },
    { id: "d_multiverse_slayer", icon: "🌐", tr: "D-Serisi Çoklu Evren Lordu", en: "D-Series Multiverse Sovereign", desc_tr: "Bölüm VI'daki tüm 9 D-Evreni Boss'unu yen.", desc_en: "Defeat all 9 Act VI D-Series Multiverse Bosses.", rewardGold: 3000, check: s => ["boss_bakugan_d", "boss_beyblade_d", "boss_digimon_d", "boss_iruma_d", "boss_blackclover_d", "boss_farming_d", "boss_danmachi_d", "boss_pokemon_d", "boss_opm_d"].every(id => (s.bossWins[id] || 0) > 0) },
    { id: "bs_fox_slayer", icon: "🦊", tr: "Dokuz Kuyruk Fatihi", en: "Nine-Tails Conqueror", desc_tr: "Battle Spirits Tilki Boss'u Gayatri-Fox-Om'u yen.", desc_en: "Defeat Battle Spirits Fox Boss Gayatri-Fox-Om.", rewardGold: 900, check: s => (s.bossWins["boss_bs_fox"] || 0) > 0 },
    { id: "bf_genie_slayer", icon: "🧞", tr: "72 Sütun Cin Hükümdarı", en: "Master of 72 Pillars", desc_tr: "Buddyfight Cin Boss'u Genie Gardra & Tyrant Jinn'i yen.", desc_en: "Defeat Buddyfight Genie Boss Genie Gardra & Tyrant Jinn.", rewardGold: 950, check: s => (s.bossWins["boss_bf_genie"] || 0) > 0 },
    { id: "vg_lion_slayer", icon: "🦁", tr: "Tüm Ulusların Aslan Kralı", en: "Lion Sovereign of All Nations", desc_tr: "Vanguard Aslan Boss'u Platina Ezel & Daikaiser Leon'u yen.", desc_en: "Defeat Vanguard All-Nations Lion Boss.", rewardGold: 1000, check: s => (s.bossWins["boss_vg_lion"] || 0) > 0 },
    { id: "dm_genie_slayer", icon: "🪔", tr: "Lamba Cinleri Fatihi", en: "Lamp Djinn Conqueror", desc_tr: "Duel Masters Cin Boss'u Baal Balalaku & O'Flayer'ı yen.", desc_en: "Defeat Duel Masters Djinn Boss Baal Balalaku & O'Flayer.", rewardGold: 900, check: s => (s.bossWins["boss_dm_genie"] || 0) > 0 },
    { id: "digimon_ninja_slayer", icon: "🥷", tr: "Gölgelerin Büyük Ustası", en: "Grand Shinobi Victor", desc_tr: "Digimon Ninja Boss'u Ravmon Burst Mode & Fumamon'u yen.", desc_en: "Defeat Digimon Ninja Boss Ravmon Burst Mode & Fumamon.", rewardGold: 1000, check: s => (s.bossWins["boss_digimon_ninja"] || 0) > 0 },
    { id: "five_rosters_slayer", icon: "👑", tr: "5 Efsanevi Arşiv Şampiyonu", en: "5-Archetype Grand Champion", desc_tr: "Bölüm VII'deki 5 Arşiv Boss'unun tamamını yen.", desc_en: "Defeat all 5 Act VII Archetype Bosses.", rewardGold: 3000, check: s => ["boss_bs_fox", "boss_bf_genie", "boss_vg_lion", "boss_dm_genie", "boss_digimon_ninja"].every(id => (s.bossWins[id] || 0) > 0) },
    { id: "zatch_bell_slayer", icon: "⚡", tr: "Altın Büyü Kitabı Kralı", en: "King of the Golden Spellbook", desc_tr: "Zatch Bell Mamodo Kralı Boss'unu yen.", desc_en: "Defeat Zatch Bell Mamodo King Boss.", rewardGold: 1500, check: s => (s.bossWins["boss_zatch_bell_king"] || 0) > 0 },
    { id: "pokemon_mamodo_slayer", icon: "🎴", tr: "Mamodo-Pokémon Ayna Fatihi", en: "Mamodo-Pokémon Mirror Victor", desc_tr: "Mamodo Aynası Pokémon TCG Konseyi Boss'unu yen.", desc_en: "Defeat Mamodo-Mirror Pokémon Council Boss.", rewardGold: 1500, check: s => (s.bossWins["boss_pokemon_mamodo"] || 0) > 0 },
    { id: "act8_champion", icon: "📖", tr: "Bölüm VIII Mamodo & Ayna Şampiyonu", en: "Act VIII Mamodo & Mirror Champion", desc_tr: "Bölüm VIII'deki Zatch Bell ve Pokémon Ayna Boss'larını yen.", desc_en: "Defeat both Act VIII Zatch Bell & Pokémon Mirror Bosses.", rewardGold: 3500, check: s => ["boss_zatch_bell_king", "boss_pokemon_mamodo"].every(id => (s.bossWins[id] || 0) > 0) },
    { id: "ancient_wisemon_slayer", icon: "🪞", tr: "Kadim Çelik Ayna Fatihi", en: "Ancient Steel Mirror Victor", desc_tr: "AncientWisemon Boss'unu yen.", desc_en: "Defeat AncientWisemon: Space-Time Steel Sovereign.", rewardGold: 1600, check: s => (s.bossWins["boss_ancient_wisemon"] || 0) > 0 },
    { id: "mirror_council_slayer", icon: "🔮", tr: "5 Evrenin Ayna Bilgesi", en: "5-World Mirror Sage Victor", desc_tr: "Büyük Ayna Konseyi (BS•BF•VG•DM•PK) Boss'unu yen.", desc_en: "Defeat Grand Mirror Council Boss.", rewardGold: 1800, check: s => (s.bossWins["boss_5world_mirror_sages"] || 0) > 0 },
    { id: "act9_champion", icon: "🏛️", tr: "Bölüm IX Ayna & Bilgelik Şampiyonu", en: "Act IX Mirror & Wisdom Champion", desc_tr: "Bölüm IX'daki tüm AncientWisemon & Ayna Boss'larını yen.", desc_en: "Defeat all Act IX AncientWisemon & Mirror Bosses.", rewardGold: 3500, check: s => ["boss_ancient_wisemon", "boss_5world_mirror_sages"].every(id => (s.bossWins[id] || 0) > 0) },
    { id: "bs_purple_hades_slayer", icon: "☠️", tr: "Mor Hades Sözleşmesi Fatihi", en: "Purple Hades Contract Victor", desc_tr: "Mor (紫) Hades Yeraltı Boss'unu yen.", desc_en: "Defeat Hades: Purple Underworld Contract Boss.", rewardGold: 1800, check: s => (s.bossWins["boss_bs_purple_hades"] || 0) > 0 },
    { id: "bs_purple_eclipse_slayer", icon: "🟣", tr: "Mor Tutulma & Tenmaou Fatihi", en: "Purple Eclipse & God-Sechs Victor", desc_tr: "Tenmaou God-Sechs & Mor 転醒 Boss'unu yen.", desc_en: "Defeat Demon King God-Sechs & Purple Eclipse Boss.", rewardGold: 2200, check: s => (s.bossWins["boss_bs_purple_eclipse"] || 0) > 0 },
    { id: "act10_champion", icon: "👑", tr: "Bölüm X Mor İmparatorluğu Şampiyonu", en: "Act X Purple Empire Champion", desc_tr: "Bölüm X'daki tüm Battle Spirits Mor (紫) Boss'larını yen.", desc_en: "Defeat all Act X Battle Spirits Purple (紫) Bosses.", rewardGold: 4000, check: s => ["boss_bs_purple_hades", "boss_bs_purple_eclipse"].every(id => (s.bossWins[id] || 0) > 0) },
    { id: "bf_ofc_dragon_slayer", icon: "🐲", tr: "Ejderhanın İlahı & Gargantua Fatihi", en: "Deity Dragon & Gargantua Victor", desc_tr: "Bölüm XI Buddyfight Dragon & Gargantua Boss'unu yen.", desc_en: "Defeat Act XI Buddyfight Dragon Deity & Gargantua Boss.", rewardGold: 2000, check: s => (s.bossWins["boss_bf_official_dragon_god"] || 0) > 0 },
    { id: "bf_ofc_lost_slayer", icon: "🕳️", tr: "Lost World & Chaos Fatihi", en: "Lost World & Chaos Destroyer", desc_tr: "Bölüm XI Buddyfight Lost World & Chaos Boss'unu yen.", desc_en: "Defeat Act XI Buddyfight Lost World & Chaos Boss.", rewardGold: 2500, check: s => (s.bossWins["boss_bf_official_lost_world"] || 0) > 0 },
    { id: "act11_champion", icon: "🏆", tr: "Bölüm XI Buddyfight Büyük Şampiyonu", en: "Act XI Official Buddyfight Grand Champion", desc_tr: "Bölüm XI'deki tüm Buddyfight Resmi Boss'larını yen.", desc_en: "Defeat all Act XI Official Buddyfight Bosses.", rewardGold: 5000, check: s => ["boss_bf_official_dragon_god", "boss_bf_official_lost_world"].every(id => (s.bossWins[id] || 0) > 0) },
    { id: "bs_civ_light_fire", icon: "🔥", tr: "Kırmızı • Sarı • Gri Uygarlık Fatihi", en: "Red • Yellow • Gray Civilizations Victor", desc_tr: "Bölüm XII Güneş & Çelik Uygarlıklar Konseyi Boss'unu yen.", desc_en: "Defeat Act XII Red/Yellow/Gray Civilizations Council Boss.", rewardGold: 3000, check: s => (s.bossWins["boss_bs_civ_solar_steel"] || 0) > 0 },
    { id: "bs_civ_nature_ocean", icon: "🌊", tr: "Yeşil • Mavi • Siyah Uygarlık Fatihi", en: "Green • Blue • Black Civilizations Victor", desc_tr: "Bölüm XII Doğa, Okyanus & Karanlık Uygarlıklar Boss'unu yen.", desc_en: "Defeat Act XII Green/Blue/Black Civilizations Sovereign Boss.", rewardGold: 3000, check: s => (s.bossWins["boss_bs_civ_abyss_nature"] || 0) > 0 },
    { id: "act12_champion", icon: "🌈", tr: "6 Uygarlığın Yüce Hükümdarı", en: "Supreme Lord of All 6 Civilizations", desc_tr: "Bölüm XII'deki tüm 6 Battle Spirits Uygarlığı Boss'larını yen.", desc_en: "Defeat all Act XII Battle Spirits 6-Civilization Bosses.", rewardGold: 6000, check: s => ["boss_bs_civ_solar_steel", "boss_bs_civ_abyss_nature"].every(id => (s.bossWins[id] || 0) > 0) },
    { id: "vg_ofc_overdress_slayer", icon: "🔥", tr: "OverDress & Nirvana Ejder Fatihi", en: "OverDress & Nirvana Dragon Victor", desc_tr: "Bölüm XIII Dragon Empire & Keter Sanctuary Boss'unu yen.", desc_en: "Defeat Act XIII Dragon Empire & Keter Sanctuary Boss.", rewardGold: 3500, check: s => (s.bossWins["boss_vg_official_overdress"] || 0) > 0 },
    { id: "vg_ofc_overtrigger_slayer", icon: "🌟", tr: "OverTrigger & G-Stride Fatihi", en: "OverTrigger & G-Stride Sovereign", desc_tr: "Bölüm XIII Dark States & Lyrical Monasterio OverTrigger Boss'unu yen.", desc_en: "Defeat Act XIII Dark States & OverTrigger Boss.", rewardGold: 4000, check: s => (s.bossWins["boss_vg_official_overtrigger"] || 0) > 0 },
    { id: "act13_champion", icon: "🛡️", tr: "Bölüm XIII Vanguard Büyük Şampiyonu", en: "Act XIII Official Vanguard Grand Champion", desc_tr: "Bölüm XIII'teki tüm Cardfight!! Vanguard Boss'larını yen.", desc_en: "Defeat all Act XIII Cardfight!! Vanguard Official Bosses.", rewardGold: 7500, check: s => ["boss_vg_official_overdress", "boss_vg_official_overtrigger"].every(id => (s.bossWins[id] || 0) > 0) },
    { id: "dm_ofc_dragons_slayer", icon: "🔥", tr: "Bolshack & Dogiragon Devrim Fatihi", en: "Bolshack & Dogiragon Revolution Victor", desc_tr: "Bölüm XIV Bolshack, Dogiragon & 5 Uygarlık Ejderleri Boss'unu yen.", desc_en: "Defeat Act XIV Bolshack & Dogiragon Revolution Boss.", rewardGold: 4500, check: s => (s.bossWins["boss_dm_official_bolshack"] || 0) > 0 },
    { id: "dm_ofc_abyss_zenith_slayer", icon: "💀", tr: "Zero Zenith & Abyssal Devler Fatihi", en: "Zero Zenith & Abyss Sovereign Victor", desc_tr: "Bölüm XIV Zenith, Abyss & Twinpact Boss'unu yen.", desc_en: "Defeat Act XIV Zero Zenith, Abyss & Twinpact Boss.", rewardGold: 5000, check: s => (s.bossWins["boss_dm_official_abyss_zenith"] || 0) > 0 },
    { id: "act14_champion", icon: "👑", tr: "Bölüm XIV Duel Masters Büyük Şampiyonu", en: "Act XIV Official Duel Masters Grand Champion", desc_tr: "Bölüm XIV'teki tüm Takara Tomy Duel Masters Boss'larını yen.", desc_en: "Defeat all Act XIV Official Takara Tomy Duel Masters Bosses.", rewardGold: 9000, check: s => ["boss_dm_official_bolshack", "boss_dm_official_abyss_zenith"].every(id => (s.bossWins[id] || 0) > 0) },
  ];

  // ===== PREMIUM KART KILIDI =====
  // 4 Shopier destesinin kartlari normal oyunda KILITLI.
  // Sadece satin alma onayi (NDX_UNLOCKED[productId]) varsa envantere girer.
  var PREMIUM_DECKS = {
    "53650751": { ad: "NDX Impact Destesi", test: function (c) {
        var n = String(c.name_en || ""), k = String(c.code || "");
        return /Gargantua|Impact/i.test(n) || k.indexOf("TD01/") === 0 || k.indexOf("BT01/") === 0;
      } },
    "53650752": { ad: "NDX Lost Dimension Destesi", test: function (c) {
        return /Lost|Dimension|Chaos/i.test(String(c.name_en || ""));
      } },
    "53650753": { ad: "NDX 10. Yil Koleksiyon Seti", test: function (c) {
        return String(c.code || "").indexOf("10th/") === 0 || /"Re:[BS]"/.test(String(c.name_en || ""));
      } },
    "53650754": { ad: "NDX Vol.3 Yukseltme Paketi (50 TL)", test: function (c) {
        var k = String(c.code || "");
        return k.indexOf("DZ-") === 0 || k.indexOf("D-BT") === 0 || k.indexOf("D-CBT") === 0;
      } },
    // 1 TL test urunu: SADECE kilit acma testi, 2 kart verir (50 TL'lik urunun degeri kalsin)
    "53650757": { ad: "NDX Test Urunu (1 TL - 2 kart)", test: function (c) {
        var k = String(c.code || "");
        return k.indexOf("DZ-TB01/") === 0;
      } }
  };

  // Bir kart hangi urune ait? ONCELIK SIRASI: en ozel olan once.
  // Boylece bir kart YALNIZCA tek urune ait olur (cakisma yok).
  var PREMIUM_ORDER = ["53650757", "53650754", "53650753", "53650751", "53650752"];

  function premiumDeckOf(card) {
    if (!card) return null;
    var bf = card.faction === "BUDDYFIGHT" || String(card.universe || "").indexOf("Buddyfight") >= 0;
    if (!bf) return null;
    for (var i = 0; i < PREMIUM_ORDER.length; i++) {
      var id = PREMIUM_ORDER[i];
      var P = PREMIUM_DECKS[id];
      if (!P) continue;
      try { if (P.test(card)) return id; } catch (e) {}
    }
    return null;
  }

  // Satin alinan urunler
  function unlockedProducts() {
    try { return JSON.parse(localStorage.getItem("NDX_UNLOCKED") || "{}"); } catch (e) { return {}; }
  }

  function isPremiumLocked(card) {
    var pid = premiumDeckOf(card);
    if (!pid) return false;            // premium degil → serbest
    return !unlockedProducts()[pid];   // odeme yoksa kilitli
  }

  // ===== ODEME ONAYI GELINCE KARTLARI ENVANTERE YAZ =====
  // syncEntitlements bunu cagirir. Donus: eklenen kart sayisi.
  // Vitrinde yazan kart sayisi = acilacak kart sayisi. Fazlasi YOK.
  var DECK_SIZES = { "53650751": 52, "53650752": 30, "53650753": 60, "53650754": 10, "53650757": 10 };

  // VERILDI DAMGASI: her urun SADECE BIR KEZ kart verir.
  function grantedProducts() {
    try { return JSON.parse(localStorage.getItem("NDX_GRANTED") || "{}"); } catch (e) { return {}; }
  }
  function markGranted(pid) {
    var g = grantedProducts(); g[String(pid)] = Date.now();
    try { localStorage.setItem("NDX_GRANTED", JSON.stringify(g)); } catch (e) {}
  }

  function unlockDeckToCollection(productId) {
    var pid = String(productId);
    var P = PREMIUM_DECKS[pid];
    if (!P) return 0;

    // Daha once verildiyse TEKRAR VERME
    if (grantedProducts()[pid]) return 0;

    var hedef = DECK_SIZES[pid] || 10;
    // SADECE hic sahip olunmayan (0) kartlar. Boylece tekrar sync'te ek vermez.
    var havuz = [];
    for (var i = 0; i < CARDS.length; i++) {
      var c = CARDS[i];
      if (premiumDeckOf(c) !== pid) continue;
      if ((STATE.collection[c.id] || 0) === 0) havuz.push(c);
    }
    if (!havuz.length) return 0;

    // Karistir, ilk N tanesini ver
    for (var j = havuz.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var t = havuz[j]; havuz[j] = havuz[k]; havuz[k] = t;
    }
    var secilen = havuz.slice(0, Math.min(hedef, havuz.length));
    var eklenen = 0;
    secilen.forEach(function (c) {
      var max = getMaxCopyRule(c);
      STATE.collection[c.id] = max;   // 0 → tam kopya (3)
      eklenen++;
    });
    if (eklenen > 0) { markGranted(pid); save(); }
    return eklenen;
  }

  function createDefaultState() {
    const col = {};
    // Grant full playsets so players can test & customize immediately!
    // AMA: satin alinmamis premium deste kartlari KILITLI kalir.
    for (const c of CARDS) {
      const isOT = (c.keywords || []).includes("OVERTRIGGER");
      col[c.id] = isPremiumLocked(c) ? 0 : (isOT ? 1 : 3);
    }
    const decks = STARTER_DECKS.map(sd => ({
      id: sd.id,
      name_tr: sd.name_tr,
      name_en: sd.name_en,
      faction: sd.faction,
      cardIds: sd.cardIds.slice(),
      isStarter: true,
    }));
    return {
      gold: 800,
      dust: 400,
      packs: 3,
      creativeMode: true,
      collection: col,
      decks,
      activeDeckId: decks[0] ? decks[0].id : null,
      bossWins: {},
      unlockedAchievements: {},
      stats: {
        duelsPlayed: 0,
        duelsWon: 0,
        cardsPlayed: 0,
        trapsTriggered: 0,
        damageDealt: 0,
        packsOpened: 0,
      },
      settings: {
        lang: "tr",
        crtScanlines: true,
        showFps: true,
        animSpeed: 1,
        bgmVol: 0.42,
        sfxVol: 0.72,
        muted: false,
      },
    };
  }

  function loadState() {
    const def = createDefaultState();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      // Merge newly added batch cards & starter decks automatically into existing saves
      const col = { ...def.collection, ...(parsed.collection || {}) };
      for (const c of CARDS) {
        if (!col[c.id]) {
          col[c.id] = (c.keywords || []).includes("OVERTRIGGER") ? 1 : 3;
        }
      }
      const existingDecks = (parsed.decks && parsed.decks.length) ? parsed.decks.slice() : def.decks.slice();
      const deckIds = new Set(existingDecks.map(d => d.id));
      for (const sd of def.decks) {
        const foundIdx = existingDecks.findIndex(d => d.id === sd.id);
        if (foundIdx === -1) {
          existingDecks.push(sd);
        } else if (existingDecks[foundIdx].isStarter) {
          // Always keep official starter decks up to date with fresh card IDs and names!
          existingDecks[foundIdx] = sd;
        }
      }
      return {
        ...def,
        ...parsed,
        stats: { ...def.stats, ...(parsed.stats || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) },
        collection: col,
        decks: existingDecks,
      };
    } catch (e) {
      return def;
    }
  }

  const STATE = loadState();

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(STATE));
    } catch (e) {}
  }

  function resetSave() {
    const fresh = createDefaultState();
    Object.keys(STATE).forEach(k => delete STATE[k]);
    Object.assign(STATE, fresh);
    save();
  }

  function getMaxCopyRule(card) {
    if (!card) return 3;
    if ((card.keywords || []).includes("OVERTRIGGER")) return 1;
    return 3;
  }

  function getOwnedCount(cardId) {
    const c = CARDS_BY_ID[cardId];
    if (!c) return 0;
    // Nostalgia Duelists DX: Full Access Collection (No locked cards!)
    return getMaxCopyRule(c);
  }

  function addCardToCollection(cardId, amount = 1) {
    const c = CARDS_BY_ID[cardId];
    if (!c) return { added: 0, dustGained: 0 };
    const maxCopies = getMaxCopyRule(c);
    const cur = STATE.collection[cardId] || 0;
    let added = 0;
    let dustGained = 0;
    for (let i = 0; i < amount; i++) {
      if (cur + added < maxCopies) added++;
      else dustGained += c.dust;
    }
    if (added > 0) STATE.collection[cardId] = cur + added;
    if (dustGained > 0) STATE.dust += dustGained;
    return { added, dustGained };
  }

  function getActiveDeck() {
    return STATE.decks.find(d => d.id === STATE.activeDeckId) || STATE.decks[0];
  }

  function checkAchievements() {
    const newly = [];
    for (const ach of ACHIEVEMENTS) {
      if (!STATE.unlockedAchievements[ach.id] && ach.check(STATE)) {
        STATE.unlockedAchievements[ach.id] = true;
        STATE.gold += ach.rewardGold;
        newly.push(ach);
      }
    }
    if (newly.length) save();
    return newly;
  }

  window.CARDS = CARDS;
  window.CARDS_BY_ID = CARDS_BY_ID;
  window.CARDS_BY_SLUG = CARDS_BY_SLUG;
  window.STARTER_DECKS = STARTER_DECKS;
  window.BOSSES = BOSSES;
  window.ACHIEVEMENTS = ACHIEVEMENTS;
  window.APP_STATE = STATE;
  window.STORE = {
    FACTIONS,
    FACTION_COLORS,
    CIVS,
    CIV_COLORS,
    CIV_ICONS,
    TYPES,
    RACES,
    RARITIES,
    RARITY_COLORS,
    getMaxCopyRule,
    save,
    resetSave,
    getOwnedCount,
    addCardToCollection,
    premiumDeckOf,
    isPremiumLocked,
    unlockDeckToCollection,
    PREMIUM_DECKS,
    DECK_SIZES,
    grantedProducts,
    getActiveDeck,
    checkAchievements,
  };
})();
