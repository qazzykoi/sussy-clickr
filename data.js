const SAVE_KEY = 'sussy_clicker_save_v5';
const SAVE_BACKUP_KEY = `${SAVE_KEY}_backup`;
const SAVE_VERSION = 8;
const PLAYER_SAVE_RESET_KEY = 'sussy_clickr_player_reset_20261201_v2';
const GAME_COST_FACTOR = 0.2;

function gameCost(amount) {
  const cost = Number(amount);
  return Number.isFinite(cost) ? Math.max(1, Math.floor(cost * GAME_COST_FACTOR)) : Infinity;
}

function resetPlayerSavesOnce() {
  if (localStorage.getItem(PLAYER_SAVE_RESET_KEY) === 'complete') return;
  [
    SAVE_KEY,
    SAVE_BACKUP_KEY,
    'sussy_clicker_save_v4',
    'sussy_clicker_save_v4_backup',
    'sussy_clicker_save',
    'sussy_clicker_save_backup',
    'playerData',
    'playerSusCurrency',
    'sussy_team_manager_v1',
    'sussy_team_manager_v1_backup',
    'marketData',
    'marketNews'
  ].forEach((key) => localStorage.removeItem(key));
  localStorage.setItem(PLAYER_SAVE_RESET_KEY, 'complete');
}

resetPlayerSavesOnce();

function formatCompactNumber(amount, decimals = 1) {
  const value = Number(amount) || 0;
  const absolute = Math.abs(value);
  if (!Number.isFinite(value)) return Number.isNaN(value) ? '0' : value < 0 ? '-∞' : '∞';
  if (absolute < 1000) return Math.floor(value).toLocaleString();

  const suffixes = [
    '', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No',
    'Dc', 'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc', 'SxDc', 'SpDc',
    'OcDc', 'NoDc', 'Vg'
  ];
  let group = Math.floor(Math.log10(absolute) / 3);
  let compact = value / (10 ** (group * 3));
  let digits = Math.abs(compact) >= 100 ? 0 : Math.abs(compact) >= 10 ? 1 : decimals;
  if (Math.abs(compact) >= 1000 - 0.5 * (10 ** -digits)) {
    group += 1;
    compact /= 1000;
  }
  const suffix = suffixes[group] || `Vg${group - 20}`;
  return `${compact.toFixed(digits).replace(/\.0+$/, '')}${suffix}`;
}

function formatPopupNumbers(message) {
  const text = String(message);
  return text
    .replace(/\$([0-9][0-9,]*(?:\.[0-9]+)?)/g, (match, rawAmount) => {
      const amount = Number(rawAmount.replace(/,/g, ''));
      return Number.isFinite(amount) ? `$${formatCompactNumber(amount)}` : match;
    })
    .replace(/([0-9][0-9,]*(?:\.[0-9]+)?)(\s+(?:SUS|units)\b)/gi, (match, rawAmount, suffix) => {
      const amount = Number(rawAmount.replace(/,/g, ''));
      return Number.isFinite(amount) ? `${formatCompactNumber(amount)}${suffix}` : match;
    });
}

function getWorldPopupTheme() {
  const planet = document.body?.dataset?.planet;
  if (planet) return planet;
  const path = location.pathname.toLowerCase();
  if (path.includes('casino')) return 'casino';
  if (path.includes('stocks')) return 'stocks';
  if (path.includes('team-manager')) return 'team';
  return window.game?.currentWorld === 'mars' ? 'mars' : 'earth';
}

