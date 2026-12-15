# SIAM SHIFT

Explore a 7,680 × 1,024 pixel city across Chinatown, Stadium, Siam & Chula, Ratchaprasong and Lumphini. Use the arrow keys or drag one finger to walk between runs. Drag with a mouse or two fingers to pan, tap a street or use Map to travel. The directory lists 50 residents with weekly schedules.

Choose five of the 20 quests with **Plan quests**. Tap **Set strategy** to spend up to six energy. Standard costs zero. Express uses one to run in 65% of the normal time, rounded up to the nearest second. Bonus uses two to pay 40% more. Save the plan, then choose **Start run**. The live timer shows both the current quest and the remaining time for the complete run. The HUD shows the current agent, online profiles in the last 90 seconds and all guest profiles.

## Local development

Use Node.js 24. Run from this directory.

```sh
npm run build
npm run validate
node scripts/test-api.mjs
node scripts/test-world.mjs
node scripts/test-input.mjs
node scripts/preview.mjs
```

Open http://127.0.0.1:4176/ in Chrome. The preview uses in-memory SQLite. Rebuild and reload to see edits. Run `node scripts/assemble.mjs --standalone` to also write a self-contained offline HTML file one directory above this checkout. Open that HTML directly in Chrome. Offline progress stays in the current browser and never enters the hosted leaderboard.

## Hosting and data

Sites publishes the single generated Worker module at `dist/server/index.js` with D1 binding DB. The hosting package supplies the schema migrations from drizzle. The owner controls the Site. Each visitor receives a random, HTTP-only guest cookie. Only the cookie digest is saved in D1. Rank and nearby rounds use pseudonymous agent numbers, with no names, addresses, or wallet credentials. Clearing cookies loses access to the associated score. The visible city clock, camera, and five seasons are per-browser settings.

Awards are off-chain game points. The server records the five job IDs, a unique round key, start and finish times in milliseconds and the integer amount. The wallet panel exports the player's ledger as unsigned JSON. A future Bitkub Chain integration would need verified wallet ownership, abuse controls and an authenticated server-side process consuming each ledger entry once. Never treat client JSON as authorization to pay or mint.

## Credits

Original game art and pixel sprites. Kanit is bundled under the SIL Open Font License in worker/OFL.txt. The stylized map uses the Chulalongkorn University campus map and BACC visitor directions linked in the in-game map. Distances are compressed for play.
