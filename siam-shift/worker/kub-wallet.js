// KUB Mainnet parameters from docs.kubchain.com/about-kub/connect-to-kub.
const kubMainnet = {
  chainId: '0x60',
  chainName: 'KUB Mainnet',
  nativeCurrency: {name: 'KUB', symbol: 'KUB', decimals: 18},
  rpcUrls: ['https://rpc.kubchain.io'],
  blockExplorerUrls: ['https://kubscan.com']
};

const kubWallet = (() => {
  const discovered = [];
  let current = null;
  let pending = false;
  let message = '';
  let panel = null;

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

  function setPanel(node) {
    panel = node;
    discover();
    render();
  }

  function render() {
    const hudButton = document.querySelector('#kub-wallet-button');
    if (hudButton) {
      const label = current?.chainId === kubMainnet.chainId ? 'KUB Wallet connected' : current ? 'KUB Wallet' : 'Connect KUB Wallet';
      hudButton.querySelector('.wallet-label').textContent = label;
      hudButton.classList.toggle('wallet-connected', current?.chainId === kubMainnet.chainId);
      hudButton.classList.toggle('wallet-other-chain', Boolean(current && current.chainId !== kubMainnet.chainId));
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
    guide.hidden = Boolean(current || discovered.length);
    if (current) {
      panel.querySelector('.wallet-name').textContent = current.name;
      const onKub = current.chainId === kubMainnet.chainId;
      panel.querySelector('.wallet-network').textContent = onKub ? 'KUB Mainnet' :
        current.chainId ? 'Chain ID ' + Number(current.chainId) : 'Network unavailable';
      panel.querySelector('.wallet-address').textContent = current.address;
      const explorer = panel.querySelector('.wallet-explorer');
      explorer.hidden = !onKub;
      explorer.href = 'https://kubscan.com/address/' + current.address;
      const switchButton = panel.querySelector('[data-act="kub-switch"]');
      switchButton.hidden = onKub;
      switchButton.disabled = pending;
      panel.querySelector('[data-act="kub-disconnect"]').disabled = pending;
      return;
    }
    choices.replaceChildren();
    const ordered = discovered.map((entry, index) => ({entry, index}));
    ordered.sort((a, b) => Number(b.entry.isKub) - Number(a.entry.isKub));
    for (const {entry, index} of ordered) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = entry.isKub ? 'primary' : 'soft';
      button.dataset.act = 'kub-connect';
      button.dataset.i = String(index);
      button.textContent = 'Connect ' + entry.name;
      button.disabled = pending;
      choices.append(button);
    }
  }

  function chainValue(value) {
    return typeof value === 'string' && /^0x[0-9a-f]{1,13}$/i.test(value) ? '0x' + Number(value).toString(16) : '';
  }

  function firstAccount(list) {
    const address = Array.isArray(list) && list[0];
    return typeof address === 'string' && /^0x[0-9a-f]{40}$/i.test(address) ? address : '';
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
      current = null;
    }
    message = 'Wallet disconnected from this tab.';
    render();
  }

  async function connect(index) {
    const entry = discovered[index];
    if (!entry || pending || current) return;
    pending = true;
    message = 'Approve the connection in your wallet.';
    render();
    try {
      const {provider} = entry;
      const address = firstAccount(await provider.request({method: 'eth_requestAccounts'}));
      if (!address) {
        message = 'Your wallet did not share an account.';
        return;
      }
      const session = {...entry, address, chainId: '', listeners: {}};
      current = session;
      session.listeners = {
        accountsChanged(accounts) {
          if (current !== session) return;
          session.address = firstAccount(accounts);
          if (!session.address) disconnect();
          else render();
        },
        chainChanged(chain) {
          if (current !== session) return;
          session.chainId = chainValue(chain);
          render();
        },
        disconnect() {
          if (current === session) disconnect();
        }
      };
      for (const [event, listener] of Object.entries(session.listeners)) {
        provider.on?.(event, listener);
      }
      message = '';
      try {
        const chain = await provider.request({method: 'eth_chainId'});
        if (current === session && !session.chainId) session.chainId = chainValue(chain);
      } catch {
        if (current === session) message = 'Check the active network in your wallet.';
      }
    } catch (error) {
      message = describeError(error, 'Could not connect. Unlock your wallet and try again.');
    } finally {
      pending = false;
      render();
    }
  }

  async function switchToKub() {
    if (!current || pending || current.chainId === kubMainnet.chainId) return;
    const session = current;
    const {provider} = session;
    const selectKub = () => provider.request({
      method: 'wallet_switchEthereumChain', params: [{chainId: kubMainnet.chainId}]
    });
    pending = true;
    message = 'Confirm the network change in your wallet.';
    render();
    try {
      try {
        await selectKub();
      } catch (error) {
        if (errorCode(error) !== 4902 || current !== session) throw error;
        await provider.request({method: 'wallet_addEthereumChain', params: [kubMainnet]});
        if (current !== session) return;
        const chain = chainValue(await provider.request({method: 'eth_chainId'}));
        if (current !== session) return;
        if (chain !== kubMainnet.chainId) await selectKub();
      }
      if (current !== session) return;
      const chain = chainValue(await provider.request({method: 'eth_chainId'}));
      if (current !== session) return;
      session.chainId = chain;
      message = chain === kubMainnet.chainId ? '' : 'Select KUB Mainnet in your wallet.';
    } catch (error) {
      if (current === session) message = describeError(error, 'Open your wallet and select or add KUB Mainnet.');
    } finally {
      pending = false;
      render();
    }
  }

  window.addEventListener('eip6963:announceProvider', event => {
    const {info, provider} = event.detail ?? {};
    if (typeof info?.name !== 'string') return;
    const isKub = info.rdns === 'com.kubwallet';
    register(provider, isKub ? 'KUB Wallet' : info.name.slice(0, 55), isKub);
  });

  return {setPanel, connect, disconnect, switchToKub};
})();
