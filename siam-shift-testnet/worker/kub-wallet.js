// KUB L1 testnet. RPC from the KUB whitepaper v5, section 5.5.
const kubTestnet = {
  chainId: '0x6545',
  chainName: 'KUB Testnet',
  nativeCurrency: {name: 'Test KUB', symbol: 'tKUB', decimals: 18},
  rpcUrls: ['https://rpc-testnet.bitkubchain.io'],
  blockExplorerUrls: ['https://testnet.kubscan.com']
};

const kubWallet = (() => {
  const discovered = [];
  const solWallets = [];
  let solana = false;
  let current = null;
  let pending = false;
  let message = '';
  let panel = null;
  let pairing = null;

  function register(provider, name, isKub = false) {
    if (typeof provider?.request !== 'function') return;
    const entry = discovered.find(candidate => candidate.provider === provider);
    if (entry) {
      entry.name = name || entry.name;
      entry.isKub ||= isKub;
    } else {
      discovered.push({provider, name: name || 'Browser wallet', isKub});
    }
    if (!current && !pending) render();
  }

  function discover() {
    solWallets.length = 0;
    const phantom = window.phantom?.solana || window.solana;
    for (const [provider,name] of [[phantom,phantom?.isPhantom?'Phantom':'Solana wallet'],[window.solflare,'Solflare']]) {
      if (typeof provider?.connect === 'function' && !solWallets.some(a=>a.provider===provider)) solWallets.push({provider,name});
    }
    const injected = window.ethereum;
    if (Array.isArray(injected?.providers)) {
      for (const provider of injected.providers) {
        if (!discovered.some(entry => entry.provider === provider)) {
          register(provider, provider?.isMetaMask ? 'MetaMask' : 'Browser wallet');
        }
      }
    } else if (injected && !discovered.some(entry => entry.provider === injected)) {
      register(injected, injected.isMetaMask ? 'MetaMask' : 'Browser wallet');
    }
    window.dispatchEvent(new Event('eip6963:requestProvider'));
  }

  function selectNetwork(useSolana) {
    if (pending || current || useSolana === solana) return;
    stopQR();
    solana = useSolana;
    message = '';
    discover();
    render();
    startQR();
  }

  function setPanel(node) {
    panel = node;
    discover();
    render();
    if (current && !pending) refresh();
    else if (!pending) startQR();
  }

  function stopQR() {
    if (pairing) {
      clearTimeout(pairing.timeout);
      clearInterval(pairing.tick);
      pairing.abort.abort();
      pairing = null;
    }
    if (!panel) return;
    const qr = panel.querySelector('.wallet-qr');
    qr.hidden = true;
    const canvas = qr.querySelector('.wallet-code');
    canvas.hidden = true;
    canvas.width = 0;
    const open = qr.querySelector('.wallet-open');
    open.hidden = true;
    open.removeAttribute('href');
  }

  function closePanel() {
    stopQR();
    panel = null;
  }

  async function startQR() {
    if (!panel?.isConnected || current || pending || !globalThis.location) return;
    if (location.protocol === 'file:') {
      panel.querySelector('.wallet-online').hidden = false;
      return;
    }
    stopQR();
    const qr = panel.querySelector('.wallet-qr');
    const canvas = qr.querySelector('.wallet-code');
    const status = qr.querySelector('.wallet-qr-status');
    const retry = qr.querySelector('[data-act="kub-qr"]');
    const open = qr.querySelector('.wallet-open');
    const attempt = {abort:new AbortController()};
    pairing = attempt;
    qr.hidden = false;
    retry.hidden = true;
    status.textContent = 'Creating a secure QR code…';
    function fail(text) {
      if (pairing !== attempt) return;
      stopQR();
      qr.hidden = false;
      retry.hidden = false;
      status.textContent = text;
    }
    attempt.timeout = setTimeout(() => fail('WalletConnect took too long. Try again.'), 25000);
    try {
      const {projectId, pair, drawQR} = await import('/walletconnect.js');
      if (pairing !== attempt) return;
      if (!projectId) return fail('WalletConnect is not configured on this host.');
      const remote = await pair({
        projectId, rpc:kubTestnet.rpcUrls[0], signal:attempt.abort.signal,
        network:solana?'solana':'kub',validateSol:validSolAddress,
        display(uri, expiry) {
          if (pairing !== attempt) return;
          clearTimeout(attempt.timeout);
          drawQR(canvas, uri);
          canvas.hidden = false;
          open.href = uri;
          open.hidden = false;
          const tick = () => {
            const seconds = Math.ceil((expiry - Date.now()) / 1000);
            if (seconds <= 0) return fail('This code expired. Create a new one to connect.');
            status.textContent = 'WalletConnect · Expires in ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0');
          };
          attempt.tick = setInterval(tick, 1000);
          tick();
        }
      });
      if (pairing !== attempt || current || pending) return remote.release();
      await connect(null, remote);
    } catch (error) {
      const declined = [4001,5000].includes(errorCode(error));
      fail(declined ? 'Connection declined in your wallet.' :
        'Could not pair. Check your connection and select ' + (solana?'Solana Devnet':'KUB Testnet') + ' in your wallet.');
    }
  }

  function render() {
    const onTestnet = solana ? Boolean(current) : current?.chainId === kubTestnet.chainId;
    const hudButton = document.querySelector('#kub-wallet-button');
    if (hudButton) {
      const label = onTestnet ? (solana?'Solana Devnet connected':'KUB Testnet connected') : current ? 'Switch network' : 'Connect wallet';
      hudButton.querySelector('.wallet-label').textContent = label;
      hudButton.classList.toggle('wallet-connected', onTestnet);
      hudButton.classList.toggle('wallet-other-chain', Boolean(current && !onTestnet));
    }
    if (!panel?.isConnected) return;
    const status = panel.querySelector('.wallet-status');
    const accounts = panel.querySelector('.wallet-account');
    const choices = panel.querySelector('.wallet-choices');
    const guide = panel.querySelector('.wallet-guide');
    status.textContent = message;
    status.hidden = !message;
    choices.hidden = Boolean(current);
    accounts.hidden = !current;
    const wallets = solana ? solWallets : discovered;
    guide.hidden = Boolean(current || wallets.length || pending);
    guide.querySelector('p').textContent = solana ? 'You can also connect Phantom or Solflare in this browser.' : 'You can also use a browser extension with KUB Testnet support.';
    guide.querySelector('a').hidden = solana;
    for (const [action,active] of [['wallet-sol',solana],['wallet-kub',!solana]]) {
      const button = panel.querySelector('[data-act="'+action+'"]');
      button.setAttribute('aria-pressed',String(active));
      button.disabled = Boolean(pending);
    }
    panel.querySelector('.wallet-scan-title').textContent = solana ? 'Scan with a Solana wallet' : 'Scan with KUB Wallet';
    panel.querySelector('.wallet-scan-guide').textContent = solana ? 'Use WalletConnect in a wallet that supports Solana Devnet.' : 'Open the scanner in your wallet and approve KUB Testnet.';
    panel.querySelector('.wallet-privacy').textContent = solana ? 'The Devnet balance provider receives your public address. Quest rewards stay in the game.' : 'Read-only access to your address and balance. Quest rewards stay in the game.';
    panel.querySelector('.wallet-settings').hidden = onTestnet || solana;
    panel.querySelector('.wallet-intro').hidden = Boolean(current);
    const faucet = panel.querySelector('.wallet-faucet');
    faucet.href = solana ? 'https://faucet.solana.com/' : 'https://faucet.kubchain.com/';
    faucet.textContent = solana ? 'Get Devnet SOL' : 'Get test tKUB';
    const source = panel.querySelector('.wallet-source');
    source.hidden = !solana || !current?.source;
    source.textContent = current?.source || '';
    const explorer = panel.querySelector('.wallet-explorer');
    explorer.hidden = !onTestnet;
    explorer.textContent = solana ? 'Solana Explorer' : 'View on KUB Scan';
    if (onTestnet) explorer.href = solana ? 'https://explorer.solana.com/address/' + current.address + '?cluster=devnet' : kubTestnet.blockExplorerUrls[0] + '/address/' + current.address;
    else explorer.removeAttribute('href');
    panel.querySelector('.wallet-address').textContent = current?.address || '';
    panel.querySelector('.wallet-balance').hidden = !onTestnet;
    panel.querySelector('.wallet-amount').textContent = onTestnet ? current.balance : '';
    if (current) {
      panel.querySelector('.wallet-name').textContent = current.name;
      const network = panel.querySelector('.wallet-network');
      network.classList.toggle('wrong-network', !onTestnet);
      network.textContent = solana ? 'Solana Devnet' : onTestnet ? kubTestnet.chainName :
        current.chainId === '0x60' ? 'KUB Mainnet' :
        current.chainId ? 'Chain ID ' + Number(current.chainId) : 'Network unavailable';
      const switchButton = panel.querySelector('[data-act="kub-switch"]');
      switchButton.hidden = onTestnet;
      switchButton.disabled = Boolean(pending);
      panel.querySelector('[data-act="kub-refresh"]').disabled = Boolean(pending || current.reading);
      return;
    }
    choices.replaceChildren();
    const ordered = wallets.map((entry, index) => ({entry, index}));
    ordered.sort((a, b) => Number(b.entry.isKub) - Number(a.entry.isKub));
    for (const {entry, index} of ordered) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = entry.isKub ? 'primary' : 'soft';
      button.dataset.act = 'kub-connect';
      button.dataset.i = String(index);
      button.textContent = 'Connect ' + entry.name;
      button.disabled = Boolean(pending);
      choices.append(button);
    }
  }

  function chainValue(value) {
    return typeof value === 'string' && /^0x[0-9a-f]{1,13}$/i.test(value) ? '0x' + Number(value).toString(16) : '';
  }

  function firstAccount(list) {
    const address = Array.isArray(list) && list[0];
    if (solana) return validSolAddress(address) ? address : '';
    return typeof address === 'string' && /^0x[0-9a-f]{40}$/i.test(address) ? address : '';
  }

  function formatBalance(hex) {
    if (typeof hex !== 'string' || !/^0x[0-9a-f]{1,64}$/i.test(hex)) throw new Error('Invalid balance');
    const decimals = kubTestnet.nativeCurrency.decimals;
    const digits = BigInt(hex).toString().padStart(decimals + 1, '0');
    const fraction = digits.slice(-decimals).replace(/0+$/, '');
    return digits.slice(0, -decimals) + (fraction ? '.' + fraction : '') + ' tKUB';
  }

  async function solanaBalance(address) {
    if (!local) {
      try {
        return await call('solana', {address});
      } catch (error) {
        if (error.code !== 'SOLANA_PUBLIC_RPC_UNAVAILABLE') throw error;
      }
    }
    const reply = await fetch(solanaDevnetRpc, {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: {'Content-Type':'application/json'}, signal: AbortSignal.timeout(8500),
      body: solanaBalanceRequest(address)
    });
    if (!reply.ok) throw new Error('Solana Devnet is unavailable.');
    return {network:'devnet', provider:'Solana public RPC', lamports:readSolanaBalance(await reply.json())};
  }

  async function refresh() {
    const session = current;
    if (!session) return;
    // Ignore in-flight replies after a network change, account change or disconnect.
    const id = ++session.readId;
    const valid = () => current === session && session.readId === id;
    const readChain = async () => {
      try {
        return chainValue(await session.provider.request({method: 'eth_chainId'}));
      } catch {
        return '';
      }
    };
    session.reading = true;
    session.source = '';
    session.balance = 'Checking…';
    render();
    try {
      if (solana) {
        const result = await solanaBalance(session.address);
        if (!valid()) return;
        if (result.network !== 'devnet' || !Number.isSafeInteger(result.lamports) || result.lamports < 0) throw Error();
        const amount = String(result.lamports).padStart(10,'0');
        const fraction = amount.slice(-9).replace(/0+$/,'');
        session.balance = amount.slice(0,-9) + (fraction ? '.' + fraction : '') + ' SOL';
        session.source = 'Balance via ' + result.provider;
        return;
      }
      const chain = await readChain();
      if (!valid()) return;
      session.chainId = chain;
      if (!chain) message = 'Check the active network in your wallet.';
      if (chain !== kubTestnet.chainId) return;
      message = '';
      render();
      const value = await session.provider.request({method: 'eth_getBalance', params: [session.address, 'latest']});
      if (!valid()) return;
      const confirmed = await readChain();
      if (!valid()) return;
      session.chainId = confirmed;
      if (confirmed === kubTestnet.chainId) session.balance = formatBalance(value);
    } catch {
      if (valid()) {
        session.balance = 'Balance unavailable';
      }
    } finally {
      if (valid()) {
        session.reading = false;
        render();
      }
    }
  }

  function errorCode(error) {
    return Number(error?.data?.originalError?.code ?? error?.code);
  }

  function describeError(error, fallback) {
    if (errorCode(error) === 4001) return 'Request declined in your wallet.';
    if (errorCode(error) === -32002) return 'Open your wallet to finish the pending request.';
    return fallback;
  }

  function disconnect() {
    if (current) {
      for (const [event, listener] of Object.entries(current.listeners)) {
        current.provider.removeListener?.(event, listener);
      }
      current.release?.();
      current = null;
    }
    pending = false;
    message = 'Wallet disconnected from this tab.';
    render();
    startQR();
  }

  async function connect(index, remote = null) {
    const entry = remote || (solana ? solWallets : discovered)[index];
    if (!entry || pending || current) return;
    stopQR();
    const request = Symbol();
    pending = request;
    message = 'Approve the connection in your wallet.';
    render();
    try {
      const {provider} = entry;
      const address = firstAccount(remote ? [remote.address] : solana ?
        [(await provider.connect())?.publicKey?.toString()] : await provider.request({method: 'eth_requestAccounts'}));
      if (pending !== request) return;
      if (!address) {
        message = 'Your wallet did not share an account.';
        return;
      }
      const session = {...entry, address, chainId: '', listeners: {}, readId: 0, balance: ''};
      current = session;
      session.listeners = {
        accountsChanged(accounts) {
          if (current !== session) return;
          session.address = firstAccount(accounts);
          if (!session.address) disconnect();
          else refresh();
        },
        chainChanged(chain) {
          if (current !== session) return;
          session.chainId = chainValue(chain);
          message = '';
          refresh();
        },
        disconnect() {
          if (current === session) disconnect();
        }
      };
      if (solana) {
        delete session.listeners.chainChanged;
        if (!remote) {
          const update = session.listeners.accountsChanged;
          delete session.listeners.accountsChanged;
          session.listeners.accountChanged = key => update([key?.toString()]);
        }
      }
      for (const [event, listener] of Object.entries(session.listeners)) {
        provider.on?.(event, listener);
      }
      message = '';
      await refresh();
    } catch (error) {
      if (pending === request) message = describeError(error, 'Could not connect. Unlock your wallet and try again.');
    } finally {
      if (pending === request) pending = false;
      render();
      if (!current && !pending) startQR();
    }
  }

  async function switchToKub() {
    if (solana || !current || pending || current.chainId === kubTestnet.chainId) return;
    const session = current;
    const {provider} = session;
    const selectKub = () => provider.request({
      method: 'wallet_switchEthereumChain', params: [{chainId: kubTestnet.chainId}]
    });
    pending = session;
    message = 'Confirm the network change in your wallet.';
    render();
    try {
      try {
        await selectKub();
      } catch (error) {
        if (errorCode(error) !== 4902 || current !== session) throw error;
        await provider.request({method: 'wallet_addEthereumChain', params: [kubTestnet]});
        if (current !== session) return;
        const chain = chainValue(await provider.request({method: 'eth_chainId'}));
        if (current !== session) return;
        if (chain !== kubTestnet.chainId) await selectKub();
      }
      if (current !== session) return;
      await refresh();
      if (current !== session) return;
      message = session.chainId === kubTestnet.chainId ? '' : 'Select KUB Testnet in your wallet.';
    } catch (error) {
      if (current === session) message = describeError(error, 'Add KUB Testnet manually using the settings below, or try a wallet with custom networks such as MetaMask.');
    } finally {
      if (pending === session) pending = false;
      render();
    }
  }

  window.addEventListener('eip6963:announceProvider', event => {
    const {info, provider} = event.detail ?? {};
    if (typeof info?.name !== 'string') return;
    const isKub = info.rdns === 'com.kubwallet';
    register(provider, isKub ? 'KUB Wallet' : info.name.slice(0, 55), isKub);
  });

  return {setPanel, closePanel, startQR, selectNetwork, connect, disconnect, switchToKub, refresh};
})();