function ensureSitePopupStyles() {
  if (document.getElementById('site-popup-styles')) return;
  const style = document.createElement('style');
  style.id = 'site-popup-styles';
  style.textContent = `
    .site-popup-stack { position: fixed; z-index: 2147483000; left: 18px; bottom: 18px; display: grid; width: min(360px, calc(100vw - 36px)); gap: 8px; pointer-events: none; }
    .site-popup { --popup-accent:#00ff66; --popup-bg:#15151c; display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:10px; min-height:52px; padding:11px 12px; border:1px solid var(--popup-accent); border-left-width:4px; border-radius:8px; background:var(--popup-bg); color:#f5f2f5; box-shadow:0 12px 34px #000b; font-family:ui-monospace,monospace; font-size:12px; line-height:1.35; pointer-events:auto; animation:site-popup-in .18s ease-out; }
    .site-popup[data-theme="earth"] { --popup-accent:#44ff88; --popup-bg:#172019; }
    .site-popup[data-theme="mars"] { --popup-accent:#ff9a55; --popup-bg:#24170f; }
    .site-popup[data-theme="void"] { --popup-accent:#00d4ff; --popup-bg:#101722; }
    .site-popup[data-theme="neptune"] { --popup-accent:#36e4ff; --popup-bg:#0d1b26; }
    .site-popup[data-theme="jupiter"] { --popup-accent:#ffcc66; --popup-bg:#261d12; }
    .site-popup[data-theme="casino"] { --popup-accent:#ffcc00; --popup-bg:#211a10; }
    .site-popup[data-theme="stocks"] { --popup-accent:#67a9ff; --popup-bg:#101722; }
    .site-popup[data-theme="team"] { --popup-accent:#ff7184; --popup-bg:#21141a; }
    .site-popup.success { --popup-accent:#2ed573; }
    .site-popup.error { --popup-accent:#ff4757; }
    .site-popup.warning { --popup-accent:#ffcc00; }
    .site-popup-icon { display:grid; width:30px; height:30px; place-items:center; border:1px solid currentColor; border-radius:50%; color:var(--popup-accent); font-weight:900; }
    .site-popup-close { width:28px; height:28px; border:1px solid #ffffff22; border-radius:6px; background:#ffffff08; color:#fff; cursor:pointer; }
    .site-popup-confirm-actions { grid-column:1/-1; display:flex; justify-content:flex-end; gap:7px; }
    .site-popup-confirm-actions button { min-height:34px; padding:7px 11px; border:1px solid #ffffff30; border-radius:6px; background:#ffffff10; color:#fff; cursor:pointer; }
    .site-popup-confirm-actions button:last-child { border-color:var(--popup-accent); background:var(--popup-accent); color:#090909; font-weight:800; }
    .site-popup.leaving { opacity:0; transform:translateX(-14px); transition:.16s ease; }
    @keyframes site-popup-in { from { opacity:0; transform:translateX(-14px) translateY(5px); } to { opacity:1; transform:none; } }
    @media(max-width:640px){ .site-popup-stack{left:10px;bottom:10px;width:calc(100vw - 20px)} }
  `;
  document.head.appendChild(style);
}

