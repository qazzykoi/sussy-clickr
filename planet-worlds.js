const planet = document.body.dataset.planet;
const game = window.game;
const planetContent = document.getElementById('planet-content');
const planetNames = { void: 'VOID 3002' };
const planetBoosts = { void: 1.65 };
const unlocked = { void: Boolean(game.voidUnlocked || game.marsWon) };
const currency = (amount) => `$${formatCompactNumber(amount)}`;
const currencyValue = (amount) => formatCoinMoney(amount);
const save = () => saveSharedGame();
const boost = planetBoosts[planet];

const diamonds = [
  { id: 'clear', name: 'Natural Clear', family: 'Earth · colorless', tier: 0, value: 30 },
  { id: 'lab', name: 'Lab-Grown', family: 'Earth · cultured', tier: 0, value: 24 },
  { id: 'blue', name: 'Blue Diamond', family: 'Earth · fancy color', tier: 1, value: 110 },
  { id: 'pink', name: 'Pink Diamond', family: 'Earth · fancy color', tier: 1, value: 135 },
  { id: 'yellow', name: 'Yellow Diamond', family: 'Earth · fancy color', tier: 1, value: 95 },
  { id: 'green', name: 'Green Diamond', family: 'Earth · fancy color', tier: 2, value: 210 },
  { id: 'red', name: 'Red Diamond', family: 'Earth · fancy color', tier: 2, value: 360 },
  { id: 'black', name: 'Black Diamond', family: 'Earth · carbonado', tier: 2, value: 175 },
  { id: 'orange', name: 'Orange Diamond', family: 'Earth · fancy color', tier: 3, value: 420 },
  { id: 'purple', name: 'Purple Diamond', family: 'Earth · fancy color', tier: 3, value: 490 },
  { id: 'boron', name: 'Boron-Blue Diamond', family: 'Metal-rich inclusion', tier: 4, value: 900 },
  { id: 'platinum', name: 'Platinum-Matrix Diamond', family: 'Rare-metal composite', tier: 5, value: 1800 },
  { id: 'palladium', name: 'Palladium Lattice', family: 'Rare-metal composite', tier: 6, value: 3400 },
  { id: 'iridium', name: 'Iridium Heart', family: 'Rare-metal composite', tier: 7, value: 6800 },
  { id: 'abyssal', name: 'Abyssal Prism', family: 'Neptune anomaly', tier: 8, value: 18000 },
  { id: 'chrono', name: 'Chronoheart', family: 'Neptune anomaly', tier: 9, value: 52000 },
  { id: 'singularity', name: 'Singularity Diamond', family: 'Neptune anomaly', tier: 10, value: 150000 }
];
const diamondSeamColors = {
  clear: '#dff8ff', lab: '#bdf7ff', blue: '#4fc4ff', pink: '#ff72bd',
  yellow: '#ffe774', green: '#70ffc4', red: '#ff5b6b', black: '#9e93ff',
  orange: '#ffad56', purple: '#bc79ff', boron: '#4ad8ff', platinum: '#d9e8ff',
  palladium: '#c4b8ff', iridium: '#ff9ae5', abyssal: '#39fff0',
  chrono: '#a7ff67', singularity: '#ffffff'
};
const BANK_NODE_FAMILIES = [
  { id: 'wallet', name: 'Wallet Hub', detail: 'Reliable payments and deposits.', effect: 9, cost: 12000 },
  { id: 'security', name: 'Security Core', detail: 'Trust and fraud protection.', effect: 8, cost: 16000 },
  { id: 'growth', name: 'Growth Engine', detail: 'Referrals bring new users onboard.', effect: 11, cost: 22000 },
  { id: 'support', name: 'Support Desk', detail: 'Fast help improves retention.', effect: 7, cost: 10000 },
  { id: 'cache', name: 'Edge Cache', detail: 'Faster app responses reduce drop-offs.', effect: 6, cost: 14000 },
  { id: 'analytics', name: 'Insight Engine', detail: 'Predictive analytics improve user retention.', effect: 8, cost: 18000 },
  { id: 'compliance', name: 'Compliance Suite', detail: 'Transparent operations build user trust.', effect: 7, cost: 20000 },
  { id: 'rewards', name: 'Rewards Engine', detail: 'Loyalty perks encourage repeat activity.', effect: 10, cost: 24000 },
  { id: 'payments', name: 'Payment Gateway', detail: 'Smooth checkout converts more visitors.', effect: 9, cost: 26000 },
  { id: 'community', name: 'Community Link', detail: 'Social features grow the active user base.', effect: 11, cost: 30000 }
];
const BANK_NODE_RANKS = ['Mk I', 'Mk II', 'Mk III', 'Mk IV', 'Mk V', 'Mk VI', 'Mk VII', 'Mk VIII', 'Mk IX', 'Mk X'];
const BANK_NODE_TYPES = BANK_NODE_FAMILIES.flatMap((family) => BANK_NODE_RANKS.map((rank, index) => ({
  id: `${family.id}-${index + 1}`,
  name: `${family.name} ${rank}`,
  detail: family.detail,
  effect: Math.round(family.effect + index * 1.5),
  cost: Math.floor(family.cost * Math.pow(1.65, index))
})));
const BANK_NODE_LABELS = Object.fromEntries(BANK_NODE_TYPES.map((node) => [node.id, node.name]));
const BANK_NODE_PAGE_SIZE = 10;
const MEME_CATALYSTS = [
  { label: 'Viral clip hits the timeline', sentiment: 12, price: [0.12, 0.32], holders: 1.18 },
  { label: 'Influencer posts a shout-out', sentiment: 8, price: [0.08, 0.24], holders: 1.1 },
  { label: 'Exchange listing rumor spreads', sentiment: 10, price: [0.1, 0.3], holders: 1.14, liquidity: 1.25 },
  { label: 'Whale takes profit', sentiment: -15, price: [-0.38, -0.16], holders: 0.96, liquidity: 0.85 },
  { label: 'Rug-pull rumors rattle holders', sentiment: -20, price: [-0.55, -0.28], holders: 0.88, liquidity: 0.75 },
  { label: 'Regulatory FUD goes viral', sentiment: -12, price: [-0.3, -0.1], holders: 0.94 },
  { label: 'Liquidity pool gets drained', sentiment: -18, price: [-0.42, -0.2], holders: 0.9, liquidity: 0.55 }
];
const CONSOLE_GAME_GENRES = [
  { id: 'sim', name: 'Tycoon simulator', demand: 1.15 },
  { id: 'action', name: 'Action adventure', demand: 1.2 },
  { id: 'sports', name: 'Sports title', demand: 0.95 },
  { id: 'puzzle', name: 'Puzzle indie', demand: 0.85 }
];
const CAR_MODEL_TYPES = [
  { id: 'rally', name: 'Rally coupe', demand: 1.2, price: 1.15, performance: 1.15 },
  { id: 'sedan', name: 'Executive sedan', demand: 1, price: 1.25, performance: 1 },
  { id: 'utility', name: 'Utility rover', demand: 0.9, price: 1.4, performance: 0.92 }
];
const CAR_ENGINE_TYPES = [
  { id: 'inline4', name: 'Inline-four', power: 42, research: null },
  { id: 'v6', name: 'V6', power: 58, research: 'powertrain-lab' },
  { id: 'v8', name: 'V8', power: 76, research: 'advanced-powertrain' },
  { id: 'electric', name: 'Electric twin-motor', power: 68, research: 'advanced-powertrain' }
];
const CAR_DISPLACEMENTS = [
  { value: 1.6, power: -6 },
  { value: 2, power: 0 },
  { value: 3, power: 8 },
  { value: 4, power: 14 }
];
const CAR_INDUCTION_TYPES = [
  { id: 'natural', name: 'Naturally aspirated', power: 0, research: null },
  { id: 'turbo', name: 'Turbocharged', power: 14, research: 'powertrain-lab' }
];
const CAR_PAINTS = [
  { id: 'crimson', name: 'Crimson red', color: '#b52f3a', appeal: 1 },
  { id: 'ion-blue', name: 'Ion blue', color: '#3180c2', appeal: 1.04 },
  { id: 'pearl-white', name: 'Pearl white', color: '#c7d0cf', appeal: 1.06 },
  { id: 'solar-gold', name: 'Solar gold', color: '#b89427', appeal: 1.08 },
  { id: 'void-green', name: 'Void green', color: '#27724d', appeal: 1.03 }
];
const CAR_AERO_PACKAGES = [
  { id: 'stock', name: 'Stock bodywork', performance: 0, research: null },
  { id: 'sport', name: 'Sport package', performance: 8, research: 'wind-tunnel' },
  { id: 'race', name: 'Track package', performance: 16, research: 'advanced-aerodynamics' }
];
const CAR_RESEARCH = [
  { id: 'powertrain-lab', name: 'Powertrain materials', detail: 'Unlock V6 engines, turbocharging and improve every engine.', cost: 1800000, seconds: 45 },
  { id: 'wind-tunnel', name: 'Computational wind tunnel', detail: 'Unlock sport bodywork and improve race pace.', cost: 2400000, seconds: 55 },
  { id: 'lean-production', name: 'Modular assembly', detail: 'Increase batch size and shorten factory runs.', cost: 3000000, seconds: 65 },
  { id: 'market-analytics', name: 'Customer insight lab', detail: 'Grow dealer demand and improve vehicle sales.', cost: 2200000, seconds: 50 },
  { id: 'advanced-powertrain', name: 'Next-generation power', detail: 'Unlock V8 and electric powertrains.', cost: 6000000, seconds: 90, requires: 'powertrain-lab' },
  { id: 'advanced-aerodynamics', name: 'Active aero systems', detail: 'Unlock the track package and improve lap times.', cost: 5200000, seconds: 80, requires: 'wind-tunnel' }
];
const CAR_STAFF_ROLES = [
  { id: 'designer', name: 'Vehicle designer', detail: 'Improves new-model quality.', cost: 900000 },
  { id: 'engineer', name: 'Development engineer', detail: 'Speeds up research.', cost: 1200000 },
  { id: 'technician', name: 'Factory technician', detail: 'Speeds up production.', cost: 750000 },
  { id: 'marketer', name: 'Market specialist', detail: 'Increases dealer sales.', cost: 850000 }
];

