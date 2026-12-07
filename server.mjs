import { createServer } from 'node:http';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createHash, randomBytes, randomInt, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { extname, join, relative, resolve, sep } from 'node:path';

const scrypt = promisify(scryptCallback);
const root = process.cwd();
const dataDirectory = resolve(process.env.DATA_DIR || join(root, 'data'));
const dataFile = join(dataDirectory, 'accounts.json');
const port = process.env.PORT === undefined ? 3000 : Number(process.env.PORT);
const sessionLifetime = 7 * 24 * 60 * 60 * 1000;
const authLimitWindow = 15 * 60 * 1000;
const authLimit = 12;
const sessions = new Map();
const authAttempts = new Map();
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};
const allowedStaticExtensions = new Set(['.css', '.html', '.ico', '.js', '.jpg', '.jpeg', '.png', '.svg', '.webp', '.woff', '.woff2']);

let database = { scoreVersion: 1, users: [] };
let databaseReady;
let mutationQueue = Promise.resolve();

if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error('PORT must be an integer between 0 and 65535.');
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function json(response, status, value, headers = {}) {
  response.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    ...headers
  });
  response.end(JSON.stringify(value));
}

async function ensureDatabase() {
  if (!databaseReady) {
    databaseReady = (async () => {
      await mkdir(dataDirectory, { recursive: true, mode: 0o700 });
      try {
        const parsed = JSON.parse(await readFile(dataFile, 'utf8'));
        if (!parsed || !Array.isArray(parsed.users)) throw new Error('Invalid account database format.');
        database = {
          scoreVersion: 1,
          users: parsed.users.map((user) => ({
            ...user,
            score: parsed.scoreVersion === 1 ? Math.max(0, Math.floor(Number(user.score) || 0)) : 0
          }))
        };
        if (parsed.scoreVersion !== 1) await persistDatabase();
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        await persistDatabase();
      }
    })();
  }
  await databaseReady;
}

