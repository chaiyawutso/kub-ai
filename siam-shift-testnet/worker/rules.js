// Job order follows the quest list. The client previews these terms and the
// server computes and freezes them independently when a round starts.
const rewards = [40,65,50,45,70,40,55,60,45,50,65,50,35,55,60,70,60,45,65,50];
const durations = [12,23,15,17,26,14,20,19,16,18,22,17,13,21,20,24,21,15,25,18];

const solanaDevnetRpc = 'https://api.devnet.solana.com/';

function solanaBalanceRequest(address) {
  return JSON.stringify({
    jsonrpc: '2.0', id: 1, method: 'getBalance',
    params: [address, {commitment: 'confirmed'}]
  });
}

function readSolanaBalance(response) {
  const lamports = response?.result?.value;
  if (response?.error || !Number.isSafeInteger(lamports) || lamports < 0) {
    throw new Error('Invalid Solana Devnet balance.');
  }
  return lamports;
}

function validSolAddress(address) {
  if (typeof address !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) return false;
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let n = 0n;
  for (const c of address) n = n * 58n + BigInt(alphabet.indexOf(c));
  const leadingZeros = address.match(/^1*/)[0].length;
  return leadingZeros + (n ? Math.ceil(n.toString(16).length / 2) : 0) === 32;
}

function jobTerms(id, mode = 0) {
  return {
    seconds: mode === 1 ? Math.ceil(durations[id] * 65 / 100) : durations[id],
    amount: mode === 2 ? Math.round(rewards[id] * 140 / 100) : rewards[id],
    energy: mode
  };
}