function ensurePlanetState() {
  game.jupiterGame ||= { heroes: 0, heroLevel: 0, keisDefeated: 0, keisDefeatedTotal: 0, keisHp: 0 };
  game.neptuneGame ||= { excavators: 0, drillLevel: 0, diamondStock: {}, selectedDiamond: 'clear', memeCoin: { created: false, level: 0, treasury: 0 }, bankingApp: { created: false, level: 0, treasury: 0 }, lastSimulationAt: 0 };
  game.voidGame ||= { revenueLevel: 0, intervalLevel: 0, cycles: 0, lastPayout: 0, consoleCompany: { founded: false, level: 0 }, carCompany: { founded: false, level: 0 } };
  game.jupiterGame.keisDefeatedTotal ??= game.jupiterGame.keisDefeated || 0;
  game.jupiterGame.keisHp ??= 0;
  game.neptuneGame.diamondStock ||= {};
  game.neptuneGame.selectedDiamond ||= 'clear';
  if (!diamonds.some((item) => item.id === game.neptuneGame.selectedDiamond)) game.neptuneGame.selectedDiamond = 'clear';
  if (!game.neptuneGame.excavatorsByDiamond || typeof game.neptuneGame.excavatorsByDiamond !== 'object' || Array.isArray(game.neptuneGame.excavatorsByDiamond)) {
    game.neptuneGame.excavatorsByDiamond = {};
  }
  Object.keys(game.neptuneGame.excavatorsByDiamond).forEach((id) => {
    if (!diamonds.some((item) => item.id === id)) delete game.neptuneGame.excavatorsByDiamond[id];
    else game.neptuneGame.excavatorsByDiamond[id] = Math.max(0, Math.floor(Number(game.neptuneGame.excavatorsByDiamond[id]) || 0));
  });
  if (!Object.values(game.neptuneGame.excavatorsByDiamond).some((count) => count > 0) && Number(game.neptuneGame.excavators) > 0) {
    game.neptuneGame.excavatorsByDiamond[game.neptuneGame.selectedDiamond] = Math.max(0, Math.floor(Number(game.neptuneGame.excavators) || 0));
  }
  game.neptuneGame.excavators = Object.values(game.neptuneGame.excavatorsByDiamond).reduce((total, count) => total + count, 0);
  game.neptuneGame.lastSimulationAt ||= (game.lastSaved > 0 ? game.lastSaved : Date.now());
  game.neptuneGame.memeCoin ||= { created: false, level: 0, treasury: 0, history: [] };
  if (!Array.isArray(game.neptuneGame.memeCoin.history)) game.neptuneGame.memeCoin.history = [];
  game.neptuneGame.memeCoin.history = game.neptuneGame.memeCoin.history
    .filter((value) => Number.isFinite(value) && value > 0)
    .slice(-600);
  if (!Number.isFinite(game.neptuneGame.memeCoin.price) || game.neptuneGame.memeCoin.price <= 0) {
    game.neptuneGame.memeCoin.price = game.neptuneGame.memeCoin.history[game.neptuneGame.memeCoin.history.length - 1] || 0.25;
  } else if (game.neptuneGame.memeCoin.history.length && game.neptuneGame.memeCoin.price === 0.25) {
    game.neptuneGame.memeCoin.price = game.neptuneGame.memeCoin.history[game.neptuneGame.memeCoin.history.length - 1];
  }
  game.neptuneGame.memeCoin.price = Math.min(1e12, Math.max(0.0001, game.neptuneGame.memeCoin.price));
  game.neptuneGame.memeCoin.sentiment = Number.isFinite(game.neptuneGame.memeCoin.sentiment) ? Math.min(100, Math.max(0, game.neptuneGame.memeCoin.sentiment)) : 50;
  game.neptuneGame.memeCoin.liquidity = Math.max(0, Number(game.neptuneGame.memeCoin.liquidity) || 0);
  game.neptuneGame.memeCoin.holders = Math.max(1, Number(game.neptuneGame.memeCoin.holders) || 100);
  game.neptuneGame.memeCoin.owned = Math.max(0, Number(game.neptuneGame.memeCoin.owned) || 0);
  game.neptuneGame.memeCoin.averageCost = Math.max(
    0,
    Number(game.neptuneGame.memeCoin.averageCost) || (game.neptuneGame.memeCoin.owned > 0 ? game.neptuneGame.memeCoin.price : 0)
  );
  game.neptuneGame.memeCoin.supply = Math.max(1, Number(game.neptuneGame.memeCoin.supply) || 1000000);
  game.neptuneGame.memeCoin.rugLosses = Math.max(0, Number(game.neptuneGame.memeCoin.rugLosses) || 0);
  game.neptuneGame.memeCoin.lastEvent ||= 'Token launch';
  game.neptuneGame.memeCoin.tradeMessage ||= 'Set a quantity, then buy or sell $VOID.';
  game.neptuneGame.memeCoin.tradeMessageType ||= '';
  game.neptuneGame.bankingApp ||= { created: false, level: 0, treasury: 0, nodes: null, usage: 100 };
  game.neptuneGame.bankingApp.nodes ||= {
    auth: { x: 18, y: 30 }, wallet: { x: 72, y: 22 }, yield: { x: 68, y: 72 }, support: { x: 22, y: 78 }
  };
  const legacyNodeTypes = { auth: 'security-1', wallet: 'wallet-1', yield: 'growth-1', support: 'support-1' };
  Object.entries(game.neptuneGame.bankingApp.nodes).forEach(([id, node]) => {
    if (!node.type) node.type = legacyNodeTypes[id] || 'wallet-1';
    if (!BANK_NODE_TYPES.some((item) => item.id === node.type)) {
      const oldType = BANK_NODE_FAMILIES.find((item) => item.id === node.type);
      node.type = oldType ? `${oldType.id}-1` : 'wallet-1';
    }
    node.x = Math.min(88, Math.max(12, Number(node.x) || 50));
    node.y = Math.min(88, Math.max(12, Number(node.y) || 50));
  });
  game.neptuneGame.bankingApp.capacityLevel = Math.min(8, Math.max(0, Number(game.neptuneGame.bankingApp.capacityLevel) || 0));
  const nextAvailableNodeId = Object.keys(game.neptuneGame.bankingApp.nodes).reduce((next, id) => {
    const match = /^node-(\d+)$/.exec(id);
    return match ? Math.max(next, Number(match[1]) + 1) : next;
  }, 1);
  game.neptuneGame.bankingApp.nextNodeId = Math.max(nextAvailableNodeId, Number(game.neptuneGame.bankingApp.nextNodeId) || 1);
  game.voidGame.consoleCompany ||= { founded: false, level: 0, features: { hardware: 0, studio: 0, ecosystem: 0 } };
  game.voidGame.consoleCompany.features ||= { hardware: 0, studio: 0, ecosystem: 0 };
  game.voidGame.carCompany ||= { founded: false, level: 0, features: { engine: 0, aero: 0, factory: 0 } };
  game.voidGame.carCompany.features ||= { engine: 0, aero: 0, factory: 0 };
  const savedProject = game.voidGame.consoleCompany.project;
  if (!savedProject || typeof savedProject !== 'object' || Array.isArray(savedProject)) {
    game.voidGame.consoleCompany.project = null;
  } else {
    if (!CONSOLE_GAME_GENRES.some((item) => item.id === savedProject.genre)) savedProject.genre = CONSOLE_GAME_GENRES[0].id;
    savedProject.quality = Math.min(100, Math.max(1, Number(savedProject.quality) || 40));
  }
  game.voidGame.carCompany.model ||= null;
  if (!game.voidGame.carCompany.model || typeof game.voidGame.carCompany.model !== 'object' || Array.isArray(game.voidGame.carCompany.model)) {
    game.voidGame.carCompany.model = null;
  } else {
    const model = game.voidGame.carCompany.model;
    model.quality = Math.min(100, Math.max(1, Number(model.quality) || 40));
    model.inventory = Math.max(0, Number(model.inventory) || 0);
    if (!CAR_MODEL_TYPES.some((item) => item.id === model.type)) model.type = 'rally';
    if (!CAR_ENGINE_TYPES.some((item) => item.id === model.engine)) model.engine = 'inline4';
    if (!CAR_DISPLACEMENTS.some((item) => item.value === Number(model.displacement))) model.displacement = 2;
    if (!CAR_INDUCTION_TYPES.some((item) => item.id === model.induction)) model.induction = 'natural';
    if (!CAR_PAINTS.some((item) => item.id === model.paint)) model.paint = 'crimson';
    if (!CAR_AERO_PACKAGES.some((item) => item.id === model.aero)) model.aero = 'stock';
  }
  const carCompany = game.voidGame.carCompany;
  carCompany.researchProject = carCompany.researchProject && typeof carCompany.researchProject === 'object'
    && CAR_RESEARCH.some((item) => item.id === carCompany.researchProject.id)
    ? {
      id: carCompany.researchProject.id,
      remainingSeconds: Math.max(0, Number(carCompany.researchProject.remainingSeconds) || 0),
      totalSeconds: Math.max(0.01, Number(carCompany.researchProject.totalSeconds) || Number(carCompany.researchProject.remainingSeconds) || 0.01)
    }
    : null;
  carCompany.completedResearch = [...new Set((Array.isArray(carCompany.completedResearch) ? carCompany.completedResearch : [])
    .filter((id) => CAR_RESEARCH.some((item) => item.id === id)))];
  carCompany.staff = Object.fromEntries(CAR_STAFF_ROLES.map(({ id }) => [
    id,
    Math.max(0, Math.floor(Number(carCompany.staff?.[id]) || 0))
  ]));
  carCompany.staffTraining = Object.fromEntries(CAR_STAFF_ROLES.map(({ id }) => [
    id,
    Math.min(5, Math.max(0, Math.floor(Number(carCompany.staffTraining?.[id]) || 0)))
  ]));
  const morale = Number(carCompany.morale);
  carCompany.morale = Number.isFinite(morale) ? Math.min(100, Math.max(0, morale)) : 75;
  carCompany.production = carCompany.production && typeof carCompany.production === 'object'
    ? {
      units: Math.max(0, Math.floor(Number(carCompany.production.units) || 0)),
      remainingSeconds: Math.max(0, Number(carCompany.production.remainingSeconds) || 0),
      totalSeconds: Math.max(0, Number(carCompany.production.totalSeconds) || 0)
    }
    : { units: 0, remainingSeconds: 0, totalSeconds: 0 };
  carCompany.marketingSeconds = Math.max(0, Number(carCompany.marketingSeconds) || 0);
  carCompany.dealerLevel = Math.min(10, Math.max(0, Math.floor(Number(carCompany.dealerLevel) || 0)));
  ['treasury', 'lifetimeRevenue', 'lifetimeCosts', 'bestLap'].forEach((key) => {
    carCompany[key] = Math.max(0, Number(carCompany[key]) || 0);
  });
  ['raceWins', 'raceLosses', 'testRuns'].forEach((key) => {
    carCompany[key] = Math.max(0, Math.floor(Number(carCompany[key]) || 0));
  });
  carCompany.recallPending = Boolean(carCompany.recallPending);
  game.voidGame.carCompany.modelsBuilt = Math.max(0, Number(game.voidGame.carCompany.modelsBuilt) || 0);
  game.voidGame.carCompany.unitsSold = Math.max(0, Number(game.voidGame.carCompany.unitsSold) || 0);
  game.voidGame.consoleCompany.launches ||= 0;
  game.voidGame.consoleCompany.reputation ||= 0;
  game.voidGame.consoleCompany.lastEvent ||= '';
  game.voidGame.carCompany.races ||= 0;
  game.voidGame.carCompany.reputation ||= 0;
  game.voidGame.carCompany.lastEvent ||= '';
}

function updateHeader(output = 0, unit = 'SUS / sec') {
  document.getElementById('planet-name').textContent = planetNames[planet];
  document.getElementById('wallet').textContent = currency(game.susPoints);
  document.getElementById('wallet').title = game.susPoints.toLocaleString();
  document.getElementById('planet-output').textContent = `${formatCompactNumber(output)} ${unit}`;
  document.getElementById('planet-output').title = `${Math.floor(output).toLocaleString()} ${unit}`;
  document.getElementById('planet-boost').textContent = `+${Math.round((boost - 1) * 100)}%`;
}

function showLocked() {
  const requirements = {
    void: 'Conquer Mars on the Clicker page to open the Void industries.'
  };
  document.getElementById('locked-message').innerHTML = `<h2>Planet locked</h2><p>${requirements[planet]}</p><a class="action" href="index.html?arrivalFrom=void">Return to the Clicker</a>`;
  document.getElementById('locked-message').classList.remove('hidden');
  document.getElementById('planet-content').classList.add('hidden');
}

function voidInterval() {
  return Math.max(150000, 3600000 - game.voidGame.intervalLevel * 57000);
}

function voidBaseRevenue() {
  const state = game.voidGame;
  const consoleFeatures = state.consoleCompany.features;
  const carFeatures = state.carCompany.features;
  const consoleRevenue = state.consoleCompany.founded
    ? 200000 * (state.consoleCompany.level + 1) * (1 + consoleFeatures.hardware * 0.08 + consoleFeatures.studio * 0.12 + consoleFeatures.ecosystem * 0.1) * (1 + Math.min(100, state.consoleCompany.reputation) * 0.01)
    : 0;
  const carRevenue = state.carCompany.founded
    ? 350000 * (state.carCompany.level + 1) * (1 + carFeatures.engine * 0.1 + carFeatures.aero * 0.08 + carFeatures.factory * 0.14) * (1 + Math.min(100, state.carCompany.reputation) * 0.01)
    : 0;
  return (consoleRevenue + carRevenue) * (1 + state.revenueLevel * 0.4) * boost;
}

function voidPayout() {
  return voidBaseRevenue() * Math.pow(1.3, game.voidGame.cycles);
}

function durationLabel(milliseconds) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours ? `${hours}h` : '', minutes ? `${minutes}m` : '', `${seconds}s`].filter(Boolean).join(' ');
}

function hasCarResearch(id) {
  return game.voidGame.carCompany.completedResearch.includes(id);
}

function carStaffCount() {
  return Object.values(game.voidGame.carCompany.staff).reduce((total, count) => total + count, 0);
}

function carResearchUnlocked(research) {
  return !research.requires || hasCarResearch(research.requires);
}

function carResearchDuration(research) {
  const company = game.voidGame.carCompany;
  const engineerSpeed = 1 + company.staff.engineer * 0.1 + company.staffTraining.engineer * 0.1;
  return research.seconds / engineerSpeed;
}

function carProductionDuration() {
  const company = game.voidGame.carCompany;
  const speed = 1 + company.features.factory * 0.08 + company.staff.technician * 0.15
    + company.staffTraining.technician * 0.1 + (hasCarResearch('lean-production') ? 0.3 : 0);
  return Math.max(12, 90 / speed);
}

function carFactoryBatchSize() {
  const company = game.voidGame.carCompany;
  return 2 + company.features.factory * 3 + (hasCarResearch('lean-production') ? 2 : 0);
}

function carSalesRate(model = game.voidGame.carCompany.model) {
  const company = game.voidGame.carCompany;
  const marketing = company.marketingSeconds > 0 ? 3 : 1;
  const research = hasCarResearch('market-analytics') ? 1.3 : 1;
  const staff = 1 + company.staff.marketer * 0.12 + company.staffTraining.marketer * 0.08;
  const dealers = 1 + company.dealerLevel * 0.2;
  const body = CAR_MODEL_TYPES.find((item) => item.id === model?.type) || CAR_MODEL_TYPES[0];
  return 0.012 * body.demand * marketing * research * staff * dealers * (0.65 + company.morale / 250);
}

function carModelPerformance(model) {
  if (!model) return 0;
  const engine = CAR_ENGINE_TYPES.find((item) => item.id === model.engine) || CAR_ENGINE_TYPES[0];
  const displacement = CAR_DISPLACEMENTS.find((item) => item.value === Number(model.displacement)) || CAR_DISPLACEMENTS[1];
  const induction = CAR_INDUCTION_TYPES.find((item) => item.id === model.induction) || CAR_INDUCTION_TYPES[0];
  const body = CAR_MODEL_TYPES.find((item) => item.id === model.type) || CAR_MODEL_TYPES[0];
  const aero = CAR_AERO_PACKAGES.find((item) => item.id === model.aero) || CAR_AERO_PACKAGES[0];
  return engine.power + displacement.power + induction.power + body.performance * 10 + aero.performance + model.quality * 0.25
    + (hasCarResearch('powertrain-lab') ? 5 : 0)
    + (hasCarResearch('wind-tunnel') ? 5 : 0);
}

function carUnitPrice(model) {
  const company = game.voidGame.carCompany;
  const body = CAR_MODEL_TYPES.find((item) => item.id === model.type) || CAR_MODEL_TYPES[0];
  const engine = CAR_ENGINE_TYPES.find((item) => item.id === model.engine) || CAR_ENGINE_TYPES[0];
  const displacement = CAR_DISPLACEMENTS.find((item) => item.value === Number(model.displacement)) || CAR_DISPLACEMENTS[1];
  const induction = CAR_INDUCTION_TYPES.find((item) => item.id === model.induction) || CAR_INDUCTION_TYPES[0];
  const paint = CAR_PAINTS.find((item) => item.id === model.paint) || CAR_PAINTS[0];
  return 650000 * body.price * (engine.power + displacement.power + induction.power) / CAR_ENGINE_TYPES[0].power
    * model.quality / 50 * paint.appeal * (1 + company.dealerLevel * 0.04) * (company.level + 1) * boost;
}

function carSpend(cost) {
  const actualCost = gameCost(cost);
  if (!spend(cost)) return false;
  game.voidGame.carCompany.lifetimeCosts += actualCost;
  return true;
}

function carResearchCost(research) {
  return gameCost(research.cost * Math.pow(1.7, game.voidGame.carCompany.completedResearch.length));
}

function carStaffCost(role) {
  return gameCost(role.cost * Math.pow(1.65, game.voidGame.carCompany.staff[role.id]));
}

function carTrainingCost(role) {
  return gameCost(1200000 * Math.pow(1.8, game.voidGame.carCompany.staffTraining[role.id]));
}

function carMarketingCost() {
  return gameCost(2000000 * Math.pow(1.6, game.voidGame.carCompany.dealerLevel));
}

function carDealerExpansionCost() {
  return gameCost(8000000 * Math.pow(1.85, game.voidGame.carCompany.dealerLevel));
}

function simulateCarCompany(elapsedSeconds) {
  const company = game.voidGame.carCompany;
  if (!company.founded) return false;
  const elapsed = Math.min(3600, Math.max(0, Number(elapsedSeconds) || 0));
  let shouldRender = false;
  const model = company.model;
  const startingInventory = model?.inventory || 0;
  let completedUnits = 0;
  let productionCompletedAfter = null;

  if (company.researchProject) {
    const project = company.researchProject;
    project.remainingSeconds = Math.max(0, project.remainingSeconds - elapsed);
    if (project.remainingSeconds === 0) {
      if (!company.completedResearch.includes(project.id)) company.completedResearch.push(project.id);
      company.researchProject = null;
      company.lastEvent = `${CAR_RESEARCH.find((item) => item.id === project.id)?.name || 'Research'} completed.`;
      company.reputation += 1;
      shouldRender = true;
    }
  }

  if (company.production.remainingSeconds > 0) {
    const remainingBeforeTick = company.production.remainingSeconds;
    company.production.remainingSeconds = Math.max(0, company.production.remainingSeconds - elapsed);
    if (company.production.remainingSeconds === 0) {
      completedUnits = company.production.units;
      productionCompletedAfter = Math.min(elapsed, remainingBeforeTick);
      company.lastEvent = `Factory completed ${company.production.units} vehicles for dealer stock.`;
      company.production = { units: 0, remainingSeconds: 0, totalSeconds: 0 };
      shouldRender = true;
    }
  }

  company.marketingSeconds = Math.max(0, company.marketingSeconds - elapsed);
  if (model && elapsed > 0) {
    const salesRate = carSalesRate(model);
    const firstPeriod = productionCompletedAfter ?? elapsed;
    const soldBeforeProduction = Math.min(startingInventory, salesRate * firstPeriod);
    const stockAtProduction = startingInventory - soldBeforeProduction + completedUnits;
    const timeAfterProduction = productionCompletedAfter === null ? 0 : elapsed - productionCompletedAfter;
    const soldAfterProduction = Math.min(stockAtProduction, salesRate * timeAfterProduction);
    const sold = soldBeforeProduction + soldAfterProduction;
    model.inventory = Math.max(0, startingInventory + completedUnits - sold);
    const revenue = sold * carUnitPrice(model);
    company.unitsSold += sold;
    company.treasury += revenue;
    company.lifetimeRevenue += revenue;
    company.reputation += sold * 0.08;
  }
  return shouldRender;
}