async function persistDatabase() {
  await mkdir(dataDirectory, { recursive: true, mode: 0o700 });
  const temporaryFile = `${dataFile}.${process.pid}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(database), { mode: 0o600 });
  await rename(temporaryFile, dataFile);
}

function updateDatabase(update) {
  const result = mutationQueue.then(async () => {
    await ensureDatabase();
    const previous = database;
    database = structuredClone(database);
    try {
      const value = await update(database);
      await persistDatabase();
      return value;
    } catch (error) {
      database = previous;
      throw error;
    }
  });
  mutationQueue = result.catch(() => {});
  return result;
}

function sessionCookie(token, request) {
  const secure = request.socket.encrypted || request.headers['x-forwarded-proto']?.split(',')[0].trim() === 'https';
  return `sussy_session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${sessionLifetime / 1000}${secure ? '; Secure' : ''}`;
}

function getSession(request) {
  const cookie = request.headers.cookie || '';
  const token = cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith('sussy_session='))?.slice('sussy_session='.length);
  if (!token) return null;
  const session = sessions.get(hashToken(token));
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(hashToken(token));
    return null;
  }
  return session;
}

function getClientAddress(request) {
  return request.socket.remoteAddress || 'unknown';
}

function enforceAuthLimit(request) {
  const now = Date.now();
  const key = getClientAddress(request);
  const attempts = (authAttempts.get(key) || []).filter((time) => now - time < authLimitWindow);
  if (attempts.length >= authLimit) {
    authAttempts.set(key, attempts);
    return false;
  }
  attempts.push(now);
  authAttempts.set(key, attempts);
  return true;
}

async function readJson(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 16_384) throw Object.assign(new Error('Request body is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid JSON object.');
    return value;
  } catch {
    throw Object.assign(new Error('Request body must be a JSON object.'), { status: 400 });
  }
}

function publicUser(user) {
  return { username: user.username, score: user.score };
}

function startSession(user, request, response, status = 200) {
  const now = Date.now();
  for (const [key, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(key);
  }
  const token = randomBytes(32).toString('base64url');
  sessions.set(hashToken(token), {
    userId: user.id,
    expiresAt: now + sessionLifetime,
    challenge: null,
    lastGuessAt: 0
  });
  json(response, status, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(token, request) });
}

async function handleApi(request, response, pathname) {
  await ensureDatabase();

  if (request.method === 'GET' && pathname === '/api/auth/me') {
    const session = getSession(request);
    const user = session && database.users.find((entry) => entry.id === session.userId);
    json(response, 200, { user: user ? publicUser(user) : null });
    return;
  }

  if (request.method === 'GET' && pathname === '/api/leaderboard') {
    const users = [...database.users]
      .sort((left, right) => right.score - left.score || left.username.localeCompare(right.username))
      .slice(0, 20)
      .map(({ username, score }) => ({ username, score }));
    json(response, 200, { leaderboard: users });
    return;
  }

  if (request.method === 'POST' && ['/api/auth/register', '/api/auth/login'].includes(pathname)) {
    if (!enforceAuthLimit(request)) {
      request.resume();
      json(response, 429, { error: 'Too many account attempts. Try again later.' });
      return;
    }
    const body = await readJson(request);
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username) || password.length < 12 || password.length > 128) {
      json(response, 400, { error: 'Use a 3–20 character username (letters, numbers, underscores) and a 12–128 character password.' });
      return;
    }

    if (pathname === '/api/auth/register') {
      const salt = randomBytes(16);
      const passwordHash = await scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
      const user = await updateDatabase((db) => {
        if (db.users.some((entry) => entry.username.toLowerCase() === username.toLowerCase())) {
          throw Object.assign(new Error('That username is already in use.'), { status: 409 });
        }
        const created = {
          id: randomBytes(16).toString('hex'),
          username,
          salt: salt.toString('hex'),
          passwordHash: Buffer.from(passwordHash).toString('hex'),
          score: 0,
          lastChallengeAt: 0
        };
        db.users.push(created);
        return created;
      });
      startSession(user, request, response, 201);
      return;
    }

    const user = database.users.find((entry) => entry.username.toLowerCase() === username.toLowerCase());
    if (!user) {
      await scrypt(password, Buffer.alloc(16), 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
      json(response, 401, { error: 'Username or password is incorrect.' });
      return;
    }
    const candidate = Buffer.from(await scrypt(password, Buffer.from(user.salt, 'hex'), 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }));
    const expected = Buffer.from(user.passwordHash, 'hex');
    if (candidate.length !== expected.length || !timingSafeEqual(candidate, expected)) {
      json(response, 401, { error: 'Username or password is incorrect.' });
      return;
    }
    startSession(user, request, response);
    return;
  }

  if (request.method === 'POST' && pathname === '/api/auth/logout') {
    const session = getSession(request);
    if (session) {
      const cookie = request.headers.cookie || '';
      const token = cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith('sussy_session='))?.slice('sussy_session='.length);
      if (token) sessions.delete(hashToken(token));
    }
    json(response, 200, { user: null }, { 'Set-Cookie': 'sussy_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' });
    return;
  }

  if (request.method === 'GET' && pathname === '/api/leaderboard/challenge') {
    const session = getSession(request);
    if (!session) {
      json(response, 401, { error: 'Sign in to view your Coderot Cipher challenge.' });
      return;
    }
    if (session.challenge?.expiresAt <= Date.now()) session.challenge = null;
    json(response, 200, {
      challengeId: session.challenge?.id || null,
      attempts: session.challenge ? 6 - session.challenge.attempts : 0
    });
    return;
  }

  if (request.method === 'POST' && pathname === '/api/leaderboard/challenge') {
    const session = getSession(request);
    if (!session) {
      json(response, 401, { error: 'Sign in to start a verified leaderboard challenge.' });
      return;
    }
    const now = Date.now();
    const user = await updateDatabase((db) => {
      const entry = db.users.find((candidate) => candidate.id === session.userId);
      if (!entry) throw Object.assign(new Error('Account no longer exists.'), { status: 401 });
      if (now - (Number(entry.lastChallengeAt) || 0) < 60_000) {
        throw Object.assign(new Error('You can start one verified cipher per minute.'), { status: 429 });
      }
      entry.lastChallengeAt = now;
      return entry;
    });
    const digits = [...'0123456789'];
    let code = '';
    while (code.length < 6) code += digits.splice(randomInt(digits.length), 1)[0];
    session.challenge = {
      id: randomBytes(16).toString('base64url'),
      code,
      attempts: 0,
      expiresAt: now + 2 * 60 * 1000
    };
    json(response, 201, { challengeId: session.challenge.id, attempts: 6, username: user.username });
    return;
  }

  if (request.method === 'POST' && pathname === '/api/leaderboard/solve') {
    const session = getSession(request);
    if (!session) {
      json(response, 401, { error: 'Sign in to submit a Coderot Cipher result.' });
      return;
    }
    const body = await readJson(request);
    const challenge = session.challenge;
    if (!challenge || challenge.id !== body.challengeId) {
      json(response, 409, { error: 'Start a new cipher before submitting a guess.' });
      return;
    }
    if (challenge.expiresAt <= Date.now()) {
      session.challenge = null;
      json(response, 410, { error: 'That cipher expired. Start a new one.' });
      return;
    }
    if (typeof body.guess !== 'string' || !/^\d{6}$/.test(body.guess) || new Set(body.guess).size !== 6) {
      json(response, 400, { error: 'Enter six different digits.' });
      return;
    }
    if (Date.now() - session.lastGuessAt < 1000) {
      json(response, 429, { error: 'Pause briefly between guesses.' });
      return;
    }
    session.lastGuessAt = Date.now();
    challenge.attempts += 1;
    const exact = [...body.guess].filter((digit, index) => digit === challenge.code[index]).length;
    if (exact !== 6) {
      const attemptsRemaining = Math.max(0, 6 - challenge.attempts);
      if (!attemptsRemaining) session.challenge = null;
      json(response, 200, { solved: false, exact, attemptsRemaining });
      return;
    }
    const points = 1100 - challenge.attempts * 100;
    session.challenge = null;
    const user = await updateDatabase((db) => {
      const entry = db.users.find((candidate) => candidate.id === session.userId);
      if (!entry) throw Object.assign(new Error('Account no longer exists.'), { status: 401 });
      entry.score += points;
      return entry;
    });
    json(response, 200, { solved: true, points, user: publicUser(user) });
    return;
  }

  json(response, 404, { error: 'API route not found.' });
}

async function serveStatic(request, response, pathname) {
  const requestedPath = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
  const file = resolve(root, `.${requestedPath}`);
  const relativePath = relative(root, file);
  const pathParts = relativePath.split(sep);
  if (
    relativePath.startsWith(`..${sep}`) ||
    relativePath === '..' ||
    file === root ||
    pathParts.some((part) => part.startsWith('.') || part === 'data' || part === 'node_modules') ||
    !allowedStaticExtensions.has(extname(file).toLowerCase())
  ) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }
  try {
    const info = await readFile(file);
    response.writeHead(200, {
      'Cache-Control': 'no-cache',
      'Content-Length': info.length,
      'Content-Type': contentTypes[extname(file).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(request.method === 'HEAD' ? undefined : info);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    throw error;
  }
}

const server = createServer(async (request, response) => {
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname.startsWith('/api/')) {
      await handleApi(request, response, pathname);
    } else if (request.method === 'GET' || request.method === 'HEAD') {
      await serveStatic(request, response, pathname);
    } else {
      json(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET, HEAD' });
    }
  } catch (error) {
    console.error('Request failed:', error);
    if (!response.headersSent) json(response, error.status || 500, { error: error.status ? error.message : 'The request could not be completed.' });
    else response.destroy();
  }
});

server.listen(port, () => {
  console.log(`Sussy Clickr is running on http://localhost:${server.address().port}`);
});
