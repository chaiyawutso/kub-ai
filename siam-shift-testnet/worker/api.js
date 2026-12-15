// Each guest controls a single player via a browser-bound bearer cookie.
// Only play points are recorded here. No wallet keys or blockchain transfers.
const guestBurst = new Map();
const solBurst = new Map();

// Fixed, read-only Devnet lookup. The caller cannot choose a host or an RPC method.
async function solBalance(env, address, bucket, send, error) {
  if (!validSolAddress(address)) return error(400, 'Invalid Solana address.');
  const count = solBurst.get(bucket) || 0;
  if (count >= 20) return error(429, 'Too many balance checks. Try again in a minute.');
  if (solBurst.size > 4000) solBurst.clear();
  solBurst.set(bucket, count + 1);
  const headers = {'Content-Type':'application/json'};
  let endpoint = solanaDevnetRpc;
  if (env.HELIUS_API_KEY) {
    endpoint = 'https://devnet.helius-rpc.com/';
    headers['X-Api-Key'] = env.HELIUS_API_KEY;
  } else if (env.HELIUS_DEVNET_URL) {
    if (!/^https:\/\/[a-z0-9-]+-devnet\.helius-rpc\.com\/?$/i.test(env.HELIUS_DEVNET_URL)) {
      return error(503, 'Check Helius Devnet settings.');
    }
    endpoint = env.HELIUS_DEVNET_URL;
  }
  try {
    const reply = await fetch(endpoint, {
      method: 'POST', redirect:'error', headers, signal:AbortSignal.timeout(8500),
      body: solanaBalanceRequest(address)
    });
    if (!reply.ok) throw Error();
    const lamports = readSolanaBalance(await reply.json());
    return send({network:'devnet', provider:env.HELIUS_API_KEY || env.HELIUS_DEVNET_URL ? 'Helius' : 'Solana public RPC', lamports});
  } catch {
    if (endpoint === solanaDevnetRpc) {
      return send({error:'Solana Devnet could not be reached from the server.', code:'SOLANA_PUBLIC_RPC_UNAVAILABLE'}, 502);
    }
    return error(502, 'Solana Devnet is unavailable. Try again.');
  }
}

// v1 stored an array of job IDs. v2 stores the complete server quote in
// the same JSON field, so existing active runs and receipts need no rewrite.
function readQuote(jobs) {
  const quote = JSON.parse(jobs);
  if (Array.isArray(quote)) {
    return { ids: quote, modes: quote.map(() => 0), seconds: quote.map(() => 12), amounts: quote.map(i => rewards[i]) };
  }
  const { ids, modes, seconds, amounts } = quote;
  return { ids, modes, seconds, amounts };
}