function updateCarCompanyLiveUI() {
  const company = game.voidGame.carCompany;
  const researchStatus = document.querySelector('[data-car-research-status]');
  if (researchStatus) {
    researchStatus.textContent = company.researchProject
      ? `${CAR_RESEARCH.find((item) => item.id === company.researchProject.id)?.name || 'Research'} · ${durationLabel(company.researchProject.remainingSeconds * 1000)} remaining`
      : 'No active research project';
  }
  const researchProgress = document.querySelector('[data-car-research-progress]');
  if (researchProgress) {
    researchProgress.style.width = company.researchProject
      ? `${Math.min(100, Math.max(0, 100 * (1 - company.researchProject.remainingSeconds / company.researchProject.totalSeconds)))}%`
      : '0%';
  }
  const productionStatus = document.querySelector('[data-car-production-status]');
  if (productionStatus) {
    productionStatus.textContent = company.production.remainingSeconds > 0
      ? `${company.production.units} vehicles · ${durationLabel(company.production.remainingSeconds * 1000)} remaining`
      : 'Factory idle';
  }
  const productionProgress = document.querySelector('[data-car-production-progress]');
  if (productionProgress) {
    productionProgress.style.width = company.production.totalSeconds > 0
      ? `${Math.min(100, 100 * (1 - company.production.remainingSeconds / company.production.totalSeconds))}%`
      : '0%';
  }
  const inventory = document.querySelector('[data-car-inventory]');
  if (inventory) inventory.textContent = `${Math.floor(company.model?.inventory || 0)} vehicles`;
  const sellStock = document.querySelector('[data-action="sell-car-stock"]');
  if (sellStock) sellStock.disabled = (company.model?.inventory || 0) < 1;
  const treasury = document.querySelector('[data-car-treasury]');
  if (treasury) treasury.textContent = currency(company.treasury);
  const collectTreasury = document.querySelector('[data-action="collect-car-treasury"]');
  if (collectTreasury) collectTreasury.disabled = company.treasury <= 0;
  const revenue = document.querySelector('[data-car-revenue]');
  if (revenue) revenue.textContent = currency(company.lifetimeRevenue);
  const costs = document.querySelector('[data-car-costs]');
  if (costs) costs.textContent = currency(company.lifetimeCosts);
  const profit = document.querySelector('[data-car-profit]');
  if (profit) profit.textContent = currency(company.lifetimeRevenue - company.lifetimeCosts);
  const campaign = document.querySelector('[data-car-campaign]');
  if (campaign) campaign.textContent = company.marketingSeconds > 0
    ? `${durationLabel(company.marketingSeconds * 1000)} remaining`
    : 'No active campaign';
}

let activeVoidTab = 'mining';
let coinChartWindow = 36;
let coinChartOffset = 0;
let bankShopPage = 0;
let mineAnimationTimer;

function formatCoinPrice(price) {
  const value = Number(price);
  if (!Number.isFinite(value) || value <= 0) return '$0.00';
  if (value >= 1000) {
    return `$${formatCompactNumber(value, 2)}`;
  }
  const maximumFractionDigits = value < 0.01 ? 8 : 2;
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits })}`;
}

function formatCoinMoney(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return '$0.00';
  const absolute = Math.abs(value);
  if (absolute >= 1000) return `$${formatCompactNumber(value, 2)}`;
  const maximumFractionDigits = absolute < 0.01 && absolute > 0 ? 8 : 2;
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits })}`;
}

function coinHistoryValue() {
  const coin = game.neptuneGame.memeCoin;
  if (!coin.created) return 0;
  return coin.price;
}

