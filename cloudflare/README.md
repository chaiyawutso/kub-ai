# Agent Quests on Cloudflare

This prebuilt package runs the game on a public `workers.dev` URL in your own Cloudflare account. Its new D1 database starts with an empty leaderboard. Your existing ChatGPT Site keeps its URL and scores.

## First deployment

Install [Node.js](https://nodejs.org/) 24 LTS and open a terminal in the extracted folder containing `wrangler.jsonc`. You need a [Cloudflare account](https://dash.cloudflare.com/). No game build is required.

1. Sign in, confirm the target account and create the [D1 database](https://developers.cloudflare.com/workers/wrangler/commands/d1/#d1-create) once.

   ```sh
   npx wrangler@4 login
   npx wrangler@4 whoami
   npx wrangler@4 d1 create siam-shift-testnet --location=apac --update-config=false
   ```

2. In `wrangler.jsonc`, replace the all-zero `database_id` with the UUID printed by the create command. Keep the binding name `DB`. Check that `WALLETCONNECT_PROJECT_ID` contains your public 32-character [Reown project ID](https://dashboard.reown.com/). The browser receives this value. Keep private keys and recovery phrases out of this file.

3. Check the bundle, apply the [database migrations](https://developers.cloudflare.com/d1/reference/migrations/) and publish the Worker.

   ```sh
   npx wrangler@4 deploy --dry-run
   npx wrangler@4 d1 migrations apply siam-shift-testnet --remote
   npx wrangler@4 deploy
   ```

4. Copy the HTTPS origin printed by Wrangler. In Reown, add that exact origin to the project's [allowlist](https://docs.reown.com/cloud/relay#allowlist). Keep your existing ChatGPT Site origin on the list if both copies use this project ID. Allow up to 15 minutes for changes to take effect.

5. To read Solana balances through [Helius](https://www.helius.dev/docs/api-reference/authentication), run the command below, then enter the API key at the hidden prompt. For a masked Devnet endpoint, use `HELIUS_DEVNET_URL` instead. Keep both values out of the public config. Without either setting the Worker uses the Solana public Devnet endpoint.

   ```sh
   npx wrangler@4 secret put HELIUS_API_KEY
   ```

6. Open the new URL in Chrome. Select **Connect wallet**, choose **KUB Testnet** or **Solana Devnet**, and scan the QR in the matching wallet. Check the network before approving. Solana shows the balance provider below the SOL amount. Finish a run to verify the leaderboard.

## Updates and limits

For updates, keep your configured `wrangler.jsonc`, replace the prebuilt files, then repeat step 3. Use the game at the root URL. The Worker handles requests first and loads `public/game.html` through the [ASSETS binding](https://developers.cloudflare.com/workers/static-assets/binding/).

The game fits the [Workers Free size limits](https://developers.cloudflare.com/workers/platform/limits/). Each static file may be up to 25 MiB. Free accounts have a daily limit of 100,000 Worker requests, including this game's regular score and presence checks. [D1 usage limits](https://developers.cloudflare.com/d1/platform/limits/) apply separately.

Portions © 2025 Reown, Inc. All Rights Reserved. The game serves the WalletConnect license at `/wallet-notices`.