async function api(request, env) {
  const { pathname, origin, searchParams, protocol, hostname } = new URL(request.url);
  const method = request.method;
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin'
  });
  const send = (payload, status = 200) => new Response(JSON.stringify(payload), { status, headers });
  const error = (status, message) => send({ error: message }, status);
  const incoming = request.headers.get('Origin');
  const site = request.headers.get('Sec-Fetch-Site');
  if ((incoming && incoming !== origin) || (site && !['same-origin', 'none'].includes(site)) ||
      (method === 'POST' && !incoming && site !== 'same-origin')) {
    return error(403, 'Open the game from its own website.');
  }

  const read = ['/api/state', '/api/board', '/api/ledger'].includes(pathname);
  const write = ['/api/start', '/api/finish', '/api/cancel', '/api/solana'].includes(pathname);
  if (!read && !write) return error(404, 'Unknown game endpoint.');
  if (method !== (read ? 'GET' : 'POST')) return error(405, 'Method not allowed.');
  let payload, quote;
  if (write) {
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) {
      return error(415, 'Send JSON data.');
    }
    try {
      let text = '';
      const decoder = new TextDecoder();
      for await (const part of request.body) {
        if (part.byteLength + text.length > 1024) return error(413, 'Request too large.');
        text += decoder.decode(part, { stream: true });
      }
      payload = JSON.parse(text + decoder.decode());
    } catch {
      return error(400, 'Invalid JSON.');
    }
    if (pathname === '/api/solana') {
      if (!payload || Object.keys(payload).length !== 1 || !validSolAddress(payload.address)) return error(400, 'Provide one Solana address.');
    } else if (pathname === '/api/start') {
      const ids = payload?.ids;
      if (!Array.isArray(ids) || ids.length !== 5 || new Set(ids).size !== 5 ||
          !ids.every(n => Number.isInteger(n) && n >= 0 && n < 20)) {
        return error(400, 'Select five different jobs.');
      }
      const { modes = [0, 0, 0, 0, 0] } = payload;
      if (!Array.isArray(modes) || modes.length !== ids.length ||
          !modes.every(n => Number.isInteger(n) && n >= 0 && n <= 2)) {
        return error(400, 'Choose a valid mode for each job.');
      }
      const terms = ids.map((id, index) => jobTerms(id, modes[index]));
      if (terms.reduce((sum, job) => sum + job.energy, 0) > 6) {
        return error(400, 'Each round has a budget of 6 energy.');
      }
      const seconds = terms.map(job => job.seconds);
      const amounts = terms.map(job => job.amount);
      const durationMs = seconds.reduce((sum, n) => sum + n, 0) * 1000;
      quote = { ids, modes, seconds, amounts, durationMs };
    } else if (typeof payload?.key !== 'string' || !/^[0-9a-f-]{36}$/.test(payload.key)) {
      return error(400, 'Invalid round key.');
    }
  }

  const db = env.DB;
  const sql = (query, ...args) => args.length ? db.prepare(query).bind(...args) : db.prepare(query);
  const hash = async value => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return btoa(String.fromCharCode(...new Uint8Array(digest)));
  };
  const loopback = protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
  const cookieName = loopback ? 'siam_local' : '__Host-siam_guest';
  const cookie = (request.headers.get('Cookie') || '').split(';').map(c => c.trim())
    .find(c => c.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  try {
    let player;
    if (cookie && /^[0-9a-f-]{72}$/.test(cookie)) {
      player = await sql('SELECT id, seen FROM players WHERE session_hash = ?', await hash(cookie)).first();
    }
    const now = Date.now();
    if (!player) {
      if (pathname !== '/api/state') return error(401, 'Reload the game to reconnect.');
      // Best-effort per-isolate burst cap. No address is saved in the database.
      const ip = request.headers.get('CF-Connecting-IP');
      if (ip) {
        const bucket = await hash(Math.floor(now / 60000) + ':' + ip);
        const count = guestBurst.get(bucket) || 0;
        if (count >= 60) return error(429, 'Too many new players. Try again in a minute.');
        if (guestBurst.size >= 1024) guestBurst.clear();
        guestBurst.set(bucket, count + 1);
      }
      const secret = crypto.randomUUID() + crypto.randomUUID();
      player = await sql('INSERT INTO players (session_hash, seen) VALUES (?, ?) RETURNING id, seen',
        await hash(secret), now).first();
      headers.set('Set-Cookie', cookieName + '=' + secret +
        '; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax' + (loopback ? '' : '; Secure'));
    }
    const { id, seen } = player;
    if (pathname === '/api/solana') {
      const source = request.headers.get('CF-Connecting-IP') || String(id);
      return solBalance(env, payload.address, await hash(Math.floor(now/60000) + ':' + source), send, error);
    }
    const since = now - 90000;
    const population = 'SELECT (SELECT COUNT(*) FROM players) AS total, COUNT(*) AS online FROM players WHERE seen >= ?';
    const deadline = "started + CASE WHEN json_type(jobs) = 'array' THEN 60000 ELSE json_extract(jobs, '$.durationMs') END";
    const updates = [];
    if (read && now - seen >= 15000) {
      updates.push(sql('UPDATE players SET seen = MAX(seen, ?) WHERE id = ?', now, id));
    }
    if (pathname === '/api/board') {
      const [leaders, presence, nearby] = (await db.batch([...updates,
        sql('SELECT id, tokens, rounds FROM players WHERE rounds > 0 ORDER BY tokens DESC, id LIMIT 20'),
        sql(population, since),
        sql(`SELECT id, jobs, started AS start FROM players
             WHERE seen >= ? AND active_key IS NOT NULL AND ${deadline} > ? AND id != ?
             ORDER BY seen DESC, id LIMIT 32`, since, now, id)
      ])).slice(-3);
      return send({
        top: leaders.results.map((row, i) => ({ ...row, rank: i + 1 })),
        ...presence.results[0],
        peers: nearby.results.map(row => ({ id: row.id, ...readQuote(row.jobs), start: row.start }))
      });
    }

    if (pathname === '/api/ledger') {
      const before = Number(searchParams.get('before') ?? Number.MAX_SAFE_INTEGER);
      if (!Number.isSafeInteger(before) || before < 1) return error(400, 'Invalid history cursor.');
      const [summary, page] = (await db.batch([...updates,
        sql('SELECT id, tokens, rounds FROM players WHERE id = ?', id),
        sql(`SELECT round_key AS key, jobs, started AS start, finished AS finish, amount
             FROM rewards_ledger WHERE player_id = ? AND finished < ? ORDER BY finished DESC LIMIT 101`, id, before)
      ])).slice(-2);
      const entries = page.results.slice(0, 100).map(({ jobs, ...row }) => ({ ...row, ...readQuote(jobs) }));
      const next = page.results.length > 100 ? entries.at(-1).finish : null;
      return send({ ...summary.results[0], entries, next });
    }

    const clear = 'active_key = NULL, jobs = NULL, started = NULL, prize = NULL';
    if (pathname === '/api/start') {
      const amount = quote.amounts.reduce((sum, n) => sum + n, 0);
      updates.push(sql(`UPDATE players SET active_key = ?, jobs = ?, started = ?, prize = ?, seen = ?
          WHERE id = ? AND active_key IS NULL RETURNING id`,
        crypto.randomUUID(), JSON.stringify(quote), now, amount, now, id));
    } else if (pathname === '/api/cancel') {
      updates.push(sql(`UPDATE players SET ${clear}, seen = ? WHERE id = ? AND active_key = ? RETURNING id`,
        now, id, payload.key));
    } else if (pathname === '/api/finish') {
      // D1 batches are atomic. Award only by consuming the matching saved round;
      // an HTTP retry can see its receipt but cannot consume that round again.
      updates.push(
        sql(`INSERT INTO rewards_ledger (round_key, player_id, jobs, started, finished, amount)
             SELECT active_key, id, jobs, started, ?, prize FROM players
             WHERE id = ? AND active_key = ? AND ${deadline} <= ?`, now, id, payload.key, now),
        sql(`UPDATE players SET tokens = tokens + prize, rounds = rounds + 1, ${clear}, seen = ?
             WHERE id = ? AND active_key = ? AND ${deadline} <= ?`, now, id, payload.key, now),
        sql('SELECT 1 FROM rewards_ledger WHERE player_id = ? AND round_key = ?', id, payload.key)
      );
    }

    const result = await db.batch([...updates, sql(`SELECT id, tokens, rounds, active_key, jobs, started, total, online,
      CASE WHEN rounds = 0 THEN 0 ELSE 1 + (
        SELECT count(*) FROM players AS rival WHERE rival.rounds > 0
        AND (rival.tokens > me.tokens OR (rival.tokens = me.tokens AND rival.id < me.id))
      ) END AS rank FROM players AS me CROSS JOIN (${population}) WHERE id = ?`, since, id)]);
    const row = result.at(-1).results[0];
    if (write && !result.at(-2).results.length) {
      if (pathname === '/api/start') return error(409, 'A round is already in progress.');
      if (payload.key === row.active_key) return error(409, 'Your agent is still completing the round.');
      return error(409, 'No matching active round.');
    }
    const active = row.active_key ? { key: row.active_key, ...readQuote(row.jobs), start: row.started } : null;
    return send({ id, tokens: row.tokens, rounds: row.rounds, rank: row.rank,
      total: row.total, online: row.online, active, now: Date.now() });
  } catch (cause) {
    console.error('Agent Quests API failure', pathname, cause.name);
    return error(503, 'The city is temporarily unavailable. Try again.');
  }
}