function ensureSitePopupStack() {
  ensureSitePopupStyles();
  let stack = document.getElementById('site-popup-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'site-popup-stack';
    stack.className = 'site-popup-stack';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  return stack;
}

function dismissSitePopup(popup) {
  if (!popup?.isConnected) return;
  popup.classList.add('leaving');
  setTimeout(() => popup.remove(), 160);
}

function showSitePopup(message, options = {}) {
  const stack = ensureSitePopupStack();
  const popup = document.createElement('section');
  popup.className = `site-popup ${options.type || ''}`.trim();
  popup.dataset.theme = options.theme || getWorldPopupTheme();
  popup.setAttribute('role', options.type === 'error' ? 'alert' : 'status');
  const icon = options.icon || (options.type === 'error' ? '!' : options.type === 'success' ? '✓' : 'i');
  popup.innerHTML = `<span class="site-popup-icon" aria-hidden="true">${icon}</span><div>${formatPopupNumbers(message).replace(/\n/g, '<br>')}</div><button class="site-popup-close" type="button" aria-label="Dismiss notification">×</button>`;
  popup.querySelector('.site-popup-close').addEventListener('click', () => dismissSitePopup(popup));
  stack.appendChild(popup);
  const duration = options.duration ?? 5000;
  if (duration > 0) setTimeout(() => dismissSitePopup(popup), duration);
  return popup;
}

function showSiteConfirm(message, options = {}) {
  const stack = ensureSitePopupStack();
  const popup = document.createElement('section');
  popup.className = 'site-popup warning';
  popup.dataset.theme = options.theme || getWorldPopupTheme();
  popup.setAttribute('role', 'dialog');
  popup.innerHTML = `<span class="site-popup-icon" aria-hidden="true">?</span><div>${formatPopupNumbers(message).replace(/\n/g, '<br>')}</div><button class="site-popup-close" type="button" aria-label="Cancel">×</button><div class="site-popup-confirm-actions"><button type="button" data-popup-cancel>${options.cancelText || 'Cancel'}</button><button type="button" data-popup-confirm>${options.confirmText || 'Confirm'}</button></div>`;
  stack.appendChild(popup);
  return new Promise((resolve) => {
    const finish = (confirmed) => { dismissSitePopup(popup); resolve(confirmed); };
    popup.querySelector('[data-popup-confirm]').addEventListener('click', () => finish(true));
    popup.querySelector('[data-popup-cancel]').addEventListener('click', () => finish(false));
    popup.querySelector('.site-popup-close').addEventListener('click', () => finish(false));
  });
}

const DEFAULT_GAME = {
  saveVersion: SAVE_VERSION,
  susPoints: 0,
  basePointsPerClick: 1,
  baseAutoSusPerSecond: 0,
  prestigeMultiplier: 1,
  winPrice: 1000000000,
  baseWinPrice: 1000000000,
  worldOneWon: false,
  marsUnlocked: false,
  marsLandingSeen: false,
  marsWon: false,
  suslandUnlocked: true,
  suslandStarterGrantClaimed: false,
  neptuneUnlocked: false,
  neptuneWon: false,
  voidUnlocked: false,
  voidEndingSeen: false,
  currentWorld: 'earth',
  coderotUnlocked: false,
  secretWorldUnlocked: false,
  marsBusinesses: {
    dustMine: 0,
    domeResort: 0,
    roverRacing: 0,
    relicExchange: 0,
    orbitalPort: 0,
    terraforming: 0
  },
  marsInventory: {
    dustMine: 0,
    domeResort: 0,
    roverRacing: 0,
    relicExchange: 0,
    orbitalPort: 0,
    terraforming: 0
  },
  marsContract: { activeBusiness: '', target: 0, reward: 0, completed: 0 },
  marsResearch: [],
  shopUpgrades: { income: 0, luck: 0, sps: 0, stock: 0 },
  auraBonuses: { click: 0, income: 0, all: 0 },
  suslandGame: {
    arcade: {
      farm: {
        seeds: 3, seedStock: {}, seedPurchases: {}, seedStockInitialized: false, selectedSeed: 'sunleaf',
        harvests: 0, best: 0,
        plots: [{ stage: 'empty', plantedAt: 0, watered: false }, { stage: 'empty', plantedAt: 0, watered: false }, { stage: 'empty', plantedAt: 0, watered: false }],
        ingredients: { sunleaf: 0, stormroot: 0, voidberry: 0, embercap: 0, moonpetal: 0, frostmint: 0, starfruit: 0, mossheart: 0, crystalbud: 0, glowfin: 0 }
      },
      alchemy: { brews: 0, best: 0, potions: {}, selectedIngredients: [], lastResult: null, brewing: false },
      crew: {
        active: false, phase: 'idle', impostor: '', suspects: ['Mica', 'Oren', 'Tavi'],
        clues: [], interviewed: [], inventory: { keycard: 1, scanner: 1, medkit: 1, fuse: 1 },
        integrity: 100, oxygen: 100, turns: 0, escapes: 0, best: 0, log: [],
        room: 'cafeteria', tasks: []
      },
      fishing: { active: false, phase: 'ready', catches: 0, best: 0, rewardUnit: 0, tension: 50, direction: 1, progress: 0, biteAt: 0, fish: '' }
    }
  },
  neptuneGame: {
    excavators: 0,
    excavatorsByDiamond: {},
    drillLevel: 0,
    diamondStock: {},
    memeCoin: {
      created: false, level: 0, treasury: 0, history: [], price: 0.25,
      sentiment: 50, liquidity: 0, holders: 100, lastEvent: 'Token launch',
      lastEventAt: 0, owned: 0, averageCost: 0, supply: 1000000, rugLosses: 0,
      tradeMessage: 'Set a quantity, then buy or sell $VOID.', tradeMessageType: ''
    },
    bankingApp: {
      created: false, level: 0, treasury: 0, nodes: null, usage: 65,
      capacityLevel: 0, nextNodeId: 1
    }
  },
  voidGame: {
    revenueLevel: 0,
    intervalLevel: 0,
    cycles: 0,
    lastPayout: 0,
    consoleCompany: {
      founded: false, level: 0, features: { hardware: 0, studio: 0, ecosystem: 0 },
      launches: 0, reputation: 0, lastEvent: '', project: null
    },
    carCompany: {
      founded: false, level: 0, features: { engine: 0, aero: 0, factory: 0 },
      races: 0, reputation: 0, lastEvent: '', model: null, modelsBuilt: 0,
      unitsSold: 0, researchProject: null, completedResearch: [],
      staff: { designer: 0, engineer: 0, technician: 0, marketer: 0 },
      staffTraining: { designer: 0, engineer: 0, technician: 0, marketer: 0 },
      morale: 75, production: { units: 0, remainingSeconds: 0, totalSeconds: 0 },
      marketingSeconds: 0, dealerLevel: 0, treasury: 0, lifetimeRevenue: 0,
      lifetimeCosts: 0, raceWins: 0, raceLosses: 0, bestLap: 0,
      testRuns: 0, recallPending: false
    }
  },
  totalLosses: 0,
  costs: { disguise: 50, vent: 300 },
  ownedRelics: [],
  equippedRelics: [],
  activeChallenge: null,
  completedChallenges: [],
  positions: [],
  lastSaved: 0
};

function deepMergeDefaults(defaults, saved) {
  const result = { ...defaults, ...(saved || {}) };
  for (const key in defaults) {
    if (!saved || saved[key] === undefined) continue;
    if (Array.isArray(defaults[key])) {
      result[key] = Array.isArray(saved[key]) ? saved[key] : [...defaults[key]];
    } else if (typeof defaults[key] === 'object' && defaults[key] !== null) {
      result[key] = saved[key] && typeof saved[key] === 'object' && !Array.isArray(saved[key])
        ? deepMergeDefaults(defaults[key], saved[key])
        : deepMergeDefaults(defaults[key], {});
    } else {
      result[key] = saved[key];
    }
  }
  return result;
}

function loadSharedGame() {
  const keys = [SAVE_KEY, SAVE_BACKUP_KEY, 'sussy_clicker_save_v4', 'sussy_clicker_save', 'playerData'];
  let bestMigrated = null;
  let bestScore = -1;
  let bestRaw = null;

  for (const key of keys) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;

    let saved;
    try {
      saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
        throw new Error('Saved game has an invalid format.');
      }
      if (saved.susPoints === undefined) {
        const nestedBalance = saved.balance && typeof saved.balance === 'object'
          ? saved.balance.sus ?? saved.balance.points ?? saved.balance.amount
          : undefined;
        saved.susPoints = saved.sus ?? saved.points ?? saved.currency ?? saved.cash ?? saved.money ?? nestedBalance;
      }
      const parsedSusPoints = Number(saved.susPoints);
      if (Number.isFinite(parsedSusPoints)) saved.susPoints = Math.max(0, parsedSusPoints);
    } catch (error) {
      console.error('Unable to load the saved game data:', error);
      continue;
    }

    const migrated = deepMergeDefaults(DEFAULT_GAME, saved);
    const normalizedSusPoints = Number(migrated.susPoints);
    migrated.susPoints = Number.isFinite(normalizedSusPoints) ? Math.max(0, normalizedSusPoints) : 0;
    migrated.saveVersion = Math.max(Number(saved.saveVersion) || 0, SAVE_VERSION);
    migrated.suslandUnlocked = true;
    delete migrated.taxAccount;
    const legacyArcade = saved.jupiterGame && typeof saved.jupiterGame === 'object' && !Array.isArray(saved.jupiterGame)
      ? saved.jupiterGame.arcade
      : null;
    if (!saved.suslandGame && legacyArcade && typeof legacyArcade === 'object' && !Array.isArray(legacyArcade)) {
      migrated.suslandGame.arcade = deepMergeDefaults(DEFAULT_GAME.suslandGame.arcade, legacyArcade);
    }
    migrated.suslandStarterGrantClaimed = Boolean(saved.suslandStarterGrantClaimed || saved.jupiterStarterGrantClaimed);
    delete migrated.jupiterGame;
    delete migrated.jupiterUnlocked;
    delete migrated.jupiterStarterGrantClaimed;
    delete migrated.jupiterWon;
    delete migrated.earthContract;
    delete migrated.casinoProgress;
    const score =
      migrated.susPoints +
      (migrated.worldOneWon ? 1e9 : 0) +
      (migrated.marsUnlocked ? 1e12 : 0) +
      (migrated.marsWon ? 1e15 : 0) +
      (migrated.voidUnlocked ? 1e18 : 0) +
      (Number(migrated.totalLosses) || 0);
    if (score > bestScore) {
      bestMigrated = migrated;
      bestScore = score;
      bestRaw = raw;
    }
  }

  if (!bestMigrated) {
    const legacyCash = Number(localStorage.getItem('playerSusCurrency'));
    bestMigrated = {
      ...DEFAULT_GAME,
      costs: { ...DEFAULT_GAME.costs },
      equippedRelics: [],
      serverGrid: [...DEFAULT_GAME.serverGrid],
      completedChallenges: [],
      positions: [],
      susPoints: Number.isFinite(legacyCash) ? legacyCash : DEFAULT_GAME.susPoints
    };
  }
  bestMigrated.suslandUnlocked = true;
  if (!bestMigrated.suslandStarterGrantClaimed) {
    if (!(Number(bestMigrated.susPoints) > 0)) bestMigrated.susPoints = 2500;
    bestMigrated.suslandStarterGrantClaimed = true;
  }

  try {
    if (bestRaw) localStorage.setItem(SAVE_BACKUP_KEY, bestRaw);
    localStorage.setItem(SAVE_KEY, JSON.stringify(bestMigrated));
  } catch (error) {
    console.error('Unable to restore the saved game data:', error);
  }
  return bestMigrated;
}

