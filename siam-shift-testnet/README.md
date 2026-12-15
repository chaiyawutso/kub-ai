# Agent Quests

Pick five quests, budget six energy points, and watch your agent race through pixel-art Bangkok.

[Game description and on-chain features](Agent-Quests.md)

Choose **Connect wallet** and select **KUB Testnet** or **Solana Devnet**. Scan the live QR in a compatible WalletConnect app, or connect a browser extension directly. A scan grants read-only access after approval. Use **Disconnect** before changing networks. Browser wallets on the wrong KUB network can use **Switch to KUB Testnet**. For Solana, the game uses the approved public address to look up Devnet SOL regardless of the extension’s current cluster.

The [KUB Testnet RPC](https://www.kubchain.com/docs/EN_KUB_Chain_WhitePaper_V5.0.pdf#page=8) checks chain 25925. Solana balance requests go through the Worker to the configured Devnet RPC. Addresses never enter D1. WalletConnect pairing keys stay in tab memory and QR images are drawn locally. The game never requests a signature or sends a transaction. Guest accounts and scores are separate from the original Site.

Set the public `WALLETCONNECT_PROJECT_ID` in the hosting environment and add the site origin in [Reown](https://dashboard.reown.com/). Set `HELIUS_API_KEY` or the masked `HELIUS_DEVNET_URL` as a **server secret**. Without either value, the game uses the public Solana Devnet endpoint and can retry it directly from the browser if the Worker cannot reach it. The account panel identifies the provider. A configured Helius error returns a balance error.

Explore a 7,680 × 1,024 pixel city across Chinatown, Stadium, Siam & Chula, Ratchaprasong and Lumphini. Use the arrow keys or drag one finger to walk between runs. Drag with a mouse or two fingers to pan, tap a street or use Map to travel. The directory lists 50 residents with weekly schedules.

Choose five of the 20 quests with **Plan quests**. Tap **Set strategy** to spend up to six energy. Standard costs zero. Express uses one to run in 65% of the normal time, rounded up to the nearest second. Bonus uses two to pay 40% more. Save the plan, then choose **Start run**. The live timer shows both the current quest and the remaining time for the complete run. The HUD shows the current agent, online profiles in the last 90 seconds and all guest profiles.

## Local development

Use Node.js 24. Run from this directory.

```sh
npm ci
npm run build
npm run validate
node scripts/test-api.mjs
node scripts/test-world.mjs
node scripts/test-input.mjs
node scripts/test-wallet.mjs
node scripts/test-solana.mjs
node scripts/test-qr.mjs
node scripts/preview.mjs
```

Open http://127.0.0.1:4176/ in Chrome. The preview uses in-memory SQLite. Rebuild and reload to see edits. Run `node scripts/assemble.mjs --standalone` to write a self-contained Agent-Quests.html file one directory above this checkout. Wallet providers may require HTTPS or localhost. Offline progress stays in the current browser and never enters the hosted leaderboard.

## Hosting and data

Sites publishes the single generated Worker module at `dist/server/index.js` with D1 binding DB. The hosting package supplies the schema migrations from drizzle. The owner controls the Site. Each visitor receives a random, HTTP-only guest cookie. Only the cookie digest is saved in D1. Rank and nearby rounds use pseudonymous agent numbers, with no names, addresses, or wallet credentials. Clearing cookies loses access to the associated score. The visible city clock, camera, and five seasons are per-browser settings.

Awards are off-chain game points. The server records the five job IDs, a unique round key, start and finish times in milliseconds and the integer amount. The wallet panel exports the player's ledger as unsigned JSON. A future Bitkub Chain integration would need verified wallet ownership, abuse controls and an authenticated server-side process consuming each ledger entry once. Never treat client JSON as authorization to pay or mint.

## Credits

Portions © 2025 Reown, Inc. All Rights Reserved. The hosted `/wallet-notices` endpoint includes the WalletConnect license and QR generator attribution.

Original game art and pixel sprites. Kanit is bundled under the SIL Open Font License in worker/OFL.txt. The stylized map uses the Chulalongkorn University campus map and BACC visitor directions linked in the in-game map. Distances are compressed for play.
