import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';

async function createVoidWorld() {
  const data = await readFile(new URL('../data.js', import.meta.url), 'utf8');
  const world = await readFile(new URL('../planet-worlds.js', import.meta.url), 'utf8');
  const elements = new Map();
  function element() {
    return {
      dataset: {},
      style: { setProperty() {} },
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener() {},
      closest() { return element(); },
      setAttribute() {},
      textContent: '',
      innerHTML: ''
    };
  }
  const document = {
    body: element(),
    head: element(),
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    },
    querySelector() { return element(); },
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  document.body.dataset.planet = 'void';
  const storage = new Map();
  const localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key)
  };
  const context = createContext({
    console, document, localStorage, URL, URLSearchParams,
    location: { pathname: '/void-3002.html', search: '', hash: '' },
    addEventListener() {},
    setTimeout() { return 1; },
    clearTimeout() {},
    setInterval() { return 1; }
  });
  context.window = context;
  runInContext(data, context);
  runInContext('game.voidUnlocked = true; game.marsWon = true; game.susPoints = 1000000000;', context);
  runInContext(world, context);
  return { context, elements };
}

function clickAction(context, action, id = '') {
  runInContext(`actionTarget = { dataset: { id: ${JSON.stringify(id)} } }; handleAction(${JSON.stringify(action)})`, context);
}

test('legacy car-company saves receive normalized tycoon state', async () => {
  const { context } = await createVoidWorld();
  runInContext(`game.voidGame.carCompany = {
    founded: true, level: 2, features: { engine: 1, aero: 0, factory: 1 },
    model: { type: 'rally', quality: 60, inventory: 3 }
  }; ensurePlanetState();`, context);

  assert.equal(context.game.voidGame.carCompany.model.engine, 'inline4');
  assert.equal(context.game.voidGame.carCompany.model.displacement, 2);
  assert.equal(context.game.voidGame.carCompany.model.induction, 'natural');
  assert.equal(context.game.voidGame.carCompany.staff.technician, 0);
  assert.equal(context.game.voidGame.carCompany.morale, 75);
  assert.deepEqual(Array.from(context.game.voidGame.carCompany.completedResearch), []);
});

test('research unlocks configurations and production completes into dealership stock', async () => {
  const { context } = await createVoidWorld();
  const company = context.game.voidGame.carCompany;
  company.founded = true;

  clickAction(context, 'start-car-research', 'powertrain-lab');
  assert.equal(company.researchProject.id, 'powertrain-lab');
  assert.equal(context.simulateCarCompany(company.researchProject.remainingSeconds), true);
  assert.ok(company.completedResearch.includes('powertrain-lab'));

  context.document.getElementById('car-model-type').value = 'rally';
  context.document.getElementById('car-engine-type').value = 'v6';
  context.document.getElementById('car-displacement').value = '3';
  context.document.getElementById('car-induction').value = 'turbo';
  context.document.getElementById('car-paint').value = 'ion-blue';
  context.document.getElementById('car-aero').value = 'stock';
  clickAction(context, 'design-car-model');
  assert.equal(company.model.engine, 'v6');
  assert.equal(company.model.displacement, 3);
  assert.equal(company.model.induction, 'turbo');
  assert.equal(company.model.paint, 'ion-blue');

  clickAction(context, 'build-car-batch');
  assert.ok(company.production.remainingSeconds > 0);
  assert.equal(company.model.inventory, 0);
  assert.equal(context.simulateCarCompany(company.production.remainingSeconds), true);
  assert.ok(company.model.inventory > 0);
  assert.equal(company.treasury, 0);
  context.simulateCarCompany(10);
  assert.ok(company.treasury > 0);

  company.model.inventory = 0;
  company.production = { units: 2, remainingSeconds: 5, totalSeconds: 5 };
  const revenueBefore = company.treasury;
  const unitsSoldBefore = company.unitsSold;
  const expectedPostCompletionSales = Math.min(2, context.carSalesRate(company.model) * 15);
  context.simulateCarCompany(20);
  assert.ok(Math.abs((company.unitsSold - unitsSoldBefore) - expectedPostCompletionSales) < 1e-10);
  assert.ok(company.treasury > revenueBefore);
});

test('racing records results and company proceeds can be transferred to the wallet', async () => {
  const { context } = await createVoidWorld();
  const company = context.game.voidGame.carCompany;
  company.founded = true;
  company.model = { type: 'rally', engine: 'v8', paint: 'solar-gold', aero: 'stock', quality: 90, inventory: 0 };
  company.completedResearch.push('powertrain-lab', 'advanced-powertrain');
  runInContext('Math.random = (() => { let calls = 0; return () => calls++ % 2 ? 1 : 0; })()', context);
  clickAction(context, 'run-car-race');

  assert.equal(company.races, 1);
  assert.equal(company.raceWins, 1);
  assert.ok(company.treasury > 0);
  const wallet = context.game.susPoints;
  clickAction(context, 'collect-car-treasury');
  assert.ok(context.game.susPoints > wallet);
  assert.equal(company.treasury, 0);
});