function updateCoinChart() {
  const coin = game.neptuneGame.memeCoin;
  if (!coin.created) return;
  const fullHistory = coin.history.length ? coin.history : [coinHistoryValue()];
  coinChartOffset = Math.min(coinChartOffset, Math.max(0, fullHistory.length - coinChartWindow));
  const end = fullHistory.length - coinChartOffset;
  const history = fullHistory.slice(Math.max(0, end - coinChartWindow), end);
  const displayedPrice = history[history.length - 1] ?? coin.price;
  const previous = history.length > 1
    ? history[history.length - 2]
    : (coinChartOffset && end > 1 ? fullHistory[end - 2] : displayedPrice);
  const min = Math.min(...history);
  const max = Math.max(...history);
  const spread = Math.max(0.0001, max - min, Math.abs(max) * 0.005);
  const yForPrice = (value) => 220 - ((value - min) / spread) * 180;
  const points = history.map((value, index) => {
    const x = history.length === 1 ? 46 : 46 + index / (history.length - 1) * 274;
    const y = yForPrice(value);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const priceMarkers = Array.from({ length: 5 }, (_, index) => {
    const value = max - spread * index / 4;
    const y = yForPrice(value);
    return `<line x1="46" y1="${y.toFixed(1)}" x2="320" y2="${y.toFixed(1)}" stroke="#304039" stroke-width="1"/><text x="2" y="${(y + 3).toFixed(1)}" fill="#9aaa9f" font-size="8">${formatCoinPrice(value)}</text>`;
  }).join('');
  const line = document.querySelector('[data-void-chart-line]');
  const fill = document.querySelector('[data-void-chart-fill]');
  if (line) line.setAttribute('points', points);
  if (fill) fill.setAttribute('points', `46,250 ${points} 320,250`);
  document.querySelector('[data-coin-chart-points]')?.remove();
  const popupGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  popupGroup.setAttribute('data-coin-chart-points', '');
  history.forEach((value, index) => {
    const [x, y] = points.split(' ')[index].split(',');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('r', '3');
    circle.setAttribute('fill', 'transparent');
    circle.dataset.popupValue = formatCoinPrice(value);
    circle.addEventListener('mouseenter', () => showSitePopup(circle.dataset.popupValue, { theme: 'void', duration: 2200 }));
    popupGroup.appendChild(circle);
  });
  document.querySelector('.coin-chart svg')?.appendChild(popupGroup);
  const svg = document.querySelector('.coin-chart svg');
  if (svg) {
    const latest = history[history.length - 1];
    const currentY = yForPrice(latest);
    svg.querySelector('[data-coin-price-markers]')?.remove();
    const markers = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    markers.setAttribute('data-coin-price-markers', '');
    markers.innerHTML = `${priceMarkers}<line x1="46" y1="${currentY.toFixed(1)}" x2="320" y2="${currentY.toFixed(1)}" stroke="#ffcc00" stroke-width="1" stroke-dasharray="4 3"/><circle cx="320" cy="${currentY.toFixed(1)}" r="3" fill="#ffcc00"/>`;
    svg.appendChild(markers);
  }
  const change = previous ? (displayedPrice - previous) / previous * 100 : 0;
  const priceLabel = document.querySelector('[data-void-coin-price]');
  const changeLabel = document.querySelector('[data-void-coin-change]');
  if (priceLabel) priceLabel.textContent = formatCoinPrice(displayedPrice);
  if (changeLabel) {
    changeLabel.textContent = `${change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(2)}% · ${coinChartOffset ? 'historical view' : 'live market'}`;
    changeLabel.style.color = change >= 0 ? '#00ff66' : '#ff444f';
  }
  const range = document.querySelector('[data-coin-chart-range]');
  if (range) range.textContent = `${history.length} updates · ${coinChartOffset ? `${coinChartOffset} back` : 'live edge'}`;
  const left = document.querySelector('[data-coin-chart-action="left"]');
  const right = document.querySelector('[data-coin-chart-action="right"]');
  const zoomIn = document.querySelector('[data-coin-chart-action="zoom-in"]');
  const zoomOut = document.querySelector('[data-coin-chart-action="zoom-out"]');
  if (left) left.disabled = coinChartOffset >= coin.history.length - coinChartWindow;
  if (right) right.disabled = coinChartOffset === 0;
  if (zoomIn) zoomIn.disabled = coinChartWindow <= 6;
  if (zoomOut) zoomOut.disabled = coinChartWindow >= 240;
}

function bankUsageValue() {
  const bank = game.neptuneGame.bankingApp;
  const activeNodes = Object.entries(bank.nodes).slice(0, 4 + bank.capacityLevel);
  const nodeUsage = activeNodes.reduce((total, [, node]) => {
    const type = BANK_NODE_TYPES.find((item) => item.id === node.type);
    if (!type) return total;
    const distance = Math.abs(Number(node.x) - 50) + Math.abs(Number(node.y) - 50);
    const placementBonus = 0.65 + Math.max(0, 1 - distance / 100) * 0.35;
    return total + type.effect * placementBonus;
  }, 0);
  let connectionBonus = 0;
  for (let index = 0; index < activeNodes.length; index += 1) {
    for (let nextIndex = index + 1; nextIndex < activeNodes.length; nextIndex += 1) {
      const first = activeNodes[index][1];
      const second = activeNodes[nextIndex][1];
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      if (distance < 28) connectionBonus += 2;
    }
  }
  return Math.max(0, Math.min(100, Math.round(20 + nodeUsage + connectionBonus + bank.level * 2)));
}

function excavatorCountFor(diamondId) {
  return Number(game.neptuneGame.excavatorsByDiamond[diamondId]) || 0;
}

function excavatorCostFor(diamond) {
  const count = excavatorCountFor(diamond.id);
  const mineralCostFactor = Math.pow(diamond.value / diamonds[0].value, 0.55) * (1 + diamond.tier * 0.12);
  return Math.floor(250 * mineralCostFactor * Math.pow(1.8, count));
}

function miningRateFor(diamond) {
  if (diamond.tier > Math.min(10, game.neptuneGame.drillLevel + 1)) return 0;
  return excavatorCountFor(diamond.id)
    * (0.08 + game.neptuneGame.drillLevel * 0.02)
    * (1 + diamond.tier * 0.12)
    * boost;
}

function totalMiningRate() {
  return diamonds.reduce((total, diamond) => total + miningRateFor(diamond), 0);
}

function bankNodeCapacity() {
  return 4 + game.neptuneGame.bankingApp.capacityLevel;
}

function bankNodeCost(type) {
  const nodeType = BANK_NODE_TYPES.find((item) => item.id === type);
  const owned = Object.values(game.neptuneGame.bankingApp.nodes).filter((node) => node.type === type).length;
  return nodeType ? Math.floor(nodeType.cost * Math.pow(1.8, owned)) : Infinity;
}

function bankCapacityCost() {
  return Math.floor(80000 * Math.pow(1.8, game.neptuneGame.bankingApp.capacityLevel));
}

function updateBankWires() {
  const svg = document.querySelector('.bank-wires');
  if (!svg) return;
  const nodes = Object.values(game.neptuneGame.bankingApp.nodes).slice(0, bankNodeCapacity());
  svg.innerHTML = nodes.slice(1).map((node, index) => {
    const previous = nodes[index];
    return `<line x1="${previous.x}" y1="${previous.y}" x2="${node.x}" y2="${node.y}"/>`;
  }).join('');
}

function memeCoinRate(coin = game.neptuneGame.memeCoin) {
  return coin.created ? (8 + coin.level * 10) * boost * (0.5 + coin.sentiment / 100) : 0;
}

function bankYieldRate(bank = game.neptuneGame.bankingApp) {
  return bank.created ? (12 + bank.level * 15) * boost * (0.25 + bankUsageValue() / 100 * 0.75) : 0;
}

function clampMemePrice(price) {
  return Math.min(1e12, Math.max(0.0001, Number.isFinite(price) ? price : 1e12));
}

function renderVoid() {
  const state = game.voidGame;
  const neptune = game.neptuneGame;
  const interval = voidInterval();
  const elapsed = Math.max(0, Date.now() - state.lastPayout);
  const remaining = Math.max(0, interval - elapsed);
  const intervalCost = gameCost(750000 * Math.pow(1.8, state.intervalLevel));
  const revenueCost = gameCost(900000 * Math.pow(1.8, state.revenueLevel));
  const consoleCost = gameCost(state.consoleCompany.founded ? 5000000 * Math.pow(1.8, state.consoleCompany.level) : 25000000);
  const carCost = gameCost(state.carCompany.founded ? 9000000 * Math.pow(1.8, state.carCompany.level) : 45000000);
  const tierLimit = Math.min(10, neptune.drillLevel + 1);
  const selected = diamonds.find((item) => item.id === neptune.selectedDiamond) || diamonds[0];
  const seamColor = diamondSeamColors[selected.id] || '#75d9ff';
  const selectedExcavators = excavatorCountFor(selected.id);
  const miningRate = miningRateFor(selected);
  const excavatorCost = gameCost(excavatorCostFor(selected));
  const drillCost = gameCost(800 * Math.pow(1.8, neptune.drillLevel));
  const coin = neptune.memeCoin;
  const bank = neptune.bankingApp;
  const coinCost = gameCost(8000 * Math.pow(1.8, coin.level));
  const bankCost = gameCost(12000 * Math.pow(1.8, bank.level));
  const coinRate = memeCoinRate(coin);
  const bankRate = bankYieldRate(bank);
  const activeBankNodes = new Set(Object.keys(bank.nodes).slice(0, bankNodeCapacity()));
  const bankNodeEntries = Object.entries(bank.nodes);
  const activeNodeEntries = bankNodeEntries.filter(([id]) => activeBankNodes.has(id));
  const bankShopStart = bankShopPage * BANK_NODE_PAGE_SIZE;
  const bankShopTypes = BANK_NODE_TYPES.slice(bankShopStart, bankShopStart + BANK_NODE_PAGE_SIZE);
  const bankWires = activeNodeEntries.slice(1).map(([, node], index) => {
    const previous = activeNodeEntries[index][1];
    return `<line x1="${previous.x}" y1="${previous.y}" x2="${node.x}" y2="${node.y}"/>`;
  }).join('');
  const gameProject = state.consoleCompany.project;
  const gameProjectGenre = CONSOLE_GAME_GENRES.find((entry) => entry.id === gameProject?.genre);
  const consoleStatus = gameProject
    ? 'CONCEPT IN PRODUCTION'
    : state.consoleCompany.launches
    ? 'STUDIO ONLINE · BETWEEN RELEASES'
    : 'STUDIO READY · FIRST GREENLIGHT AWAITS';
  const gameDesignCost = gameCost(250000 * Math.pow(1.75, state.consoleCompany.launches));
  const gameReleaseCost = gameCost(400000 * Math.pow(1.8, state.consoleCompany.launches));
  const consolePipeline = gameProject
    ? `<p class="product-brief">In development: <strong>${gameProjectGenre?.name || 'Untitled game'}</strong> · concept quality ${gameProject.quality}/100.</p><div class="company-meter" role="img" aria-label="Concept quality ${gameProject.quality} percent"><span style="width:${gameProject.quality}%"></span></div><button class="action" data-action="ship-console-game" ${game.susPoints < gameReleaseCost ? 'disabled' : ''}>Release to market · ${currency(gameReleaseCost)}</button>`
    : `<label class="eyebrow" for="console-game-genre">Choose a game concept</label><select class="select" id="console-game-genre">${CONSOLE_GAME_GENRES.map((genre) => `<option value="${genre.id}">${genre.name}</option>`).join('')}</select><button class="action" data-action="design-console-game" ${game.susPoints < gameDesignCost ? 'disabled' : ''}>Greenlight concept · ${currency(gameDesignCost)}</button>`;
  const carModel = state.carCompany.model;
  const carModelType = CAR_MODEL_TYPES.find((entry) => entry.id === carModel?.type);
  const carStatus = carModel?.inventory > 0
    ? 'DEALER STOCK READY'
    : carModel
    ? 'PROTOTYPE IN TESTING'
    : state.carCompany.modelsBuilt
    ? 'ASSEMBLY LINE READY'
    : 'DESIGN BAY READY · FIRST MODEL AWAITS';
  const carDesignCost = gameCost(1000000 * Math.pow(1.8, state.carCompany.modelsBuilt));
  const carCompany = state.carCompany;
  const carPaint = CAR_PAINTS.find((item) => item.id === carModel?.paint) || CAR_PAINTS[0];
  const carEngine = CAR_ENGINE_TYPES.find((item) => item.id === carModel?.engine) || CAR_ENGINE_TYPES[0];
  const carDisplacement = CAR_DISPLACEMENTS.find((item) => item.value === Number(carModel?.displacement)) || CAR_DISPLACEMENTS[1];
  const carInduction = CAR_INDUCTION_TYPES.find((item) => item.id === carModel?.induction) || CAR_INDUCTION_TYPES[0];
  const carAero = CAR_AERO_PACKAGES.find((item) => item.id === carModel?.aero) || CAR_AERO_PACKAGES[0];
  const batchSize = carFactoryBatchSize();
  const batchCost = gameCost(batchSize * 350000);
  const staffLimit = 4 + carCompany.level * 2;
  const staffCount = carStaffCount();
  const carEditor = `
    <div class="car-spec-grid">
      <label>Vehicle segment<select class="select" id="car-model-type">${CAR_MODEL_TYPES.map((type) => `<option value="${type.id}" ${type.id === (carModel?.type || 'rally') ? 'selected' : ''}>${type.name}</option>`).join('')}</select></label>
      <label>Powertrain<select class="select" id="car-engine-type">${CAR_ENGINE_TYPES.map((engine) => {
        const locked = engine.research && !hasCarResearch(engine.research);
        return `<option value="${engine.id}" ${engine.id === (carModel?.engine || 'inline4') ? 'selected' : ''} ${locked ? 'disabled' : ''}>${engine.name}${locked ? ' · R&D locked' : ''}</option>`;
      }).join('')}</select></label>
      <label>Displacement<select class="select" id="car-displacement">${CAR_DISPLACEMENTS.map((item) => `<option value="${item.value}" ${item.value === Number(carModel?.displacement || 2) ? 'selected' : ''}>${item.value.toFixed(1)} L</option>`).join('')}</select></label>
      <label>Induction<select class="select" id="car-induction">${CAR_INDUCTION_TYPES.map((item) => {
        const locked = item.research && !hasCarResearch(item.research);
        return `<option value="${item.id}" ${item.id === (carModel?.induction || 'natural') ? 'selected' : ''} ${locked ? 'disabled' : ''}>${item.name}${locked ? ' · R&D locked' : ''}</option>`;
      }).join('')}</select></label>
      <label>Paint finish<select class="select" id="car-paint">${CAR_PAINTS.map((paint) => `<option value="${paint.id}" ${paint.id === (carModel?.paint || 'crimson') ? 'selected' : ''}>${paint.name}</option>`).join('')}</select></label>
      <label>Aerodynamics<select class="select" id="car-aero">${CAR_AERO_PACKAGES.map((aero) => {
        const locked = aero.research && !hasCarResearch(aero.research);
        return `<option value="${aero.id}" ${aero.id === (carModel?.aero || 'stock') ? 'selected' : ''} ${locked ? 'disabled' : ''}>${aero.name}${locked ? ' · R&D locked' : ''}</option>`;
      }).join('')}</select></label>
    </div>
    <p>Design cost: ${currency(carDesignCost)}. Powertrain, turbocharging and aero options require their matching research first.</p>
    <button class="action" data-action="design-car-model" ${carModel?.inventory > 0 || game.susPoints < carDesignCost ? 'disabled' : ''}>${carModel ? 'Develop next model' : 'Design prototype'} · ${currency(carDesignCost)}</button>`;
  const carPipeline = carModel
    ? `<p class="product-brief">Model: <strong>${carModelType?.name || 'Prototype'}</strong> · ${carEngine.name} ${carDisplacement.value.toFixed(1)} L · ${carInduction.name} · ${carPaint.name} · ${carAero.name} · performance ${Math.round(carModelPerformance(carModel))} · quality ${carModel.quality}/100 · <span data-car-inventory>${Math.floor(carModel.inventory)} vehicles</span>.</p><div class="company-meter" role="img" aria-label="Prototype quality ${carModel.quality} percent"><span style="width:${carModel.quality}%"></span></div><div class="car-bay ${carCompany.recallPending ? 'recall-alert' : ''}" style="--car-paint:${carPaint.color}"><div class="car-silhouette"></div><span class="car-bay-label">${carAero.name.toUpperCase()} · ${carEngine.name.toUpperCase()}</span></div><div class="car-factory-status"><span>Production: <strong data-car-production-status>${carCompany.production.remainingSeconds > 0 ? `${carCompany.production.units} vehicles · ${durationLabel(carCompany.production.remainingSeconds * 1000)} remaining` : 'Factory idle'}</strong></span><div class="company-meter"><span data-car-production-progress style="width:${carCompany.production.totalSeconds > 0 ? Math.min(100, 100 * (1 - carCompany.production.remainingSeconds / carCompany.production.totalSeconds)) : 0}%"></span></div></div><div class="button-row"><button class="action" data-action="test-car-model" ${game.susPoints < gameCost(500000) || carModel.quality >= 100 ? 'disabled' : ''}>Road-test · ${currency(gameCost(500000))}</button><button class="action" data-action="run-car-race" ${game.susPoints < gameCost(250000) ? 'disabled' : ''}>Enter race · ${currency(gameCost(250000))}</button><button class="action" data-action="build-car-batch" ${carCompany.production.remainingSeconds > 0 || game.susPoints < batchCost ? 'disabled' : ''}>Start factory run · ${batchSize} vehicles · ${currency(batchCost)}</button><button class="action secondary" data-action="sell-car-stock" ${carModel.inventory < 1 ? 'disabled' : ''}>Sell remaining stock</button></div>${carCompany.recallPending ? `<div class="car-alert"><strong>Quality alert · recall recommended</strong><p>Repair the latest production issue to restore customer confidence.</p><button class="action secondary" data-action="run-car-recall" ${game.susPoints < gameCost(1500000) ? 'disabled' : ''}>Run safety recall · ${currency(gameCost(1500000))}</button></div>` : ''}`
    : `<p class="product-brief">No vehicle is in the design bay yet. Configure its segment, engine, displacement, induction, finish and aero package below.</p>`;
  const researchRows = CAR_RESEARCH.map((research) => {
    const completed = hasCarResearch(research.id);
    const locked = !carResearchUnlocked(research);
    const active = carCompany.researchProject?.id === research.id;
    const researching = Boolean(carCompany.researchProject);
    const cost = carResearchCost(research);
    const disabled = completed || locked || researching || game.susPoints < cost;
    const label = completed ? 'Complete' : active ? 'In progress' : locked ? 'Prerequisite needed' : researching ? 'Lab busy' : `Research · ${currency(cost)}`;
    return `<article class="car-list-row"><div><strong>${research.name}</strong><small>${research.detail} · ${durationLabel(carResearchDuration(research) * 1000)}</small></div><button class="action secondary" data-action="start-car-research" data-id="${research.id}" ${disabled ? 'disabled' : ''}>${label}</button></article>`;
  }).join('');
  const staffRows = CAR_STAFF_ROLES.map((role) => {
    const cost = carStaffCost(role);
    const trainingCost = carTrainingCost(role);
    return `<article class="car-list-row"><div><strong>${role.name} · ${carCompany.staff[role.id]}</strong><small>${role.detail} Skill ${carCompany.staffTraining[role.id]} / 5</small></div><div class="car-role-actions"><button class="action secondary" data-action="hire-car-staff" data-id="${role.id}" ${staffCount >= staffLimit || game.susPoints < cost ? 'disabled' : ''}>Hire · ${currency(cost)}</button><button class="action secondary" data-action="train-car-staff" data-id="${role.id}" ${!carCompany.staff[role.id] || carCompany.staffTraining[role.id] >= 5 || game.susPoints < trainingCost ? 'disabled' : ''}>Train · ${currency(trainingCost)}</button></div></article>`;
  }).join('');
  const marketingCost = carMarketingCost();
  const dealerCost = carDealerExpansionCost();
  const diamondOptions = diamonds.filter((item) => item.tier <= tierLimit).map((item) => `<option value="${item.id}" ${item.id === selected.id ? 'selected' : ''}>${item.name} · ${item.family}</option>`).join('');
  const diamondRows = diamonds.map((item) => {
    const stock = Number(neptune.diamondStock[item.id]) || 0;
    const minerCount = excavatorCountFor(item.id);
    const itemMiningRate = miningRateFor(item);
    const available = item.tier <= tierLimit;
    const mineDetails = `${item.family} · ${currency(item.value)} / gem · Stock <span data-void-diamond-stock="${item.id}">${stock.toFixed(1)}</span> · Drills <span data-void-miners="${item.id}">${minerCount}</span> · <span data-void-mining-rate="${item.id}">${itemMiningRate.toFixed(2)} / sec</span>`;
    return `<article class="list-item"><div><h3>${available ? item.name : 'Uncharted seam'}</h3><p>${available ? mineDetails : `Drill rank ${item.tier} required · ${mineDetails}`}</p></div><button class="action secondary" data-action="sell-diamond" data-id="${item.id}" data-void-sell="${item.id}" ${!available || stock < 1 ? 'disabled' : ''}>Sell ${Math.floor(stock)}</button></article>`;
  }).join('');
  const output = voidPayout() / (interval / 1000) + totalMiningRate() + coinRate + bankRate;
  updateHeader(output, 'combined output / sec');
  planetContent.innerHTML = `
    <nav class="void-tabs" role="tablist" aria-label="Void industries">
      <button role="tab" aria-selected="${activeVoidTab === 'mining'}" data-void-tab="mining">💎 Mining</button>
      <button role="tab" aria-selected="${activeVoidTab === 'treasury'}" data-void-tab="treasury">⏱️ Treasury</button>
      <button role="tab" aria-selected="${activeVoidTab === 'coin'}" data-void-tab="coin">🪙 Meme Coin</button>
      <button role="tab" aria-selected="${activeVoidTab === 'bank'}" data-void-tab="bank">🏦 Banking</button>
      <button role="tab" id="void-console-tab" aria-controls="void-console-panel" aria-selected="${activeVoidTab === 'console'}" data-void-tab="console">🎮 NullByte Systems</button>
      <button role="tab" id="void-motors-tab" aria-controls="void-motors-panel" aria-selected="${activeVoidTab === 'motors'}" data-void-tab="motors">🚘 Eventide Motors</button>
    </nav>
    <section class="void-tab-panel" role="tabpanel" data-void-panel="mining" ${activeVoidTab === 'mining' ? '' : 'hidden'}>
      <div class="panel mining-workshop">
        <div class="section-heading"><h2>Deep-shaft diamond mine</h2><span>DRILL RANK ${neptune.drillLevel}</span></div>
        <div class="mine-scene ${selectedExcavators ? 'has-excavators' : ''}" style="--seam-color:${seamColor};--ore-load:${Math.min(1, 0.2 + (Number(neptune.diamondStock[selected.id]) || 0) / 100).toFixed(2)}" data-mine-scene>
          <svg class="mine-world" viewBox="0 0 600 760" role="img" aria-labelledby="mine-title mine-description" preserveAspectRatio="none">
            <title id="mine-title">Live view inside the diamond mine</title>
            <desc id="mine-description">${selected.name} seam at ${neptune.drillLevel * 250 + 400} meters. ${selectedExcavators} dedicated excavators are operating.</desc>
            <defs>
              <linearGradient id="mine-rock" x1="0" y1="0" x2="0.8" y2="1"><stop stop-color="#605346"/><stop offset=".48" stop-color="#292824"/><stop offset="1" stop-color="#141516"/></linearGradient>
              <radialGradient id="mine-depth"><stop stop-color="#181817"/><stop offset=".68" stop-color="#090b0d"/><stop offset="1" stop-color="#020304"/></radialGradient>
              <linearGradient id="mine-lamp"><stop stop-color="#fff5c3"/><stop offset=".4" stop-color="#ffc35b"/><stop offset="1" stop-color="#df7135"/></linearGradient>
              <filter id="mine-glow"><feGaussianBlur stdDeviation="7" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <g transform="scale(0.6, 1.46)">
            <rect width="1000" height="520" fill="url(#mine-rock)"/>
            <path d="M0 0H1000V100L900 135 820 115 710 158 635 125 545 157 470 126 365 155 280 112 180 147 90 112 0 148Z" fill="#17191a"/>
            <path d="M0 520V390L90 345 160 382 235 330 310 376 390 323 470 359 540 315 625 362 700 326 790 380 870 334 1000 391V520Z" fill="#161718"/>
            <path d="M0 88 168 124 259 102 334 169 256 216 185 192 99 245 0 212ZM1000 75 858 123 788 104 708 163 766 216 850 184 924 237 1000 205Z" fill="#292827"/>
            <path d="M0 520V450L130 400 230 440 350 392 460 448 580 399 700 441 820 392 1000 454V520Z" fill="#302b25"/>
            <path d="M0 0H1000V520H0Z" fill="url(#mine-depth)" opacity=".37"/>
            <path d="M70 475 430 290H570L930 475" fill="none" stroke="#111314" stroke-width="58"/>
            <path d="M70 475 430 290M930 475 570 290" fill="none" stroke="#a49b88" stroke-width="8"/>
            <g class="mine-sleepers" stroke="#715e48" stroke-width="9">
              <path d="m105 462 23 22M165 431l24 26M225 400l26 27M285 369l27 27M345 338l28 28M405 307l30 28M595 307l-30 28M655 338l-28 28M715 369l-27 27M775 400l-26 27M835 431l-24 26M895 462l-23 22"/>
            </g>
            <g class="mine-timber" fill="none" stroke="#8b6947" stroke-width="15">
              <path d="M220 420V150Q500-65 780 150V420"/>
              <path d="M310 372V166Q500 20 690 166V372"/>
              <path d="M395 328V181Q500 95 605 181V328"/>
            </g>
            <g class="mine-timber-grain" fill="none" stroke="#c19764" stroke-width="2" opacity=".55">
              <path d="M224 220v67m-5 80v38m84-184v54m-4 86v20m94-135v43m211-43v43m94-25v54m-4 86v20m86-184v54m-5 86v38"/>
              <path d="M250 150q25-20 50-30m84-25q20-10 38-15m216 15q18 5 38 15m84 25q25 10 50 30"/>
            </g>
            <g class="mine-lanterns">
              <path d="M318 152v24m364-24v24" stroke="#8f7752" stroke-width="5"/>
              <path d="M305 174h26v34h-26zM669 174h26v34h-26z" fill="#30251b" stroke="#d1a96b" stroke-width="3"/>
              <path d="M310 180h16v21h-16zM674 180h16v21h-16z" fill="url(#mine-lamp)" filter="url(#mine-glow)"/>
              <ellipse cx="318" cy="213" rx="60" ry="40" fill="#ffb951" opacity=".09"/>
              <ellipse cx="682" cy="213" rx="60" ry="40" fill="#ffb951" opacity=".09"/>
            </g>
            <g class="mine-vein">
              <path d="m734 260 40-48 18 26 34-57 29 40 29-20 40 65-42 25-42-10-44 24-37-22Z" fill="#111416" stroke="#52483f" stroke-width="8"/>
              <path d="m759 252 17-28 12 20 27-43 21 28 20-12 21 39-35 15-28-9-28 17Z" fill="var(--seam-color)" opacity=".25" filter="url(#mine-glow)"/>
              <g class="mine-crystals" fill="var(--seam-color)" stroke="#effdff" stroke-width="2" filter="url(#mine-glow)">
                <path d="m771 253 13-38 15 37-14 15zM807 237l19-58 17 61-19 18zM842 248l15-34 18 39-16 13zM876 251l14-42 18 43-16 14z"/>
              </g>
              <g class="mine-chip-sparks" fill="var(--seam-color)">
                <circle cx="822" cy="266" r="4"/><circle cx="856" cy="275" r="3"/><circle cx="794" cy="278" r="3"/>
              </g>
            </g>
            <g class="mine-drill-rig" transform="translate(470 322)">
              <path d="M0 89h156l-20 48H17z" fill="#242b2b" stroke="#111" stroke-width="8"/>
              <path d="M22 83V30h95l28 53z" fill="#d08a36" stroke="#211d18" stroke-width="7"/>
              <path d="M41 42h40v29H41z" fill="#263e47" stroke="#ebbd71" stroke-width="4"/>
              <path d="M104 32 139-22l26 17-36 56z" fill="#c47b31" stroke="#302315" stroke-width="7"/>
              <path class="mine-drill-arm" d="m151-7 58-48 13 14-50 56" fill="none" stroke="#e0aa53" stroke-width="13"/>
              <path d="m211-51 45-18 2 14-38 26" fill="#c4b7a3" stroke="#302a25" stroke-width="6"/>
              <circle cx="45" cy="139" r="19" fill="#111" stroke="#9c896b" stroke-width="7"/>
              <circle cx="119" cy="139" r="19" fill="#111" stroke="#9c896b" stroke-width="7"/>
              <path d="M22 80h128" stroke="#ffce6b" stroke-width="5"/>
              <circle cx="260" cy="-49" r="9" fill="#ffe997" filter="url(#mine-glow)"/>
            </g>
            <g class="mine-cart" transform="translate(128 390)">
              <path d="M0 0h110l-12 60H20z" fill="#493b2d" stroke="#a18b6e" stroke-width="6"/>
              <path d="m16 0 15-30 16 28 15-37 18 39 15-27 17 28z" fill="var(--seam-color)" opacity="var(--ore-load, .65)"/>
              <circle cx="28" cy="67" r="12" fill="#141414" stroke="#bbb09b" stroke-width="5"/>
              <circle cx="88" cy="67" r="12" fill="#141414" stroke="#bbb09b" stroke-width="5"/>
            </g>
            <g fill="#c2b9a7" opacity=".6">
              <circle class="mine-dust dust-one" cx="460" cy="250" r="3"/><circle class="mine-dust dust-two" cx="526" cy="205" r="2"/><circle class="mine-dust dust-three" cx="580" cy="255" r="3"/>
            </g>
            <rect class="mine-hit-flash" width="1000" height="520" fill="var(--seam-color)" opacity="0"/>
            </g>
          </svg>
          <div class="mine-readout">
            <div><small>ACTIVE SEAM</small><strong data-mine-seam>${selected.name}</strong></div>
            <div><small>DEPTH</small><strong data-mine-depth>${neptune.drillLevel * 250 + 400} m</strong></div>
            <div><small>VALUE / GEM</small><strong data-mine-value>${currency(selected.value)}</strong></div>
            <div><small>ORE IN CART</small><strong><span data-mine-stock>${(Number(neptune.diamondStock[selected.id]) || 0).toFixed(1)}</span></strong></div>
          </div>
          <button class="action mine-button" data-action="manual-mine">⛏ Drill seam · collect sample</button>
          <p class="mine-live-status" data-mine-status aria-live="polite">${selectedExcavators ? `${selectedExcavators} ${selected.name} drill${selectedExcavators === 1 ? '' : 's'} running · ${miningRate.toFixed(2)} gems/sec` : `No ${selected.name} drill assigned to this seam`}</p>
        </div>
        <div class="mine-control-deck">
          <div class="mine-control-primary"><label for="diamond-select" class="eyebrow">Target vein · hire drills for this mineral</label><select class="select" id="diamond-select">${diamondOptions}</select></div>
          <div class="mine-control-stats"><span>Dedicated ${selected.name} drills <strong data-mine-excavators>${selectedExcavators}</strong></span><span>Selected seam rate <strong data-void-selected-rate>${selected.name} · ${miningRate.toFixed(2)} gems / sec</strong></span></div>
          <div class="button-row"><button class="action" data-action="buy-excavator" ${game.susPoints < excavatorCost ? 'disabled' : ''}>Hire ${selected.name} drill · ${currency(excavatorCost)}</button><button class="action secondary" data-action="upgrade-drill" ${game.susPoints < drillCost ? 'disabled' : ''}>Upgrade mine rank · ${currency(drillCost)}</button></div>
        </div>
        <div class="section-heading"><h2>Seam inventory</h2><span>SELL FOR SUS</span></div>
        <div class="list">${diamondRows}</div>
      </div>
    </section>
    <section class="void-tab-panel" role="tabpanel" data-void-panel="treasury" ${activeVoidTab === 'treasury' ? '' : 'hidden'}>
      <div class="panel">
        <div class="section-heading"><h2>Automatic treasury</h2><span data-void-cycle>CYCLE ${state.cycles + 1}</span></div>
        <p class="big-number"><span data-void-payout>${currency(voidPayout())}</span><em style="font-size:12px;color:var(--muted)"> / payout</em></p>
        <div class="track"><div class="fill" data-void-progress style="width:${Math.min(100, elapsed / interval * 100)}%"></div></div>
        <div class="stat-row"><span>Next payment</span><strong data-void-remaining>${durationLabel(remaining)}</strong></div>
        <div class="stat-row"><span>Cycle growth</span><strong>+30% each payout</strong></div>
        <div class="stat-row"><span>Revenue boost rank ${state.revenueLevel}</span><strong>+${state.revenueLevel * 40}% production</strong></div>
        <div class="button-row"><button class="action" data-action="upgrade-revenue" ${game.susPoints < revenueCost ? 'disabled' : ''}>Upgrade revenue · ${currency(revenueCost)}</button><button class="action secondary" data-action="upgrade-interval" ${interval <= 150000 || game.susPoints < intervalCost ? 'disabled' : ''}>Shorten cycle · ${currency(intervalCost)}</button></div>
        <p>Cycle length: ${durationLabel(interval)} · minimum 2m 30s. Each completed cycle grows the next payout by 30%.</p>
      </div>
    </section>
    <section class="void-tab-panel" role="tabpanel" data-void-panel="coin" ${activeVoidTab === 'coin' ? '' : 'hidden'}>
      <div class="panel coin-terminal">
        <div class="section-heading"><h2>VOID · MEME MARKET</h2><span data-void-market-status>${coin.created ? 'MARKET OPEN' : 'NOT LAUNCHED'}</span></div>
        ${coin.created ? `
<div class="coin-topline"><div><span class="eyebrow">$VOID / SUS</span><div class="coin-price" data-void-coin-price>$0.00</div></div><div class="coin-change" data-void-coin-change>-- · live market</div></div>
          <div class="market-tape"><div><small>TREASURY</small><strong data-void-coin-treasury>${formatCoinMoney(coin.treasury)}</strong></div><div><small>HYPE RANK</small><strong>${coin.level}</strong></div><div><small>COMMUNITY</small><strong data-coin-holders>${Math.floor(coin.holders).toLocaleString()} holders</strong></div><div><small>SENTIMENT / LIQUIDITY</small><strong data-coin-market-health>${Math.round(coin.sentiment)}% · ${formatCoinMoney(coin.liquidity)}</strong></div><div><small>MARKET CAP</small><strong data-coin-market-cap>${formatCoinMoney(coin.price * coin.supply)}</strong></div><div><small>PER SECOND</small><strong>${formatCoinMoney(coinRate)}</strong></div><div><small>YOUR $VOID</small><strong data-coin-holdings>${Number(coin.owned).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} tokens</strong></div></div>
          <p class="market-catalyst">Latest catalyst: <strong data-coin-catalyst>${coin.lastEvent}</strong></p>
          <p>Viral posts, exchange listings, and community sentiment move the market. Trading is optional; treasury income is always collected in full.</p>
          <div class="coin-order"><label for="coin-order-quantity">Token quantity</label><input id="coin-order-quantity" type="number" min="0.01" max="1000000000" step="0.01" value="10"><span>Estimated value: <strong data-coin-order-estimate>${formatCoinMoney(coin.price * 10)}</strong></span><div class="button-row"><button class="action" data-action="buy-meme-stock">Buy $VOID</button><button class="action secondary" data-action="sell-meme-stock" ${coin.owned < 0.01 ? 'disabled' : ''}>Sell $VOID</button></div><p class="trade-message ${coin.tradeMessageType}" data-coin-trade-message role="status" aria-live="polite">${coin.tradeMessage}</p></div>
          <div class="coin-chart-tools" aria-label="Meme coin chart navigation"><span data-coin-chart-range>36 updates · live edge</span><div><button type="button" data-coin-chart-action="left" aria-label="Scroll chart left">←</button><button type="button" data-coin-chart-action="zoom-out" aria-label="Zoom out">−</button><button type="button" data-coin-chart-action="zoom-in" aria-label="Zoom in">+</button><button type="button" data-coin-chart-action="right" aria-label="Scroll chart right">→</button></div></div>
          <div class="coin-chart" aria-label="Live meme coin price chart"><svg viewBox="0 0 320 250" preserveAspectRatio="none"><defs><linearGradient id="coinGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00ff66"/><stop offset="1" stop-color="#00ff66" stop-opacity="0"/></linearGradient></defs><polygon class="chart-fill" data-void-chart-fill points="0,250 320,250 320,250"></polygon><polyline data-void-chart-line points="0,250 320,250"></polyline></svg><span class="coin-axis">MARKET UPDATES</span></div>
          <p class="rug-warning">Treasury yield belongs to your company; collect it any time without a penalty.</p>
          <div class="button-row"><button class="action" data-action="upgrade-coin" ${game.susPoints < coinCost ? 'disabled' : ''}>Fund hype · ${currency(coinCost)}</button><button class="action secondary" data-action="collect-coin" ${coin.treasury <= 0 ? 'disabled' : ''}>Collect full treasury</button></div>` : `<p>Launch an independent token treasury. The market terminal activates after launch.</p><button class="action" data-action="create-coin" ${game.susPoints < gameCost(15000) ? 'disabled' : ''}>Launch coin · ${currency(gameCost(15000))}</button>`}
      </div>
    </section>
    <section class="void-tab-panel" role="tabpanel" data-void-panel="bank" ${activeVoidTab === 'bank' ? '' : 'hidden'}>
      <div class="panel bank-workbench">
        <div class="section-heading"><h2>VANTA Banking OS</h2><span>${bank.created ? 'APP LIVE' : 'NOT DEPLOYED'}</span></div>
        ${bank.created ? `          <div class="bank-console">
            <div class="bank-console-heading"><div><span class="bank-live-dot"></span><span>VANTA CLEARING NETWORK</span></div><small>VOID MAINNET · LIVE</small></div>
            <div class="bank-dashboard"><div class="usage-ring" style="--usage:${bankUsageValue()}%"><div><strong data-void-bank-usage>${bankUsageValue()}%</strong><small>ADOPTION</small></div></div><div><div class="stat-row"><span>Deposits on hand</span><strong data-void-bank-treasury>${currency(bank.treasury)}</strong></div><div class="stat-row"><span>Live yield · rank ${bank.level}</span><strong data-void-bank-rate>${currency(bankRate)} / sec</strong></div><div class="stat-row"><span>Active circuits</span><strong>${activeNodeEntries.length} / ${bankNodeCapacity()}</strong></div></div></div>
          </div>
          <div class="bank-network-heading"><strong>Service network</strong><span>Drag modules to tune adoption · nearby nodes reinforce each other</span></div>
          <div class="bank-node-map" data-bank-map>
            <div class="bank-core" aria-hidden="true"><span>V</span><small>CORE</small></div>
            <svg class="bank-wires" viewBox="0 0 100 100" preserveAspectRatio="none">${bankWires}</svg>
            ${activeNodeEntries.map(([id, node]) => {
              const active = activeBankNodes.has(id);
              const nodeType = BANK_NODE_TYPES.find((item) => item.id === node.type);
              return `<button class="bank-node ${active ? '' : 'standby'}" data-bank-node="${id}" style="left:${node.x}%;top:${node.y}%" aria-label="${nodeType?.name || 'Bank node'} ${active ? 'active' : 'on standby'}"><strong>${nodeType?.name || BANK_NODE_LABELS['wallet-1']}</strong><small>+${nodeType?.effect || 0}% adoption · drag to place</small></button>`;
            }).join('')}
          </div>
          <div class="section-heading"><h3>Node hardware shop</h3><span>${activeNodeEntries.length} ACTIVE / ${bankNodeCapacity()} CAPACITY · ${Math.max(0, bankNodeEntries.length - activeNodeEntries.length)} IN STORAGE</span></div>
          <div class="bank-item-shop">${bankShopTypes.map((nodeType) => {
            const owned = Object.values(bank.nodes).filter((node) => node.type === nodeType.id).length;
            const cost = gameCost(bankNodeCost(nodeType.id));
            return `<article class="bank-shop-item"><div><strong>${nodeType.name} · ${owned} installed</strong><small>${nodeType.detail} +${nodeType.effect}% usage before positioning.</small></div><button class="action secondary" data-action="buy-bank-node" data-id="${nodeType.id}" ${game.susPoints < cost ? 'disabled' : ''}>Buy node · ${currency(cost)}</button></article>`;
          }).join('')}</div>
          <div class="button-row bank-shop-pages"><button class="action secondary" data-bank-shop-page="previous" ${bankShopPage === 0 ? 'disabled' : ''}>Previous nodes</button><span>Showing ${bankShopStart + 1}–${Math.min(bankShopStart + BANK_NODE_PAGE_SIZE, BANK_NODE_TYPES.length)} of ${BANK_NODE_TYPES.length} unique nodes</span><button class="action secondary" data-bank-shop-page="next" ${bankShopStart + BANK_NODE_PAGE_SIZE >= BANK_NODE_TYPES.length ? 'disabled' : ''}>More nodes</button></div>
          <div class="button-row"><button class="action secondary" data-action="upgrade-bank-capacity" ${bankNodeCapacity() >= 12 || game.susPoints < gameCost(bankCapacityCost()) ? 'disabled' : ''}>Expand node capacity · ${currency(gameCost(bankCapacityCost()))}</button><button class="action" data-action="upgrade-bank" ${game.susPoints < bankCost ? 'disabled' : ''}>Upgrade yield · ${currency(bankCost)}</button><button class="action secondary" data-action="collect-bank">Collect deposits</button></div>` : `<div class="bank-launch"><div class="bank-launch-mark" aria-hidden="true">V</div><div><span class="eyebrow">YOUR VOID FINANCIAL INFRASTRUCTURE</span><h3>Open the clearing house</h3><p>Deploy VANTA to bring deposits, customer adoption, and a configurable service network online.</p><div class="bank-launch-steps"><span>01 · DEPLOY APP</span><span>02 · INSTALL NODES</span><span>03 · GROW ADOPTION</span></div></div></div><button class="action" data-action="create-bank" ${game.susPoints < gameCost(25000) ? 'disabled' : ''}>Deploy VANTA · ${currency(gameCost(25000))}</button>`}
      </div>
    </section>
    <section class="void-tab-panel" id="void-console-panel" role="tabpanel" aria-labelledby="void-console-tab" data-void-panel="console" ${activeVoidTab === 'console' ? '' : 'hidden'}>
      <div class="panel console-workspace">
          <div class="section-heading"><h2>🎮 NullByte Systems</h2><span>${state.consoleCompany.founded ? `LINE RANK ${state.consoleCompany.level}` : 'NOT FOUNDED'}</span></div>
          ${state.consoleCompany.founded ? `<div class="company-live-status"><span class="company-live-led"></span>${consoleStatus}<span class="company-live-tag">NB / STUDIO 01</span></div><div class="console-rig"><div class="console-chip"></div><div class="console-rig-screen"></div><div class="console-chip"></div></div>
            <div class="company-metrics"><div><small>HARDWARE DPS</small><strong>${state.consoleCompany.features.hardware * 18 + 30}%</strong></div><div><small>EXCLUSIVE STUDIOS</small><strong>${state.consoleCompany.features.studio}</strong></div><div><small>FAN REPUTATION</small><strong>${state.consoleCompany.reputation}</strong></div></div>
            <p class="company-log">${state.consoleCompany.lastEvent || 'Your first release is waiting for a greenlight.'}</p>
            <div class="product-pipeline"><strong>Game studio · ${state.consoleCompany.launches} releases</strong><p>Choose a genre, greenlight a prototype, then pay the launch campaign and sell into the market. Hardware, studio and network upgrades improve quality and reach.</p>${consolePipeline}</div>
            <div class="feature-list">
                <div class="feature-row"><div><strong>VoidRay Hardware</strong><small>Rank ${state.consoleCompany.features.hardware}</small></div><button class="action" data-action="upgrade-console-hardware" ${game.susPoints < gameCost(6000000 * Math.pow(1.8, state.consoleCompany.features.hardware)) ? 'disabled' : ''}>Upgrade · ${currency(gameCost(6000000 * Math.pow(1.8, state.consoleCompany.features.hardware)))}</button></div>
                      <div class="feature-row"><div><strong>Launch Studios</strong><small>Rank ${state.consoleCompany.features.studio}</small></div><button class="action" data-action="upgrade-console-studio" ${game.susPoints < gameCost(9000000 * Math.pow(1.82, state.consoleCompany.features.studio)) ? 'disabled' : ''}>Fund · ${currency(gameCost(9000000 * Math.pow(1.82, state.consoleCompany.features.studio)))}</button></div>
                      <div class="feature-row"><div><strong>Online Ecosystem</strong><small>Rank ${state.consoleCompany.features.ecosystem}</small></div><button class="action" data-action="upgrade-console-ecosystem" ${game.susPoints < gameCost(12000000 * Math.pow(1.85, state.consoleCompany.features.ecosystem)) ? 'disabled' : ''}>Expand · ${currency(gameCost(12000000 * Math.pow(1.85, state.consoleCompany.features.ecosystem)))}</button></div>
            </div>
            <div class="button-row"><button class="action" data-action="upgrade-console" ${game.susPoints < consoleCost ? 'disabled' : ''}>Expand console line · ${currency(consoleCost)}</button></div>` : `<div class="company-live-status offline"><span class="company-live-led"></span>FACILITY NOT FOUNDED<span class="company-live-tag">NB / STUDIO 01</span></div><div class="console-rig offline"><div class="console-chip"></div><div class="console-rig-screen"></div><div class="console-chip"></div></div><p>Build Void-native hardware, fund first-party studios, and launch a connected game ecosystem.</p><button class="action" data-action="found-console" ${game.susPoints < consoleCost ? 'disabled' : ''}>Open NullByte Systems · ${currency(consoleCost)}</button>`}
      </div>
    </section>
    <section class="void-tab-panel" id="void-motors-panel" role="tabpanel" aria-labelledby="void-motors-tab" data-void-panel="motors" ${activeVoidTab === 'motors' ? '' : 'hidden'}>
      <div class="panel car-workspace">
          <div class="section-heading"><h2>🚘 Eventide Motors</h2><span>${state.carCompany.founded ? `LINE RANK ${state.carCompany.level}` : 'NOT FOUNDED'}</span></div>
          ${state.carCompany.founded ? `<div class="company-live-status"><span class="company-live-led"></span>${carStatus}<span class="company-live-tag">EV / BAY 09</span></div>
            <div class="company-metrics"><div><small>VEHICLE PERFORMANCE</small><strong>${Math.round(carModelPerformance(carModel))}</strong></div><div><small>FACTORY BATCH</small><strong>${batchSize} vehicles</strong></div><div><small>TEAM MORALE</small><strong>${Math.round(carCompany.morale)}%</strong></div></div>
            <p class="company-log" aria-live="polite">${carCompany.lastEvent || 'The prototype is ready for its first crater rally.'}</p>
            <div class="product-pipeline"><strong>Vehicle program · ${carCompany.modelsBuilt} models · ${Math.floor(carCompany.unitsSold)} units sold</strong><p>Design a model, develop its technology, build it in batches and grow demand through dealers and advertising.</p>${carPipeline}</div>
            <div class="product-pipeline"><strong>Design studio</strong>${carEditor}</div>
            <div class="feature-list">
              <div class="feature-row"><div><strong>Ion Engine</strong><small>Rank ${carCompany.features.engine}</small></div><button class="action" data-action="upgrade-car-engine" ${game.susPoints < gameCost(11000000 * Math.pow(1.82, carCompany.features.engine)) ? 'disabled' : ''}>Tune · ${currency(gameCost(11000000 * Math.pow(1.82, carCompany.features.engine)))}</button></div>
              <div class="feature-row"><div><strong>Void Aerodynamics</strong><small>Rank ${carCompany.features.aero}</small></div><button class="action" data-action="upgrade-car-aero" ${game.susPoints < gameCost(13000000 * Math.pow(1.84, carCompany.features.aero)) ? 'disabled' : ''}>Design · ${currency(gameCost(13000000 * Math.pow(1.84, carCompany.features.aero)))}</button></div>
              <div class="feature-row"><div><strong>Assembly Factory</strong><small>Rank ${carCompany.features.factory}</small></div><button class="action" data-action="upgrade-car-factory" ${game.susPoints < gameCost(16000000 * Math.pow(1.86, carCompany.features.factory)) ? 'disabled' : ''}>Build · ${currency(gameCost(16000000 * Math.pow(1.86, carCompany.features.factory)))}</button></div>
            </div>
            <div class="car-management-grid">
              <section class="car-management-card">
                <div class="section-heading"><h3>Research & development</h3><span data-car-research-status>${carCompany.researchProject ? `${CAR_RESEARCH.find((item) => item.id === carCompany.researchProject.id)?.name || 'Research'} · ${durationLabel(carCompany.researchProject.remainingSeconds * 1000)} remaining` : 'No active research project'}</span></div>
                <div class="company-meter"><span data-car-research-progress style="width:0%"></span></div>
                <div class="car-list">${researchRows}</div>
              </section>
              <section class="car-management-card">
                <div class="section-heading"><h3>People & morale</h3><span>${staffCount} / ${staffLimit} staff · ${Math.round(carCompany.morale)}% morale</span></div>
                <div class="company-meter"><span style="width:${carCompany.morale}%"></span></div>
                <div class="car-list">${staffRows}</div>
                <button class="action secondary" data-action="host-car-team-day" ${carCompany.morale >= 100 || game.susPoints < gameCost(500000) ? 'disabled' : ''}>Team day · ${currency(gameCost(500000))}</button>
              </section>
              <section class="car-management-card">
                <div class="section-heading"><h3>Marketing & dealers</h3><span>DEALER RANK ${carCompany.dealerLevel}</span></div>
                <p>Sales rate: ${carSalesRate().toFixed(3)} vehicles / sec · campaign: <strong data-car-campaign>${carCompany.marketingSeconds > 0 ? `${durationLabel(carCompany.marketingSeconds * 1000)} remaining` : 'No active campaign'}</strong></p>
                <div class="button-row"><button class="action" data-action="launch-car-campaign" ${game.susPoints < marketingCost ? 'disabled' : ''}>Launch 2-minute campaign · ${currency(marketingCost)}</button><button class="action secondary" data-action="expand-car-dealers" ${carCompany.dealerLevel >= 10 || game.susPoints < dealerCost ? 'disabled' : ''}>Expand dealer network · ${currency(dealerCost)}</button></div>
              </section>
              <section class="car-management-card">
                <div class="section-heading"><h3>Company ledger</h3><span>SALES & INVESTMENT</span></div>
                <div class="company-ledger"><span>Company treasury<strong data-car-treasury>${currency(carCompany.treasury)}</strong></span><span>Lifetime sales<strong data-car-revenue>${currency(carCompany.lifetimeRevenue)}</strong></span><span>Lifetime investments<strong data-car-costs>${currency(carCompany.lifetimeCosts)}</strong></span><span>Net operating result<strong data-car-profit>${currency(carCompany.lifetimeRevenue - carCompany.lifetimeCosts)}</strong></span></div>
                <div class="button-row"><button class="action" data-action="collect-car-treasury" ${carCompany.treasury <= 0 ? 'disabled' : ''}>Transfer treasury to wallet</button><button class="action secondary" data-action="upgrade-car" ${game.susPoints < carCost ? 'disabled' : ''}>Expand headquarters · ${currency(carCost)}</button></div>
              </section>
              <section class="car-management-card">
                <div class="section-heading"><h3>Race circuit</h3><span>${carCompany.raceWins} W · ${carCompany.raceLosses} L</span></div>
                <p>Best lap: ${carCompany.bestLap > 0 ? `${carCompany.bestLap.toFixed(2)} sec` : 'No recorded lap'} · Enter races to earn prize money and build reputation.</p>
                <p>Latest report: ${carCompany.lastEvent || 'Build a car to enter the circuit.'}</p>
              </section>
            </div>` : `<div class="company-live-status offline"><span class="company-live-led"></span>FACTORY NOT FOUNDED<span class="company-live-tag">EV / BAY 09</span></div><div class="car-bay offline"><div class="car-silhouette"></div></div><p>Engineer ion powertrains, optimize deep-space aerodynamics, and automate a vehicle assembly plant.</p><button class="action" data-action="found-car" ${game.susPoints < carCost ? 'disabled' : ''}>Open Eventide Motors · ${currency(carCost)}</button>`}
      </div>
    </section>`;
}

function checkPlanetProgress() {
  if (game.marsWon) game.voidUnlocked = true;
}

function updateVoidLiveUI() {
  const neptune = game.neptuneGame;
  const state = game.voidGame;
  const interval = voidInterval();
  const selected = diamonds.find((item) => item.id === neptune.selectedDiamond) || diamonds[0];
  const selectedExcavators = excavatorCountFor(selected.id);
  const miningRate = miningRateFor(selected);
  const coinRate = memeCoinRate(neptune.memeCoin);
  const bankRate = bankYieldRate(neptune.bankingApp);
  const remaining = Math.max(0, interval - (Date.now() - state.lastPayout));
  const output = voidPayout() / (interval / 1000) + totalMiningRate() + coinRate + bankRate;

  document.getElementById('wallet').textContent = currency(game.susPoints);
  document.getElementById('wallet').title = game.susPoints.toLocaleString();
  document.getElementById('planet-output').textContent = `${formatCompactNumber(output)} combined output / sec`;
  document.getElementById('planet-output').title = `${Math.floor(output).toLocaleString()} combined output / sec`;
  document.querySelector('[data-void-cycle]').textContent = `CYCLE ${state.cycles + 1}`;
  document.querySelector('[data-void-payout]').textContent = currency(voidPayout());
  document.querySelector('[data-void-progress]').style.width = `${Math.min(100, (interval - remaining) / interval * 100)}%`;
  document.querySelector('[data-void-remaining]').textContent = durationLabel(remaining);
  const selectedRate = document.querySelector('[data-void-selected-rate]');
  selectedRate.textContent = `${selected.name} · ${miningRate.toFixed(2)} gems / sec`;
  const coinTreasury = document.querySelector('[data-void-coin-treasury]');
  if (coinTreasury) coinTreasury.textContent = formatCoinMoney(neptune.memeCoin.treasury);
  const coinPrice = document.querySelector('[data-void-coin-price]');
  if (coinPrice) coinPrice.textContent = formatCoinPrice(neptune.memeCoin.price);
  const coinOwned = document.querySelector('[data-coin-holdings]');
  if (coinOwned) coinOwned.textContent = `${neptune.memeCoin.owned.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} tokens`;
  const coinMarketCap = document.querySelector('[data-coin-market-cap]');
  if (coinMarketCap) coinMarketCap.textContent = formatCoinMoney(neptune.memeCoin.price * neptune.memeCoin.supply);
  const coinHolders = document.querySelector('[data-coin-holders]');
  if (coinHolders) coinHolders.textContent = `${Math.floor(neptune.memeCoin.holders).toLocaleString()} holders`;
  const coinHealth = document.querySelector('[data-coin-market-health]');
  if (coinHealth) coinHealth.textContent = `${Math.round(neptune.memeCoin.sentiment)}% · ${formatCoinMoney(neptune.memeCoin.liquidity)}`;
  const coinCatalyst = document.querySelector('[data-coin-catalyst]');
  if (coinCatalyst) coinCatalyst.textContent = neptune.memeCoin.lastEvent;
  const coinOrderEstimate = document.querySelector('[data-coin-order-estimate]');
  if (coinOrderEstimate) coinOrderEstimate.textContent = formatCoinMoney(neptune.memeCoin.price * (Number(document.getElementById('coin-order-quantity')?.value) || 0));
  const collectCoin = document.querySelector('[data-action="collect-coin"]');
  if (collectCoin) collectCoin.disabled = neptune.memeCoin.treasury <= 0;
  const sellCoin = document.querySelector('[data-action="sell-meme-stock"]');
  if (sellCoin) sellCoin.disabled = neptune.memeCoin.owned < 0.01;
  const mineStock = document.querySelector('[data-mine-stock]');
  const selectedStock = Number(neptune.diamondStock[selected.id]) || 0;
  if (mineStock) mineStock.textContent = selectedStock.toFixed(1);
  const mineScene = document.querySelector('[data-mine-scene]');
  if (mineScene) {
    mineScene.classList.toggle('has-excavators', selectedExcavators > 0);
    mineScene.style.setProperty('--ore-load', Math.min(1, 0.2 + selectedStock / 100).toFixed(2));
  }
  const mineRate = document.querySelector('[data-void-selected-rate]');
  if (mineRate) mineRate.textContent = `${selected.name} · ${miningRate.toFixed(2)} gems / sec`;
  const mineStatus = document.querySelector('[data-mine-status]');
  if (mineStatus) mineStatus.textContent = selectedExcavators
    ? `${selectedExcavators} ${selected.name} drill${selectedExcavators === 1 ? '' : 's'} running · ${miningRate.toFixed(2)} gems/sec`
    : `No ${selected.name} drill assigned to this seam`;
  const mineExcavators = document.querySelector('[data-mine-excavators]');
  if (mineExcavators) mineExcavators.textContent = selectedExcavators.toLocaleString();
  document.querySelectorAll('[data-void-miners]').forEach((element) => {
    element.textContent = excavatorCountFor(element.dataset.voidMiners).toLocaleString();
  });
  document.querySelectorAll('[data-void-mining-rate]').forEach((element) => {
    const item = diamonds.find((diamond) => diamond.id === element.dataset.voidMiningRate);
    element.textContent = `${item ? miningRateFor(item).toFixed(2) : '0.00'} / sec`;
  });
  const bankTreasury = document.querySelector('[data-void-bank-treasury]');
  if (bankTreasury) bankTreasury.textContent = currency(neptune.bankingApp.treasury);
  const bankRateDisplay = document.querySelector('[data-void-bank-rate]');
  if (bankRateDisplay) bankRateDisplay.textContent = `${currency(bankRate)} / sec`;
  document.querySelectorAll('[data-void-diamond-stock]').forEach((element) => {
    const stock = Number(neptune.diamondStock[element.dataset.voidDiamondStock]) || 0;
    element.textContent = stock.toFixed(1);
  });
  document.querySelectorAll('[data-void-sell]').forEach((button) => {
    const stock = Number(neptune.diamondStock[button.dataset.voidSell]) || 0;
    button.textContent = `Sell ${Math.floor(stock)}`;
    button.disabled = stock < 1;
  });
  if (activeVoidTab === 'coin') updateCoinChart();
  const bankUsage = document.querySelector('[data-void-bank-usage]');
  if (bankUsage) bankUsage.textContent = `${bankUsageValue()}%`;
  const usageRing = document.querySelector('.usage-ring');
  if (usageRing) usageRing.style.setProperty('--usage', `${bankUsageValue()}%`);
  updateCarCompanyLiveUI();
}

function spend(cost) {
  const actualCost = gameCost(cost);
  if (game.susPoints < actualCost) return false;
  game.susPoints -= actualCost;
  return true;
}

function setCoinTradeMessage(message, type = '') {
  const coin = game.neptuneGame.memeCoin;
  coin.tradeMessage = message;
  coin.tradeMessageType = type;
}

function handleAction(action) {
  const neptune = game.neptuneGame;
  const state = game.voidGame;
  if (action === 'buy-excavator') {
    const selected = diamonds.find((item) => item.id === neptune.selectedDiamond) || diamonds[0];
    const cost = excavatorCostFor(selected);
    if (selected.tier <= Math.min(10, neptune.drillLevel + 1) && spend(cost)) {
      neptune.excavatorsByDiamond[selected.id] = excavatorCountFor(selected.id) + 1;
      neptune.excavators = Object.values(neptune.excavatorsByDiamond).reduce((total, count) => total + count, 0);
    }
  }
  if (action === 'upgrade-drill') {
    const cost = Math.floor(800 * Math.pow(1.8, neptune.drillLevel));
    if (spend(cost)) neptune.drillLevel += 1;
  }
  if (action === 'manual-mine') {
    const picked = diamonds.find((item) => item.id === neptune.selectedDiamond) || diamonds[0];
    if (picked.tier <= Math.min(10, neptune.drillLevel + 1)) neptune.diamondStock[picked.id] = (Number(neptune.diamondStock[picked.id]) || 0) + 1 + neptune.drillLevel * 0.5;
  }
  if (action === 'sell-diamond') {
    const picked = diamonds.find((item) => item.id === actionTarget.dataset.id);
    if (picked) {
      const units = Math.floor(Number(neptune.diamondStock[picked.id]) || 0);
      if (units > 0) { neptune.diamondStock[picked.id] -= units; game.susPoints += Math.floor(units * picked.value * boost); }
    }
  }
  if (action === 'create-coin' && !neptune.memeCoin.created && spend(15000)) {
    neptune.memeCoin.created = true;
    neptune.memeCoin.price = 0.25;
    neptune.memeCoin.history = [neptune.memeCoin.price];
    neptune.memeCoin.lastEvent = 'Token launch';
    neptune.memeCoin.lastEventAt = Date.now();
  }
  if (action === 'create-bank' && !neptune.bankingApp.created && spend(25000)) neptune.bankingApp.created = true;
  if (action === 'upgrade-coin' && neptune.memeCoin.created) {
    const cost = Math.floor(8000 * Math.pow(1.8, neptune.memeCoin.level));
    if (spend(cost)) {
      neptune.memeCoin.level += 1;
      neptune.memeCoin.sentiment = Math.min(100, neptune.memeCoin.sentiment + 5);
      neptune.memeCoin.liquidity += cost * 0.1;
      neptune.memeCoin.holders = Math.floor(neptune.memeCoin.holders * 1.05);
      neptune.memeCoin.lastEvent = 'Hype campaign funded';
      neptune.memeCoin.lastEventAt = Date.now();
    }
  }
  if (action === 'upgrade-bank' && neptune.bankingApp.created) {
    const cost = Math.floor(12000 * Math.pow(1.8, neptune.bankingApp.level));
    if (spend(cost)) neptune.bankingApp.level += 1;
  }
  if (action === 'buy-bank-node' && neptune.bankingApp.created) {
    const type = BANK_NODE_TYPES.find((entry) => entry.id === actionTarget.dataset.id);
    const cost = bankNodeCost(actionTarget.dataset.id);
    if (type && spend(cost)) {
      const bank = neptune.bankingApp;
      const id = `node-${bank.nextNodeId++}`;
      const offset = Object.keys(bank.nodes).length;
      bank.nodes[id] = { type: type.id, x: 30 + offset % 5 * 10, y: Math.min(88, 28 + Math.floor(offset / 5) * 12) };
    }
  }
  if (action === 'upgrade-bank-capacity' && neptune.bankingApp.created && bankNodeCapacity() < 12) {
    if (spend(bankCapacityCost())) neptune.bankingApp.capacityLevel += 1;
  }
  if (action === 'collect-coin' && neptune.memeCoin.treasury > 0) {
    const coin = neptune.memeCoin;
    const payout = coin.treasury;
    coin.treasury = 0;
    coin.lastEvent = `Treasury distributed ${currency(payout)} to its owner.`;
    coin.lastEventAt = Date.now();
    game.susPoints += payout;
    setCoinTradeMessage(`${currencyValue(payout)} treasury income collected in full.`, 'success');
    showSitePopup(`Collected ${currencyValue(payout)} in treasury income.`, { type: 'success', theme: 'void' });
  }
  if (action === 'buy-meme-stock' || action === 'sell-meme-stock') {
    const coin = neptune.memeCoin;
    const requested = Number(document.getElementById('coin-order-quantity')?.value);
    const amount = Math.round(requested * 100) / 100;
    if (!coin.created || !Number.isFinite(amount) || amount < 0.01 || amount > 1000000000) {
      setCoinTradeMessage('Enter a valid token quantity greater than zero.', 'error');
    } else {
      const total = Math.round(amount * coin.price * 1000000) / 1000000;
      let tradeExecuted = false;
      if (action === 'buy-meme-stock' && total < 0.01) {
        setCoinTradeMessage('Order value must be at least $0.01.', 'error');
      } else if (action === 'buy-meme-stock' && total > game.susPoints) {
        setCoinTradeMessage('Not enough SUS for this token order.', 'error');
      } else if (action === 'sell-meme-stock' && amount > coin.owned) {
        setCoinTradeMessage(`You only own ${coin.owned.toFixed(2)} $VOID tokens.`, 'error');
      } else if (action === 'buy-meme-stock') {
        game.susPoints -= total;
        coin.averageCost = ((coin.owned * coin.averageCost) + total) / (coin.owned + amount);
        coin.owned += amount;
        coin.liquidity += total * 0.25;
        coin.price = clampMemePrice(coin.price * (1 + Math.min(0.15, total / Math.max(10000, coin.liquidity) * 0.05)));
        coin.sentiment = Math.min(100, coin.sentiment + 1);
        coin.lastEvent = `Retail buyers accumulated ${amount.toFixed(2)} $VOID`;
        setCoinTradeMessage(`Bought ${amount.toFixed(2)} $VOID for ${currencyValue(total)}.`, 'success');
        tradeExecuted = true;
      } else {
        const payout = total * 0.98;
        const realizedLoss = Math.max(0, coin.averageCost * amount - payout);
        coin.owned = Math.max(0, coin.owned - amount);
        if (coin.owned === 0) coin.averageCost = 0;
        game.susPoints += payout;
        coin.liquidity = Math.max(0, coin.liquidity - total * 0.2);
        coin.price = clampMemePrice(coin.price * (1 - Math.min(0.15, total / Math.max(10000, coin.liquidity + total) * 0.05)));
        coin.sentiment = Math.max(0, coin.sentiment - 1);
        coin.lastEvent = `Holders sold ${amount.toFixed(2)} $VOID`;
        setCoinTradeMessage(`Sold ${amount.toFixed(2)} $VOID for ${currencyValue(payout)} after 2% fee.`, 'success');
        if (realizedLoss > 0) {
          showSitePopup(`You lost ${currencyValue(realizedLoss)} on that token sale. The chart beat you, genius.`, { type: 'error', theme: 'void' });
        }
        tradeExecuted = true;
      }
      if (tradeExecuted) {
        coin.lastEventAt = Date.now();
        coin.history.push(coin.price);
      }
    }
  }
  if (action === 'collect-bank') { game.susPoints += neptune.bankingApp.treasury; neptune.bankingApp.treasury = 0; }
  if (action === 'upgrade-revenue') {
    const cost = Math.floor(900000 * Math.pow(1.8, state.revenueLevel));
    if (spend(cost)) state.revenueLevel += 1;
  }
  if (action === 'upgrade-interval' && voidInterval() > 150000) {
    const cost = Math.floor(750000 * Math.pow(1.8, state.intervalLevel));
    if (spend(cost)) state.intervalLevel += 1;
  }
  if (action === 'found-console' && !state.consoleCompany.founded && spend(25000000)) state.consoleCompany.founded = true;
  if (action === 'found-car' && !state.carCompany.founded && carSpend(45000000)) state.carCompany.founded = true;
  if (action === 'start-car-research' && state.carCompany.founded && !state.carCompany.researchProject) {
    const company = state.carCompany;
    const research = CAR_RESEARCH.find((item) => item.id === actionTarget.dataset.id);
    if (research && carResearchUnlocked(research) && !hasCarResearch(research.id)
      && carSpend(research.cost * Math.pow(1.7, company.completedResearch.length))) {
      const seconds = carResearchDuration(research);
      company.researchProject = { id: research.id, remainingSeconds: seconds, totalSeconds: seconds };
      company.lastEvent = `Research started: ${research.name}.`;
    }
  }
  if (action === 'hire-car-staff' && state.carCompany.founded) {
    const company = state.carCompany;
    const role = CAR_STAFF_ROLES.find((item) => item.id === actionTarget.dataset.id);
    if (role && carStaffCount() < 4 + company.level * 2 && carSpend(role.cost * Math.pow(1.65, company.staff[role.id]))) {
      company.staff[role.id] += 1;
      company.morale = Math.min(100, company.morale + 2);
      company.lastEvent = `Hired a ${role.name.toLowerCase()}.`;
    }
  }
  if (action === 'train-car-staff' && state.carCompany.founded) {
    const company = state.carCompany;
    const role = CAR_STAFF_ROLES.find((item) => item.id === actionTarget.dataset.id);
    if (role && company.staff[role.id] > 0 && company.staffTraining[role.id] < 5
      && carSpend(1200000 * Math.pow(1.8, company.staffTraining[role.id]))) {
      company.staffTraining[role.id] += 1;
      company.morale = Math.min(100, company.morale + 4);
      company.lastEvent = `${role.name} team completed skill training.`;
    }
  }
  if (action === 'host-car-team-day' && state.carCompany.founded && state.carCompany.morale < 100) {
    const company = state.carCompany;
    if (carSpend(500000)) {
      company.morale = Math.min(100, company.morale + 25);
      company.lastEvent = 'A team day restored morale across the company.';
    }
  }
  if (action === 'launch-car-campaign' && state.carCompany.founded) {
    const company = state.carCompany;
    if (carSpend(2000000 * Math.pow(1.6, company.dealerLevel))) {
      company.marketingSeconds += 120;
      company.lastEvent = 'A two-minute advertising campaign is driving dealer demand.';
    }
  }
  if (action === 'expand-car-dealers' && state.carCompany.founded && state.carCompany.dealerLevel < 10) {
    const company = state.carCompany;
    if (carSpend(8000000 * Math.pow(1.85, company.dealerLevel))) {
      company.dealerLevel += 1;
      company.lastEvent = `Dealer network expanded to rank ${company.dealerLevel}.`;
    }
  }
  if (action === 'collect-car-treasury' && state.carCompany.treasury > 0) {
    const payout = state.carCompany.treasury;
    state.carCompany.treasury = 0;
    game.susPoints += payout;
    state.carCompany.lastEvent = `Transferred ${currency(payout)} in vehicle sales to the company wallet.`;
  }
  if (action === 'design-console-game' && state.consoleCompany.founded && !state.consoleCompany.project) {
    const company = state.consoleCompany;
    const cost = Math.floor(250000 * Math.pow(1.75, company.launches));
    const genre = CONSOLE_GAME_GENRES.find((entry) => entry.id === document.getElementById('console-game-genre')?.value);
    if (genre && spend(cost)) {
      const quality = Math.min(95, 40 + company.features.hardware * 6 + company.features.studio * 8 + company.features.ecosystem * 4);
      company.project = { genre: genre.id, quality };
      company.lastEvent = `${genre.name} concept greenlit at quality ${quality}/100.`;
    }
  }
  if (action === 'ship-console-game' && state.consoleCompany.founded && state.consoleCompany.project) {
    const company = state.consoleCompany;
    const project = company.project;
    const genre = CONSOLE_GAME_GENRES.find((entry) => entry.id === project.genre) || CONSOLE_GAME_GENRES[0];
    const cost = Math.floor(400000 * Math.pow(1.8, company.launches));
    if (spend(cost)) {
      const successChance = Math.min(0.9, 0.3 + project.quality / 200 + company.features.studio * 0.025 + company.features.ecosystem * 0.02);
      const hit = Math.random() < successChance;
      const copiesSold = Math.max(1, Math.round((1 + company.features.studio * 0.35 + company.features.ecosystem * 0.3) * genre.demand * (hit ? 1.7 : 0.8)));
      const revenue = Math.floor(copiesSold * 800000 * (company.level + 1) * boost * project.quality / 50);
      game.susPoints += revenue;
      company.launches += 1;
      company.reputation += hit ? 2 : 1;
      company.lastEvent = hit
        ? `${genre.name} found its audience: ${copiesSold} copies sold for ${currency(revenue)}.`
        : `${genre.name} opened softly: ${copiesSold} copies sold for ${currency(revenue)}.`;
      company.project = null;
    }
  }
  if (action === 'design-car-model' && state.carCompany.founded) {
    const company = state.carCompany;
    if ((!company.model || company.model.inventory < 1) && company.production.remainingSeconds === 0) {
      const type = CAR_MODEL_TYPES.find((entry) => entry.id === document.getElementById('car-model-type')?.value);
      const engine = CAR_ENGINE_TYPES.find((entry) => entry.id === document.getElementById('car-engine-type')?.value);
      const displacement = CAR_DISPLACEMENTS.find((entry) => entry.value === Number(document.getElementById('car-displacement')?.value));
      const induction = CAR_INDUCTION_TYPES.find((entry) => entry.id === document.getElementById('car-induction')?.value);
      const paint = CAR_PAINTS.find((entry) => entry.id === document.getElementById('car-paint')?.value);
      const aero = CAR_AERO_PACKAGES.find((entry) => entry.id === document.getElementById('car-aero')?.value);
      const cost = 1000000 * Math.pow(1.8, company.modelsBuilt);
      if (type && engine && displacement && induction && paint && aero
        && (!engine.research || hasCarResearch(engine.research))
        && (!induction.research || hasCarResearch(induction.research))
        && (!aero.research || hasCarResearch(aero.research))
        && carSpend(cost)) {
        const quality = Math.min(98, Math.round(40 + company.features.engine * 5 + company.features.aero * 3
          + company.staff.designer * 4 + company.staffTraining.designer * 2 + company.morale * 0.1
          + (hasCarResearch('powertrain-lab') ? 4 : 0)));
        company.model = {
          type: type.id,
          engine: engine.id,
          displacement: displacement.value,
          induction: induction.id,
          paint: paint.id,
          aero: aero.id,
          quality,
          inventory: 0
        };
        company.modelsBuilt += 1;
        company.lastEvent = `${type.name} designed with ${engine.name} ${displacement.value.toFixed(1)} L ${induction.name.toLowerCase()}, ${paint.name.toLowerCase()} paint and ${aero.name.toLowerCase()} at quality ${quality}/100.`;
      }
    }
  }
  if (action === 'test-car-model' && state.carCompany.founded && state.carCompany.model && state.carCompany.model.quality < 100) {
    const company = state.carCompany;
    if (carSpend(500000)) {
      company.model.quality = Math.min(100, company.model.quality + 4);
      company.reputation += 1;
      company.testRuns += 1;
      company.lastEvent = `Road test #${company.testRuns} raised model quality to ${company.model.quality}/100 and grew dealer interest.`;
    }
  }
  if (action === 'run-car-race' && state.carCompany.founded && state.carCompany.model) {
    const company = state.carCompany;
    if (carSpend(250000)) {
      const model = company.model;
      const performance = carModelPerformance(model);
      const lapTime = Math.max(58, 170 - performance * 0.8 + Math.random() * 15);
      const rivalTime = 95 + Math.random() * 45;
      const won = lapTime < rivalTime;
      company.races += 1;
      company.bestLap = company.bestLap ? Math.min(company.bestLap, lapTime) : lapTime;
      if (won) {
        const prize = gameCost((500000 + performance * 10000) * (company.level + 1) * 2);
        company.raceWins += 1;
        company.reputation += 2;
        company.morale = Math.min(100, company.morale + 3);
        company.treasury += prize;
        company.lifetimeRevenue += prize;
        company.lastEvent = `Race win · ${lapTime.toFixed(2)} sec. Prize ${currency(prize)} added to company treasury.`;
      } else {
        company.raceLosses += 1;
        company.morale = Math.max(0, company.morale - 2);
        company.lastEvent = `Race ${company.races} · ${lapTime.toFixed(2)} sec. The rival edged ahead; tune the car and try again.`;
        if (model.quality < 60 && Math.random() < 0.12) {
          company.recallPending = true;
          company.reputation = Math.max(0, company.reputation - 3);
          company.lastEvent += ' A quality issue was flagged; review the recall notice.';
        }
      }
    }
  }
  if (action === 'run-car-recall' && state.carCompany.founded && state.carCompany.recallPending
    && state.carCompany.model && carSpend(1500000)) {
    const company = state.carCompany;
    company.recallPending = false;
    company.model.quality = Math.min(100, company.model.quality + 8);
    company.reputation += 3;
    company.lastEvent = 'Safety recall completed; the model was repaired and dealer confidence recovered.';
  }
  if (action === 'build-car-batch' && state.carCompany.founded && state.carCompany.model
    && state.carCompany.production.remainingSeconds === 0) {
    const company = state.carCompany;
    const units = carFactoryBatchSize();
    const cost = units * 350000;
    if (carSpend(cost)) {
      const seconds = carProductionDuration();
      company.production = { units, remainingSeconds: seconds, totalSeconds: seconds };
      company.lastEvent = `Factory started a ${units}-vehicle production run.`;
    }
  }
  if (action === 'sell-car-stock' && state.carCompany.founded && state.carCompany.model?.inventory >= 1) {
    const company = state.carCompany;
    const model = company.model;
    const type = CAR_MODEL_TYPES.find((entry) => entry.id === model.type) || CAR_MODEL_TYPES[0];
    const demand = Math.max(1, Math.floor((1 + Math.floor(company.reputation / 15) + company.dealerLevel) * type.demand * (0.6 + Math.random())));
    const sold = Math.min(Math.floor(model.inventory), demand);
    if (sold > 0) {
      const revenue = Math.floor(sold * carUnitPrice(model));
      model.inventory -= sold;
      company.unitsSold += sold;
      company.reputation += Math.max(1, Math.floor(sold / 2));
      company.treasury += revenue;
      company.lifetimeRevenue += revenue;
      company.lastEvent = `Dealers sold ${sold} ${type.name} units for ${currency(revenue)}; proceeds are in the company treasury.`;
    }
  }
  if (action === 'upgrade-console' && state.consoleCompany.founded) {
    const cost = Math.floor(5000000 * Math.pow(1.8, state.consoleCompany.level));
    if (spend(cost)) state.consoleCompany.level += 1;
  }
  if (action === 'upgrade-car' && state.carCompany.founded) {
    const cost = Math.floor(9000000 * Math.pow(1.8, state.carCompany.level));
    if (carSpend(cost)) state.carCompany.level += 1;
  }
  const consoleFeatureCosts = { hardware: 6000000, studio: 9000000, ecosystem: 12000000 };
  const consoleFeatureGrowth = { hardware: 1.8, studio: 1.82, ecosystem: 1.85 };
  if (action.startsWith('upgrade-console-')) {
    const feature = action.replace('upgrade-console-', '');
    if (state.consoleCompany.founded && consoleFeatureCosts[feature]) {
      const cost = Math.floor(consoleFeatureCosts[feature] * Math.pow(consoleFeatureGrowth[feature], state.consoleCompany.features[feature]));
      if (spend(cost)) state.consoleCompany.features[feature] += 1;
    }
  }
  const carFeatureCosts = { engine: 11000000, aero: 13000000, factory: 16000000 };
  const carFeatureGrowth = { engine: 1.82, aero: 1.84, factory: 1.86 };
  if (action.startsWith('upgrade-car-')) {
    const feature = action.replace('upgrade-car-', '');
    if (state.carCompany.founded && carFeatureCosts[feature]) {
      const cost = Math.floor(carFeatureCosts[feature] * Math.pow(carFeatureGrowth[feature], state.carCompany.features[feature]));
      if (carSpend(cost)) state.carCompany.features[feature] += 1;
    }
  }
  checkPlanetProgress();
  save();
  render();
  if (action === 'manual-mine') {
    const mineScene = document.querySelector('[data-mine-scene]');
    if (mineScene) {
      mineScene.classList.add('is-mining');
      clearTimeout(mineAnimationTimer);
      mineAnimationTimer = setTimeout(() => mineScene.classList.remove('is-mining'), 700);
    }
  }
}

let actionTarget = null;
planetContent.addEventListener('click', (event) => {
  const shopPageControl = event.target.closest('[data-bank-shop-page]');
  if (shopPageControl && !shopPageControl.disabled) {
    bankShopPage = Math.max(0, Math.min(BANK_NODE_TYPES.length / BANK_NODE_PAGE_SIZE - 1, bankShopPage + (shopPageControl.dataset.bankShopPage === 'next' ? 1 : -1)));
    render();
    return;
  }
  const chartControl = event.target.closest('[data-coin-chart-action]');
  if (chartControl && !chartControl.disabled) {
    const coin = game.neptuneGame.memeCoin;
    const step = Math.max(3, Math.round(coinChartWindow / 4));
    if (chartControl.dataset.coinChartAction === 'zoom-in') coinChartWindow = Math.max(6, Math.floor(coinChartWindow / 1.5));
    if (chartControl.dataset.coinChartAction === 'zoom-out') coinChartWindow = Math.min(240, Math.ceil(coinChartWindow * 1.5));
    if (chartControl.dataset.coinChartAction === 'left') coinChartOffset = Math.min(Math.max(0, coin.history.length - coinChartWindow), coinChartOffset + step);
    if (chartControl.dataset.coinChartAction === 'right') coinChartOffset = Math.max(0, coinChartOffset - step);
    updateCoinChart();
    return;
  }
  const tab = event.target.closest('[data-void-tab]');
  if (tab) {
    activeVoidTab = tab.dataset.voidTab;
    planetContent.querySelectorAll('[data-void-tab]').forEach((button) => {
      button.setAttribute('aria-selected', String(button === tab));
    });
    planetContent.querySelectorAll('[data-void-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.voidPanel !== tab.dataset.voidTab;
    });
    if (activeVoidTab === 'coin') updateCoinChart();
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  actionTarget = button;
  handleAction(button.dataset.action);
});
planetContent.addEventListener('change', (event) => {
  if (event.target.id === 'diamond-select') {
    game.neptuneGame.selectedDiamond = event.target.value;
    save();
    render();
  }
});
planetContent.addEventListener('input', (event) => {
  if (event.target.id !== 'coin-order-quantity') return;
  const quantity = Math.max(0, Number(event.target.value) || 0);
  const estimate = document.querySelector('[data-coin-order-estimate]');
  if (estimate) estimate.textContent = formatCoinMoney(game.neptuneGame.memeCoin.price * quantity);
});

let draggedBankNode = null;
planetContent.addEventListener('pointerdown', (event) => {
  const node = event.target.closest('[data-bank-node]');
  if (!node) return;
  draggedBankNode = node;
  node.setPointerCapture(event.pointerId);
});
planetContent.addEventListener('pointermove', (event) => {
  if (!draggedBankNode) return;
  const map = draggedBankNode.closest('[data-bank-map]');
  if (!map) return;
  const rect = map.getBoundingClientRect();
  const x = Math.min(88, Math.max(12, (event.clientX - rect.left) / rect.width * 100));
  const y = Math.min(88, Math.max(12, (event.clientY - rect.top) / rect.height * 100));
  draggedBankNode.style.left = `${x}%`;
  draggedBankNode.style.top = `${y}%`;
  game.neptuneGame.bankingApp.nodes[draggedBankNode.dataset.bankNode].x = x;
  game.neptuneGame.bankingApp.nodes[draggedBankNode.dataset.bankNode].y = y;
  game.neptuneGame.bankingApp.usage = bankUsageValue();
  const usage = document.querySelector('[data-void-bank-usage]');
  if (usage) usage.textContent = `${game.neptuneGame.bankingApp.usage}%`;
  const ring = document.querySelector('.usage-ring');
  if (ring) ring.style.setProperty('--usage', `${game.neptuneGame.bankingApp.usage}%`);
  updateBankWires();
});
planetContent.addEventListener('pointerup', (event) => {
  if (!draggedBankNode) return;
  if (draggedBankNode.hasPointerCapture(event.pointerId)) draggedBankNode.releasePointerCapture(event.pointerId);
  draggedBankNode = null;
  save();
});

function tick() {
  const neptune = game.neptuneGame;
  const state = game.voidGame;
  const now = Date.now();
  const elapsedSeconds = Math.max(0, (now - (neptune.lastSimulationAt || now)) / 1000);
  neptune.lastSimulationAt = now;
  const carNeedsRender = simulateCarCompany(elapsedSeconds);

  neptune.memeCoin.treasury += memeCoinRate(neptune.memeCoin) * elapsedSeconds;
  neptune.bankingApp.treasury += bankYieldRate(neptune.bankingApp) * elapsedSeconds;
  if (neptune.memeCoin.created) {
    const coin = neptune.memeCoin;
    const depth = Math.max(0.35, 1 / (1 + coin.liquidity / 50000));
    coin.sentiment += (50 - coin.sentiment) * Math.min(0.02, elapsedSeconds * 0.001);
    coin.liquidity += elapsedSeconds * (1 + coin.level * 0.4) * 0.3;
    const marketTime = Math.min(10, Math.max(1, elapsedSeconds));
    coin.price *= Math.max(0.0001, 1 + (coin.sentiment - 50) * 0.00008 + (Math.random() * 2 - 1) * 0.012 * depth * Math.sqrt(marketTime));
    if (now - coin.lastEventAt > 12000 && Math.random() < Math.min(0.25, elapsedSeconds * 0.025)) {
      const event = MEME_CATALYSTS[Math.floor(Math.random() * MEME_CATALYSTS.length)];
      const impact = event.price[0] + Math.random() * (event.price[1] - event.price[0]);
      coin.price = Math.max(0.0001, coin.price * (1 + impact * depth));
      coin.sentiment = Math.max(0, Math.min(100, coin.sentiment + event.sentiment));
      coin.holders = Math.max(1, Math.floor(coin.holders * event.holders));
      if (event.liquidity) coin.liquidity *= event.liquidity;
      coin.lastEvent = event.label;
      coin.lastEventAt = now;
    }
    coin.price = clampMemePrice(coin.price);
    coin.sentiment = Math.max(0, Math.min(100, coin.sentiment));
    coin.history.push(coin.price);
    if (coin.history.length > 600) coin.history.shift();
  }
  if (neptune.bankingApp.created) neptune.bankingApp.usage = bankUsageValue();
  diamonds.forEach((diamond) => {
    const miningRate = miningRateFor(diamond);
    if (miningRate > 0) {
      neptune.diamondStock[diamond.id] = (Number(neptune.diamondStock[diamond.id]) || 0) + miningRate * elapsedSeconds;
    }
  });
  if (!state.lastPayout) state.lastPayout = now;
  const interval = voidInterval();
  const completedCycles = Math.floor((now - state.lastPayout) / interval);
  if (completedCycles > 0) {
    const basePayout = voidBaseRevenue();
    const firstCycleGrowth = Math.pow(1.3, state.cycles);
    const growthSum = (Math.pow(1.3, completedCycles) - 1) / 0.3;
    game.susPoints += basePayout * firstCycleGrowth * growthSum;
    state.cycles += completedCycles;
    state.lastPayout += completedCycles * interval;
    save();
  }
  checkPlanetProgress();
  updateVoidLiveUI();
  if (carNeedsRender) {
    save();
    render();
  }
}

function render() {
  renderVoid();
}

ensurePlanetState();
if (!unlocked[planet]) showLocked();
else {
  if (planet === 'void' && !game.voidGame.lastPayout) game.voidGame.lastPayout = Date.now();
  render();
  tick();
  setInterval(tick, 1000);
  setInterval(save, 10000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
}
