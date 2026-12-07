import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';

test('clicker initializes, earns SUS, buys an aura and records wheel bankruptcies', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const data = await readFile(new URL('../data.js', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map((match) => match[1])
    .find((source) => source.includes('function clickSussy()'));
  assert.ok(script, 'Clicker script is present');

  const elements = new Map();
  function element() {
    return {
      dataset: {},
      style: { setProperty() {} },
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute() {},
      appendChild() {},
      remove() {},
      closest() { return element(); },
      querySelector() { return element(); },
      addEventListener() {},
      getBoundingClientRect() { return { left: 0, top: 0, width: 100 }; }
    };
  }
  const storage = new Map();
  const localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key)
  };
  const document = {
    body: element(),
    head: element(),
    documentElement: element(),
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    },
    createElement: element,
    addEventListener() {}
  };
  class AudioContext {
    currentTime = 0;
    destination = {};
    createOscillator() {
      return { connect() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} }, start() {}, stop() {} };
    }
    createGain() {
      return { connect() {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {} } };
    }
  }
  const context = createContext({
    console, document, localStorage, AudioContext, URL, URLSearchParams,
    location: { pathname: '/index.html', search: '', hash: '', href: 'http://localhost/index.html' },
    history: { replaceState() {} },
    addEventListener() {},
    setTimeout() { return 1; },
    clearTimeout() {},
    setInterval() { return 1; },
    scrollY: 0
  });
  context.window = context;
  runInContext(data, context);
  runInContext(script, context);

  const initialBalance = context.game.susPoints;
  context.clickSussy();
  assert.equal(context.game.susPoints, initialBalance + 1);
  assert.equal(JSON.parse(storage.get('sussy_clicker_save_v5')).susPoints, initialBalance + 1);

  context.game.susPoints = 10000;
  context.buyAura('click');
  assert.equal(context.game.auraBonuses.click, 1);
  assert.equal(context.game.susPoints, 0);
  context.clickSussy();
  assert.equal(context.game.susPoints, 1.1);

  context.game.totalLosses = 98;
  runInContext('Math.random = () => 0', context);
  context.gambleEverything();
  assert.equal(context.game.susPoints, 2.2);
  assert.equal(context.game.totalLosses, 98);

  runInContext('Math.random = () => 0.99', context);
  context.gambleEverything();
  assert.equal(context.game.susPoints, 0);
  assert.equal(context.game.totalLosses, 99);
  assert.equal(context.game.secretWorldUnlocked, false);
  context.gambleEverything();
  assert.equal(context.game.totalLosses, 99);
  context.clickSussy();
  context.gambleEverything();
  assert.equal(context.game.totalLosses, 100);
  assert.equal(context.game.secretWorldUnlocked, true);
  const saved = JSON.parse(storage.get('sussy_clicker_save_v5'));
  assert.equal(saved.totalLosses, 100);
  assert.equal(saved.secretWorldUnlocked, true);
});