window.game = loadSharedGame();
window.gameLastSavedAtLoad = Number(window.game.lastSaved) || 0;
let storedSusPoints = Number(window.game.susPoints) || 0;
Object.defineProperty(window.game, 'susPoints', {
  configurable: true,
  enumerable: true,
  get() {
    return storedSusPoints;
  },
  set(value) {
    const nextBalance = Number(value);
    const previousBalance = storedSusPoints;
    if (!Number.isFinite(nextBalance)) {
      storedSusPoints = 0;
    } else {
      storedSusPoints = Math.max(0, nextBalance);
    }
    if (Number.isFinite(nextBalance) && previousBalance > 0 && nextBalance <= 0 && window.game) {
      window.game.totalLosses = Math.max(0, Number(window.game.totalLosses) || 0) + 1;
    }
  }
});

function setSusBalanceFromStorage(value) {
  const balance = Number(value);
  storedSusPoints = Number.isFinite(balance) ? Math.max(0, balance) : 0;
}

function saveSharedGame() {
  window.game.lastSaved = Date.now();
  const previousSave = localStorage.getItem(SAVE_KEY);
  if (previousSave) {
    let parsedPrevious;
    try {
      parsedPrevious = JSON.parse(previousSave);
    } catch (error) {
      console.error('Unable to parse the previous save for backup:', error);
    }
    if (parsedPrevious && typeof parsedPrevious === 'object' && !Array.isArray(parsedPrevious)) {
      localStorage.setItem(SAVE_BACKUP_KEY, previousSave);
    }
  }
  window.game.saveVersion = Math.max(Number(window.game.saveVersion) || 0, SAVE_VERSION);
  localStorage.setItem(SAVE_KEY, JSON.stringify(window.game));
}

saveSharedGame();

window.addEventListener('app:before-update', (event) => {
  try {
    saveSharedGame();
  } catch (error) {
    event.preventDefault();
    console.error('Unable to save the game before updating:', error);
  }
});

function getSus() {
  return Math.floor(game.susPoints);
}

function saveSus(newAmount) {
  game.susPoints = Math.max(0, newAmount);
  saveSharedGame();
  const el = document.getElementById('global-sus') || document.getElementById('balance-display');
  if (el) el.innerText = formatCompactNumber(game.susPoints);
  if (el) el.title = game.susPoints.toLocaleString();
}

function hasRelic(id) {
  return game.equippedRelics && game.equippedRelics.includes(id);
}

