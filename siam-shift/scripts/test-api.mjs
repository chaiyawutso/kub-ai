import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';

// Minimal SQLite implementation of the D1 calls used by this game.
export function createTestDB(filename = ':memory:') {
  const sqlite = new DatabaseSync(filename);
  sqlite.exec('PRAGMA foreign_keys = ON');
  const directory = new URL('../drizzle/', import.meta.url);
  const migrations = readdirSync(directory).filter(file => file.endsWith('.sql')).sort();
  const applied = sqlite.prepare('PRAGMA user_version').get().user_version;
  for (const migration of migrations.slice(applied)) {
    const file = readFileSync(new URL(migration, directory), 'utf8');
    sqlite.exec('BEGIN');
    for (const query of file.split('--> statement-breakpoint')) {
      if (query.trim()) sqlite.exec(query);
    }
    sqlite.exec('PRAGMA user_version = ' + (migrations.indexOf(migration) + 1));
    sqlite.exec('COMMIT');
  }
  return {
    prepare(query) {
      const statement = sqlite.prepare(query);
      let bound = [];
      return {
        bind(...params) { bound = params; return this; },
        async first() { return statement.get(...bound) ?? null; },
        all() { return { results: statement.all(...bound), success: true }; }
      };
    },
    async batch(commands) {
      sqlite.exec('BEGIN');
      try {
        const output = commands.map(command => command.all());
        sqlite.exec('COMMIT');
        return output;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    close() { sqlite.close(); }
  };
}

async function run() {
  const source = ['rules', 'api'].map(file =>
    readFileSync(new URL('../worker/' + file + '.js', import.meta.url), 'utf8')).join('\n');
  const code = source + '\nexport {api, rewards, durations, jobTerms};';
  const { api, rewards, durations, jobTerms } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
  const DB = createTestDB();
  const origin = 'https://example.test';
  const originalTime = Date.now;
  let now = 1800000000000;
  Date.now = () => now;
  async function send(player, route, payload, extraHeaders = {}) {
    const headers = { origin, ...extraHeaders };
    if (player.cookie) headers.cookie = 'other=test; ' + player.cookie;
    const post = payload !== undefined;
    if (post) headers['content-type'] ??= 'application/json; charset=utf-8';
    const request = new Request(origin + '/api/' + route, {
      method: post ? 'POST' : 'GET', headers, body: post ? JSON.stringify(payload) : undefined
    });
    const response = await api(request, { DB });
    assert.match(response.headers.get('cache-control'), /no-store/);
    const cookie = response.headers.get('set-cookie');
    if (cookie) {
      assert.match(cookie, /^__Host-siam_guest=.*; Path=\/; .*; HttpOnly; SameSite=Lax; Secure$/);
      player.cookie = cookie.split(';')[0];
    }
    const body = await response.json();
    if (response.status !== 200) assert.equal(typeof body.error, 'string');
    return { status: response.status, body };
  }
  async function get(...args) {
    const { status, body } = await send(...args);
    assert.equal(status, 200, JSON.stringify(body));
    return body;
  }
  const a = {}, b = {};
  try {
    assert.equal(rewards.length, 20);
    assert.equal(durations.length, 20);
    assert.equal(Math.min(...durations), 12);
    assert.equal(Math.max(...durations), 26);
    for (let i = 0; i < 20; i++) {
      assert.deepEqual(jobTerms(i), { seconds: durations[i], amount: rewards[i], energy: 0 });
      assert.deepEqual(jobTerms(i, 1), { seconds: Math.ceil(durations[i] * 0.65), amount: rewards[i], energy: 1 });
      assert.deepEqual(jobTerms(i, 2), { seconds: durations[i], amount: Math.round(rewards[i] * 1.4), energy: 2 });
    }
    const ids = [1, 4, 7, 8, 9], amount = 290, durationMs = 102000;
    const standard = { ids, modes: [0, 0, 0, 0, 0], seconds: [23, 26, 19, 16, 18], amounts: [65, 70, 60, 45, 50] };
    assert.equal((await send(a, 'start', { ids })).status, 401);
    assert.equal((await send(a, 'state', {})).status, 405);
    assert.equal((await send(a, 'missing')).status, 404);
    assert.deepEqual(await get(a, 'state'), { id: 1, tokens: 0, rounds: 0, rank: 0, active: null, now, total: 1, online: 1 });
    assert.equal((await get(b, 'state')).id, 2);
    assert.notEqual(a.cookie, b.cookie);
    assert.equal((await get(a, 'state')).id, 1);
    assert.notEqual((await DB.prepare('SELECT session_hash FROM players WHERE id=1').first()).session_hash,
      a.cookie.split('=')[1]);
    assert.deepEqual(await get(a, 'board'), { top: [], online: 2, total: 2, peers: [] });
    assert.equal((await send(a, 'start', { ids }, { origin: 'https://other.test' })).status, 403);
    assert.equal((await send(a, 'start', { ids }, { 'sec-fetch-site': 'cross-site' })).status, 403);
    assert.equal((await send(a, 'start', { ids }, { 'content-type': 'text/plain' })).status, 415);
    assert.equal((await send(a, 'start', { ids, pad: 'x'.repeat(1500) })).status, 413);
    for (const invalid of [null, 1, [], [1, 2], [1, 2, 3, 4, 5, 6], [0, 0, 0, 0, 0],
      [1, 2, 3, 4, '5'], [1, 2, 3, 4, -1], [1, 2, 3, 4, 20], [1, 2, 3, 4, 0.5]]) {
      assert.equal((await send(a, 'start', { ids: invalid })).status, 400);
    }
    for (const modes of [null, 1, [], [1, 2, 0], [0, 1, 1, 1, 1, 1], [2, 2, 1, 1, 1],
      [1, 1, 1, 1, '1'], [0, 0, 0, 0, -1], [0, 0, 0, 0, 3], [0, 0, 0, 0, 0.5]]) {
      assert.equal((await send(a, 'start', { ids, modes })).status, 400);
    }
    const starts = await Promise.all([send(a, 'start', { ids, amount: 9999, durationMs: 1 }), send(a, 'start', { ids })]);
    assert.deepEqual(starts.map(result => result.status).sort(), [200, 409]);
    const active = (await get(a, 'state')).active;
    const key = active.key;
    assert.deepEqual(active, { ...standard, key, start: now });
    assert.deepEqual((await get(b, 'board')).peers, [{ id: 1, ...standard, start: now }]);
    assert.deepEqual((await get(a, 'board')).peers, []);
    assert.equal((await send(a, 'finish', { key: null })).status, 400);
    assert.equal((await send(b, 'cancel', { key })).status, 409);
    now += 60000;
    assert.equal((await send(a, 'finish', { key, version: 1, durationMs: 60000 })).status, 409);
    assert.equal((await get(b, 'board')).peers.length, 1);
    assert.deepEqual((await get(a, 'state')).active, active);
    now += durationMs - 60001;
    assert.equal((await send(a, 'finish', { key, now: now + 100000 })).status, 409);
    assert.equal((await get(a, 'ledger')).entries.length, 0);
    now += 1;
    assert.deepEqual((await get(b, 'board')).peers, []);
    assert.equal((await send(b, 'finish', { key })).status, 409);
    const finishes = await Promise.all(Array.from({ length: 5 }, () => get(a, 'finish', { key, amount: 100000 })));
    for (const result of finishes) {
      assert.deepEqual(result, { id: 1, tokens: amount, rounds: 1, rank: 1, active: null, now, total: 2, online: 2 });
    }
    assert.deepEqual((await get(a, 'ledger')).entries, [{ key, ...standard, start: now - durationMs, finish: now, amount }]);
    assert.equal((await get(b, 'ledger')).entries.length, 0);
    assert.equal((await send(a, 'ledger?before=abc')).status, 400);
    assert.equal((await get(a, 'ledger?before=' + now)).entries.length, 0);
    const second = (await get(a, 'start', { ids })).active;
    assert.deepEqual((await get(a, 'finish', { key })).active, second);
    assert.equal((await get(a, 'cancel', second)).active, null);
    now += 90001;
    assert.equal((await send(a, 'finish', second)).status, 409);
    assert.equal((await get(b, 'board')).online, 1);
    assert.equal((await get(b, 'state')).total, 2);
    assert.equal((await get(b, 'state')).online, 1);
    const tie = (await get(b, 'start', { ids })).active;
    now += durationMs;
    assert.equal((await get(b, 'finish', tie)).rank, 2);
    const more = (await get(b, 'start', { ids })).active;
    now += durationMs;
    await get(b, 'finish', more);
    assert.deepEqual((await get(a, 'board')).top, [
      { id: 2, tokens: amount * 2, rounds: 2, rank: 1 },
      { id: 1, tokens: amount, rounds: 1, rank: 2 }
    ]);
    assert.equal((await get(a, 'state')).rank, 2);

    for (let n = 0; n < 100; n++) {
      const round = (await get(a, 'start', { ids })).active;
      now += durationMs;
      await get(a, 'finish', round);
    }
    const history = await get(a, 'ledger');
    assert.equal(history.entries.length, 100);
    assert.equal(history.tokens, amount * 101);
    const last = await get(a, 'ledger?before=' + history.next);
    assert.equal(last.entries.length, 1);
    assert.equal(last.next, null);
    assert.equal(last.entries[0].key, key);
    const fake = { cookie: b.cookie.slice(0, -1) + 'x' };
    assert.equal((await send(fake, 'ledger')).status, 401);
    assert.equal((await get(fake, 'state')).id, 3);
    const mixed = { ids, modes: [1, 2, 1, 0, 2], seconds: [15, 26, 13, 16, 18], amounts: [65, 98, 60, 45, 70] };
    const current = (await get(fake, 'start', { ids, modes: mixed.modes,
      amounts: [9999], seconds: [1], durationMs: 1, energy: 0 })).active;
    assert.deepEqual(current, { ...mixed, key: current.key, start: now });
    assert.deepEqual((await get(b, 'board')).peers, [{ id: 3, ...mixed, start: now }]);
    now += 87999;
    assert.equal((await send(fake, 'finish', current)).status, 409);
    assert.equal((await get(b, 'board')).peers.length, 1);
    now++;
    assert.equal((await get(b, 'board')).peers.length, 0);
    assert.equal((await get(fake, 'finish', current)).tokens, 338);
    assert.deepEqual((await get(fake, 'ledger')).entries, [{ ...current, finish: now, amount: 338 }]);

    // Simulate an existing guest who earned a v1 receipt and still has a v1
    // round in progress. The database stores just the job array for both.
    const oldGuest = {}, oldKey = crypto.randomUUID(), oldReceipt = crypto.randomUUID();
    const oldId = (await get(oldGuest, 'state')).id;
    await DB.batch([
      DB.prepare('INSERT INTO rewards_ledger VALUES (?, ?, ?, ?, ?, ?)')
        .bind(oldReceipt, oldId, JSON.stringify(ids), now - 60000, now, amount),
      DB.prepare('UPDATE players SET tokens=?, rounds=1, active_key=?, jobs=?, started=?, prize=? WHERE id=?')
        .bind(amount, oldKey, JSON.stringify(ids), now, amount, oldId)
    ]);
    const legacy = { ...standard, seconds: [12, 12, 12, 12, 12] };
    assert.deepEqual((await get(oldGuest, 'state')).active, { ...legacy, key: oldKey, start: now });
    assert.deepEqual((await get(b, 'board')).peers, [{ id: oldId, ...legacy, start: now }]);
    now += 59999;
    assert.equal((await send(oldGuest, 'finish', { key: oldKey })).status, 409);
    now++;
    assert.equal((await get(b, 'board')).peers.length, 0);
    assert.equal((await get(oldGuest, 'finish', { key: oldKey })).tokens, amount * 2);
    assert.deepEqual((await get(oldGuest, 'ledger')).entries, [
      { ...legacy, key: oldKey, start: now - 60000, finish: now, amount },
      { ...legacy, key: oldReceipt, start: now - 120000, finish: now - 60000, amount }
    ]);
    assert.deepEqual((await get(oldGuest, 'start', { ids })).active.seconds, standard.seconds);
    console.log('PASS: sessions, privacy, origin, validation, energy budget, timed awards, retries, cancellation, ranking, presence, ledger pagination and v1 compatibility.');
  } finally {
    Date.now = originalTime;
    DB.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await run();
