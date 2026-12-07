import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';

async function createCasino() {
  const html = await readFile(new URL('../casino.html', import.meta.url), 'utf8');
  const data = await readFile(new URL('../data.js', import.meta.url), 'utf8');
  const teams = await readFile(new URL('../team-data.js', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map((match) => match[1])
    .find((source) => source.includes('function playPlinko()'));
  assert.ok(script, 'Casino script is present');

  const elements = new Map();
  const timers = new Map();
  const frames = new Map();
  let nextId = 0;
  const canvas = new Proxy({}, {
    get(target, key) {
      if (key === 'createLinearGradient') return () => ({ addColorStop() {} });
      return target[key] || (() => {});
    }
  });
  function element() {
    return {
      value: '', disabled: false, style: {}, dataset: {},
      width: 520, height: 500,
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute() {}, appendChild() {}, remove() {}, addEventListener() {},
      getContext() { return canvas; },
      querySelector() { return element(); }, querySelectorAll() { return []; }
    };
  }
  const document = {
    body: element(), head: element(),
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    },
    createElement: element,
    querySelector() { return element(); },
    querySelectorAll() { return []; }
  };
  const storage = new Map();
  const localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key)
  };
  const context = createContext({
    console, document, localStorage,
    location: { pathname: '/casino.html' },
    performance: { now: () => 0 },
    addEventListener() {},
    setTimeout(callback) { const id = ++nextId; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
    requestAnimationFrame(callback) { const id = ++nextId; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); }
  });
  context.window = context;
  document.getElementById('plinko-bet').value = '10';
  document.getElementById('powerscale-bet').value = '10';
  runInContext(data, context);
  runInContext(teams, context);
  runInContext(script, context);
  context.game.susPoints = 10000;
  return { context, elements, timers, frames, canvas };
}

test('PowerScale settles repeated rounds and replaces both fighters', async () => {
  const { context, elements, timers } = await createCasino();
  runInContext('Math.random = () => 0', context);
  for (let round = 0; round < 4; round++) {
    const before = runInContext('[currentPowerScaleMatchup.a, currentPowerScaleMatchup.b]', context);
    context.playPowerScale('a');
    assert.equal(elements.get('powerscale-side-a').disabled, true);
    const callback = [...timers.values()][0];
    timers.clear();
    callback();
    const after = runInContext('[currentPowerScaleMatchup.a, currentPowerScaleMatchup.b]', context);
    assert.notEqual(after[0], after[1]);
    assert.ok(after.every((fighter) => !before.includes(fighter)));
    assert.equal(elements.get('powerscale-side-a').disabled, false);
  }
});

test('Plinko completes repeated drops when animation frames stall', async () => {
  const { context, elements, timers, frames } = await createCasino();
  runInContext('Math.random = () => 0', context);
  for (let round = 0; round < 4; round++) {
    const before = context.game.susPoints;
    const drop = context.playPlinko();
    assert.equal(elements.get('plinko-drop').disabled, true);
    const stalledFrame = [...frames.values()][0];
    const finish = [...timers.values()][0];
    finish();
    stalledFrame(3000);
    await drop;
    assert.equal(context.game.susPoints, before + 140);
    assert.equal(elements.get('plinko-drop').disabled, false);
    assert.match(elements.get('plinko-result').innerText, /Payout: 150/);
    assert.equal(frames.size, 0);
    assert.equal(timers.size, 0);
  }
});

test('Plinko settles once when its animation completes normally', async () => {
  const { context, elements, timers, frames } = await createCasino();
  runInContext('Math.random = () => 0', context);
  const before = context.game.susPoints;
  const drop = context.playPlinko();
  const frame = [...frames.values()][0];
  frame(3000);
  await drop;
  assert.equal(context.game.susPoints, before + 140);
  assert.equal(elements.get('plinko-drop').disabled, false);
  assert.equal(timers.size, 0);
});

test('Plinko reports a drawing failure without settling the wager', async () => {
  const { context, elements, frames, canvas } = await createCasino();
  const before = context.game.susPoints;
  const drop = context.playPlinko();
  canvas.clearRect = () => { throw new Error('Canvas failed'); };
  [...frames.values()][0](100);
  await drop;
  assert.equal(context.game.susPoints, before);
  assert.equal(elements.get('plinko-drop').disabled, false);
  assert.match(elements.get('plinko-path').innerText, /not settled/);
});
