import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

test('accounts award only server-verified cipher points and keep account data private', async (t) => {
  const dataDirectory = await mkdtemp(join(tmpdir(), 'sussy-clickr-test-'));
  const server = spawn(process.execPath, [join(root, 'server.mjs')], {
    cwd: root,
    env: { ...process.env, DATA_DIR: dataDirectory, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let output = '';
  let errors = '';
  server.stdout.setEncoding('utf8');
  server.stderr.setEncoding('utf8');
  server.stdout.on('data', (chunk) => { output += chunk; });
  server.stderr.on('data', (chunk) => { errors += chunk; });

  t.after(async () => {
    if (server.exitCode === null) {
      server.kill();
      await once(server, 'exit');
    }
    await rm(dataDirectory, { recursive: true, force: true });
  });

  const deadline = Date.now() + 5000;
  let baseUrl;
  while (Date.now() < deadline) {
    const port = /http:\/\/localhost:(\d+)/.exec(output)?.[1];
    if (port) {
      baseUrl = `http://localhost:${port}`;
      break;
    }
    if (server.exitCode !== null) assert.fail(`Server exited early: ${errors}`);
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  assert.ok(baseUrl, `Server did not start: ${errors}`);

  const home = await fetch(baseUrl);
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.match(homeHtml, /href="account\.html"/);
  assert.doesNotMatch(homeHtml, /id="account-form"/);

  const accountPage = await fetch(`${baseUrl}/account.html`);
  assert.equal(accountPage.status, 200);
  assert.match(await accountPage.text(), /id="account-form"/);

  const sessionResponse = await fetch(`${baseUrl}/api/auth/me`);
  assert.match(sessionResponse.headers.get('content-type'), /application\/json/);
  assert.deepEqual(await sessionResponse.json(), { user: null });

  const unauthenticated = await fetch(`${baseUrl}/api/leaderboard/challenge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}'
  });
  assert.equal(unauthenticated.status, 401);

  const credentials = { username: 'test_player', password: 'a long test password' };
  const registration = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  assert.equal(registration.status, 201);
  const cookie = registration.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie);

  const forgedScore = await fetch(`${baseUrl}/api/leaderboard`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ score: 1e63 })
  });
  assert.equal(forgedScore.status, 404);

  const challengeResponse = await fetch(`${baseUrl}/api/leaderboard/challenge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: '{}'
  });
  assert.equal(challengeResponse.status, 201);
  const challenge = await challengeResponse.json();
  assert.equal(challenge.attempts, 6);
  assert.equal('code' in challenge, false);

  const resumedChallengeResponse = await fetch(`${baseUrl}/api/leaderboard/challenge`, {
    headers: { Cookie: cookie }
  });
  assert.equal(resumedChallengeResponse.status, 200);
  assert.deepEqual(await resumedChallengeResponse.json(), {
    challengeId: challenge.challengeId,
    attempts: 6
  });

  const invalidGuess = await fetch(`${baseUrl}/api/leaderboard/solve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ challengeId: challenge.challengeId, guess: '123' })
  });
  assert.equal(invalidGuess.status, 400);

  const board = await (await fetch(`${baseUrl}/api/leaderboard`)).json();
  assert.deepEqual(board.leaderboard, []);

  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  assert.equal(login.status, 200);

  const exposedData = await fetch(`${baseUrl}/data/accounts.json`);
  assert.equal(exposedData.status, 403);
  const storedAccounts = await readFile(join(dataDirectory, 'accounts.json'), 'utf8');
  assert.equal(storedAccounts.includes(credentials.password), false);
});
