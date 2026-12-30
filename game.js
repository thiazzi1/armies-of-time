// GAME.JS: Shared deterministic rules, 45 units (America / Russia / China), map generator,
// and isometric 3D Canvas 2D renderer used by both tv.html and index.html.
(function (root) {
  'use strict';

  const FACTIONS = {
    america: { id: 'america', name: 'America', badge: 'US', aog: 'Zamorak', accent: '#3b82f6', desc: 'Rallies Volunteers, Sun Priest magic, Frogman hijack & Flame Tank' },
    russia:  { id: 'russia',  name: 'Russia',  badge: 'RU', aog: 'Bandos',  accent: '#ef4444', desc: 'Def-shredding Shaman, paralyzing Katyusha, Fog & Tsar-Mech' },
    china:   { id: 'china',   name: 'China',   badge: 'CN', aog: 'Guthix',  accent: '#f59e0b', desc: 'Forest mastery, +5 HP Alchemist, Bombard artillery & Dragon-Titan' }
  };

  const RING_COLORS = {
    blue:    { id: 'blue',    label: 'Blue',    outer: 'rgba(0,220,255,0.45)',  mid: '#00d9ff', core: '#cffafe', badge: '#38bdf8' },
    red:     { id: 'red',     label: 'Red',     outer: 'rgba(255,55,40,0.48)',  mid: '#ef4444', core: '#fee2e2', badge: '#f87171' },
    gold:    { id: 'gold',    label: 'Gold',    outer: 'rgba(250,204,21,0.46)', mid: '#f59e0b', core: '#fef9c3', badge: '#facc15' },
    emerald: { id: 'emerald', label: 'Emerald', outer: 'rgba(16,185,129,0.46)', mid: '#10b981', core: '#d1fae5', badge: '#34d399' },
    purple:  { id: 'purple',  label: 'Purple',  outer: 'rgba(168,85,247,0.46)', mid: '#a855f7', core: '#f3e8ff', badge: '#c084fc' },
    orange:  { id: 'orange',  label: 'Orange',  outer: 'rgba(249,115,22,0.46)', mid: '#f97316', core: '#ffedd5', badge: '#fb923c' }
  };
  const RING_ORDER = ['blue', 'red', 'gold', 'emerald', 'purple', 'orange'];

  const MAP_SIZES = {
    small:  { id: 'small',  label: 'Small (12×10)',  cols: 12, rows: 10 },
    medium: { id: 'medium', label: 'Medium (15×12)', cols: 15, rows: 12 },
    large:  { id: 'large',  label: 'Large (18×14)',  cols: 18, rows: 14 }
  };

  const STRUCTURES = {
    V: { id: 'V', name: 'Village', str: 10, mp: 25, vp: 25, def: 0.20, heal: 2 },
    P: { id: 'P', name: 'Portal',  str: 10, mp: 50, vp: 50, def: 0.00, heal: 0 },
    T: { id: 'T', name: 'Tower',   str: 15, mp: 75, vp: 75, def: 0.30, heal: 0 }
  };

  const THEMES = {
    temperate: {
      label: 'Temperate',
      sky: '#182016',
      openA: '#6c823d', openB: '#5f7434', turfSpeck: 'rgba(34,48,18,0.28)', turfHi: 'rgba(176,204,102,0.22)',
      slabLeft: '#4e3f2d', slabRight: '#362b1f', slabLip: '#52632b',
      road: '#7c766c', roadHi: '#968f84', roadEdge: '#4f4a42',
      forestBg: '#4c5f2c', pineDark: '#26381c', pineMid: '#3d572a', pineLight: '#6b8744', trunk: '#4a3520',
      waterTop: '#2c82b0', waterDeep: '#1d5d82', bank: '#46542b', ripple: '#a5e1ff',
      swampTop: '#4a5a3c', swampPool: '#2c3d2d',
      mtnDark: '#4d5256', mtnMid: '#787e82', mtnLight: '#a6aeb3', mtnSnow: '#eef2f5',
      villageWall: '#e2d7be', villageShade: '#b5a78c', villageRoof: '#8f2d27', villageRoofShade: '#661f1b',
      towerLight: '#9ca3a8', towerShade: '#656c70', towerDark: '#44494d',
      grid: 'rgba(18,24,14,0.26)',
      portalA: '#06b6d4', portalB: '#6366f1', portalCore: '#e0f2fe'
    },
    desert: {
      label: 'Desert',
      sky: '#261e14',
      openA: '#c9a66b', openB: '#bc9659', turfSpeck: 'rgba(120,76,28,0.24)', turfHi: 'rgba(255,232,178,0.28)',
      slabLeft: '#7a542e', slabRight: '#573a1e', slabLip: '#a68247',
      road: '#a17f52', roadHi: '#b89668', roadEdge: '#6e522f',
      forestBg: '#9d824b', pineDark: '#3f5a2c', pineMid: '#5a7d3a', pineLight: '#87a858', trunk: '#6b4927',
      waterTop: '#2a92a8', waterDeep: '#1c6b7c', bank: '#8c693a', ripple: '#bdf1fa',
      swampTop: '#8c7d4d', swampPool: '#4e5d3e',
      mtnDark: '#6b4930', mtnMid: '#966845', mtnLight: '#ba8962', mtnSnow: '#e6c396',
      villageWall: '#ebd9b9', villageShade: '#bfa67e', villageRoof: '#9e472d', villageRoofShade: '#70301e',
      towerLight: '#d1be9b', towerShade: '#9e8b69', towerDark: '#706046',
      grid: 'rgba(69,42,15,0.22)',
      portalA: '#f59e0b', portalB: '#dc2626', portalCore: '#fef3c7'
    },
    frozen: {
      label: 'Frozen',
      sky: '#18212b',
      openA: '#cbd8e6', openB: '#bdccdc', turfSpeck: 'rgba(71,95,122,0.18)', turfHi: 'rgba(255,255,255,0.55)',
      slabLeft: '#536578', slabRight: '#384654', slabLip: '#9ab0c7',
      road: '#7f8d9c', roadHi: '#98a6b5', roadEdge: '#546170',
      forestBg: '#a9bccf', pineDark: '#264247', pineMid: '#375c61', pineLight: '#e9f2f7', trunk: '#4a3d33',
      waterTop: '#3375a3', waterDeep: '#205175', bank: '#768ea3', ripple: '#d4f0ff',
      swampTop: '#8ea0ad', swampPool: '#526b7a',
      mtnDark: '#4d5f70', mtnMid: '#72879c', mtnLight: '#9fb4c7', mtnSnow: '#f8fafc',
      villageWall: '#d9dfe6', villageShade: '#a4b0bd', villageRoof: '#7a2f32', villageRoofShade: '#542022',
      towerLight: '#9fb0c2', towerShade: '#697a8c', towerDark: '#475463',
      grid: 'rgba(30,41,59,0.20)',
      portalA: '#38bdf8', portalB: '#a855f7', portalCore: '#f0f9ff'
    },
    swamp: {
      label: 'Swamp',
      sky: '#141a15',
      openA: '#4e5f44', openB: '#44543b', turfSpeck: 'rgba(20,30,18,0.34)', turfHi: 'rgba(130,158,100,0.18)',
      slabLeft: '#363b2f', slabRight: '#242920', slabLip: '#3e4d35',
      road: '#695f4d', roadHi: '#7d715c', roadEdge: '#3e372b',
      forestBg: '#34422f', pineDark: '#1f2e1f', pineMid: '#2e422c', pineLight: '#4e6945', trunk: '#33291d',
      waterTop: '#2f5c51', waterDeep: '#1d3d35', bank: '#2d3b2c', ripple: '#7ab8a5',
      swampTop: '#354534', swampPool: '#22332a',
      mtnDark: '#363b38', mtnMid: '#525954', mtnLight: '#737d76', mtnSnow: '#949e96',
      villageWall: '#9e9784', villageShade: '#706a5a', villageRoof: '#5c312b', villageRoofShade: '#3d201c',
      towerLight: '#707a72', towerShade: '#4a524c', towerDark: '#313632',
      grid: 'rgba(12,18,12,0.35)',
      portalA: '#10b981', portalB: '#06b6d4', portalCore: '#d1fae5'
    }
  };

  // =========================================================================
  // ALL 45 UNITS (15 America / 15 Russia / 15 China)
  // =========================================================================
  const UNITS = {
    // --- AMERICA (Zamorak mechanics) ---
    us_pilgrim:      { id: 'us_pilgrim',      faction: 'america', core: true,  role: 'barbarian',  name: 'Pilgrim Pioneer',       era: '1620s', cls: 'Skirmish', lv: 1, mp: 50,  hp: 5,  spd: 6, rngMin: 1, rngMax: 1, scale: 0.72, capture: true, desc: 'Claims buildings for liberty & aggressively modest hats.' },
    us_general:      { id: 'us_general',      faction: 'america', core: true,  role: 'chieftain',  name: 'Founding General',      era: '1776',  cls: 'Skirmish', lv: 0, mp: 0,   hp: 10, spd: 6, rngMin: 1, rngMax: 1, scale: 0.98, capture: true, unbuyable: true, desc: 'Crosses frozen rivers on Turn 1. Heavy starting capturer.' },
    us_sharpshooter: { id: 'us_sharpshooter', faction: 'america', core: true,  role: 'spearwoman', name: 'Frontier Sharpshooter', era: '1880s', cls: 'Ranger',   lv: 3, mp: 125, hp: 7,  spd: 6, rngMin: 2, rngMax: 3, scale: 0.82, capture: true, desc: 'Shoots a dime at 30 paces—and claims buildings from afar.' },
    us_chrono:       { id: 'us_chrono',       faction: 'america', core: true,  role: 'portalmage', name: 'Chrono-Inventor',       era: '1940s', cls: 'Helper',   lv: 5, mp: 200, hp: 5,  spd: 7, rngMin: 1, rngMax: 1, scale: 0.78, openPortal: true, desc: '1.21 gigawatts! Tears open a new Time Portal on open ground.' },

    us_brave:        { id: 'us_brave',        faction: 'america', core: false, name: 'Native Brave',        era: '1500s',  cls: 'Warrior',  lv: 1, mp: 100, hp: 10, spd: 6, rngMin: 1, rngMax: 1, scale: 0.90, desc: 'Tomahawk first, ask questions never. Swift early Warrior.' },
    us_volunteer:    { id: 'us_volunteer',    faction: 'america', core: false, name: 'Union Volunteer',     era: '1863',   cls: 'Skirmish', lv: 1, mp: 100, hp: 15, spd: 5, rngMin: 1, rngMax: 1, scale: 0.94, decay: 1, desc: 'Punches way above 100 MP, loses 1 HP/turn unless rallied.' },
    us_medic:        { id: 'us_medic',        faction: 'america', core: false, name: 'Field Medic',         era: '1863',   cls: 'Helper',   lv: 1, mp: 150, hp: 10, spd: 6, rngMin: 1, rngMax: 1, scale: 0.90, rally: true, desc: 'Patches Volunteers to full & rallies fresh ones from fallen bones.' },
    us_gunslinger:   { id: 'us_gunslinger',   faction: 'america', core: false, name: 'Gunslinger',          era: '1875',   cls: 'Ranger',   lv: 2, mp: 200, hp: 20, spd: 6, rngMin: 2, rngMax: 3, scale: 1.02, desc: 'Six bullets, zero mercy. Drops mages & aircraft at mid-range.' },
    us_mobster:      { id: 'us_mobster',      faction: 'america', core: false, name: 'Mobster',             era: '1928',   cls: 'Warrior',  lv: 2, mp: 250, hp: 25, spd: 5, rngMin: 1, rngMax: 1, scale: 1.06, desc: 'Makes enemy frontliners an offer they can’t walk away from.' },
    us_sunpriest:    { id: 'us_sunpriest',    faction: 'america', core: false, name: 'Mayan Sun Priest',    era: '600 AD', cls: 'Mage',     lv: 3, mp: 250, hp: 20, spd: 3, rngMin: 3, rngMax: 5, scale: 1.12, desc: '600 AD solar wrath from afar—melts heavy armor & planes alike.' },
    us_roughrider:   { id: 'us_roughrider',   faction: 'america', core: false, name: 'Rough Rider',         era: '1898',   cls: 'Skirmish', lv: 3, mp: 350, hp: 30, spd: 8, rngMin: 1, rngMax: 1, scale: 1.28, desc: 'Bully! Charges 8 tiles straight up any hill that dares exist.' },
    us_frogman:      { id: 'us_frogman',      faction: 'america', core: false, name: 'SEAL Frogman',        era: '1980s',  cls: 'Skirmish', lv: 3, mp: 100, hp: 10, spd: 3, rngMin: 1, rngMax: 1, scale: 0.90, amphib: true, convert: true, desc: 'Amphibious ghost. Sacrifices self to hijack any foe with HP ≤ own.' },
    us_supersoldier: { id: 'us_supersoldier', faction: 'america', core: false, name: 'Liberty Supersoldier', era: '2085',  cls: 'Warrior',  lv: 4, mp: 450, hp: 50, spd: 4, rngMin: 1, rngMax: 1, scale: 1.46, desc: '50 HP of star-spangled titanium, hex shields & pure overkill.' },
    us_mustang:      { id: 'us_mustang',      faction: 'america', core: false, name: 'P-51 Mustang',        era: '1944',   cls: 'Flying',   lv: 4, mp: 600, hp: 30, spd: 6, rngMin: 1, rngMax: 3, scale: 1.44, desc: 'Air superiority in D-Day stripes. Ignores cover & strafes Rng 1–3.' },
    us_flametank:    { id: 'us_flametank',    faction: 'america', core: false, name: 'M67 Flame Tank',      era: '1965',   cls: 'Titan',    lv: 5, mp: 750, hp: 50, spd: 3, rngMin: 1, rngMax: 1, scale: 1.65, titanBurn: true, desc: 'Titan. Turns dense forests into freshly barbecued open plains.' },

    // --- RUSSIA (Bandos mechanics) ---
    ru_cossack_scout:{ id: 'ru_cossack_scout',faction: 'russia',  core: true,  role: 'barbarian',  name: 'Cossack Scout',       era: '1700s', cls: 'Skirmish', lv: 1, mp: 50,  hp: 5,  spd: 6, rngMin: 1, rngMax: 1, scale: 0.72, capture: true, desc: 'Claims structures fast—mostly to see what’s inside.' },
    ru_boyar:        { id: 'ru_boyar',        faction: 'russia',  core: true,  role: 'chieftain',  name: 'Boyar Commander',     era: '1550s', cls: 'Skirmish', lv: 0, mp: 0,   hp: 10, spd: 6, rngMin: 1, rngMax: 1, scale: 0.98, capture: true, unbuyable: true, desc: 'More fur hat than man. Heavy starting capturer.' },
    ru_sniper:       { id: 'ru_sniper',       faction: 'russia',  core: true,  role: 'spearwoman', name: 'White Death Sniper',  era: '1942',  cls: 'Ranger',   lv: 3, mp: 125, hp: 7,  spd: 6, rngMin: 2, rngMax: 3, scale: 0.82, capture: true, desc: 'A snowdrift with a scope. Claims buildings from downrange.' },
    ru_cosmonaut:    { id: 'ru_cosmonaut',    faction: 'russia',  core: true,  role: 'portalmage', name: 'Cosmonaut Pioneer',   era: '1961',  cls: 'Helper',   lv: 5, mp: 200, hp: 5,  spd: 7, rngMin: 1, rngMax: 1, scale: 0.78, openPortal: true, desc: 'Pioneers a brand-new Time Portal straight onto open ground.' },

    ru_levy:         { id: 'ru_levy',         faction: 'russia',  core: false, name: 'Peasant Levy',        era: '1240s',  cls: 'Warrior',  lv: 1, mp: 50,  hp: 5,  spd: 5, rngMin: 1, rngMax: 1, scale: 0.76, desc: 'Costs 50 MP and a pitchfork. Surprisingly keen meat shield.' },
    ru_shaman:       { id: 'ru_shaman',       faction: 'russia',  core: false, name: 'Frost Shaman',        era: '900 AD', cls: 'Helper',   lv: 1, mp: 150, hp: 10, spd: 5, rngMin: 1, rngMax: 1, scale: 0.92, confuseAura: 2, desc: 'Aura (2t): strips enemy cover bonuses with Siberian hexes.' },
    ru_varangian:    { id: 'ru_varangian',    faction: 'russia',  core: false, name: 'Varangian Guard',     era: '980 AD', cls: 'Warrior',  lv: 1, mp: 175, hp: 20, spd: 3, rngMin: 1, rngMax: 1, scale: 1.02, desc: 'Slow, bearded, and deeply offended by your attack.' },
    ru_streltsy:     { id: 'ru_streltsy',     faction: 'russia',  core: false, name: 'Streltsy Musketeer',  era: '1650s',  cls: 'Warrior',  lv: 2, mp: 225, hp: 25, spd: 4, rngMin: 1, rngMax: 1, scale: 1.04, desc: 'Brought a musket AND a giant poleaxe, just to be thorough.' },
    ru_flak:         { id: 'ru_flak',         faction: 'russia',  core: false, name: 'AA Flak Crew',        era: '1943',   cls: 'Warrior',  lv: 2, mp: 150, hp: 15, spd: 6, rngMin: 1, rngMax: 1, scale: 0.94, antiAir: true, desc: 'Swats cocky aircraft out of the sky without leaving the mud.' },
    ru_katyusha:     { id: 'ru_katyusha',     faction: 'russia',  core: false, name: 'Katyusha Battery',    era: '1944',   cls: 'Warrior',  lv: 3, mp: 500, hp: 40, spd: 3, rngMin: 1, rngMax: 1, scale: 1.38, paralyzeAura: 2, desc: 'Aura (2t): screaming rocket salvo freezes nearby foes in panic.' },
    ru_hussar:       { id: 'ru_hussar',       faction: 'russia',  core: false, name: 'Imperial Hussar',     era: '1812',   cls: 'Warrior',  lv: 3, mp: 200, hp: 20, spd: 7, rngMin: 1, rngMax: 1, scale: 1.18, desc: 'Fastest heavy Warrior on the board—dramatic cape included.' },
    ru_blizzard:     { id: 'ru_blizzard',     faction: 'russia',  core: false, name: 'Blizzard Mystic',     era: '1100s',  cls: 'Helper',   lv: 3, mp: 300, hp: 20, spd: 3, rngMin: 1, rngMax: 1, scale: 1.02, fogAura: 2, desc: 'Fog (2t): conjures a whiteout blinding all ranged & magic fire.' },
    ru_t34:          { id: 'ru_t34',          faction: 'russia',  core: false, name: 'T-34 Tank',           era: '1943',   cls: 'Warrior',  lv: 4, mp: 275, hp: 30, spd: 5, rngMin: 1, rngMax: 1, scale: 1.34, desc: 'Mass-produced steel legend. Refuses to die politely.' },
    ru_pt76:         { id: 'ru_pt76',         faction: 'russia',  core: false, name: 'PT-76 Amphib Tank',   era: '1955',   cls: 'Warrior',  lv: 4, mp: 300, hp: 30, spd: 4, rngMin: 1, rngMax: 1, scale: 1.30, amphib: true, desc: 'Tanks aren’t supposed to swim—nobody told the PT-76.' },
    ru_tsarmech:     { id: 'ru_tsarmech',     faction: 'russia',  core: false, name: 'Tsar-Mech',           era: '2090',   cls: 'Titan',    lv: 5, mp: 800, hp: 55, spd: 3, rngMin: 1, rngMax: 1, scale: 1.68, titanSmash: true, desc: '55-HP Titan. Treats entire mountain ranges as speed bumps.' },

    // --- CHINA (Guthix mechanics: all 11 faction units get Forest 1.0 Spd & 30% Def) ---
    cn_bannerman:    { id: 'cn_bannerman',    faction: 'china',   core: true,  role: 'barbarian',  name: 'Qing Bannerman',      era: '1644',  cls: 'Skirmish', lv: 1, mp: 50,  hp: 5,  spd: 6, rngMin: 1, rngMax: 1, scale: 0.72, capture: true, desc: 'Plants the imperial flag first and negotiates never.' },
    cn_general:      { id: 'cn_general',      faction: 'china',   core: true,  role: 'chieftain',  name: 'Warlord General',     era: '220 AD',cls: 'Skirmish', lv: 0, mp: 0,   hp: 10, spd: 6, rngMin: 1, rngMax: 1, scale: 0.98, capture: true, unbuyable: true, desc: 'Read The Art of War twice. Heavy starting capturer.' },
    cn_crossbow:     { id: 'cn_crossbow',     faction: 'china',   core: true,  role: 'spearwoman', name: 'Chu-Ko-Nu Archer',    era: '200 AD',cls: 'Ranger',   lv: 3, mp: 125, hp: 7,  spd: 6, rngMin: 2, rngMax: 3, scale: 0.82, capture: true, desc: 'Rapid-fire repeater bolts & ranged structure capture.' },
    cn_taikonaut:    { id: 'cn_taikonaut',    faction: 'china',   core: true,  role: 'portalmage', name: 'Taikonaut Engineer',  era: '2025',  cls: 'Helper',   lv: 5, mp: 200, hp: 5,  spd: 7, rngMin: 1, rngMax: 1, scale: 0.78, openPortal: true, desc: 'Deploys an orbital-grade Time Portal right onto open ground.' },

    cn_shaolin:      { id: 'cn_shaolin',      faction: 'china',   core: false, name: 'Shaolin Monk',        era: '600 AD', cls: 'Skirmish', lv: 1, mp: 150, hp: 10, spd: 8, rngMin: 1, rngMax: 1, scale: 0.90, forestBonus: true, desc: '8-tile martial arts blur. Effortless speed & cover in Forests.' },
    cn_alchemist:    { id: 'cn_alchemist',    faction: 'china',   core: false, name: 'Imperial Alchemist',  era: '900 AD', cls: 'Helper',   lv: 1, mp: 150, hp: 10, spd: 6, rngMin: 1, rngMax: 1, scale: 0.92, forestBonus: true, boost: true, desc: 'Elixir of immortality (temporary: +5 HP to adjacent allies).' },
    cn_terracotta:   { id: 'cn_terracotta',   faction: 'china',   core: false, name: 'Terracotta Guard',    era: '210 BC', cls: 'Warrior',  lv: 2, mp: 175, hp: 20, spd: 4, rngMin: 1, rngMax: 1, scale: 0.98, forestBonus: true, desc: 'Stood still for 2,200 years just to ruin your front line.' },
    cn_mingguard:    { id: 'cn_mingguard',    faction: 'china',   core: false, name: 'Ming Heavy Guard',    era: '1420',   cls: 'Warrior',  lv: 2, mp: 250, hp: 25, spd: 6, rngMin: 1, rngMax: 1, scale: 1.04, forestBonus: true, desc: 'Gilded steel, brisk march & deadly poise in woodland cover.' },
    cn_steppe:       { id: 'cn_steppe',       faction: 'china',   core: false, name: 'Steppe Rider',        era: '1250',   cls: 'Skirmish', lv: 2, mp: 200, hp: 15, spd: 10,rngMin: 1, rngMax: 1, scale: 1.16, forestBonus: true, desc: '10-tile cavalry lightning. Blink and your flank is gone.' },
    cn_bombard:      { id: 'cn_bombard',      faction: 'china',   core: false, name: 'Fire-Lance Bombard',  era: '1300s',  cls: 'Warrior',  lv: 3, mp: 250, hp: 10, spd: 4, rngMin: 1, rngMax: 1, scale: 1.12, forestBonus: true, deployable: true, desc: 'Deploys into a 20-HP Fire cannon with absurd 2–7 tile reach.' },
    cn_j20:          { id: 'cn_j20',          faction: 'china',   core: false, name: 'J-20 Stealth Jet',    era: '2024',   cls: 'Flying',   lv: 3, mp: 450, hp: 20, spd: 10,rngMin: 1, rngMax: 1, scale: 1.40, forestBonus: true, desc: 'Mach-2 stealth predator. Crosses half the board in one turn.' },
    cn_type99:       { id: 'cn_type99',       faction: 'china',   core: false, name: 'Type 99 Tank',        era: '2022',   cls: 'Warrior',  lv: 4, mp: 400, hp: 40, spd: 4, rngMin: 1, rngMax: 1, scale: 1.42, forestBonus: true, desc: '40 HP of reactive armor that prowls silently through trees.' },
    cn_qilin:        { id: 'cn_qilin',        faction: 'china',   core: false, name: 'Cyber Qilin',         era: '2095',   cls: 'Warrior',  lv: 4, mp: 400, hp: 45, spd: 3, rngMin: 1, rngMax: 1, scale: 1.48, forestBonus: true, desc: '45-HP cybernetic mythic beast. Very heavy, very shiny.' },
    cn_bamboo:       { id: 'cn_bamboo',       faction: 'china',   core: false, name: 'Spirit Bamboo',       era: 'Ancient',cls: 'Plant',    lv: 4, mp: 100, hp: 5,  spd: 1, rngMin: 0, rngMax: 0, scale: 0.88, forestBonus: true, upkeep: 10, plant: true, desc: 'Aggressively botanical. Spreads onto open tiles (10 MP/t).' },
    cn_dragon:       { id: 'cn_dragon',       faction: 'china',   core: false, name: 'Jade Dragon-Titan',   era: 'Mythic', cls: 'Titan',    lv: 5, mp: 700, hp: 45, spd: 4, rngMin: 1, rngMax: 1, scale: 1.64, forestBonus: true, titanPlant: true, desc: 'Fast 45-HP Titan that literally sprouts forests in its wake.' }
  };

  function getFactionUnits(factionId) {
    return Object.values(UNITS).filter(u => u.faction === factionId);
  }

  function getCoreUnit(factionId, role) {
    return Object.values(UNITS).find(u => u.faction === factionId && u.role === role);
  }

  // =========================================================================
  // DETERMINISTIC AoG COMBAT & LOS ENGINE
  // =========================================================================
  // Returns 0.90, 0.50, 0.25, or 0 (cannot attack)
  function getMatchupMult(atkDef, defDef) {
    const a = atkDef.cls;
    const d = defDef.cls;
    if (a === 'Plant' || atkDef.rngMax === 0) return 0;
    if (d === 'Plant') return 0.90;
    if (a === 'Titan') {
      if (d === 'Flying') return 0;
      return 0.90;
    }
    if (d === 'Titan') return 0.50;
    if (a === 'Helper') {
      if (d === 'Flying') return 0;
      return 0.50;
    }
    if (d === 'Helper') return 0.50;

    // Ground anti-air interceptors can hit Flying at 50%
    if (d === 'Flying' && a !== 'Ranger' && a !== 'Mage' && a !== 'Flying' && !atkDef.antiAir) {
      return 0;
    }
    if (d === 'Flying' && atkDef.antiAir) return 0.50;

    if (a === 'Warrior') {
      if (d === 'Skirmish' || d === 'Ranger') return 0.90;
      if (d === 'Mage') return 0.50;
      if (d === 'Warrior') return 0.50;
    }
    if (a === 'Skirmish') {
      if (d === 'Warrior') return 0.25;
      return 0.50;
    }
    if (a === 'Ranger') {
      if (d === 'Warrior') return 0.25;
      if (d === 'Mage' || d === 'Flying') return 0.90;
      return 0.50;
    }
    if (a === 'Mage') {
      if (d === 'Warrior' || d === 'Flying') return 0.90;
      if (d === 'Mage') return 0.25;
      return 0.50;
    }
    if (a === 'Flying') {
      if (d === 'Warrior' || d === 'Mage' || d === 'Skirmish') return 0.90;
      return 0.50;
    }
    return 0.50;
  }

  function getTerrainDef(tile, unitDef) {
    if (!tile) return 0;
    if (tile.t === 'S') return 0.10; // Swamp
    if (tile.t === 'W') return 0.10; // River
    if (tile.t === 'F') return unitDef.forestBonus ? 0.30 : 0.20;
    if (tile.t === 'M') return 0.40;
    if (tile.s === 'V') return 0.20;
    if (tile.s === 'T') return 0.30;
    return 0;
  }

  function isEnemyAuraActive(state, targetOwner, col, row, auraProp) {
    for (const u of state.units) {
      if (u.owner === targetOwner || u.hp <= 0) continue;
      const def = UNITS[u.defId];
      const rad = def[auraProp];
      if (!rad) continue;
      const dist = Math.abs(u.col - col) + Math.abs(u.row - row);
      if (dist <= rad) return true;
    }
    return false;
  }

  function isInFog(state, col, row) {
    for (const u of state.units) {
      if (u.hp <= 0) continue;
      const def = UNITS[u.defId];
      if (!def.fogAura) continue;
      const dist = Math.abs(u.col - col) + Math.abs(u.row - row);
      if (dist <= def.fogAura) return true;
    }
    return false;
  }

  function isBlockerTile(tile) {
    return tile && (tile.t === 'F' || tile.t === 'M');
  }

  // Bresenham-like line check supporting AoG diagonal-forest gap rule
  function hasLineOfSight(state, c0, r0, c1, r1, atkDef) {
    if (atkDef.cls === 'Flying') return true;
    const dc = c1 - c0;
    const dr = r1 - r0;
    const steps = Math.max(Math.abs(dc), Math.abs(dr));
    if (steps <= 1) return true;
    for (let i = 1; i < steps; i++) {
      const x = c0 + (dc * i) / steps;
      const y = r0 + (dr * i) / steps;
      const fc = Math.round(x);
      const fr = Math.round(y);
      if ((fc === c0 && fr === r0) || (fc === c1 && fr === r1)) continue;
      // Diagonal gap: when stepping exactly between two diagonal blockers, allow shot through
      const onHalfC = Math.abs((x - Math.floor(x)) - 0.5) < 0.08;
      const onHalfR = Math.abs((y - Math.floor(y)) - 0.5) < 0.08;
      if (onHalfC && onHalfR) continue;
      const tile = state.tiles[fr] && state.tiles[fr][fc];
      if (isBlockerTile(tile)) return false;
    }
    return true;
  }

  function getRangeBounds(unit) {
    const def = UNITS[unit.defId];
    if (unit.deployed) return { min: 2, max: 7 };
    return { min: def.rngMin, max: def.rngMax };
  }

  function canAttack(state, atk, def) {
    if (!atk || !def || atk.owner === def.owner || atk.hp <= 0 || def.hp <= 0) return false;
    const aDef = UNITS[atk.defId];
    const dDef = UNITS[def.defId];
    const { min, max } = getRangeBounds(atk);
    if (max === 0) return false;
    const dist = Math.abs(atk.col - def.col) + Math.abs(atk.row - def.row);
    if (dist < min || dist > max) return false;
    const mult = getMatchupMult(aDef, dDef);
    if (mult <= 0) return false;
    // Fog blocks ranged & magic attacks into or out of affected tiles
    const isRanged = dist > 1 || aDef.cls === 'Ranger' || aDef.cls === 'Mage' || atk.deployed;
    if (isRanged) {
      if (isInFog(state, atk.col, atk.row) || isInFog(state, def.col, def.row)) return false;
      if (!hasLineOfSight(state, atk.col, atk.row, def.col, def.row, aDef)) return false;
    }
    return true;
  }

  // Exact double-floored damage formula matching AoG
  function computeDamage(atkHp, mult, terrainDef) {
    const base = Math.floor(atkHp * mult);
    return Math.max(1, Math.floor(base * (1 - terrainDef)));
  }

  function computeCombat(state, atk, def) {
    const aDef = UNITS[atk.defId];
    const dDef = UNITS[def.defId];
    const dist = Math.abs(atk.col - def.col) + Math.abs(atk.row - def.row);

    // Special Sea Slug / SEAL Frogman conversion!
    if (aDef.convert && def.hp <= atk.hp && dDef.cls !== 'Titan') {
      return {
        canAttack: true,
        convert: true,
        atkDmg: def.hp,
        defDmg: atk.hp,
        atkMult: 1,
        defMult: 0,
        defTerrain: 0,
        atkTerrain: 0,
        defSurvives: true,
        atkSurvives: false
      };
    }

    const atkMult = getMatchupMult(aDef, dDef);
    const dTile = state.tiles[def.row] && state.tiles[def.row][def.col];
    let defTerrain = getTerrainDef(dTile, dDef);
    if (isEnemyAuraActive(state, def.owner, def.col, def.row, 'confuseAura')) defTerrain = 0;

    const atkDmg = computeDamage(atk.hp, atkMult, defTerrain);
    const defHpAfter = Math.max(0, def.hp - atkDmg);
    const defSurvives = defHpAfter > 0;

    let defDmg = 0;
    let defMult = 0;
    let atkTerrain = 0;
    if (defSurvives && dist === 1 && !def.deployed) {
      const defMin = getRangeBounds(def).min;
      if (defMin <= 1 && getMatchupMult(dDef, aDef) > 0) {
        defMult = getMatchupMult(dDef, aDef);
        const aTile = state.tiles[atk.row] && state.tiles[atk.row][atk.col];
        atkTerrain = getTerrainDef(aTile, aDef);
        if (isEnemyAuraActive(state, atk.owner, atk.col, atk.row, 'confuseAura')) atkTerrain = 0;
        defDmg = computeDamage(defHpAfter, defMult, atkTerrain);
      }
    }
    const atkHpAfter = Math.max(0, atk.hp - defDmg);

    return {
      canAttack: true,
      convert: false,
      atkDmg,
      defDmg,
      atkMult,
      defMult,
      defTerrain,
      atkTerrain,
      defHpAfter,
      atkHpAfter,
      defSurvives,
      atkSurvives: atkHpAfter > 0
    };
  }

  // Movement cost = 1 / speedMultiplier
  function getMoveCost(tile, unitDef) {
    if (!tile) return Infinity;
    const fly = unitDef.cls === 'Flying';
    const titan = unitDef.cls === 'Titan';
    const amphib = !!unitDef.amphib;
    switch (tile.t) {
      case 'O': return 1.0;
      case 'R':
      case 'B': return (fly || titan) ? 1.0 : (1 / 1.5);
      case 'S': return (fly || titan || amphib) ? 1.0 : 3.0;
      case 'W': return (fly || titan || amphib) ? 1.0 : (unitDef.cls === 'Skirmish' ? 3.0 : Infinity);
      case 'F': return (fly || titan || unitDef.forestBonus) ? 1.0 : 2.0;
      case 'M': return fly ? 1.0 : (unitDef.titanSmash ? 3.0 : Infinity);
      default:  return 1.0;
    }
  }

  function getUnitSpeed(unit) {
    if (unit.deployed) return 0;
    return UNITS[unit.defId].spd;
  }

  function getReachableTiles(state, unit) {
    const def = UNITS[unit.defId];
    const maxSpd = getUnitSpeed(unit);
    const out = new Map();
    if (maxSpd <= 0 || unit.moved || unit.paralyzed) return out;
    const key = (c, r) => c + ',' + r;
    const queue = [{ c: unit.col, r: unit.row, cost: 0 }];
    out.set(key(unit.col, unit.row), 0);

    const occupied = new Map();
    for (const u of state.units) {
      if (u.hp > 0 && u.id !== unit.id) occupied.set(key(u.col, u.row), u);
    }

    while (queue.length) {
      queue.sort((a, b) => a.cost - b.cost);
      const cur = queue.shift();
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dc, dr] of dirs) {
        const nc = cur.c + dc, nr = cur.r + dr;
        if (nc < 0 || nr < 0 || nc >= state.cols || nr >= state.rows) continue;
        const tile = state.tiles[nr][nc];
        const step = getMoveCost(tile, def);
        if (!Number.isFinite(step)) continue;
        const occ = occupied.get(key(nc, nr));
        if (occ && occ.owner !== unit.owner) continue; // Cannot pass through enemies
        const nextCost = cur.cost + step;
        if (nextCost > maxSpd + 0.01) continue;
        const k = key(nc, nr);
        if (!out.has(k) || nextCost < out.get(k)) {
          out.set(k, nextCost);
          queue.push({ c: nc, r: nr, cost: nextCost });
        }
      }
    }

    // Cannot end movement on an ally-occupied tile
    for (const [k] of [...out]) {
      if (k !== key(unit.col, unit.row) && occupied.has(k)) out.delete(k);
    }
    return out;
  }

  function getAttackTargets(state, unit) {
    if (unit.attacked || unit.paralyzed) return [];
    return state.units.filter(d => canAttack(state, unit, d));
  }

  // =========================================================================
  // SEEDED MAP GENERATOR (Symmetric with BFS Land Connectivity)
  // =========================================================================
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateMap(sizeId, numPlayers, seed) {
    const sz = MAP_SIZES[sizeId] || MAP_SIZES.small;
    const cols = sz.cols, rows = sz.rows;
    const rng = mulberry32(seed || Date.now());
    const tiles = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        row.push({ t: 'O', s: null, owner: -1, cap: 0, bones: false });
      }
      tiles.push(row);
    }

    // Add organic river band across middle with bridge crossings
    const riverRow = Math.floor(rows / 2);
    for (let c = 0; c < cols; c++) {
      const rr = Math.max(2, Math.min(rows - 3, riverRow + (Math.sin(c * 0.7) > 0.45 ? 1 : Math.sin(c * 0.7) < -0.45 ? -1 : 0)));
      tiles[rr][c].t = 'W';
    }

    // Mirror-ish terrain patches (forests, swamps, mountains)
    const count = Math.floor((cols * rows) * 0.22);
    for (let i = 0; i < count; i++) {
      const c = Math.floor(rng() * cols);
      const r = Math.floor(rng() * rows);
      if (tiles[r][c].t === 'W') continue;
      const roll = rng();
      const ch = roll < 0.56 ? 'F' : roll < 0.78 ? 'S' : 'M';
      tiles[r][c].t = ch;
    }

    // Spawn anchor positions around perimeter (up to 6)
    const anchors = [
      { c: 2, r: rows - 3 },
      { c: cols - 3, r: 2 },
      { c: cols - 3, r: rows - 3 },
      { c: 2, r: 2 },
      { c: Math.floor(cols / 2), r: rows - 2 },
      { c: Math.floor(cols / 2), r: 1 }
    ];

    const spawns = [];
    for (let i = 0; i < numPlayers; i++) {
      const a = anchors[i % anchors.length];
      spawns.push(a);
      // Carve safe open clearing around spawn
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = a.r + dr, nc = a.c + dc;
          if (nr >= 0 && nc >= 0 && nr < rows && nc < cols) {
            tiles[nr][nc].t = 'O';
          }
        }
      }
      // Starting owned Portal
      tiles[a.r][a.c].s = 'P';
      tiles[a.r][a.c].owner = i;
      tiles[a.r][a.c].cap = STRUCTURES.P.str;
      // Nearby neutral village
      const vc = Math.max(0, Math.min(cols - 1, a.c + (a.c < cols / 2 ? 2 : -2)));
      tiles[a.r][vc].t = 'O';
      tiles[a.r][vc].s = 'V';
      tiles[a.r][vc].owner = -1;
      tiles[a.r][vc].cap = STRUCTURES.V.str;
    }

    // Place central contested Tower & neutral Portals/Villages
    const mc = Math.floor(cols / 2), mr = Math.floor(rows / 2);
    tiles[mr][mc].t = 'O';
    tiles[mr][mc].s = 'T';
    tiles[mr][mc].owner = -1;
    tiles[mr][mc].cap = STRUCTURES.T.str;

    const extras = [
      { c: Math.floor(cols * 0.25), r: Math.floor(rows * 0.5), s: 'V' },
      { c: Math.floor(cols * 0.75), r: Math.floor(rows * 0.5), s: 'V' },
      { c: Math.floor(cols * 0.5),  r: 2, s: 'T' },
      { c: Math.floor(cols * 0.5),  r: rows - 3, s: 'T' },
      { c: Math.floor(cols * 0.32), r: 2, s: 'P' },
      { c: Math.floor(cols * 0.68), r: rows - 3, s: 'P' }
    ];
    for (const ex of extras) {
      if (ex.r >= 0 && ex.c >= 0 && ex.r < rows && ex.c < cols && !tiles[ex.r][ex.c].s) {
        tiles[ex.r][ex.c].t = 'O';
        tiles[ex.r][ex.c].s = ex.s;
        tiles[ex.r][ex.c].owner = -1;
        tiles[ex.r][ex.c].cap = STRUCTURES[ex.s].str;
      }
    }

    // Carve road/bridges connecting each spawn to center Tower
    for (const sp of spawns) {
      let c = sp.c, r = sp.r;
      while (c !== mc || r !== mr) {
        const tile = tiles[r][c];
        if (!tile.s) tile.t = tile.t === 'W' ? 'B' : 'R';
        if (Math.abs(mc - c) >= Math.abs(mr - r)) c += Math.sign(mc - c);
        else r += Math.sign(mr - r);
      }
    }

    // Ensure at least 2 bridges across river even for small maps
    [Math.floor(cols * 0.25), Math.floor(cols * 0.75)].forEach(bc => {
      for (let r = 0; r < rows; r++) {
        if (tiles[r][bc].t === 'W') tiles[r][bc].t = 'B';
      }
    });

    return { cols, rows, tiles, spawns };
  }

  // =========================================================================
  // ISOMETRIC 3D PROJECTION & DRAWING HELPERS
  // =========================================================================
  function isoToScreen(c, r, cam) {
    return {
      x: cam.originX + (c - r) * (cam.tileW / 2),
      y: cam.originY + (c + r) * (cam.tileH / 2)
    };
  }

  function screenToIso(px, py, cam) {
    const dx = px - cam.originX;
    const dy = py - cam.originY;
    const hw = cam.tileW / 2, hh = cam.tileH / 2;
    return {
      c: Math.floor(((dx / hw + dy / hh) / 2) + 0.5),
      r: Math.floor(((dy / hh - dx / hw) / 2) + 0.5)
    };
  }

  function traceDiamond(ctx, cx, cy, w, h) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - h / 2);
    ctx.lineTo(cx + w / 2, cy);
    ctx.lineTo(cx, cy + h / 2);
    ctx.lineTo(cx - w / 2, cy);
    ctx.closePath();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  const INK = 'rgba(15,20,28,0.88)';
  function sf(ctx, fill, lw = 0.028) {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  function vGrad(ctx, y0, y1, a, b) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, a); g.addColorStop(1, b); return g;
  }
  function hGrad(ctx, x0, x1, a, b) {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, a); g.addColorStop(1, b); return g;
  }
  function hash(c, r, i = 0) {
    const s = Math.sin(c * 127.1 + r * 311.7 + i * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function drawBaseRing(ctx, cx, cy, tileW, ringKey, isSelected, t, scale = 1.0, paralyzed = false) {
    const ring = RING_COLORS[ringKey] || RING_COLORS.blue;
    const rx = tileW * Math.min(0.46, 0.23 + scale * 0.105);
    const ry = rx * 0.5;
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, rx * 0.35, cx, cy, rx * 1.25);
    grad.addColorStop(0, 'rgba(0,0,0,0.45)');
    grad.addColorStop(0.55, ring.outer);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.25, ry * 1.25, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(10,16,24,0.62)';
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.78, ry * 0.78, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = ring.mid;
    ctx.lineWidth = Math.max(2.2, tileW * 0.04);
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = ring.core;
    ctx.lineWidth = Math.max(0.9, tileW * 0.014);
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;

    if (paralyzed) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.0, ry * 1.0, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (isSelected) {
      const p = 0.72 + Math.sin(t * 5.5) * 0.28;
      ctx.strokeStyle = `rgba(250,204,21,${p})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.15, ry * 1.15, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawShadow(ctx, rx = 0.24, ry = 0.10) {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(0.03, 0.01, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  function drawLegs(ctx, bootCol, legCol) {
    roundRect(ctx, -0.14, -0.34, 0.11, 0.27, 0.03); sf(ctx, legCol);
    roundRect(ctx, -0.15, -0.11, 0.14, 0.10, 0.03); sf(ctx, bootCol);
    roundRect(ctx, 0.03, -0.34, 0.11, 0.29, 0.03); sf(ctx, legCol);
    roundRect(ctx, 0.02, -0.09, 0.15, 0.10, 0.03); sf(ctx, bootCol);
  }
  function drawBanner(ctx, t, poleCol, flagTop, flagBot, stripeCol, x = -0.28, topY = -1.18) {
    const wv = Math.sin(t * 4.5) * 0.04;
    ctx.strokeStyle = poleCol; ctx.lineWidth = 0.044;
    ctx.beginPath(); ctx.moveTo(x, -0.02); ctx.lineTo(x, topY); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 0.01, topY + 0.01);
    ctx.quadraticCurveTo(x + 0.20, topY - 0.04 + wv, x + 0.36, topY + 0.06 - wv);
    ctx.lineTo(x + 0.36, topY + 0.25 - wv);
    ctx.quadraticCurveTo(x + 0.20, topY + 0.17 + wv, x + 0.01, topY + 0.22);
    ctx.closePath();
    sf(ctx, vGrad(ctx, topY, topY + 0.26, flagTop, flagBot), 0.02);
    if (stripeCol) {
      ctx.fillStyle = stripeCol;
      ctx.fillRect(x + 0.03, topY + 0.08, 0.30, 0.05);
    }
  }

  // =========================================================================
  // 45 PROCEDURAL 3D-SHADED ISOMETRIC UNIT SPRITES
  // =========================================================================
  function drawUnitSprite(ctx, unitId, t, bob, alt) {
    switch (unitId) {
      // ---------- AMERICA (15) ----------
      case 'us_pilgrim':
        drawShadow(ctx, 0.22, 0.09);
        drawBanner(ctx, t, '#78350f', '#f8fafc', '#cbd5e1', '#dc2626', -0.26, -1.08);
        ctx.translate(0, bob); drawLegs(ctx, '#3b2818', '#334155');
        ctx.beginPath(); ctx.moveTo(-0.20, -0.24); ctx.lineTo(-0.17, -0.66); ctx.lineTo(0.17, -0.66); ctx.lineTo(0.20, -0.24); ctx.closePath();
        sf(ctx, hGrad(ctx, -0.2, 0.2, '#4b5563', '#1f2937'));
        ctx.beginPath(); ctx.moveTo(-0.16, -0.65); ctx.lineTo(0, -0.52); ctx.lineTo(0.16, -0.65); ctx.closePath(); sf(ctx, '#f8fafc', 0.02);
        ctx.fillStyle = '#eab308'; ctx.fillRect(-0.05, -0.41, 0.10, 0.08);
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(0.18, -0.35); ctx.lineTo(0.32, -0.78); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.26, -0.74); ctx.lineTo(0.42, -0.80); ctx.lineTo(0.38, -0.62); ctx.lineTo(0.24, -0.65); ctx.closePath(); sf(ctx, '#cbd5e1', 0.022);
        ctx.beginPath(); ctx.arc(0, -0.78, 0.125, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.ellipse(0, -0.87, 0.24, 0.055, -0.04, 0, Math.PI * 2); sf(ctx, '#1f2937');
        roundRect(ctx, -0.13, -1.08, 0.26, 0.21, 0.02); sf(ctx, '#374151');
        ctx.fillStyle = '#facc15'; ctx.fillRect(-0.055, -0.97, 0.11, 0.07);
        break;

      case 'us_general':
        drawShadow(ctx, 0.26, 0.10);
        drawBanner(ctx, t, '#ca8a04', '#f8fafc', '#cbd5e1', '#b91c1c', -0.30, -1.24);
        ctx.translate(0, bob); drawLegs(ctx, '#0f172a', '#e9d8b5');
        ctx.beginPath(); ctx.moveTo(-0.23, -0.22); ctx.lineTo(-0.19, -0.68); ctx.lineTo(0.19, -0.68); ctx.lineTo(0.24, -0.22); ctx.closePath();
        sf(ctx, hGrad(ctx, -0.22, 0.22, '#2563eb', '#172554'));
        ctx.beginPath(); ctx.moveTo(-0.08, -0.67); ctx.lineTo(0.08, -0.67); ctx.lineTo(0.10, -0.25); ctx.lineTo(-0.10, -0.25); ctx.closePath(); sf(ctx, '#f5deb3', 0.02);
        ctx.beginPath(); ctx.ellipse(-0.19, -0.64, 0.08, 0.045, -0.2, 0, Math.PI * 2); sf(ctx, '#facc15', 0.02);
        ctx.beginPath(); ctx.ellipse(0.19, -0.64, 0.08, 0.045, 0.2, 0, Math.PI * 2); sf(ctx, '#facc15', 0.02);
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.036; ctx.beginPath(); ctx.moveTo(0.20, -0.45); ctx.quadraticCurveTo(0.38, -0.65, 0.42, -0.96); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.80, 0.125, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.moveTo(-0.28, -0.86); ctx.quadraticCurveTo(-0.1, -1.10, 0, -1.00); ctx.quadraticCurveTo(0.1, -1.10, 0.28, -0.86); ctx.quadraticCurveTo(0, -0.80, -0.28, -0.86); ctx.closePath(); sf(ctx, '#1e293b');
        break;

      case 'us_sharpshooter':
        drawShadow(ctx, 0.22, 0.09); ctx.translate(0, bob); drawLegs(ctx, '#5c3a21', '#7c4d25');
        ctx.beginPath(); ctx.moveTo(-0.22, -0.22); ctx.lineTo(-0.15, -0.66); ctx.lineTo(0.15, -0.66); ctx.lineTo(0.22, -0.22); ctx.closePath();
        sf(ctx, hGrad(ctx, -0.2, 0.2, '#d6a066', '#8a5526'));
        ctx.beginPath(); ctx.moveTo(-0.13, -0.65); ctx.lineTo(0, -0.54); ctx.lineTo(0.13, -0.65); ctx.closePath(); sf(ctx, '#dc2626', 0.02);
        ctx.save(); ctx.translate(0, -0.46); ctx.rotate(-0.24);
        roundRect(ctx, -0.22, -0.03, 0.26, 0.08, 0.02); sf(ctx, '#78350f', 0.022);
        roundRect(ctx, 0.02, -0.015, 0.44, 0.042, 0.01); sf(ctx, '#cbd5e1', 0.018); ctx.restore();
        ctx.beginPath(); ctx.arc(0, -0.79, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.ellipse(0, -0.89, 0.26, 0.06, -0.09, 0, Math.PI * 2); sf(ctx, '#9a6b3e');
        roundRect(ctx, -0.13, -1.05, 0.26, 0.16, 0.06); sf(ctx, '#b07d4b');
        break;

      case 'us_chrono':
        drawShadow(ctx, 0.24, 0.09); ctx.translate(0, bob);
        roundRect(ctx, -0.32, -0.82, 0.20, 0.44, 0.04); sf(ctx, '#64748b');
        ctx.strokeStyle = '#d97706'; ctx.lineWidth = 0.038; ctx.beginPath(); ctx.moveTo(-0.22, -0.82); ctx.lineTo(-0.22, -1.04); ctx.stroke();
        ctx.beginPath(); ctx.arc(-0.22, -1.06, 0.075, 0, Math.PI * 2); sf(ctx, '#38bdf8', 0.02);
        drawLegs(ctx, '#1e293b', '#334155');
        ctx.beginPath(); ctx.moveTo(-0.18, -0.22); ctx.lineTo(-0.15, -0.66); ctx.lineTo(0.16, -0.66); ctx.lineTo(0.20, -0.22); ctx.closePath(); sf(ctx, '#f8fafc');
        ctx.beginPath(); ctx.arc(0.28, -0.50, 0.085, 0, Math.PI * 2); sf(ctx, '#7c3aed', 0.02);
        ctx.beginPath(); ctx.arc(0, -0.78, 0.125, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.arc(-0.045, -0.79, 0.052, 0, Math.PI * 2); sf(ctx, '#38bdf8', 0.022);
        ctx.beginPath(); ctx.arc(0.065, -0.79, 0.052, 0, Math.PI * 2); sf(ctx, '#38bdf8', 0.022);
        break;

      case 'us_brave':
        drawShadow(ctx, 0.24, 0.09); ctx.translate(0, bob);
        ctx.beginPath(); ctx.moveTo(-0.06, -0.92); ctx.quadraticCurveTo(-0.22, -1.16, -0.10, -1.18); ctx.quadraticCurveTo(-0.02, -1.06, -0.02, -0.92); ctx.closePath(); sf(ctx, '#dc2626', 0.02);
        ctx.beginPath(); ctx.moveTo(0.02, -0.92); ctx.quadraticCurveTo(0.06, -1.20, 0.15, -1.16); ctx.quadraticCurveTo(0.14, -1.04, 0.07, -0.92); ctx.closePath(); sf(ctx, '#f8fafc', 0.02);
        drawLegs(ctx, '#6b3e1b', '#b87639');
        ctx.beginPath(); ctx.moveTo(-0.16, -0.32); ctx.lineTo(-0.19, -0.68); ctx.lineTo(0.19, -0.68); ctx.lineTo(0.16, -0.32); ctx.closePath(); sf(ctx, '#c68642');
        ctx.fillStyle = '#0d9488'; ctx.fillRect(-0.06, -0.40, 0.12, 0.20);
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(0.19, -0.48); ctx.lineTo(0.35, -0.88); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.28, -0.85); ctx.lineTo(0.44, -0.90); ctx.lineTo(0.40, -0.71); ctx.lineTo(0.26, -0.75); ctx.closePath(); sf(ctx, '#cbd5e1', 0.022);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.125, 0, Math.PI * 2); sf(ctx, '#c68642');
        ctx.fillStyle = '#0d9488'; ctx.fillRect(-0.125, -0.88, 0.25, 0.048);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-0.085, -0.78, 0.055, 0.028); ctx.fillRect(0.03, -0.78, 0.055, 0.028);
        break;

      case 'us_volunteer':
        drawShadow(ctx, 0.24, 0.09); ctx.translate(0, bob); drawLegs(ctx, '#0f172a', '#64748b');
        ctx.beginPath(); ctx.moveTo(-0.18, -0.26); ctx.lineTo(-0.17, -0.68); ctx.lineTo(0.17, -0.68); ctx.lineTo(0.18, -0.26); ctx.closePath(); sf(ctx, '#2563eb');
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(-0.14, -0.66); ctx.lineTo(0.14, -0.28); ctx.stroke();
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.042; ctx.beginPath(); ctx.moveTo(0.10, -0.34); ctx.lineTo(0.28, -0.84); ctx.stroke();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(0.28, -0.84); ctx.lineTo(0.36, -1.14); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.80, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        roundRect(ctx, -0.12, -1.01, 0.24, 0.14, 0.03); sf(ctx, '#1e3a8a');
        roundRect(ctx, -0.02, -0.89, 0.19, 0.04, 0.015); sf(ctx, '#0f172a', 0.02);
        break;

      case 'us_medic':
        drawShadow(ctx, 0.24, 0.09); ctx.translate(0, bob); drawLegs(ctx, '#0f172a', '#475569');
        ctx.beginPath(); ctx.moveTo(-0.19, -0.25); ctx.lineTo(-0.17, -0.68); ctx.lineTo(0.17, -0.68); ctx.lineTo(0.19, -0.25); ctx.closePath(); sf(ctx, '#1d4ed8');
        roundRect(ctx, -0.28, -0.58, 0.22, 0.20, 0.03); sf(ctx, '#f8fafc', 0.024);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-0.192, -0.54, 0.044, 0.12); ctx.fillRect(-0.23, -0.502, 0.12, 0.044);
        ctx.beginPath(); ctx.moveTo(0.12, -0.70); ctx.lineTo(0.36, -0.84); ctx.lineTo(0.41, -0.70); ctx.lineTo(0.13, -0.62); ctx.closePath(); sf(ctx, '#facc15', 0.022);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        roundRect(ctx, -0.12, -1.01, 0.24, 0.14, 0.03); sf(ctx, '#1e3a8a');
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-0.12, -0.92, 0.24, 0.036);
        break;

      case 'us_gunslinger':
        drawShadow(ctx, 0.26, 0.10); ctx.translate(0, bob); drawLegs(ctx, '#3b200c', '#1e293b');
        ctx.beginPath(); ctx.moveTo(-0.28, -0.16); ctx.lineTo(-0.20, -0.68); ctx.lineTo(0.20, -0.68); ctx.lineTo(0.28, -0.16); ctx.lineTo(0, -0.22); ctx.closePath(); sf(ctx, '#9a5b25');
        ctx.beginPath(); ctx.moveTo(-0.19, -0.67); ctx.lineTo(0, -0.52); ctx.lineTo(0.19, -0.67); ctx.closePath(); sf(ctx, '#b91c1c', 0.022);
        roundRect(ctx, -0.38, -0.58, 0.18, 0.06, 0.015); sf(ctx, '#e2e8f0', 0.022);
        roundRect(ctx, 0.20, -0.58, 0.18, 0.06, 0.015); sf(ctx, '#e2e8f0', 0.022);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.ellipse(0, -0.90, 0.30, 0.06, -0.05, 0, Math.PI * 2); sf(ctx, '#3f1e0a');
        roundRect(ctx, -0.13, -1.07, 0.26, 0.16, 0.04); sf(ctx, '#78350f');
        break;

      case 'us_mobster':
        drawShadow(ctx, 0.28, 0.11); ctx.translate(0, bob); drawLegs(ctx, '#090d14', '#1e293b');
        ctx.beginPath(); ctx.moveTo(-0.24, -0.22); ctx.lineTo(-0.23, -0.68); ctx.lineTo(0.23, -0.68); ctx.lineTo(0.24, -0.22); ctx.closePath(); sf(ctx, '#1e293b');
        ctx.strokeStyle = 'rgba(226,232,240,0.36)'; ctx.lineWidth = 0.016;
        for (let x = -0.16; x <= 0.16; x += 0.08) { ctx.beginPath(); ctx.moveTo(x, -0.66); ctx.lineTo(x, -0.24); ctx.stroke(); }
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-0.025, -0.66, 0.05, 0.18);
        roundRect(ctx, -0.22, -0.54, 0.56, 0.072, 0.018); sf(ctx, '#475569', 0.024);
        ctx.beginPath(); ctx.arc(0.09, -0.42, 0.095, 0, Math.PI * 2); sf(ctx, '#475569', 0.024);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.125, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.ellipse(0, -0.89, 0.25, 0.055, -0.07, 0, Math.PI * 2); sf(ctx, '#0f172a');
        roundRect(ctx, -0.135, -1.06, 0.27, 0.17, 0.04); sf(ctx, '#1e293b');
        break;

      case 'us_sunpriest':
        drawShadow(ctx, 0.28, 0.11); ctx.translate(0, bob);
        ctx.fillStyle = 'rgba(253,224,71,0.28)'; ctx.beginPath(); ctx.arc(0, -0.82, 0.52, 0, Math.PI * 2); ctx.fill();
        [-0.95, -0.5, 0, 0.5, 0.95].forEach((ang, i) => {
          ctx.save(); ctx.translate(0, -0.88); ctx.rotate(ang);
          ctx.beginPath(); ctx.moveTo(-0.045, 0); ctx.quadraticCurveTo(0, -0.38, 0, -0.38); ctx.quadraticCurveTo(0.055, -0.18, 0.045, 0); ctx.closePath();
          sf(ctx, i % 2 === 0 ? '#10b981' : '#047857', 0.02); ctx.restore();
        });
        ctx.beginPath(); ctx.moveTo(-0.24, -0.02); ctx.lineTo(-0.18, -0.68); ctx.lineTo(0.18, -0.68); ctx.lineTo(0.24, -0.02); ctx.closePath(); sf(ctx, '#047857');
        ctx.beginPath(); ctx.moveTo(-0.09, -0.66); ctx.lineTo(0.09, -0.66); ctx.lineTo(0.11, -0.04); ctx.lineTo(-0.11, -0.04); ctx.closePath(); sf(ctx, '#facc15', 0.022);
        ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 0.046; ctx.beginPath(); ctx.moveTo(0.30, -0.02); ctx.lineTo(0.30, -0.96); ctx.stroke();
        ctx.beginPath(); ctx.arc(0.30, -1.02, 0.09, 0, Math.PI * 2); sf(ctx, '#fef08a', 0.02);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.125, 0, Math.PI * 2); sf(ctx, '#c68642');
        roundRect(ctx, -0.135, -0.93, 0.27, 0.072, 0.02); sf(ctx, '#facc15', 0.022);
        break;

      case 'us_roughrider':
        drawShadow(ctx, 0.36, 0.14); ctx.translate(0, Math.sin(t * 7) * 0.03);
        ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 0.065;
        ctx.beginPath(); ctx.moveTo(-0.22, -0.32); ctx.lineTo(-0.34, -0.04); ctx.moveTo(0.18, -0.32); ctx.lineTo(0.32, -0.06); ctx.moveTo(-0.08, -0.30); ctx.lineTo(-0.14, -0.02); ctx.moveTo(0.08, -0.30); ctx.lineTo(0.18, -0.02); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -0.40, 0.31, 0.145, -0.04, 0, Math.PI * 2); sf(ctx, '#9a3412');
        ctx.beginPath(); ctx.moveTo(0.18, -0.46); ctx.lineTo(0.28, -0.72); ctx.lineTo(0.45, -0.62); ctx.lineTo(0.40, -0.52); ctx.lineTo(0.26, -0.42); ctx.closePath(); sf(ctx, '#9a3412');
        roundRect(ctx, -0.17, -0.54, 0.27, 0.14, 0.03); sf(ctx, '#eab308', 0.022);
        roundRect(ctx, -0.12, -0.78, 0.22, 0.26, 0.05); sf(ctx, '#c2a670');
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.032; ctx.beginPath(); ctx.moveTo(-0.08, -0.68); ctx.lineTo(-0.36, -1.04); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.88, 0.10, 0, Math.PI * 2); sf(ctx, '#f2cc9f');
        ctx.beginPath(); ctx.ellipse(0, -0.96, 0.20, 0.045, -0.1, 0, Math.PI * 2); sf(ctx, '#6b5633');
        break;

      case 'us_frogman':
        ctx.translate(0, bob * 1.2);
        roundRect(ctx, -0.25, -0.68, 0.11, 0.28, 0.04); sf(ctx, '#475569', 0.022);
        roundRect(ctx, 0.14, -0.68, 0.11, 0.28, 0.04); sf(ctx, '#475569', 0.022);
        roundRect(ctx, -0.18, -0.66, 0.36, 0.48, 0.07); sf(ctx, '#111827');
        roundRect(ctx, -0.02, -0.44, 0.42, 0.065, 0.015); sf(ctx, '#334155', 0.022);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.135, 0, Math.PI * 2); sf(ctx, '#0f172a');
        [-0.065, 0, 0.065].forEach(lx => { ctx.beginPath(); ctx.arc(lx, -0.80, 0.032, 0, Math.PI * 2); sf(ctx, '#22c55e', 0.016); });
        break;

      case 'us_supersoldier':
        drawShadow(ctx, 0.34, 0.13); ctx.translate(0, bob * 0.65);
        ctx.strokeStyle = 'rgba(56,189,248,0.75)'; ctx.lineWidth = 0.075;
        ctx.beginPath(); ctx.arc(-0.28, -0.48, 0.30, Math.PI * 0.52, Math.PI * 1.48); ctx.stroke();
        roundRect(ctx, -0.22, -0.32, 0.16, 0.31, 0.04); sf(ctx, '#1e3a8a');
        roundRect(ctx, 0.06, -0.32, 0.16, 0.31, 0.04); sf(ctx, '#1e3a8a');
        ctx.beginPath(); ctx.ellipse(-0.26, -0.66, 0.14, 0.11, -0.28, 0, Math.PI * 2); sf(ctx, '#dc2626');
        ctx.beginPath(); ctx.ellipse(0.26, -0.66, 0.14, 0.11, 0.28, 0, Math.PI * 2); sf(ctx, '#1d4ed8');
        ctx.beginPath(); ctx.moveTo(-0.24, -0.28); ctx.lineTo(-0.27, -0.72); ctx.lineTo(0.27, -0.72); ctx.lineTo(0.24, -0.28); ctx.closePath(); sf(ctx, '#f8fafc');
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-0.18, -0.44, 0.36, 0.06);
        ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-0.22, -0.69, 0.44, 0.13);
        ctx.beginPath(); ctx.arc(0, -0.59, 0.068, 0, Math.PI * 2); sf(ctx, '#38bdf8', 0.02);
        roundRect(ctx, -0.145, -0.98, 0.29, 0.26, 0.07); sf(ctx, '#e2e8f0');
        roundRect(ctx, -0.11, -0.88, 0.22, 0.08, 0.02); sf(ctx, '#38bdf8', 0.02);
        break;

      case 'us_mustang': {
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.scale(0.85, 0.42); ctx.rotate(-0.35);
        ctx.beginPath(); ctx.ellipse(0, 0, 0.42, 0.10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-0.04, 0, 0.11, 0.46, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(0, -0.78 * alt + Math.sin(t * 3.4) * 0.04); ctx.rotate(-0.42);
        roundRect(ctx, -0.42, -0.20, 0.12, 0.40, 0.04); sf(ctx, '#cbd5e1', 0.022);
        ctx.beginPath(); ctx.moveTo(-0.09, -0.52); ctx.lineTo(0.10, -0.52); ctx.lineTo(0.14, 0.52); ctx.lineTo(-0.09, 0.52); ctx.closePath(); sf(ctx, '#f1f5f9', 0.024);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(-0.06, -0.32, 0.16, 0.048); ctx.fillRect(-0.06, 0.22, 0.16, 0.048);
        ctx.beginPath(); ctx.moveTo(-0.42, 0); ctx.quadraticCurveTo(-0.12, -0.13, 0.34, -0.085); ctx.lineTo(0.42, 0); ctx.lineTo(0.34, 0.085); ctx.quadraticCurveTo(-0.12, 0.13, -0.42, 0); ctx.closePath(); sf(ctx, '#e2e8f0', 0.026);
        ctx.beginPath(); ctx.moveTo(0.28, -0.085); ctx.lineTo(0.42, 0); ctx.lineTo(0.28, 0.085); ctx.closePath(); sf(ctx, '#dc2626', 0.022);
        ctx.beginPath(); ctx.ellipse(-0.04, 0, 0.13, 0.058, 0, 0, Math.PI * 2); sf(ctx, '#38bdf8', 0.02);
        ctx.strokeStyle = 'rgba(15,23,42,0.52)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0.44, -0.21); ctx.lineTo(0.44, 0.21); ctx.stroke();
        ctx.restore();
        break;
      }

      case 'us_flametank': {
        drawShadow(ctx, 0.44, 0.19);
        ctx.beginPath(); ctx.moveTo(-0.38, -0.08); ctx.lineTo(0.08, 0.12); ctx.lineTo(0.42, -0.05); ctx.lineTo(0.42, -0.22); ctx.lineTo(-0.04, -0.40); ctx.lineTo(-0.38, -0.24); ctx.closePath(); sf(ctx, '#1f2937', 0.028);
        ctx.beginPath(); ctx.moveTo(-0.36, -0.20); ctx.lineTo(0.06, -0.02); ctx.lineTo(0.06, -0.18); ctx.lineTo(-0.36, -0.36); ctx.closePath(); sf(ctx, '#5c6f3b', 0.024);
        ctx.beginPath(); ctx.moveTo(0.06, -0.02); ctx.lineTo(0.40, -0.18); ctx.lineTo(0.40, -0.34); ctx.lineTo(0.06, -0.18); ctx.closePath(); sf(ctx, '#394524', 0.024);
        ctx.beginPath(); ctx.moveTo(-0.36, -0.36); ctx.lineTo(-0.02, -0.52); ctx.lineTo(0.40, -0.34); ctx.lineTo(0.06, -0.18); ctx.closePath(); sf(ctx, '#6e8446', 0.024);
        roundRect(ctx, -0.38, -0.48, 0.14, 0.14, 0.03); sf(ctx, '#dc2626', 0.022);
        ctx.beginPath(); ctx.moveTo(-0.22, -0.36); ctx.quadraticCurveTo(-0.20, -0.60, 0.02, -0.62); ctx.quadraticCurveTo(0.24, -0.60, 0.24, -0.36); ctx.quadraticCurveTo(0.02, -0.26, -0.22, -0.36); ctx.closePath(); sf(ctx, '#5c703c', 0.026);
        ctx.save(); ctx.translate(0.18, -0.46); ctx.rotate(0.22);
        roundRect(ctx, 0, -0.042, 0.28, 0.084, 0.02); sf(ctx, '#334155', 0.022);
        const fl = 0.85 + Math.sin(t * 24) * 0.22;
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.ellipse(0.36 * fl, 0, 0.17 * fl, 0.085 * fl, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.ellipse(0.32 * fl, 0, 0.09 * fl, 0.045 * fl, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        break;
      }

      // ---------- RUSSIA (15 — Crimson/Steel/Fur/Frost Palette) ----------
      case 'ru_cossack_scout':
        drawShadow(ctx, 0.22, 0.09);
        drawBanner(ctx, t, '#78350f', '#dc2626', '#7f1d1d', '#facc15', -0.26, -1.08);
        ctx.translate(0, bob); drawLegs(ctx, '#3b2818', '#450a0a');
        ctx.beginPath(); ctx.moveTo(-0.19, -0.24); ctx.lineTo(-0.16, -0.66); ctx.lineTo(0.16, -0.66); ctx.lineTo(0.19, -0.24); ctx.closePath(); sf(ctx, '#991b1b');
        ctx.beginPath(); ctx.arc(0, -0.78, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        roundRect(ctx, -0.15, -1.02, 0.30, 0.18, 0.05); sf(ctx, '#292524'); // Papakha fur hat
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-0.08, -1.03, 0.16, 0.06);
        break;

      case 'ru_boyar':
        drawShadow(ctx, 0.26, 0.10);
        drawBanner(ctx, t, '#ca8a04', '#dc2626', '#991b1b', '#facc15', -0.30, -1.24);
        ctx.translate(0, bob); drawLegs(ctx, '#1c1917', '#7f1d1d');
        ctx.beginPath(); ctx.moveTo(-0.24, -0.18); ctx.lineTo(-0.19, -0.68); ctx.lineTo(0.19, -0.68); ctx.lineTo(0.24, -0.18); ctx.closePath(); sf(ctx, '#b91c1c');
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(-0.20, -0.68, 0.40, 0.09); // Fur collar trim
        ctx.fillStyle = '#facc15'; ctx.fillRect(-0.05, -0.58, 0.10, 0.38);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.125, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        roundRect(ctx, -0.16, -1.10, 0.32, 0.24, 0.07); sf(ctx, '#451a03'); // Tall boyar fur hat
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.036; ctx.beginPath(); ctx.moveTo(0.20, -0.45); ctx.lineTo(0.40, -0.95); ctx.stroke();
        break;

      case 'ru_sniper':
        drawShadow(ctx, 0.22, 0.09); ctx.translate(0, bob); drawLegs(ctx, '#1f2937', '#e2e8f0');
        ctx.beginPath(); ctx.moveTo(-0.20, -0.22); ctx.lineTo(-0.16, -0.66); ctx.lineTo(0.16, -0.66); ctx.lineTo(0.20, -0.22); ctx.closePath(); sf(ctx, '#f1f5f9'); // Snow cloak
        ctx.save(); ctx.translate(0, -0.46); ctx.rotate(-0.22);
        roundRect(ctx, -0.20, -0.025, 0.56, 0.048, 0.015); sf(ctx, '#475569', 0.02); ctx.restore();
        ctx.beginPath(); ctx.arc(0, -0.79, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.arc(0, -0.84, 0.14, Math.PI, Math.PI * 2); sf(ctx, '#e2e8f0');
        break;

      case 'ru_cosmonaut':
        drawShadow(ctx, 0.24, 0.09); ctx.translate(0, bob); drawLegs(ctx, '#475569', '#f1f5f9');
        roundRect(ctx, -0.28, -0.72, 0.14, 0.34, 0.04); sf(ctx, '#94a3b8');
        roundRect(ctx, -0.19, -0.68, 0.38, 0.44, 0.08); sf(ctx, '#f8fafc');
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-0.08, -0.58, 0.16, 0.06);
        ctx.beginPath(); ctx.arc(0, -0.82, 0.16, 0, Math.PI * 2); sf(ctx, '#f8fafc');
        ctx.beginPath(); ctx.arc(0.02, -0.82, 0.10, 0, Math.PI * 2); sf(ctx, '#f59e0b', 0.02); // Gold visor
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-0.05, -0.96, 0.10, 0.04);
        break;

      case 'ru_levy':
        drawShadow(ctx, 0.21, 0.08); ctx.translate(0, bob); drawLegs(ctx, '#3b2818', '#57534e');
        ctx.beginPath(); ctx.moveTo(-0.18, -0.24); ctx.lineTo(-0.15, -0.64); ctx.lineTo(0.15, -0.64); ctx.lineTo(0.18, -0.24); ctx.closePath(); sf(ctx, '#78716c');
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.036; ctx.beginPath(); ctx.moveTo(0.18, -0.10); ctx.lineTo(0.24, -1.04); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.20, -1.04); ctx.lineTo(0.24, -1.18); ctx.lineTo(0.28, -1.04); ctx.closePath(); sf(ctx, '#cbd5e1', 0.02);
        ctx.beginPath(); ctx.arc(0, -0.76, 0.115, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        break;

      case 'ru_shaman':
        drawShadow(ctx, 0.25, 0.10); ctx.translate(0, bob);
        ctx.fillStyle = 'rgba(125,211,252,0.28)'; ctx.beginPath(); ctx.arc(0, -0.62, 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-0.22, -0.06); ctx.lineTo(-0.17, -0.68); ctx.lineTo(0.17, -0.68); ctx.lineTo(0.22, -0.06); ctx.closePath(); sf(ctx, '#475569');
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-0.19, -0.68, 0.38, 0.09);
        // Antler crown
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 0.036;
        ctx.beginPath(); ctx.moveTo(-0.10, -0.88); ctx.lineTo(-0.28, -1.14); ctx.moveTo(0.10, -0.88); ctx.lineTo(0.28, -1.14); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.80, 0.12, 0, Math.PI * 2); sf(ctx, '#dbeafe');
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(0.26, -0.06); ctx.lineTo(0.26, -0.96); ctx.stroke();
        ctx.beginPath(); ctx.arc(0.26, -1.00, 0.07, 0, Math.PI * 2); sf(ctx, '#7dd3fc', 0.02);
        break;

      case 'ru_varangian':
        drawShadow(ctx, 0.26, 0.10); ctx.translate(0, bob); drawLegs(ctx, '#292524', '#475569');
        ctx.beginPath(); ctx.moveTo(-0.22, -0.22); ctx.lineTo(-0.20, -0.68); ctx.lineTo(0.20, -0.68); ctx.lineTo(0.22, -0.22); ctx.closePath(); sf(ctx, '#64748b');
        // Round Viking shield
        ctx.beginPath(); ctx.arc(-0.20, -0.44, 0.18, 0, Math.PI * 2); sf(ctx, '#b91c1c');
        ctx.beginPath(); ctx.arc(-0.20, -0.44, 0.06, 0, Math.PI * 2); sf(ctx, '#cbd5e1', 0.02);
        // Dane axe
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(0.20, -0.18); ctx.lineTo(0.32, -0.96); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.28, -0.92); ctx.lineTo(0.46, -0.96); ctx.lineTo(0.44, -0.72); ctx.lineTo(0.26, -0.76); ctx.closePath(); sf(ctx, '#e2e8f0', 0.02);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.125, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.moveTo(-0.14, -0.82); ctx.lineTo(0, -1.04); ctx.lineTo(0.14, -0.82); ctx.closePath(); sf(ctx, '#94a3b8');
        break;

      case 'ru_streltsy':
        drawShadow(ctx, 0.26, 0.10); ctx.translate(0, bob); drawLegs(ctx, '#1c1917', '#7f1d1d');
        ctx.beginPath(); ctx.moveTo(-0.22, -0.18); ctx.lineTo(-0.18, -0.68); ctx.lineTo(0.18, -0.68); ctx.lineTo(0.22, -0.18); ctx.closePath(); sf(ctx, '#dc2626');
        ctx.fillStyle = '#facc15'; ctx.fillRect(-0.14, -0.58, 0.28, 0.05); ctx.fillRect(-0.14, -0.44, 0.28, 0.05);
        // Bardiche poleaxe
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.042; ctx.beginPath(); ctx.moveTo(0.22, -0.06); ctx.lineTo(0.30, -1.02); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.28, -1.02); ctx.quadraticCurveTo(0.48, -0.84, 0.28, -0.64); ctx.closePath(); sf(ctx, '#cbd5e1', 0.02);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        roundRect(ctx, -0.14, -1.02, 0.28, 0.16, 0.04); sf(ctx, '#451a03');
        break;

      case 'ru_flak':
        drawShadow(ctx, 0.30, 0.12); ctx.translate(0, bob * 0.4);
        // AA gun carriage & dual barrels pointing skyward!
        ctx.beginPath(); ctx.moveTo(-0.34, -0.06); ctx.lineTo(0.34, -0.06); ctx.lineTo(0.22, -0.32); ctx.lineTo(-0.22, -0.32); ctx.closePath(); sf(ctx, '#4d5d33');
        ctx.beginPath(); ctx.arc(-0.22, -0.08, 0.11, 0, Math.PI * 2); sf(ctx, '#1f2937');
        ctx.beginPath(); ctx.arc(0.22, -0.08, 0.11, 0, Math.PI * 2); sf(ctx, '#1f2937');
        ctx.save(); ctx.translate(0, -0.34); ctx.rotate(-0.68);
        roundRect(ctx, -0.08, -0.08, 0.62, 0.065, 0.015); sf(ctx, '#334155', 0.022);
        roundRect(ctx, -0.08, 0.02, 0.62, 0.065, 0.015); sf(ctx, '#475569', 0.022);
        ctx.restore();
        break;

      case 'ru_katyusha':
        drawShadow(ctx, 0.40, 0.16);
        // Truck cab & chassis
        roundRect(ctx, -0.38, -0.34, 0.72, 0.20, 0.03); sf(ctx, '#3f4f2b');
        roundRect(ctx, 0.14, -0.54, 0.24, 0.26, 0.04); sf(ctx, '#4d5f33');
        ctx.fillStyle = '#bae6fd'; ctx.fillRect(0.22, -0.49, 0.13, 0.11);
        ctx.beginPath(); ctx.arc(-0.22, -0.10, 0.10, 0, Math.PI * 2); sf(ctx, '#111827');
        ctx.beginPath(); ctx.arc(0.20, -0.10, 0.10, 0, Math.PI * 2); sf(ctx, '#111827');
        // Angled rocket launch rails!
        ctx.save(); ctx.translate(-0.18, -0.36); ctx.rotate(-0.42);
        roundRect(ctx, -0.22, -0.24, 0.56, 0.20, 0.02); sf(ctx, '#334155');
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-0.18 + i * 0.12, -0.22, 0.08, 0.16);
        }
        ctx.restore();
        break;

      case 'ru_hussar':
        drawShadow(ctx, 0.34, 0.13); ctx.translate(0, Math.sin(t * 6.8) * 0.03);
        ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 0.06;
        ctx.beginPath(); ctx.moveTo(-0.22, -0.32); ctx.lineTo(-0.32, -0.04); ctx.moveTo(0.18, -0.32); ctx.lineTo(0.30, -0.04); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -0.40, 0.30, 0.14, 0, 0, Math.PI * 2); sf(ctx, '#f1f5f9'); // White steed
        roundRect(ctx, -0.12, -0.78, 0.22, 0.26, 0.05); sf(ctx, '#dc2626');
        ctx.fillStyle = '#facc15'; ctx.fillRect(-0.08, -0.72, 0.16, 0.04); ctx.fillRect(-0.08, -0.64, 0.16, 0.04);
        ctx.beginPath(); ctx.arc(0, -0.88, 0.10, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        roundRect(ctx, -0.10, -1.10, 0.20, 0.16, 0.03); sf(ctx, '#1e293b'); // Shako
        break;

      case 'ru_blizzard':
        drawShadow(ctx, 0.26, 0.10); ctx.translate(0, bob);
        ctx.fillStyle = 'rgba(203,213,225,0.42)';
        ctx.beginPath(); ctx.ellipse(0, -0.22, 0.44 + Math.sin(t * 2) * 0.04, 0.22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-0.24, -0.04); ctx.lineTo(-0.18, -0.68); ctx.lineTo(0.18, -0.68); ctx.lineTo(0.24, -0.04); ctx.closePath(); sf(ctx, '#1e3a8a');
        ctx.beginPath(); ctx.moveTo(-0.20, -0.68); ctx.lineTo(0, -1.04); ctx.lineTo(0.20, -0.68); ctx.closePath(); sf(ctx, '#e0f2fe');
        ctx.beginPath(); ctx.arc(0, -0.78, 0.10, 0, Math.PI * 2); sf(ctx, '#38bdf8', 0.02);
        break;

      case 'ru_t34':
        drawShadow(ctx, 0.42, 0.17);
        ctx.beginPath(); ctx.moveTo(-0.36, -0.08); ctx.lineTo(0.08, 0.10); ctx.lineTo(0.40, -0.06); ctx.lineTo(0.40, -0.22); ctx.lineTo(-0.04, -0.38); ctx.lineTo(-0.36, -0.22); ctx.closePath(); sf(ctx, '#1f2937');
        ctx.beginPath(); ctx.moveTo(-0.34, -0.20); ctx.lineTo(0.06, -0.04); ctx.lineTo(0.38, -0.18); ctx.lineTo(0.38, -0.32); ctx.lineTo(-0.04, -0.46); ctx.lineTo(-0.34, -0.32); ctx.closePath(); sf(ctx, '#4f6237');
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(-0.10, -0.22, 0.04, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -0.44, 0.22, 0.14, 0, 0, Math.PI * 2); sf(ctx, '#5c7240');
        ctx.save(); ctx.translate(0.14, -0.46); ctx.rotate(0.2); roundRect(ctx, 0, -0.032, 0.36, 0.064, 0.015); sf(ctx, '#334155', 0.02); ctx.restore();
        break;

      case 'ru_pt76':
        drawShadow(ctx, 0.40, 0.16);
        ctx.beginPath(); ctx.moveTo(-0.38, -0.10); ctx.lineTo(0.06, 0.08); ctx.lineTo(0.42, -0.12); ctx.lineTo(0.38, -0.26); ctx.lineTo(-0.06, -0.40); ctx.lineTo(-0.38, -0.24); ctx.closePath(); sf(ctx, '#2f5c51'); // Amphib teal-green hull
        ctx.beginPath(); ctx.ellipse(-0.02, -0.40, 0.20, 0.12, 0, 0, Math.PI * 2); sf(ctx, '#3b7365');
        ctx.save(); ctx.translate(0.12, -0.42); ctx.rotate(0.18); roundRect(ctx, 0, -0.028, 0.34, 0.056, 0.015); sf(ctx, '#1e293b', 0.02); ctx.restore();
        break;

      case 'ru_tsarmech':
        drawShadow(ctx, 0.44, 0.18); ctx.translate(0, bob * 0.5);
        // Colossal crimson industrial bipedal mech!
        roundRect(ctx, -0.26, -0.34, 0.18, 0.33, 0.04); sf(ctx, '#334155');
        roundRect(ctx, 0.08, -0.34, 0.18, 0.33, 0.04); sf(ctx, '#334155');
        roundRect(ctx, -0.34, -0.82, 0.68, 0.52, 0.12); sf(ctx, hGrad(ctx, -0.34, 0.34, '#dc2626', '#7f1d1d'));
        ctx.beginPath(); ctx.arc(0, -0.56, 0.14, 0, Math.PI * 2); sf(ctx, '#facc15');
        ctx.fillStyle = '#0f172a'; ctx.fillRect(-0.14, -0.74, 0.28, 0.09);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(-0.09, -0.72, 0.18, 0.05); // Glowing cyclops slit
        // Hydraulic smash-claw arms
        roundRect(ctx, -0.48, -0.68, 0.16, 0.36, 0.05); sf(ctx, '#475569');
        roundRect(ctx, 0.32, -0.68, 0.16, 0.36, 0.05); sf(ctx, '#475569');
        // Smokestacks
        roundRect(ctx, -0.26, -1.04, 0.10, 0.24, 0.02); sf(ctx, '#1f2937');
        roundRect(ctx, 0.16, -1.04, 0.10, 0.24, 0.02); sf(ctx, '#1f2937');
        break;

      // ---------- CHINA (15 — Jade/Gold/Crimson/Silk Palette) ----------
      case 'cn_bannerman':
        drawShadow(ctx, 0.22, 0.09);
        drawBanner(ctx, t, '#78350f', '#facc15', '#d97706', '#dc2626', -0.26, -1.08);
        ctx.translate(0, bob); drawLegs(ctx, '#1c1917', '#7f1d1d');
        ctx.beginPath(); ctx.moveTo(-0.19, -0.24); ctx.lineTo(-0.16, -0.66); ctx.lineTo(0.16, -0.66); ctx.lineTo(0.19, -0.24); ctx.closePath(); sf(ctx, '#eab308');
        ctx.beginPath(); ctx.arc(0, -0.78, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.moveTo(-0.20, -0.84); ctx.lineTo(0, -1.02); ctx.lineTo(0.20, -0.84); ctx.closePath(); sf(ctx, '#dc2626');
        break;

      case 'cn_general':
        drawShadow(ctx, 0.26, 0.10);
        drawBanner(ctx, t, '#ca8a04', '#dc2626', '#991b1b', '#facc15', -0.30, -1.24);
        ctx.translate(0, bob); drawLegs(ctx, '#1c1917', '#991b1b');
        ctx.beginPath(); ctx.moveTo(-0.23, -0.20); ctx.lineTo(-0.19, -0.68); ctx.lineTo(0.19, -0.68); ctx.lineTo(0.23, -0.20); ctx.closePath(); sf(ctx, '#b91c1c');
        ctx.fillStyle = '#facc15'; ctx.fillRect(-0.18, -0.66, 0.36, 0.10);
        ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(0.22, -0.06); ctx.lineTo(0.32, -1.06); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.30, -1.06); ctx.lineTo(0.42, -0.92); ctx.lineTo(0.28, -0.82); ctx.closePath(); sf(ctx, '#e2e8f0', 0.02); // Guan dao
        ctx.beginPath(); ctx.arc(0, -0.80, 0.125, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.moveTo(-0.16, -0.84); ctx.lineTo(0, -1.06); ctx.lineTo(0.16, -0.84); ctx.closePath(); sf(ctx, '#facc15');
        break;

      case 'cn_crossbow':
        drawShadow(ctx, 0.22, 0.09); ctx.translate(0, bob); drawLegs(ctx, '#1c1917', '#1e3a8a');
        ctx.beginPath(); ctx.moveTo(-0.19, -0.24); ctx.lineTo(-0.16, -0.66); ctx.lineTo(0.16, -0.66); ctx.lineTo(0.19, -0.24); ctx.closePath(); sf(ctx, '#0f766e');
        roundRect(ctx, -0.04, -0.52, 0.38, 0.09, 0.02); sf(ctx, '#92400e', 0.02); // Repeating crossbow box
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 0.032; ctx.beginPath(); ctx.arc(0.30, -0.47, 0.16, -1.1, 1.1); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.79, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.moveTo(-0.22, -0.85); ctx.lineTo(0, -1.00); ctx.lineTo(0.22, -0.85); ctx.closePath(); sf(ctx, '#d97706');
        break;

      case 'cn_taikonaut':
        drawShadow(ctx, 0.24, 0.09); ctx.translate(0, bob); drawLegs(ctx, '#334155', '#f8fafc');
        roundRect(ctx, -0.28, -0.72, 0.14, 0.34, 0.04); sf(ctx, '#0284c7');
        roundRect(ctx, -0.19, -0.68, 0.38, 0.44, 0.08); sf(ctx, '#f8fafc');
        ctx.fillStyle = '#0ea5e9'; ctx.fillRect(-0.10, -0.56, 0.20, 0.08);
        ctx.beginPath(); ctx.arc(0, -0.82, 0.16, 0, Math.PI * 2); sf(ctx, '#f8fafc');
        ctx.beginPath(); ctx.arc(0.02, -0.82, 0.10, 0, Math.PI * 2); sf(ctx, '#38bdf8', 0.02);
        break;

      case 'cn_shaolin':
        drawShadow(ctx, 0.23, 0.09); ctx.translate(0, bob); drawLegs(ctx, '#f8fafc', '#f97316');
        ctx.beginPath(); ctx.moveTo(-0.18, -0.24); ctx.lineTo(-0.15, -0.66); ctx.lineTo(0.15, -0.66); ctx.lineTo(0.18, -0.24); ctx.closePath(); sf(ctx, '#ea580c');
        ctx.fillStyle = '#facc15'; ctx.fillRect(-0.16, -0.44, 0.32, 0.06);
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(-0.34, -0.24); ctx.lineTo(0.36, -0.78); ctx.stroke(); // Bo staff
        ctx.beginPath(); ctx.arc(0, -0.80, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        break;

      case 'cn_alchemist':
        drawShadow(ctx, 0.24, 0.09); ctx.translate(0, bob);
        ctx.fillStyle = 'rgba(16,185,129,0.28)'; ctx.beginPath(); ctx.arc(0, -0.62, 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-0.22, -0.04); ctx.lineTo(-0.17, -0.68); ctx.lineTo(0.17, -0.68); ctx.lineTo(0.22, -0.04); ctx.closePath(); sf(ctx, '#059669');
        ctx.beginPath(); ctx.arc(0.28, -0.56, 0.10, 0, Math.PI * 2); sf(ctx, '#34d399', 0.02); // Elixir orb
        ctx.beginPath(); ctx.arc(0, -0.80, 0.12, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        roundRect(ctx, -0.14, -1.00, 0.28, 0.14, 0.04); sf(ctx, '#1e293b');
        break;

      case 'cn_terracotta':
        drawShadow(ctx, 0.25, 0.10); ctx.translate(0, bob); drawLegs(ctx, '#7c5c46', '#9c775c');
        ctx.beginPath(); ctx.moveTo(-0.20, -0.22); ctx.lineTo(-0.18, -0.68); ctx.lineTo(0.18, -0.68); ctx.lineTo(0.20, -0.22); ctx.closePath(); sf(ctx, '#b08968');
        ctx.strokeStyle = '#6c4d36'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.18, -0.54); ctx.lineTo(0.18, -0.54); ctx.moveTo(-0.18, -0.40); ctx.lineTo(0.18, -0.40); ctx.stroke();
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.036; ctx.beginPath(); ctx.moveTo(0.22, -0.10); ctx.lineTo(0.26, -1.06); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.80, 0.12, 0, Math.PI * 2); sf(ctx, '#c7a182');
        break;

      case 'cn_mingguard':
        drawShadow(ctx, 0.26, 0.10); ctx.translate(0, bob); drawLegs(ctx, '#1c1917', '#7f1d1d');
        ctx.beginPath(); ctx.moveTo(-0.22, -0.22); ctx.lineTo(-0.20, -0.68); ctx.lineTo(0.20, -0.68); ctx.lineTo(0.22, -0.22); ctx.closePath(); sf(ctx, '#dc2626');
        ctx.fillStyle = '#facc15'; ctx.fillRect(-0.18, -0.64, 0.36, 0.08);
        ctx.beginPath(); ctx.arc(0, -0.80, 0.125, 0, Math.PI * 2); sf(ctx, '#f3cfa8');
        ctx.beginPath(); ctx.moveTo(-0.18, -0.84); ctx.lineTo(0, -1.04); ctx.lineTo(0.18, -0.84); ctx.closePath(); sf(ctx, '#facc15');
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 0.036; ctx.beginPath(); ctx.moveTo(0.20, -0.48); ctx.lineTo(0.38, -0.92); ctx.stroke();
        break;

      case 'cn_steppe':
        drawShadow(ctx, 0.38, 0.14); ctx.translate(0, Math.sin(t * 7.5) * 0.025);
        // Sculpted dappled steppe warhorse
        ctx.strokeStyle = '#3b1d0a'; ctx.lineWidth = 0.055;
        ctx.beginPath(); ctx.moveTo(-0.22, -0.28); ctx.lineTo(-0.34, -0.02); ctx.moveTo(-0.10, -0.28); ctx.lineTo(-0.16, -0.03);
        ctx.moveTo(0.16, -0.28); ctx.lineTo(0.32, -0.05); ctx.moveTo(0.22, -0.32); ctx.lineTo(0.38, -0.14); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.34, -0.38); ctx.quadraticCurveTo(-0.46, -0.30, -0.44, -0.16); ctx.lineTo(-0.32, -0.28); ctx.closePath(); sf(ctx, '#451a03', 0.02);
        ctx.beginPath(); ctx.ellipse(-0.02, -0.38, 0.31, 0.15, -0.06, 0, Math.PI * 2); sf(ctx, vGrad(ctx, -0.54, -0.22, '#b47b48', '#5c3415'), 0.025);
        ctx.beginPath(); ctx.moveTo(0.18, -0.42); ctx.lineTo(0.34, -0.66); ctx.lineTo(0.42, -0.54); ctx.lineTo(0.26, -0.34); ctx.closePath(); sf(ctx, vGrad(ctx, -0.68, -0.34, '#c48b56', '#6b3e1a'), 0.024);
        // Crimson & gold saddle blanket + armored rider
        roundRect(ctx, -0.18, -0.50, 0.30, 0.16, 0.04); sf(ctx, '#991b1b', 0.02);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 0.018; ctx.strokeRect(-0.15, -0.47, 0.24, 0.10);
        roundRect(ctx, -0.13, -0.78, 0.26, 0.30, 0.06); sf(ctx, vGrad(ctx, -0.78, -0.48, '#0f766e', '#134e4a'), 0.024);
        ctx.strokeStyle = '#d97706'; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(-0.12, -0.66); ctx.lineTo(0.12, -0.66); ctx.stroke();
        // Recurve composite bow drawn
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 0.026;
        ctx.beginPath(); ctx.arc(0.22, -0.68, 0.17, -1.15, 1.15); ctx.stroke();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(0.28, -0.83); ctx.lineTo(0.06, -0.68); ctx.lineTo(0.28, -0.53); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.88, 0.105, 0, Math.PI * 2); sf(ctx, '#f3cfa8', 0.02);
        ctx.beginPath(); ctx.moveTo(-0.14, -0.92); ctx.lineTo(0, -1.10); ctx.lineTo(0.14, -0.92); ctx.closePath(); sf(ctx, vGrad(ctx, -1.10, -0.92, '#facc15', '#92400e'), 0.022);
        break;

      case 'cn_bombard':
        drawShadow(ctx, 0.38, 0.15);
        // Heavy dark-oak iron-banded siege carriage & spoked wheels
        roundRect(ctx, -0.34, -0.26, 0.64, 0.16, 0.035); sf(ctx, vGrad(ctx, -0.26, -0.10, '#78350f', '#3b1806'), 0.025);
        ctx.fillStyle = '#334155'; ctx.fillRect(-0.26, -0.26, 0.05, 0.16); ctx.fillRect(0.16, -0.26, 0.05, 0.16);
        [-0.18, 0.16].forEach(wx => {
          ctx.beginPath(); ctx.arc(wx, -0.12, 0.135, 0, Math.PI * 2); sf(ctx, '#451a03', 0.024);
          ctx.beginPath(); ctx.arc(wx, -0.12, 0.085, 0, Math.PI * 2); sf(ctx, '#78350f', 0.016);
          ctx.beginPath(); ctx.arc(wx, -0.12, 0.035, 0, Math.PI * 2); sf(ctx, '#cbd5e1', 0.014);
        });
        // Ornate bronze dragon-mouth cannon barrel + glowing fuse
        ctx.save(); ctx.translate(-0.10, -0.34); ctx.rotate(-0.32);
        roundRect(ctx, -0.18, -0.11, 0.64, 0.21, 0.06); sf(ctx, vGrad(ctx, -0.11, 0.10, '#fde047', '#854d0e'), 0.025);
        ctx.fillStyle = '#713f12'; ctx.fillRect(0.02, -0.11, 0.05, 0.21); ctx.fillRect(0.24, -0.11, 0.05, 0.21);
        ctx.beginPath(); ctx.ellipse(0.46, 0, 0.045, 0.11, 0, 0, Math.PI * 2); sf(ctx, '#1e293b', 0.018);
        // Glowing ember spark at breech fuse
        ctx.beginPath(); ctx.arc(-0.20, -0.10, 0.05 + Math.sin(t * 14) * 0.012, 0, Math.PI * 2); ctx.fillStyle = '#fb923c'; ctx.fill();
        ctx.beginPath(); ctx.arc(-0.20, -0.10, 0.025, 0, Math.PI * 2); ctx.fillStyle = '#fef08a'; ctx.fill();
        ctx.restore();
        break;

      case 'cn_j20': {
        ctx.save(); ctx.fillStyle = 'rgba(6,10,18,0.34)'; ctx.scale(0.92, 0.44); ctx.rotate(-0.35);
        ctx.beginPath(); ctx.moveTo(-0.52, 0); ctx.lineTo(0.52, -0.15); ctx.lineTo(0.52, 0.15); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(0, -0.78 * alt + Math.sin(t * 3.8) * 0.045); ctx.rotate(-0.40);
        // Glowing twin stealth afterburners
        const fl = 0.16 + Math.sin(t * 24) * 0.04;
        ctx.fillStyle = 'rgba(56,189,248,0.75)';
        ctx.beginPath(); ctx.moveTo(-0.46, -0.09); ctx.lineTo(-0.46 - fl, -0.05); ctx.lineTo(-0.46, -0.01); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-0.46, 0.01); ctx.lineTo(-0.46 - fl, 0.05); ctx.lineTo(-0.46, 0.09); ctx.closePath(); ctx.fill();
        // Delta stealth wings + forward canards
        ctx.beginPath(); ctx.moveTo(0.52, 0); ctx.lineTo(0.24, -0.18); ctx.lineTo(0.14, -0.10); ctx.lineTo(-0.34, -0.48); ctx.lineTo(-0.46, -0.22); ctx.lineTo(-0.48, 0); ctx.lineTo(-0.46, 0.22); ctx.lineTo(-0.34, 0.48); ctx.lineTo(0.14, 0.10); ctx.lineTo(0.24, 0.18); ctx.closePath();
        sf(ctx, vGrad(ctx, -0.45, 0.45, '#475569', '#0f172a'), 0.025);
        // Sculpted fuselage spine & canted twin tails
        ctx.beginPath(); ctx.moveTo(0.52, 0); ctx.lineTo(0.14, -0.11); ctx.lineTo(-0.48, -0.08); ctx.lineTo(-0.48, 0.08); ctx.lineTo(0.14, 0.11); ctx.closePath();
        sf(ctx, vGrad(ctx, -0.11, 0.11, '#94a3b8', '#334155'), 0.02);
        // Crimson star wing accents + golden stealth cockpit canopy
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(-0.22, -0.26, 0.04, 0, Math.PI * 2); ctx.arc(-0.22, 0.26, 0.04, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.14, 0, 0.15, 0.055, 0, 0, Math.PI * 2); sf(ctx, vGrad(ctx, -0.05, 0.05, '#fef08a', '#b45309'), 0.018);
        ctx.restore();
        break;
      }

      case 'cn_type99':
        drawShadow(ctx, 0.46, 0.18);
        // Heavy armored tracks with roadwheels
        ctx.beginPath(); ctx.moveTo(-0.42, -0.08); ctx.lineTo(0.08, 0.12); ctx.lineTo(0.44, -0.05); ctx.lineTo(0.44, -0.22); ctx.lineTo(-0.04, -0.40); ctx.lineTo(-0.42, -0.22); ctx.closePath();
        sf(ctx, vGrad(ctx, -0.40, 0.12, '#374151', '#111827'), 0.025);
        for (let i = 0; i < 5; i++) {
          const wx = -0.30 + i * 0.11, wy = -0.06 + i * 0.042;
          ctx.beginPath(); ctx.arc(wx, wy, 0.042, 0, Math.PI * 2); sf(ctx, '#6b7280', 0.014);
        }
        // Sloped hull with digital camo reactive armor blocks
        ctx.beginPath(); ctx.moveTo(-0.39, -0.21); ctx.lineTo(0.08, -0.03); ctx.lineTo(0.42, -0.18); ctx.lineTo(0.40, -0.34); ctx.lineTo(-0.04, -0.49); ctx.lineTo(-0.39, -0.34); ctx.closePath();
        sf(ctx, vGrad(ctx, -0.49, -0.03, '#4d7c0f', '#14532d'), 0.025);
        ctx.fillStyle = '#a3e635'; ctx.globalAlpha = 0.28; ctx.fillRect(-0.22, -0.34, 0.16, 0.09); ctx.fillRect(0.06, -0.26, 0.18, 0.08); ctx.globalAlpha = 1;
        // Wedge composite turret + ERA cheek bricks + long smoothbore barrel
        ctx.beginPath(); ctx.moveTo(-0.24, -0.38); ctx.lineTo(0.02, -0.58); ctx.lineTo(0.28, -0.42); ctx.lineTo(0.04, -0.28); ctx.closePath();
        sf(ctx, vGrad(ctx, -0.58, -0.28, '#65a30d', '#166534'), 0.024);
        ctx.beginPath(); ctx.arc(-0.04, -0.48, 0.055, 0, Math.PI * 2); sf(ctx, '#365314', 0.018);
        ctx.save(); ctx.translate(0.16, -0.43); ctx.rotate(0.20);
        roundRect(ctx, 0, -0.036, 0.44, 0.072, 0.018); sf(ctx, vGrad(ctx, -0.04, 0.04, '#84cc16', '#14532d'), 0.02);
        roundRect(ctx, 0.16, -0.046, 0.10, 0.092, 0.015); sf(ctx, '#365314', 0.016);
        ctx.restore();
        break;

      case 'cn_qilin':
        drawShadow(ctx, 0.36, 0.14); ctx.translate(0, bob * 0.5);
        roundRect(ctx, -0.22, -0.30, 0.14, 0.28, 0.04); sf(ctx, '#1e293b');
        roundRect(ctx, 0.08, -0.30, 0.14, 0.28, 0.04); sf(ctx, '#1e293b');
        roundRect(ctx, -0.28, -0.68, 0.56, 0.42, 0.10); sf(ctx, '#0f766e');
        ctx.beginPath(); ctx.arc(0, -0.48, 0.10, 0, Math.PI * 2); sf(ctx, '#facc15');
        ctx.beginPath(); ctx.moveTo(-0.14, -0.78); ctx.lineTo(0, -1.04); ctx.lineTo(0.14, -0.78); ctx.closePath(); sf(ctx, '#34d399'); // Horn crest
        break;

      case 'cn_bamboo':
        drawShadow(ctx, 0.20, 0.08);
        [-0.14, 0, 0.14].forEach((bx, i) => {
          const bh = 0.72 + (i === 1 ? 0.28 : 0);
          roundRect(ctx, bx - 0.04, -bh, 0.08, bh, 0.02); sf(ctx, i === 1 ? '#22c55e' : '#15803d', 0.02);
        });
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.ellipse(0.16, -0.82, 0.12, 0.04, -0.5, 0, Math.PI * 2); ctx.fill();
        break;

      case 'cn_dragon':
        drawShadow(ctx, 0.44, 0.18); ctx.translate(0, bob * 0.8);
        // Colossal serpent-like Jade Dragon-Titan!
        ctx.beginPath();
        ctx.moveTo(-0.34, -0.10); ctx.quadraticCurveTo(-0.44, -0.48, -0.10, -0.58);
        ctx.quadraticCurveTo(0.28, -0.68, 0.22, -0.96);
        ctx.lineTo(0.06, -0.88);
        ctx.quadraticCurveTo(0.08, -0.54, -0.22, -0.44);
        ctx.quadraticCurveTo(-0.28, -0.28, -0.12, -0.10);
        ctx.closePath();
        sf(ctx, vGrad(ctx, -1.0, -0.1, '#34d399', '#065f46'), 0.03);
        // Golden mane & horns
        ctx.beginPath(); ctx.arc(0.18, -0.94, 0.14, 0, Math.PI * 2); sf(ctx, '#10b981');
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.moveTo(0.12, -1.04); ctx.lineTo(0.02, -1.24); ctx.lineTo(0.20, -1.08); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0.24, -1.04); ctx.lineTo(0.34, -1.24); ctx.lineTo(0.28, -1.02); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(0.26, -0.95, 0.03, 0, Math.PI * 2); ctx.fillStyle = '#fef08a'; ctx.fill();
        break;
    }
  }

  // =========================================================================
  // PRE-RENDERED 3D MINIATURE SPRITE & BIOME TEXTURE LOADER
  // =========================================================================
  const SPRITE_VER = 7;
  const SPRITE_IDS = [
    // America (15/15)
    'us_pilgrim', 'us_general', 'us_sharpshooter', 'us_chrono',
    'us_brave', 'us_volunteer', 'us_medic', 'us_gunslinger',
    'us_mobster', 'us_sunpriest', 'us_roughrider', 'us_frogman',
    'us_supersoldier', 'us_mustang', 'us_flametank',
    // Russia (15/15)
    'ru_cossack_scout', 'ru_boyar', 'ru_sniper', 'ru_cosmonaut',
    'ru_levy', 'ru_shaman', 'ru_varangian', 'ru_streltsy',
    'ru_flak', 'ru_katyusha', 'ru_hussar', 'ru_blizzard',
    'ru_t34', 'ru_pt76', 'ru_tsarmech',
    // China (11/15 pre-rendered + 4 sculpted high-detail)
    'cn_bannerman', 'cn_general', 'cn_crossbow', 'cn_taikonaut',
    'cn_shaolin', 'cn_alchemist', 'cn_terracotta', 'cn_mingguard',
    'cn_qilin', 'cn_bamboo', 'cn_dragon',
    // Terrain & Biome Props (11)
    'prop_portal', 'prop_forest', 'prop_mountain', 'prop_village', 'prop_tower',
    'prop_desert_forest', 'prop_frozen_forest', 'prop_swamp_forest',
    'prop_desert_mountain', 'prop_desert_village', 'prop_bridge',
    // Seamless Painterly Ground Textures (5)
    'tex_temperate', 'tex_desert', 'tex_frozen', 'tex_swamp', 'tex_road'
  ];
  const WIDE_SPRITES = new Set([
    'us_flametank', 'us_roughrider', 'us_mustang',
    'ru_flak', 'ru_katyusha', 'ru_hussar', 'ru_t34', 'ru_pt76',
    'cn_qilin', 'cn_steppe', 'cn_bombard', 'cn_j20', 'cn_type99'
  ]);
  const SPRITES = {};
  if (typeof Image !== 'undefined') {
    SPRITE_IDS.forEach(id => {
      const img = new Image();
      img.decoding = 'async';
      img.src = `sprites/${id}.webp?v=${SPRITE_VER}`;
      SPRITES[id] = img;
    });
  }
  function getSprite(id) {
    const img = SPRITES[id];
    return (img && img.complete && img.naturalWidth > 0) ? img : null;
  }
  function getSpriteUrl(id) {
    return SPRITES[id] ? `sprites/${id}.webp?v=${SPRITE_VER}` : null;
  }

  function drawUnit(ctx, unit, footX, footY, baseSize, t, opts = {}) {
    const def = UNITS[unit.defId] || unit;
    const animate = opts.animate !== false;
    const tt = animate ? t : 0;
    const s = baseSize * (opts.ignoreScale ? 1 : def.scale);
    const img = getSprite(def.id);

    if (img) {
      const phase = def.id.length * 1.17;
      const isFly = def.cls === 'Flying';
      const wideBoost = WIDE_SPRITES.has(def.id) ? 1.14 : 1.0;
      const drawDim = s * 1.48 * wideBoost;

      ctx.save();
      ctx.translate(footX, footY);

      if (isFly) {
        // Crisp dark ground shadow beneath flying plane
        const alt = opts.altitude ?? 1.0;
        ctx.save();
        ctx.fillStyle = 'rgba(6,10,18,0.34)';
        ctx.scale(1, 0.45);
        ctx.beginPath(); ctx.ellipse(drawDim * 0.05, 0, drawDim * 0.34, drawDim * 0.24, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        const hover = animate ? Math.sin(tt * 3.1 + phase) * (s * 0.045) : 0;
        const bank = animate ? Math.sin(tt * 2.0 + phase) * 0.035 : 0;
        ctx.translate(0, -s * 0.72 * alt + hover);
        ctx.rotate(bank);
        ctx.drawImage(img, -drawDim / 2, -drawDim / 2, drawDim, drawDim);
      } else {
        // Soft directional isometric ground cast shadow + boot AO pool
        ctx.save();
        ctx.fillStyle = 'rgba(6,10,18,0.38)';
        ctx.beginPath();
        ctx.ellipse(drawDim * 0.12, drawDim * 0.01, drawDim * 0.30, drawDim * 0.11, -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Subtle living breathing squash-and-stretch anchored at boots
        const breath = animate ? Math.sin(tt * 2.7 + phase) : 0;
        const sy = 1 + breath * 0.018;
        const sx = 1 - breath * 0.008;
        ctx.scale(sx, sy);
        // Sprite feet sit cleanly at y = 248/256 (~0.968)
        ctx.drawImage(img, -drawDim / 2, -drawDim * 0.96, drawDim, drawDim);
      }
      ctx.restore();
    } else {
      const bob = animate ? Math.sin(tt * 3.1 + def.id.length) * 0.022 : 0;
      ctx.save();
      ctx.translate(footX, footY);
      ctx.scale(s, s);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      drawUnitSprite(ctx, def.id, tt, bob, opts.altitude ?? 1.0);
      ctx.restore();
    }

    if (opts.showHp) {
      const ring = RING_COLORS[opts.ringKey] || RING_COLORS.blue;
      const label = unit.boost > 0 ? `${unit.hp}+` : String(unit.hp);
      const fs = Math.max(11, Math.min(20, Math.round(baseSize * 0.22)));
      const ph = Math.max(16, Math.round(fs * 1.38));
      ctx.save();
      ctx.font = `800 ${fs}px system-ui, sans-serif`;
      const tw = Math.max(ph + 4, ctx.measureText(label).width + Math.round(fs * 0.85));
      const y = footY + (opts.hpOffsetY || 8);
      roundRect(ctx, footX - tw / 2, y, tw, ph, Math.round(ph * 0.34));
      ctx.fillStyle = unit.moved && unit.attacked ? 'rgba(30,36,48,0.82)' : 'rgba(10,15,24,0.92)';
      ctx.fill();
      ctx.lineWidth = Math.max(1.6, fs * 0.14);
      ctx.strokeStyle = def.core ? '#facc15' : ring.badge;
      ctx.stroke();
      ctx.fillStyle = unit.moved && unit.attacked ? '#94a3b8' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, footX, y + ph / 2 + 0.5);
      ctx.restore();
    }
  }

  // =========================================================================
  // FULL ISOMETRIC BOARD RENDERER (shared by TV and Phone!)
  // =========================================================================
  function drawBackdrop(ctx, w, h, biome, th, t) {
    const b = biome || 'temperate';
    // 1. Rich multi-stop atmospheric sky gradient per biome
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (b === 'desert') {
      sky.addColorStop(0, '#1a121b');
      sky.addColorStop(0.42, '#3d241c');
      sky.addColorStop(0.74, '#6b3d22');
      sky.addColorStop(1, '#22150e');
    } else if (b === 'frozen') {
      sky.addColorStop(0, '#09111f');
      sky.addColorStop(0.45, '#13243b');
      sky.addColorStop(0.78, '#1e3a52');
      sky.addColorStop(1, '#0c1622');
    } else if (b === 'swamp') {
      sky.addColorStop(0, '#0c1415');
      sky.addColorStop(0.45, '#152622');
      sky.addColorStop(0.78, '#1f3328');
      sky.addColorStop(1, '#0b120e');
    } else {
      sky.addColorStop(0, '#0f1821');
      sky.addColorStop(0.42, '#1b2b28');
      sky.addColorStop(0.76, '#2b3b2c');
      sky.addColorStop(1, '#101812');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle atmospheric horizon glow (sun haze / twilight moon / swamp mist)
    const gx = b === 'desert' ? w * 0.72 : w * 0.5;
    const gy = b === 'frozen' ? h * 0.22 : h * 0.44;
    const glow = ctx.createRadialGradient(gx, gy, w * 0.04, gx, gy, Math.max(w, h) * 0.65);
    if (b === 'desert') {
      glow.addColorStop(0, 'rgba(251,191,36,0.22)');
      glow.addColorStop(0.45, 'rgba(234,88,12,0.10)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (b === 'frozen') {
      glow.addColorStop(0, 'rgba(125,211,252,0.18)');
      glow.addColorStop(0.5, 'rgba(56,189,248,0.06)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (b === 'swamp') {
      glow.addColorStop(0, 'rgba(132,204,22,0.14)');
      glow.addColorStop(0.5, 'rgba(16,185,129,0.06)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      glow.addColorStop(0, 'rgba(253,224,71,0.12)');
      glow.addColorStop(0.45, 'rgba(74,222,128,0.06)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // 3. Frozen Aurora Borealis ribbons
    if (b === 'frozen') {
      ctx.save();
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        const baseY = h * (0.14 + k * 0.09);
        ctx.moveTo(0, baseY);
        for (let sx = 0; sx <= w; sx += Math.max(24, w / 16)) {
          const wy = baseY + Math.sin(sx * 0.006 + t * (0.45 + k * 0.2) + k * 2) * (h * 0.045);
          ctx.lineTo(sx, wy);
        }
        ctx.lineTo(w, baseY + h * 0.14);
        ctx.lineTo(0, baseY + h * 0.14);
        ctx.closePath();
        const ag = ctx.createLinearGradient(0, baseY - h * 0.04, 0, baseY + h * 0.14);
        ag.addColorStop(0, 'rgba(0,0,0,0)');
        ag.addColorStop(0.4, k === 0 ? 'rgba(52,211,153,0.16)' : 'rgba(168,85,247,0.12)');
        ag.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ag;
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. Distant stylized scenic horizon silhouettes (mountains / mesas / misty hills)
    ctx.save();
    ctx.fillStyle = b === 'desert' ? 'rgba(52,24,14,0.34)'
      : b === 'frozen' ? 'rgba(10,22,38,0.36)'
      : b === 'swamp' ? 'rgba(8,20,16,0.38)'
      : 'rgba(14,24,18,0.34)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const px = (i / segs) * w;
      const hOff = b === 'desert'
        ? (i % 3 === 1 ? 0.11 : (i % 3 === 2 ? 0.10 : 0.03))
        : (0.04 + hash(i, 7, 1) * 0.11);
      ctx.lineTo(px, h * (0.48 - hOff));
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Drifting ambient biome particles (snowflakes, fireflies, sand dust, sunlit motes)
    ctx.save();
    const count = 24;
    for (let i = 0; i < count; i++) {
      const sx0 = hash(i, 1, 3), sy0 = hash(i, 2, 5), sp = 0.4 + hash(i, 3, 7) * 0.8;
      let px, py, rad, col, alpha;
      if (b === 'frozen') {
        px = ((sx0 + t * 0.014 * sp + Math.sin(t * 0.8 + i) * 0.012) % 1 + 1) % 1 * w;
        py = ((sy0 + t * 0.038 * sp) % 1) * h;
        rad = 1.2 + hash(i, 4, 9) * 1.8;
        col = '#e0f2fe';
        alpha = 0.22 + hash(i, 5, 11) * 0.30;
      } else if (b === 'swamp') {
        px = ((sx0 + Math.sin(t * 0.35 * sp + i * 1.7) * 0.04) % 1 + 1) % 1 * w;
        py = ((sy0 + Math.cos(t * 0.28 * sp + i * 2.1) * 0.035) % 1 + 1) % 1 * h;
        rad = 1.6 + hash(i, 4, 9) * 1.6;
        col = '#bef264';
        alpha = 0.18 + 0.36 * (0.5 + 0.5 * Math.sin(t * 2.2 * sp + i * 3));
      } else if (b === 'desert') {
        px = ((sx0 + t * 0.032 * sp) % 1) * w;
        py = ((sy0 + Math.sin(t * 0.6 + i) * 0.015) % 1 + 1) % 1 * h;
        rad = 1.1 + hash(i, 4, 9) * 1.3;
        col = '#fde68a';
        alpha = 0.14 + hash(i, 5, 11) * 0.20;
      } else {
        px = ((sx0 + t * 0.009 * sp) % 1) * w;
        py = ((sy0 - t * 0.011 * sp) % 1 + 1) % 1 * h;
        rad = 1.2 + hash(i, 4, 9) * 1.4;
        col = '#fef9c3';
        alpha = 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.3));
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Subtle framing vignette to keep eyes locked on the glowing tabletop island
    const vg = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.18, w / 2, h * 0.48, Math.max(w, h) * 0.72);
    vg.addColorStop(0, 'rgba(255,255,255,0.03)');
    vg.addColorStop(1, 'rgba(0,0,0,0.48)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  function drawTileBase(ctx, c, r, tile, th, cam, t, biome) {
    const { x, y } = isoToScreen(c, r, cam);
    const w = cam.tileW, h = cam.tileH;
    const code = tile.t;

    if (code === 'W') {
      const depth = h * 0.18;
      traceDiamond(ctx, x, y, w + 0.9, h + 0.9);
      ctx.fillStyle = th.bank; ctx.fill();
      ctx.save();
      traceDiamond(ctx, x, y + depth * 0.48, w * 0.98, h * 0.98); ctx.clip();
      const wg = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
      wg.addColorStop(0, th.waterDeep); wg.addColorStop(0.48, th.waterTop); wg.addColorStop(1, th.waterDeep);
      ctx.fillStyle = wg; ctx.fillRect(x - w, y - h, w * 2, h * 2);
      // Soft caustic shimmer band
      const shOff = Math.sin(t * 1.1 + c * 0.8 + r * 0.5) * w * 0.14;
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.beginPath(); ctx.ellipse(x + shOff, y + depth * 0.18, w * 0.28, h * 0.11, -0.25, 0, Math.PI * 2); ctx.fill();
      // Animated water ripples
      ctx.strokeStyle = th.ripple; ctx.lineWidth = Math.max(1, w * 0.015);
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.55 + hash(c, r, i)) % 1;
        const rx = x + (hash(c, r, i + 10) - 0.5) * w * 0.52;
        const ry = y + depth * 0.28 + (hash(c, r, i + 20) - 0.5) * h * 0.42;
        ctx.globalAlpha = 0.24 + 0.32 * Math.sin(ph * Math.PI);
        ctx.beginPath(); ctx.moveTo(rx - w * 0.08, ry); ctx.quadraticCurveTo(rx, ry - 2.2, rx + w * 0.08, ry); ctx.stroke();
      }
      // Subtle top shoreline foam glint
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, w * 0.014);
      ctx.beginPath(); ctx.moveTo(x - w * 0.44, y + depth * 0.45); ctx.lineTo(x, y - h * 0.44 + depth * 0.45); ctx.lineTo(x + w * 0.44, y + depth * 0.45); ctx.stroke();
      ctx.globalAlpha = 1; ctx.restore();
      return;
    }

    const texImg = getSprite('tex_' + (biome || 'temperate'));
    if (texImg) {
      ctx.save();
      traceDiamond(ctx, x, y, w + 0.9, h + 0.9);
      ctx.clip();
      const sx = ((c * 53 + r * 29) & 127);
      const sy = ((c * 31 + r * 67) & 127);
      ctx.drawImage(texImg, sx, sy, 128, 128, x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2);
      // Subtle tactile checker contrast & woodland shade
      if (code === 'F') {
        ctx.fillStyle = 'rgba(10,20,10,0.18)';
        ctx.fillRect(x - w / 2, y - h / 2, w, h);
      } else if ((c + r) % 2 === 1) {
        ctx.fillStyle = 'rgba(0,0,0,0.065)';
        ctx.fillRect(x - w / 2, y - h / 2, w, h);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(x - w / 2, y - h / 2, w, h);
      }
      ctx.restore();
    } else {
      traceDiamond(ctx, x, y, w + 0.9, h + 0.9);
      if (code === 'O' || code === 'F') {
        const g = ctx.createLinearGradient(x - w * 0.3, y - h * 0.4, x + w * 0.3, y + h * 0.4);
        g.addColorStop(0, code === 'F' ? th.openB : ((c + r) % 2 === 0 ? th.openA : th.openB));
        g.addColorStop(1, code === 'F' ? th.forestBg : th.openB);
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = code === 'S' ? th.swampTop : th.openA;
      }
      ctx.fill();
    }

    // Subtle top-left bevel highlight so every tile feels carved & 3D
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.48, y);
    ctx.lineTo(x, y - h * 0.48);
    ctx.lineTo(x + w * 0.48, y);
    ctx.stroke();

    if (code === 'S') {
      // Glossy bog pool with animated faint ripple & mossy reeds
      ctx.fillStyle = th.swampPool;
      ctx.beginPath(); ctx.ellipse(x, y + h * 0.02, w * 0.31, h * 0.27, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(163,230,53,0.22)';
      ctx.lineWidth = Math.max(1, w * 0.013);
      const rp = 0.5 + 0.5 * Math.sin(t * 1.6 + c + r);
      ctx.beginPath(); ctx.ellipse(x - w * 0.03, y + h * 0.02, w * (0.14 + rp * 0.06), h * (0.11 + rp * 0.05), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.ellipse(x - w * 0.08, y - h * 0.05, w * 0.09, h * 0.05, -0.3, 0, Math.PI * 2); ctx.fill();
    }

    if (code === 'B') {
      drawTileBase(ctx, c, r, { t: 'W' }, th, cam, t, biome);
      const bImg = getSprite('prop_bridge');
      if (bImg) {
        const dw = w * 0.96;
        ctx.drawImage(bImg, x - dw / 2, y - dw * 0.50, dw, dw);
      } else {
        traceDiamond(ctx, x, y, w * 0.80, h * 0.80); ctx.fillStyle = th.roadEdge; ctx.fill();
        traceDiamond(ctx, x, y, w * 0.70, h * 0.70); ctx.fillStyle = th.road; ctx.fill();
      }
    } else if (code === 'R') {
      traceDiamond(ctx, x, y, w * 0.82, h * 0.82); ctx.fillStyle = th.roadEdge; ctx.fill();
      const roadTex = getSprite('tex_road');
      if (roadTex) {
        ctx.save();
        traceDiamond(ctx, x, y, w * 0.74, h * 0.74);
        ctx.clip();
        ctx.drawImage(roadTex, ((c * 37) & 63), ((r * 41) & 63), 128, 128, x - w * 0.38, y - h * 0.38, w * 0.76, h * 0.76);
        ctx.restore();
      } else {
        traceDiamond(ctx, x, y, w * 0.72, h * 0.72); ctx.fillStyle = th.road; ctx.fill();
      }
    }

    if (tile.bones) {
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = Math.max(1.8, w * 0.024);
      ctx.beginPath(); ctx.moveTo(x - w * 0.11, y - h * 0.04); ctx.lineTo(x + w * 0.11, y + h * 0.06);
      ctx.moveTo(x + w * 0.09, y - h * 0.06); ctx.lineTo(x - w * 0.09, y + h * 0.06); ctx.stroke();
    }
  }

  function drawTerrainProp(ctx, c, r, tile, th, cam, players, t, biome) {
    const { x, y } = isoToScreen(c, r, cam);
    const w = cam.tileW, h = cam.tileH;
    const b = biome || 'temperate';
    const ownerColor = tile.owner >= 0 && players[tile.owner] ? (RING_COLORS[players[tile.owner].color] || RING_COLORS.blue).mid : null;

    if (tile.t === 'F') {
      const forestKey = b === 'desert' ? 'prop_desert_forest'
        : b === 'frozen' ? 'prop_frozen_forest'
        : b === 'swamp' ? 'prop_swamp_forest'
        : 'prop_forest';
      const fImg = getSprite(forestKey) || getSprite('prop_forest');
      if (fImg) {
        const dw = w * 1.02;
        ctx.fillStyle = 'rgba(6,10,16,0.34)';
        ctx.beginPath(); ctx.ellipse(x + w * 0.06, y + h * 0.14, w * 0.38, h * 0.34, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(fImg, x - dw / 2, y + h * 0.36 - dw, dw, dw);
      } else {
        [{ ox: -0.18, oy: -0.05, sc: 0.9 }, { ox: 0.18, oy: -0.02, sc: 0.85 }, { ox: 0, oy: 0.07, sc: 1.0 }].forEach(tr => {
          const tx = x + tr.ox * w, ty = y + tr.oy * h, sz = w * 0.22 * tr.sc;
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.beginPath(); ctx.ellipse(tx + 2, ty + 2, sz * 0.7, sz * 0.3, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = th.trunk; ctx.fillRect(tx - sz * 0.12, ty - sz * 0.3, sz * 0.24, sz * 0.38);
          for (let k = 0; k < 3; k++) {
            const ly = ty - sz * (0.24 + k * 0.38), lw = sz * (0.82 - k * 0.2);
            ctx.beginPath(); ctx.moveTo(tx - lw, ly); ctx.lineTo(tx, ly - sz * 0.66); ctx.lineTo(tx + lw, ly); ctx.closePath();
            ctx.fillStyle = th.pineDark; ctx.fill();
            ctx.beginPath(); ctx.moveTo(tx - lw, ly); ctx.lineTo(tx, ly - sz * 0.66); ctx.lineTo(tx + lw * 0.12, ly); ctx.closePath();
            ctx.fillStyle = k === 2 ? th.pineLight : th.pineMid; ctx.fill();
          }
        });
      }
    } else if (tile.t === 'M') {
      const mtnKey = b === 'desert' ? 'prop_desert_mountain' : 'prop_mountain';
      const mImg = getSprite(mtnKey) || getSprite('prop_mountain');
      if (mImg) {
        const dw = w * 1.06;
        ctx.fillStyle = 'rgba(6,10,16,0.34)';
        ctx.beginPath(); ctx.ellipse(x + w * 0.06, y + h * 0.14, w * 0.42, h * 0.36, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(mImg, x - dw / 2, y + h * 0.38 - dw, dw, dw);
      } else {
        [{ ox: -0.2, oy: 0.04, mw: 0.26, mh: 0.8 }, { ox: 0.2, oy: 0.06, mw: 0.24, mh: 0.74 }, { ox: 0, oy: 0.10, mw: 0.36, mh: 1.22 }].forEach(pk => {
          const px = x + pk.ox * w, py = y + pk.oy * h, pw = w * pk.mw, ph = h * pk.mh;
          ctx.beginPath(); ctx.moveTo(px, py - ph); ctx.lineTo(px - pw, py); ctx.lineTo(px, py + ph * 0.14); ctx.closePath(); ctx.fillStyle = th.mtnLight; ctx.fill();
          ctx.beginPath(); ctx.moveTo(px, py - ph); ctx.lineTo(px + pw, py); ctx.lineTo(px, py + ph * 0.14); ctx.closePath(); ctx.fillStyle = th.mtnDark; ctx.fill();
          ctx.beginPath(); ctx.moveTo(px, py - ph); ctx.lineTo(px - pw * 0.36, py - ph * 0.56); ctx.lineTo(px, py - ph * 0.48); ctx.lineTo(px + pw * 0.36, py - ph * 0.55); ctx.closePath(); ctx.fillStyle = th.mtnSnow; ctx.fill();
        });
      }
    }

    if (tile.s === 'V') {
      const vImg = getSprite(b === 'desert' ? 'prop_desert_village' : 'prop_village') || getSprite('prop_village');
      if (vImg) {
        const dw = w * 0.96;
        ctx.fillStyle = 'rgba(6,10,16,0.34)';
        ctx.beginPath(); ctx.ellipse(x + w * 0.04, y + h * 0.12, w * 0.40, h * 0.34, 0, 0, Math.PI * 2); ctx.fill();
        if (ownerColor) {
          ctx.save(); ctx.strokeStyle = ownerColor; ctx.lineWidth = Math.max(2, w * 0.036); ctx.globalAlpha = 0.85;
          ctx.beginPath(); ctx.ellipse(x, y + h * 0.10, w * 0.43, h * 0.38, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        ctx.drawImage(vImg, x - dw / 2, y + h * 0.36 - dw, dw, dw);
        if (ownerColor) {
          const wv = Math.sin(t * 4.5) * 2;
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x + w * 0.06, y - h * 0.44); ctx.lineTo(x + w * 0.06, y - h * 0.92); ctx.stroke();
          ctx.fillStyle = ownerColor;
          ctx.beginPath(); ctx.moveTo(x + w * 0.06, y - h * 0.92); ctx.lineTo(x + w * 0.28, y - h * 0.80 + wv); ctx.lineTo(x + w * 0.06, y - h * 0.66); ctx.closePath(); ctx.fill();
        }
      } else {
        const s = w * 0.22;
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 2, s * 1.15, s * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - s, y - s * 0.2); ctx.lineTo(x, y + s * 0.25); ctx.lineTo(x, y - s * 0.5); ctx.lineTo(x - s, y - s * 0.9); ctx.closePath(); ctx.fillStyle = th.villageWall; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y + s * 0.25); ctx.lineTo(x + s, y - s * 0.2); ctx.lineTo(x + s, y - s * 0.9); ctx.lineTo(x, y - s * 0.5); ctx.closePath(); ctx.fillStyle = th.villageShade; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - s * 1.15, y - s * 0.85); ctx.lineTo(x, y - s * 0.42); ctx.lineTo(x + s * 0.05, y - s * 1.28); ctx.lineTo(x - s * 0.82, y - s * 1.5); ctx.closePath(); ctx.fillStyle = ownerColor || th.villageRoof; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - s * 0.42); ctx.lineTo(x + s * 1.15, y - s * 0.85); ctx.lineTo(x + s * 0.82, y - s * 1.5); ctx.lineTo(x + s * 0.05, y - s * 1.28); ctx.closePath(); ctx.fillStyle = th.villageRoofShade; ctx.fill(); ctx.stroke();
      }
    } else if (tile.s === 'T') {
      const tImg = getSprite('prop_tower');
      if (tImg) {
        const dw = w * 0.96;
        ctx.fillStyle = 'rgba(6,10,16,0.38)';
        ctx.beginPath(); ctx.ellipse(x + w * 0.08, y + h * 0.14, w * 0.36, h * 0.32, 0, 0, Math.PI * 2); ctx.fill();
        if (ownerColor) {
          ctx.save(); ctx.strokeStyle = ownerColor; ctx.lineWidth = Math.max(2, w * 0.038); ctx.globalAlpha = 0.85;
          ctx.beginPath(); ctx.ellipse(x, y + h * 0.12, w * 0.39, h * 0.35, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        ctx.drawImage(tImg, x - dw / 2, y + h * 0.36 - dw, dw, dw);
        if (ownerColor) {
          const wv = Math.sin(t * 4.5) * 2.5;
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x, y - h * 1.30); ctx.lineTo(x, y - h * 1.92); ctx.stroke();
          ctx.fillStyle = ownerColor;
          ctx.beginPath(); ctx.moveTo(x, y - h * 1.92); ctx.lineTo(x + w * 0.24, y - h * 1.78 + wv); ctx.lineTo(x, y - h * 1.62); ctx.closePath(); ctx.fill();
        }
      } else {
        const s = w * 0.26;
        ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 3, s * 1.2, s * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - s * 0.85, y - s * 0.1); ctx.lineTo(x, y + s * 0.32); ctx.lineTo(x, y - s * 1.65); ctx.lineTo(x - s * 0.85, y - s * 2.05); ctx.closePath(); ctx.fillStyle = th.towerLight; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y + s * 0.32); ctx.lineTo(x + s * 0.85, y - s * 0.1); ctx.lineTo(x + s * 0.85, y - s * 2.05); ctx.lineTo(x, y - s * 1.65); ctx.closePath(); ctx.fillStyle = th.towerShade; ctx.fill(); ctx.stroke();
        traceDiamond(ctx, x, y - s * 2.05, s * 2.0, s * 0.96); ctx.fillStyle = th.towerDark; ctx.fill(); ctx.stroke();
        if (ownerColor) {
          const wv = Math.sin(t * 4.5) * 2.5;
          ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - s * 2.05); ctx.lineTo(x, y - s * 3.0); ctx.stroke();
          ctx.fillStyle = ownerColor; ctx.beginPath(); ctx.moveTo(x, y - s * 3.0); ctx.lineTo(x + s * 0.72, y - s * 2.8 + wv); ctx.lineTo(x, y - s * 2.56); ctx.closePath(); ctx.fill();
        }
      }
    } else if (tile.s === 'P') {
      const s = w * 0.42;
      const owned = !!ownerColor;
      const pCol = owned ? ownerColor : '#94a3b8';
      const coreCol = owned ? '#f8fafc' : '#cbd5e1';
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath(); ctx.ellipse(x, y + 2, s * 0.95, s * 0.48, 0, 0, Math.PI * 2); ctx.fill();

      // Owned portals get a crisp glowing team-colored ring around the stone shrine
      if (owned) {
        ctx.save();
        ctx.strokeStyle = ownerColor;
        ctx.lineWidth = Math.max(2.5, w * 0.045);
        ctx.globalAlpha = 0.88;
        ctx.beginPath(); ctx.ellipse(x, y + 2, s * 1.04, s * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, w * 0.015);
        ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.ellipse(x, y + 2, s * 1.04, s * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      const pImg = getSprite('prop_portal');
      if (pImg) {
        const dw = w * 0.92;
        ctx.drawImage(pImg, x - dw / 2, y + h * 0.44 - dw, dw, dw);
      } else {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const rx = x + Math.cos(ang) * s * 0.62, ry = y + Math.sin(ang) * s * 0.30;
          ctx.fillStyle = i % 2 === 0 ? (owned ? '#64748b' : '#57606b') : (owned ? '#475569' : '#3d444d');
          ctx.beginPath(); ctx.moveTo(rx - s * 0.16, ry + s * 0.08); ctx.lineTo(rx, ry - s * 0.22); ctx.lineTo(rx + s * 0.16, ry + s * 0.08); ctx.closePath(); ctx.fill();
        }
      }

      const beamH = owned ? h * 2.8 : h * 1.35;
      const bg = ctx.createLinearGradient(x, y, x, y - beamH);
      bg.addColorStop(0, owned ? pCol + 'b0' : 'rgba(148,163,184,0.32)');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg; ctx.fillRect(x - s * 0.42, y - beamH, s * 0.84, beamH);

      const pulse = 1 + Math.sin(t * (owned ? 4.5 : 2.0)) * (owned ? 0.09 : 0.04);
      ctx.fillStyle = pCol;
      ctx.globalAlpha = owned ? 0.88 : 0.50;
      ctx.beginPath(); ctx.ellipse(x, y - s * 0.28, s * (owned ? 0.32 : 0.22) * pulse, s * (owned ? 0.42 : 0.30) * pulse, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = coreCol;
      ctx.globalAlpha = owned ? 0.95 : 0.60;
      ctx.beginPath(); ctx.ellipse(x, y - s * 0.28, s * (owned ? 0.16 : 0.10) * pulse, s * (owned ? 0.22 : 0.14) * pulse, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Small capture progress bar if partially captured
    if (tile.s && tile.cap < STRUCTURES[tile.s].str) {
      const pct = Math.max(0, tile.cap / STRUCTURES[tile.s].str);
      const bw = w * 0.46, bh = 5;
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x - bw / 2, y + h * 0.32, bw, bh);
      ctx.fillStyle = '#facc15'; ctx.fillRect(x - bw / 2, y + h * 0.32, bw * pct, bh);
    }
  }

  function drawBoard(ctx, w, h, state, cam, t, ui = {}) {
    const th = THEMES[state.biome] || THEMES.temperate;
    drawBackdrop(ctx, w, h, state.biome, th, t);

    // Floating island ambient shadow + stratified diorama cliff slab
    const tw = cam.tileW, thH = cam.tileH, thick = Math.max(18, thH * 0.64);
    const lipH = Math.max(4, thick * 0.22);
    const topP = isoToScreen(0, 0, cam);
    const rightP = isoToScreen(state.cols - 1, 0, cam);
    const botP = isoToScreen(state.cols - 1, state.rows - 1, cam);
    const leftP = isoToScreen(0, state.rows - 1, cam);

    // Grounded soft shadow beneath the floating diorama slab
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.moveTo(topP.x, topP.y - thH / 2 + thick * 1.45);
    ctx.lineTo(rightP.x + tw / 2 + 8, rightP.y + thick * 1.45);
    ctx.lineTo(botP.x, botP.y + thH / 2 + thick * 1.65);
    ctx.lineTo(leftP.x - tw / 2 - 8, leftP.y + thick * 1.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Front-left stratified cliff face
    for (let c = 0; c < state.cols; c++) {
      const p = isoToScreen(c, state.rows - 1, cam);
      const x0 = p.x - tw / 2, y0 = p.y, x1 = p.x, y1 = p.y + thH / 2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 + thick); ctx.lineTo(x0, y0 + thick); ctx.closePath();
      ctx.fillStyle = th.slabLeft; ctx.fill();
      // Darker lower bedrock stratum
      ctx.beginPath(); ctx.moveTo(x0, y0 + thick * 0.56); ctx.lineTo(x1, y1 + thick * 0.56); ctx.lineTo(x1, y1 + thick); ctx.lineTo(x0, y0 + thick); ctx.closePath();
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fill();
      // Turf/snow/sand overhang lip
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 + lipH); ctx.lineTo(x0, y0 + lipH); ctx.closePath();
      ctx.fillStyle = th.slabLip; ctx.fill();
      // Subtle vertical stone seam
      ctx.strokeStyle = 'rgba(0,0,0,0.20)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0, y0 + lipH); ctx.lineTo(x0, y0 + thick); ctx.stroke();
    }
    // Front-right shaded cliff face
    for (let r = 0; r < state.rows; r++) {
      const p = isoToScreen(state.cols - 1, r, cam);
      const x0 = p.x, y0 = p.y + thH / 2, x1 = p.x + tw / 2, y1 = p.y;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 + thick); ctx.lineTo(x0, y0 + thick); ctx.closePath();
      ctx.fillStyle = th.slabRight; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x0, y0 + thick * 0.56); ctx.lineTo(x1, y1 + thick * 0.56); ctx.lineTo(x1, y1 + thick); ctx.lineTo(x0, y0 + thick); ctx.closePath();
      ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 + lipH); ctx.lineTo(x0, y0 + lipH); ctx.closePath();
      ctx.fillStyle = th.slabLip; ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.24)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x1, y1 + lipH); ctx.lineTo(x1, y1 + thick); ctx.stroke();
    }

    // 1. Base tiles
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        drawTileBase(ctx, c, r, state.tiles[r][c], th, cam, t, state.biome);
        if (ui.showGrid !== false) {
          const p = isoToScreen(c, r, cam);
          traceDiamond(ctx, p.x, p.y, tw, thH);
          ctx.strokeStyle = th.grid; ctx.lineWidth = 1; ctx.stroke();
        }
      }
    }

    // 2. Reachable move & attack overlays
    if (ui.moveTiles) {
      ui.moveTiles.forEach((_, k) => {
        const [c, r] = k.split(',').map(Number);
        const p = isoToScreen(c, r, cam);
        traceDiamond(ctx, p.x, p.y, tw - 3, thH - 2);
        ctx.fillStyle = 'rgba(56,189,248,0.34)'; ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.8; ctx.stroke();
      });
    }
    if (ui.attackTargets) {
      ui.attackTargets.forEach(u => {
        const p = isoToScreen(u.col, u.row, cam);
        traceDiamond(ctx, p.x, p.y, tw - 3, thH - 2);
        ctx.fillStyle = 'rgba(239,68,68,0.42)'; ctx.fill();
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.stroke();
      });
    }
    if (ui.hoverTile) {
      const p = isoToScreen(ui.hoverTile.c, ui.hoverTile.r, cam);
      traceDiamond(ctx, p.x, p.y, tw - 2, thH - 1);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
    }

    // 3. Unit glowing base rings
    for (const u of state.units) {
      if (u.hp <= 0) continue;
      const p = isoToScreen(u.col, u.row, cam);
      const pl = state.players[u.owner];
      const def = UNITS[u.defId];
      drawBaseRing(ctx, p.x, p.y, tw, pl ? pl.color : 'blue', ui.selectedId === u.id, t, def.scale, u.paralyzed);
    }

    // 4. Depth-sorted terrain props & ground units
    const list = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const tile = state.tiles[r][c];
        if (tile.t === 'F' || tile.t === 'M' || tile.s) {
          list.push({ depth: c + r + 0.1, kind: 'prop', c, r, tile });
        }
      }
    }
    for (const u of state.units) {
      if (u.hp <= 0 || UNITS[u.defId].cls === 'Flying') continue;
      list.push({ depth: u.col + u.row + 0.35, kind: 'unit', u });
    }
    list.sort((a, b) => a.depth - b.depth);

    const baseUnitSize = tw * 0.56;
    for (const item of list) {
      if (item.kind === 'prop') {
        drawTerrainProp(ctx, item.c, item.r, item.tile, th, cam, state.players, t, state.biome);
      } else {
        const u = item.u;
        const p = isoToScreen(u.col, u.row, cam);
        const pl = state.players[u.owner];
        drawUnit(ctx, u, p.x, p.y, baseUnitSize, t, {
          animate: ui.animate !== false,
          showHp: ui.showHp !== false,
          ringKey: pl ? pl.color : 'blue',
          hpOffsetY: thH * 0.24
        });
      }
    }

    // 5. Flying units on top
    for (const u of state.units) {
      if (u.hp <= 0 || UNITS[u.defId].cls !== 'Flying') continue;
      const p = isoToScreen(u.col, u.row, cam);
      const pl = state.players[u.owner];
      drawUnit(ctx, u, p.x, p.y, baseUnitSize, t, {
        animate: ui.animate !== false,
        showHp: ui.showHp !== false,
        ringKey: pl ? pl.color : 'blue',
        hpOffsetY: thH * 0.24,
        altitude: 1.0
      });
    }

    // 6. Blizzard Mystic Fog overlay
    for (const u of state.units) {
      if (u.hp <= 0 || !UNITS[u.defId].fogAura) continue;
      const p = isoToScreen(u.col, u.row, cam);
      ctx.fillStyle = 'rgba(203,213,225,0.22)';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, tw * 2.1, thH * 2.1, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 7. Transient Combat FX (beams, explosions, damage popups)
    if (ui.fx) {
      for (const f of ui.fx) {
        const age = (t - f.t0) / f.dur;
        if (age < 0 || age > 1) continue;
        const alpha = 1 - age;
        if (f.kind === 'beam') {
          const a = isoToScreen(f.c0, f.r0, cam), b = isoToScreen(f.c1, f.r1, cam);
          ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = f.color || '#facc15'; ctx.lineWidth = Math.max(2, tw * 0.05);
          ctx.beginPath(); ctx.moveTo(a.x, a.y - thH * 0.4); ctx.lineTo(b.x, b.y - thH * 0.4); ctx.stroke(); ctx.restore();
        } else if (f.kind === 'text') {
          const p = isoToScreen(f.c, f.r, cam);
          ctx.save(); ctx.globalAlpha = alpha; ctx.font = '800 18px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.strokeText(f.text, p.x, p.y - thH * 0.85 - age * 36);
          ctx.fillStyle = f.color || '#f87171'; ctx.fillText(f.text, p.x, p.y - thH * 0.85 - age * 36); ctx.restore();
        }
      }
    }
  }

  // =========================================================================
  // SHARED AUTHORITATIVE MATCH ENGINE (Used by both tv.html & index.html)
  // =========================================================================
  function unpackState(m) {
    return {
      phase: m.phase,
      biome: m.biome,
      turn: m.turn,
      turnLimit: m.turnLimit,
      active: m.active,
      cols: m.cols,
      rows: m.rows,
      tiles: (m.tiles || []).map(row => row.map(([t, s, owner, cap, bones]) => ({ t, s: s || null, owner, cap, bones: !!bones }))),
      players: (m.players || []).map(([name, faction, color, kind, away, mp, vp, favour], n) => ({
        n, name, faction, color,
        kind: kind || 'bot',
        bot: kind === 'bot',
        away: !!away,
        mp, vp, favour
      })),
      units: (m.units || []).map(([id, owner, defId, col, row, hp, maxHp, moved, attacked, paralyzed, boost, deployed]) => ({
        id, owner, defId, col, row, hp, maxHp,
        moved: !!moved, attacked: !!attacked, paralyzed: !!paralyzed, boost, deployed: !!deployed
      }))
    };
  }

  function createEngine(cb = {}) {
    let phase = 'lobby';
    let nextUnitId = 1;
    let botTimer = null;
    const state = {
      biome: 'temperate',
      size: 'small',
      turnLimit: 20,
      botSpeed: 480,
      turn: 1,
      active: 0,
      cols: 12,
      rows: 10,
      tiles: [],
      players: [],
      units: []
    };

    const emitChange = () => cb.onChange && cb.onChange();
    const emitFx = item => cb.onFx && cb.onFx(item);
    const emitBanner = text => cb.onBanner && cb.onBanner(text);
    const emitSound = (kind, meta) => cb.onSound && cb.onSound(kind, meta);

    const countHumans = () => state.players.filter(p => p.kind !== 'bot').length;
    const countBots = () => state.players.filter(p => p.kind === 'bot').length;
    const countPhones = () => state.players.filter(p => p.kind === 'phone').length;

    function reindex() {
      state.players.forEach((p, i) => { p.n = i; });
    }
    function nextFreeColor() {
      const used = new Set(state.players.map(p => p.color));
      return RING_ORDER.find(c => !used.has(c)) || RING_ORDER[state.players.length % RING_ORDER.length];
    }
    function nextDefaultFaction() {
      const order = ['america', 'russia', 'china'];
      return order[state.players.length % 3];
    }
    function formatStartLabel() {
      const h = countHumans(), b = countBots();
      const parts = [];
      if (h > 0) parts.push(`${h} Human${h === 1 ? '' : 's'}`);
      if (b > 0) parts.push(`${b} Bot${b === 1 ? '' : 's'}`);
      return parts.length ? `Start Match (${parts.join(' + ')})` : 'Add 2+ Players';
    }

    function addBot(factionOverride, nameOverride) {
      if (countBots() >= 3 || state.players.length >= 6) return false;
      const f = factionOverride && FACTIONS[factionOverride] ? factionOverride : nextDefaultFaction();
      const num = countBots() + 1;
      state.players.push({
        n: state.players.length,
        token: 'bot-' + Math.random().toString(36).slice(2, 8),
        name: nameOverride || `Bot ${num} (${FACTIONS[f].badge})`,
        faction: f,
        color: nextFreeColor(),
        kind: 'bot',
        bot: true,
        away: false,
        mp: 150, vp: 0, favour: 1
      });
      reindex();
      emitChange();
      return true;
    }

    function addLocalHuman(nameOverride, factionOverride) {
      if (countHumans() >= 3 || state.players.length >= 6) return false;
      const f = factionOverride && FACTIONS[factionOverride] ? factionOverride : nextDefaultFaction();
      const num = countHumans() + 1;
      state.players.push({
        n: state.players.length,
        token: 'local-' + Math.random().toString(36).slice(2, 8),
        name: (nameOverride || `Player ${num}`).slice(0, 12),
        faction: f,
        color: nextFreeColor(),
        kind: 'local',
        bot: false,
        away: false,
        mp: 150, vp: 0, favour: 1
      });
      reindex();
      emitChange();
      return true;
    }

    function joinPhone(token, name) {
      let p = state.players.find(x => x.token === token);
      if (!p) {
        if (countHumans() >= 3 || state.players.length >= 6) return -1;
        p = {
          n: state.players.length,
          token,
          name: String(name || 'Player').slice(0, 12),
          faction: nextDefaultFaction(),
          color: nextFreeColor(),
          kind: 'phone',
          bot: false,
          away: false,
          mp: 150, vp: 0, favour: 1
        };
        state.players.push(p);
        reindex();
      } else {
        p.name = String(name || p.name).slice(0, 12);
        p.away = false;
      }
      emitChange();
      return p.n;
    }

    function setPhoneAway(n, isAway) {
      if (!state.players[n]) return;
      state.players[n].away = !!isAway;
      emitChange();
    }

    function removePlayer(idx) {
      if (idx < 0 || idx >= state.players.length) return false;
      state.players.splice(idx, 1);
      reindex();
      emitChange();
      return true;
    }

    function setPlayerConfig(idx, cfg = {}) {
      const p = state.players[idx];
      if (!p) return false;
      if (cfg.faction && FACTIONS[cfg.faction]) p.faction = cfg.faction;
      if (cfg.color && RING_COLORS[cfg.color]) p.color = cfg.color;
      if (cfg.name) p.name = String(cfg.name).slice(0, 12);
      emitChange();
      return true;
    }

    function applyPreset(presetId, hostName = 'Player 1') {
      // Preserve any connected remote phones
      const phones = state.players.filter(p => p.kind === 'phone');
      state.players = [...phones];
      reindex();

      if (presetId === '1p1b') {
        if (countHumans() === 0) addLocalHuman(hostName, 'america');
        if (countBots() === 0) addBot('russia', 'Russia Bot');
      } else if (presetId === '1p2b') {
        if (countHumans() === 0) addLocalHuman(hostName, 'america');
        addBot('russia', 'Russia Bot');
        addBot('china', 'China Bot');
      } else if (presetId === '2b') {
        state.players = [];
        addBot('america', 'USA Bot');
        addBot('russia', 'Russia Bot');
      } else if (presetId === '3b') {
        state.players = [];
        addBot('america', 'USA Bot');
        addBot('russia', 'Russia Bot');
        addBot('china', 'China Bot');
      }
      reindex();
      emitChange();
    }

    function unitAt(c, r) {
      return state.units.find(u => u.hp > 0 && u.col === c && u.row === r);
    }

    function spawnUnit(owner, defId, col, row, fresh = true) {
      const def = UNITS[defId];
      const u = {
        id: nextUnitId++,
        owner, defId, col, row,
        hp: def.hp, maxHp: def.hp,
        moved: fresh, attacked: fresh,
        paralyzed: false, boost: 0, deployed: false
      };
      state.units.push(u);
      return u;
    }

    function stopBot() {
      clearTimeout(botTimer);
      botTimer = null;
    }

    function startMatch(opts = {}) {
      if (state.players.length < 2) return false;
      stopBot();
      if (opts.size && MAP_SIZES[opts.size]) state.size = opts.size;
      if (opts.biome && THEMES[opts.biome]) state.biome = opts.biome;
      if (opts.turnLimit) state.turnLimit = +opts.turnLimit;
      if (opts.botSpeed) state.botSpeed = +opts.botSpeed;
      state.turn = 1;
      state.active = 0;
      state.units = [];
      nextUnitId = 1;

      const map = generateMap(state.size, state.players.length, opts.seed || Date.now());
      state.cols = map.cols;
      state.rows = map.rows;
      state.tiles = map.tiles;

      state.players.forEach((p, i) => {
        p.mp = 150;
        p.vp = i * 25;
        p.favour = 1;
        const sp = map.spawns[i];
        const chief = getCoreUnit(p.faction, 'chieftain');
        spawnUnit(i, chief.id, sp.c, sp.r, false);
      });

      phase = 'playing';
      beginTurn(0);
      return true;
    }

    function beginTurn(idx) {
      state.active = idx;
      const p = state.players[idx];
      if (!p) return;

      let income = 0;
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          const tile = state.tiles[r][c];
          if (!tile.s || tile.owner !== idx) continue;
          const base = STRUCTURES[tile.s].mp;
          const enemyOn = state.units.some(u => u.hp > 0 && u.col === c && u.row === r && u.owner !== idx);
          income += enemyOn ? Math.floor(base / 2) : base;
        }
      }
      p.mp += income;

      for (const u of [...state.units]) {
        if (u.hp <= 0 || u.owner !== idx) continue;
        const def = UNITS[u.defId];
        u.moved = false;
        u.attacked = false;
        u.paralyzed = isEnemyAuraActive(state, idx, u.col, u.row, 'paralyzeAura');
        if (def.decay && u.hp > 1) u.hp = Math.max(1, u.hp - def.decay);
        if (u.boost > 0) { u.boost--; u.hp = Math.max(1, u.hp - 1); }
        if (def.upkeep) {
          if (p.mp >= def.upkeep) p.mp -= def.upkeep;
          else u.hp = 0;
        }
        const tile = state.tiles[u.row][u.col];
        if (tile.s === 'V' && tile.owner === idx && u.hp < u.maxHp) {
          u.hp = Math.min(u.maxHp, u.hp + STRUCTURES.V.heal);
        }
      }
      state.units = state.units.filter(u => u.hp > 0);

      emitBanner(`${p.name}'s Turn (+${income} MP)`);
      emitChange();
      scheduleBot();
    }

    function endTurn() {
      if (phase !== 'playing') return;
      stopBot();
      const idx = state.active;
      const p = state.players[idx];
      let vpGain = 0;
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          const tile = state.tiles[r][c];
          if (!tile.s || tile.owner !== idx) continue;
          const base = STRUCTURES[tile.s].vp;
          const enemyOn = state.units.some(u => u.hp > 0 && u.col === c && u.row === r && u.owner !== idx);
          vpGain += enemyOn ? Math.floor(base / 2) : base;
        }
      }
      p.vp += vpGain;

      if (idx + 1 >= state.players.length) {
        if (state.turn >= state.turnLimit) {
          phase = 'gameover';
          const sorted = [...state.players].sort((a, b) => b.vp - a.vp);
          emitSound('victory');
          emitChange();
          cb.onGameOver && cb.onGameOver(sorted);
          return;
        }
        state.turn++;
        beginTurn(0);
      } else {
        beginTurn(idx + 1);
      }
    }

    function backToLobby() {
      stopBot();
      phase = 'lobby';
      emitChange();
    }

    function actMove(owner, unitId, tc, tr) {
      const u = state.units.find(x => x.id === unitId && x.owner === owner && x.hp > 0);
      if (!u || u.moved || u.paralyzed || owner !== state.active) return false;
      const reach = getReachableTiles(state, u);
      if (!reach.has(tc + ',' + tr) || (u.col === tc && u.row === tr)) return false;

      const tile = state.tiles[tr][tc];
      const def = UNITS[u.defId];
      u.col = tc; u.row = tr; u.moved = true;

      if (def.titanBurn && tile.t === 'F') { tile.t = 'O'; emitFx({ kind: 'text', c: tc, r: tr, text: 'BURNED', color: '#f97316', dur: 0.9 }); }
      if (def.titanSmash && tile.t === 'M') { tile.t = 'O'; emitFx({ kind: 'text', c: tc, r: tr, text: 'SMASHED', color: '#f87171', dur: 0.9 }); }
      if (def.titanPlant && tile.t === 'O' && !tile.s) { tile.t = 'F'; emitFx({ kind: 'text', c: tc, r: tr, text: 'FOREST', color: '#34d399', dur: 0.9 }); }

      const moveStyle = def.cls === 'Flying' ? 'air' : (def.scale >= 1.28 ? 'heavy' : 'foot');
      emitSound('move', { style: moveStyle });
      emitChange();
      return true;
    }

    function attackSoundStyle(def) {
      if (def.cls === 'Mage' || def.cls === 'Helper' || def.id === 'us_sunpriest' || def.id === 'ru_shaman' || def.id === 'ru_blizzard' || def.id === 'cn_dragon') return 'magic';
      if (def.cls === 'Titan' || def.scale >= 1.28 || def.id === 'ru_flak' || def.id === 'cn_bombard' || def.id === 'us_flametank') return 'blast';
      if (def.cls === 'Ranger' || def.cls === 'Flying' || def.id === 'ru_streltsy' || def.id === 'us_mobster') return 'gun';
      return 'melee';
    }

    function actAttack(owner, atkId, defId) {
      const atk = state.units.find(x => x.id === atkId && x.owner === owner && x.hp > 0);
      const def = state.units.find(x => x.id === defId && x.hp > 0);
      if (!atk || !def || owner !== state.active || atk.attacked || atk.paralyzed) return false;
      if (!canAttack(state, atk, def)) return false;

      const res = computeCombat(state, atk, def);
      atk.attacked = true; atk.moved = true;
      emitFx({ kind: 'beam', c0: atk.col, r0: atk.row, c1: def.col, r1: def.row, color: RING_COLORS[state.players[owner].color].mid, dur: 0.35 });

      if (res.convert) {
        def.owner = owner;
        atk.hp = 0;
        emitFx({ kind: 'text', c: def.col, r: def.row, text: 'CONVERTED!', color: '#34d399', dur: 1.0 });
        emitSound('convert');
      } else {
        def.hp = res.defHpAfter;
        const killed = def.hp <= 0;
        emitFx({ kind: 'text', c: def.col, r: def.row, text: `-${res.atkDmg}`, color: '#f87171', dur: 0.9 });
        if (killed) {
          if (!UNITS[def.defId].plant) {
            state.tiles[def.row][def.col].bones = true;
            atk.hp += 1; atk.maxHp += 1;
          }
        } else if (res.defDmg > 0) {
          atk.hp = res.atkHpAfter;
          emitFx({ kind: 'text', c: atk.col, r: atk.row, text: `-${res.defDmg}`, color: '#fb923c', dur: 0.9 });
          if (atk.hp <= 0 && !UNITS[atk.defId].plant) state.tiles[atk.row][atk.col].bones = true;
        }
        emitSound('attack', { style: attackSoundStyle(UNITS[atk.defId]), kill: killed || atk.hp <= 0 });
      }
      state.units = state.units.filter(u => u.hp > 0);
      emitChange();
      return true;
    }

    function actCapture(owner, unitId) {
      const u = state.units.find(x => x.id === unitId && x.owner === owner && x.hp > 0);
      if (!u || owner !== state.active || u.attacked || u.paralyzed) return false;
      if (!UNITS[u.defId].capture) return false;
      const tile = state.tiles[u.row][u.col];
      if (!tile.s || tile.owner === owner) return false;

      tile.cap = Math.max(0, tile.cap - u.hp);
      u.moved = true; u.attacked = true;
      if (tile.cap <= 0) {
        tile.owner = owner;
        tile.cap = STRUCTURES[tile.s].str;
        emitFx({ kind: 'text', c: u.col, r: u.row, text: 'CAPTURED!', color: '#facc15', dur: 1.0 });
        emitSound('capture');
      } else {
        emitFx({ kind: 'text', c: u.col, r: u.row, text: `CAP -${u.hp}`, color: '#facc15', dur: 0.8 });
        emitSound('captureTick');
      }
      emitChange();
      return true;
    }

    function findSummonSpot(owner, pc, pr) {
      if (!unitAt(pc, pr)) return { c: pc, r: pr };
      const occ = unitAt(pc, pr);
      if (occ && occ.owner !== owner && UNITS[occ.defId].cls === 'Flying') {
        for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nc = pc + dc, nr = pr + dr;
          if (nc >= 0 && nr >= 0 && nc < state.cols && nr < state.rows && !unitAt(nc, nr) && state.tiles[nr][nc].t !== 'M' && state.tiles[nr][nc].t !== 'W') {
            return { c: nc, r: nr };
          }
        }
      }
      return null;
    }

    function actSummon(owner, pc, pr, defId) {
      if (owner !== state.active) return false;
      const p = state.players[owner];
      const def = UNITS[defId];
      if (!def || def.faction !== p.faction || def.unbuyable) return false;
      if (def.lv > p.favour || p.mp < def.mp) return false;
      const tile = state.tiles[pr] && state.tiles[pr][pc];
      if (!tile || tile.s !== 'P' || tile.owner !== owner) return false;
      const spot = findSummonSpot(owner, pc, pr);
      if (!spot) return false;

      p.mp -= def.mp;
      let leveled = false;
      if (!def.core && def.lv === p.favour && p.favour < 5) {
        p.favour++;
        leveled = true;
        emitFx({ kind: 'text', c: spot.c, r: spot.r, text: `FAVOUR LV ${p.favour}!`, color: '#38bdf8', dur: 1.2 });
      }
      spawnUnit(owner, defId, spot.c, spot.r, true);
      emitSound(leveled ? 'favour' : 'summon');
      emitChange();
      return true;
    }

    function actAbility(owner, unitId) {
      const u = state.units.find(x => x.id === unitId && x.owner === owner && x.hp > 0);
      if (!u || owner !== state.active || u.attacked || u.paralyzed) return false;
      const def = UNITS[u.defId];
      const tile = state.tiles[u.row][u.col];

      if (def.openPortal && tile.t === 'O' && !tile.s) {
        tile.s = 'P'; tile.owner = owner; tile.cap = STRUCTURES.P.str;
        u.hp = 0; state.units = state.units.filter(x => x.hp > 0);
        emitFx({ kind: 'text', c: u.col, r: u.row, text: 'NEW PORTAL!', color: '#a855f7', dur: 1.1 });
        emitSound('favour'); emitChange(); return true;
      }
      if (def.rally) {
        let did = false;
        for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nc = u.col + dc, nr = u.row + dr;
          if (nc < 0 || nr < 0 || nc >= state.cols || nr >= state.rows) continue;
          const adj = unitAt(nc, nr);
          if (adj && adj.owner === owner && adj.defId === 'us_volunteer' && adj.hp < adj.maxHp) {
            adj.hp = adj.maxHp; did = true;
            emitFx({ kind: 'text', c: nc, r: nr, text: 'RALLIED', color: '#34d399', dur: 0.9 });
          } else if (!adj && state.tiles[nr][nc].bones) {
            state.tiles[nr][nc].bones = false;
            spawnUnit(owner, 'us_volunteer', nc, nr, true);
            emitFx({ kind: 'text', c: nc, r: nr, text: 'RAISED!', color: '#38bdf8', dur: 0.9 });
            did = true;
          }
        }
        if (did) { u.attacked = true; u.moved = true; emitSound('ability'); emitChange(); return true; }
      }
      if (def.boost) {
        let did = false;
        for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const adj = unitAt(u.col + dc, u.row + dr);
          if (adj && adj.owner === owner) {
            adj.hp += 5; adj.boost = (adj.boost || 0) + 5; did = true;
            emitFx({ kind: 'text', c: adj.col, r: adj.row, text: '+5 HP', color: '#34d399', dur: 0.9 });
          }
        }
        if (did) { u.attacked = true; u.moved = true; emitSound('ability'); emitChange(); return true; }
      }
      if (def.deployable && !u.deployed) {
        u.deployed = true; u.hp = 20; u.maxHp = 20; u.moved = true; u.attacked = true;
        emitFx({ kind: 'text', c: u.col, r: u.row, text: 'DEPLOYED', color: '#facc15', dur: 0.9 });
        emitSound('deploy'); emitChange(); return true;
      }
      if (def.plant) {
        u.hp = 0; state.units = state.units.filter(x => x.hp > 0);
        emitFx({ kind: 'text', c: u.col, r: u.row, text: 'WITHERED', color: '#94a3b8', dur: 0.8 });
        emitSound('tap'); emitChange(); return true;
      }
      return false;
    }

    function scheduleBot() {
      stopBot();
      if (phase !== 'playing') return;
      const p = state.players[state.active];
      if (!p || p.kind !== 'bot') return;
      botTimer = setTimeout(runBotStep, state.botSpeed);
    }

    function runBotStep() {
      if (phase !== 'playing') return;
      const idx = state.active;
      const p = state.players[idx];
      if (!p || p.kind !== 'bot') return;

      for (const u of state.units) {
        if (u.owner !== idx || u.hp <= 0 || u.attacked || u.paralyzed) continue;
        if (UNITS[u.defId].capture && state.tiles[u.row][u.col].s && state.tiles[u.row][u.col].owner !== idx) {
          if (actCapture(idx, u.id)) { scheduleBot(); return; }
        }
      }
      for (const u of state.units) {
        if (u.owner !== idx || u.hp <= 0 || u.attacked || u.paralyzed) continue;
        const tgts = getAttackTargets(state, u);
        if (tgts.length) {
          tgts.sort((a, b) => {
            const ca = computeCombat(state, u, a);
            const cb = computeCombat(state, u, b);
            return (cb.atkDmg - cb.defDmg) - (ca.atkDmg - ca.defDmg);
          });
          if (actAttack(idx, u.id, tgts[0].id)) { scheduleBot(); return; }
        }
      }
      for (const u of state.units) {
        if (u.owner !== idx || u.hp <= 0 || u.moved || u.paralyzed) continue;
        const reach = getReachableTiles(state, u);
        const opts = [...reach.keys()].map(k => { const [c, r] = k.split(',').map(Number); return { c, r }; }).filter(o => o.c !== u.col || o.r !== u.row);
        if (!opts.length) continue;

        let goal = null, bestD = 999;
        if (UNITS[u.defId].capture) {
          for (let r = 0; r < state.rows; r++) for (let c = 0; c < state.cols; c++) {
            const tile = state.tiles[r][c];
            if (tile.s && tile.owner !== idx) {
              const d = Math.abs(c - u.col) + Math.abs(r - u.row);
              if (d < bestD) { bestD = d; goal = { c, r }; }
            }
          }
        }
        if (!goal) {
          for (const e of state.units) {
            if (e.owner !== idx && e.hp > 0) {
              const d = Math.abs(e.col - u.col) + Math.abs(e.row - u.row);
              if (d < bestD) { bestD = d; goal = { c: e.col, r: e.row }; }
            }
          }
        }
        if (goal) {
          opts.sort((a, b) => (Math.abs(a.c - goal.c) + Math.abs(a.r - goal.r)) - (Math.abs(b.c - goal.c) + Math.abs(b.r - goal.r)));
          if (actMove(idx, u.id, opts[0].c, opts[0].r)) { scheduleBot(); return; }
        }
      }
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          const tile = state.tiles[r][c];
          if (tile.s !== 'P' || tile.owner !== idx) continue;
          if (!findSummonSpot(idx, c, r)) continue;
          const pool = getFactionUnits(p.faction).filter(d => !d.unbuyable && d.lv <= p.favour && d.mp <= p.mp);
          if (!pool.length) continue;
          const capCount = state.units.filter(u => u.owner === idx && UNITS[u.defId].capture).length;
          let pick = pool.find(d => d.role === 'barbarian' && capCount < 2);
          if (!pick) pick = pool.find(d => !d.core && d.lv === p.favour);
          if (!pick) pick = pool.sort((a, b) => b.mp - a.mp)[0];
          if (pick && actSummon(idx, c, r, pick.id)) { scheduleBot(); return; }
        }
      }
      endTurn();
    }

    function packState(no) {
      return {
        t: 'state',
        no,
        phase,
        biome: state.biome,
        turn: state.turn,
        turnLimit: state.turnLimit,
        active: state.active,
        cols: state.cols,
        rows: state.rows,
        tiles: phase === 'playing' ? state.tiles.map(row => row.map(t => [t.t, t.s || '', t.owner, t.cap, t.bones ? 1 : 0])) : [],
        players: state.players.map(p => [p.name, p.faction, p.color, p.kind, p.away ? 1 : 0, p.mp, p.vp, p.favour]),
        units: state.units.map(u => [u.id, u.owner, u.defId, u.col, u.row, u.hp, u.maxHp, u.moved ? 1 : 0, u.attacked ? 1 : 0, u.paralyzed ? 1 : 0, u.boost || 0, u.deployed ? 1 : 0])
      };
    }

    return {
      get phase() { return phase; },
      state,
      countHumans, countBots, countPhones, formatStartLabel,
      addBot, addLocalHuman, joinPhone, setPhoneAway, removePlayer, setPlayerConfig, applyPreset,
      startMatch, beginTurn, endTurn, backToLobby,
      actMove, actAttack, actCapture, actSummon, actAbility,
      unitAt, findSummonSpot, scheduleBot, runBotStep, stopBot, packState
    };
  }

  // =========================================================================
  // INSPECTOR METADATA HELPERS (Unit Matchups, Traits & Terrain Info)
  // =========================================================================
  const TERRAIN_INFO = {
    O: { name: 'Open Ground', def: 0, move: '1', note: 'Clear terrain — no defense bonus.' },
    F: { name: 'Woodland',    def: 25, move: '2', note: '+25% Defense cover. Slows heavy ground units.' },
    M: { name: 'Highlands',   def: 40, move: 'Impassable', note: 'Blocks ground units (Flying & Titans can cross).' },
    W: { name: 'Water',       def: 0, move: 'Impassable', note: 'Crossable only by Amphibious & Flying units.' },
    S: { name: 'Swamp',       def: -10, move: '2', note: '-10% Defense penalty & slow footing.' },
    R: { name: 'Cobble Road', def: 0, move: '1', note: 'Fast paved march across the map.' },
    B: { name: 'Footbridge',  def: 0, move: '1', note: 'Spans water for all ground forces.' }
  };

  function getTerrainInfo(tile) {
    if (!tile) return TERRAIN_INFO.O;
    const base = TERRAIN_INFO[tile.t] || TERRAIN_INFO.O;
    if (tile.s && STRUCTURES[tile.s]) {
      const st = STRUCTURES[tile.s];
      return {
        name: st.name,
        isStructure: true,
        structureId: tile.s,
        def: Math.round((st.def || 0) * 100),
        mp: st.mp,
        vp: st.vp,
        heal: st.heal || 0,
        str: st.str,
        cap: tile.cap,
        owner: tile.owner,
        note: `${st.mp} MP/t · ${st.vp} VP/t${st.heal ? ` · Heals +${st.heal} HP/t` : ''}${st.def ? ` · +${Math.round(st.def * 100)}% DEF` : ''}`
      };
    }
    return { ...base, isStructure: false, owner: -1 };
  }

  function getUnitMatchups(defId) {
    const def = UNITS[defId];
    if (!def) return { strong: [], weak: [] };
    const classes = ['Warrior', 'Skirmish', 'Ranger', 'Mage', 'Flying'];
    const strong = [], weak = [];
    for (const cls of classes) {
      const m = getMatchupMult(def, { cls, id: '_probe' });
      if (m >= 0.70) strong.push(`${cls} ${Math.round(m * 100)}%`);
      else if (m > 0 && m <= 0.35) weak.push(`${cls} ${Math.round(m * 100)}%`);
    }
    return { strong, weak };
  }

  function getUnitTraits(unit) {
    const def = UNITS[unit.defId || unit.id];
    if (!def) return [];
    const tags = [];
    if (def.capture) tags.push('Capturer');
    if (def.cls === 'Flying') tags.push('Flying');
    if (def.cls === 'Titan') tags.push('Titan');
    if (def.amphib) tags.push('Amphibious');
    if (def.convert) tags.push('Hijack Convert');
    if (def.openPortal) tags.push('Opens Portal');
    if (def.rally) tags.push('Heal & Raise');
    if (def.boost) tags.push('Boost +5 HP');
    if (def.deployable) tags.push(unit.deployed ? 'Deployed (2–7 Rng)' : 'Deployable');
    if (def.aura) tags.push(def.aura === 'strip' ? 'Strips Cover' : 'Panic Aura');
    if (def.fog) tags.push('Blizzard Fog');
    if (def.forestSpec) tags.push('Forest Mastery');
    if (def.antiAir) tags.push('Anti-Air');
    if (def.fire) tags.push('Fire');
    if (def.decay) tags.push('-1 HP/turn');
    if (def.plant) tags.push('Spreads +10 MP/t');
    if (def.titanBurn) tags.push('Burns Forests');
    if (def.titanSmash) tags.push('Smashes Mountains');
    if (def.titanPlant) tags.push('Sprouts Forests');
    return tags;
  }

  // =========================================================================
  // SYNTHESIZED WEB AUDIO SFX ENGINE (Zero external MP3s, iOS-safe)
  // =========================================================================
  const AudioEngine = (() => {
    let ctx = null, master = null, noiseBuf = null;
    let muted = false;
    try { muted = localStorage.getItem('aot-muted') === '1'; } catch {}

    function ensureCtx() {
      if (typeof window === 'undefined') return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 6;
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.42;
        master.connect(comp);
        comp.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function getNoise(c) {
      if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
      const len = Math.floor(c.sampleRate * 0.45);
      noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return noiseBuf;
    }

    function tone(c, freq, endFreq, startOff, dur, type = 'triangle', vol = 0.22) {
      const t0 = c.currentTime + startOff;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.012, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(master);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    }

    function burst(c, startOff, dur, filterType, freq, vol = 0.20, q = 1.2) {
      const t0 = c.currentTime + startOff;
      const src = c.createBufferSource();
      src.buffer = getNoise(c);
      const flt = c.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(freq, t0);
      flt.Q.value = q;
      const g = c.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(flt); flt.connect(g); g.connect(master);
      src.start(t0); src.stop(t0 + dur + 0.02);
    }

    function play(kind, meta = {}) {
      if (muted) return;
      const c = ensureCtx();
      if (!c) return;
      try {
        switch (kind) {
          case 'tap':
            tone(c, 520, 390, 0, 0.035, 'triangle', 0.14);
            break;
          case 'select':
            tone(c, 440, 660, 0, 0.055, 'triangle', 0.16);
            tone(c, 880, 920, 0.02, 0.045, 'sine', 0.09);
            break;
          case 'error':
            tone(c, 200, 140, 0, 0.07, 'triangle', 0.16);
            tone(c, 160, 115, 0.075, 0.08, 'triangle', 0.14);
            break;
          case 'move':
            if (meta.style === 'air') {
              burst(c, 0, 0.20, 'bandpass', 900, 0.14, 2.2);
              tone(c, 280, 440, 0, 0.16, 'sine', 0.08);
            } else if (meta.style === 'heavy') {
              tone(c, 92, 52, 0, 0.14, 'sawtooth', 0.16);
              burst(c, 0, 0.14, 'lowpass', 280, 0.18, 1);
            } else {
              tone(c, 160, 95, 0, 0.06, 'triangle', 0.16);
              tone(c, 140, 88, 0.075, 0.06, 'triangle', 0.13);
            }
            break;
          case 'attack':
            if (meta.style === 'blast') {
              burst(c, 0, 0.28, 'lowpass', 420, 0.34, 0.8);
              tone(c, 135, 38, 0, 0.24, 'sawtooth', 0.24);
            } else if (meta.style === 'gun') {
              burst(c, 0, 0.08, 'highpass', 1100, 0.26, 0.9);
              tone(c, 420, 120, 0, 0.07, 'square', 0.12);
              burst(c, 0.06, 0.06, 'bandpass', 1800, 0.16, 1.5);
            } else if (meta.style === 'magic') {
              [523, 659, 784, 1046].forEach((f, i) => tone(c, f, f * 1.06, i * 0.032, 0.14, 'sine', 0.14));
              burst(c, 0.04, 0.14, 'bandpass', 2600, 0.10, 3);
            } else {
              burst(c, 0, 0.09, 'bandpass', 2200, 0.20, 1.8);
              tone(c, 220, 82, 0.02, 0.11, 'sawtooth', 0.18);
            }
            if (meta.kill) {
              tone(c, 110, 42, 0.10, 0.22, 'triangle', 0.24);
            }
            break;
          case 'convert':
            [440, 554, 659, 880].forEach((f, i) => tone(c, f, f * 1.02, i * 0.045, 0.16, 'sine', 0.16));
            break;
          case 'captureTick':
            tone(c, 392, 440, 0, 0.07, 'triangle', 0.16);
            tone(c, 523, 554, 0.06, 0.09, 'triangle', 0.15);
            break;
          case 'capture':
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, f, f, i * 0.065, 0.20, 'triangle', 0.18));
            break;
          case 'summon':
            [293.66, 440, 587.33, 739.99].forEach((f, i) => tone(c, f, f * 1.02, i * 0.042, 0.18, 'sine', 0.15));
            burst(c, 0, 0.18, 'bandpass', 1900, 0.08, 2.5);
            break;
          case 'favour':
            [587.33, 739.99, 880, 1174.66].forEach((f, i) => tone(c, f, f, i * 0.06, 0.24, 'triangle', 0.19));
            tone(c, 1174.66, 1174.66, 0.20, 0.30, 'sine', 0.12);
            break;
          case 'ability':
            [493.88, 659.25, 987.77].forEach((f, i) => tone(c, f, f * 1.01, i * 0.05, 0.18, 'sine', 0.16));
            break;
          case 'deploy':
            tone(c, 180, 110, 0, 0.09, 'square', 0.14);
            tone(c, 260, 190, 0.08, 0.11, 'triangle', 0.16);
            burst(c, 0.02, 0.09, 'lowpass', 700, 0.16, 1);
            break;
          case 'turn':
            tone(c, 523.25, 523.25, 0, 0.10, 'triangle', 0.14);
            tone(c, 659.25, 659.25, 0.08, 0.15, 'triangle', 0.16);
            break;
          case 'start':
            [329.63, 392.0, 523.25, 659.25].forEach((f, i) => tone(c, f, f, i * 0.07, 0.22, 'triangle', 0.18));
            break;
          case 'victory':
            [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, f, f, i * 0.085, 0.34, 'triangle', 0.20));
            break;
        }
      } catch {}
    }

    function unlock() { ensureCtx(); }
    function isMuted() { return muted; }
    function setMuted(val) {
      muted = !!val;
      try { localStorage.setItem('aot-muted', muted ? '1' : '0'); } catch {}
      if (master && ctx) master.gain.setValueAtTime(muted ? 0 : 0.42, ctx.currentTime);
    }
    function toggle() {
      setMuted(!muted);
      if (!muted) { unlock(); play('select'); }
      return !muted;
    }

    return { play, unlock, isMuted, setMuted, toggle };
  })();

  const Game = {
    FACTIONS, RING_COLORS, RING_ORDER, MAP_SIZES, STRUCTURES, THEMES, UNITS,
    getFactionUnits, getCoreUnit, getSprite, getSpriteUrl,
    getTerrainInfo, getUnitMatchups, getUnitTraits, Audio: AudioEngine,
    getMatchupMult, getTerrainDef, isEnemyAuraActive, isInFog, hasLineOfSight, canAttack, computeDamage, computeCombat,
    getMoveCost, getUnitSpeed, getReachableTiles, getAttackTargets,
    generateMap, isoToScreen, screenToIso, drawBaseRing, drawUnit, drawBoard,
    createEngine, unpackState
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Game;
  else root.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);
