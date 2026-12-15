// This module and its self-contained game page are bundled into a single ESM Worker.
const page = '__GAME__';
const connector = '__WC__';
const notices = '__LICENSES__';
export default {
  async fetch(request,env) {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/api/')) return api(request,env);
    if (path === '/walletconnect.js') {
      const id = env.WALLETCONNECT_PROJECT_ID || '';
      const projectId = /^[a-f0-9]{32}$/i.test(id) ? id : '';
      return new Response(connector + '\nexport const projectId=' + JSON.stringify(projectId) + ';', {
        headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache',
          'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}
      });
    }
    if (path === '/wallet-notices') return new Response(notices,{headers:{'Content-Type':'text/plain; charset=utf-8'}});
    if (path === '/agent-quests.svg' || path === '/siam.svg') {
      return new Response('__APP_ICON__',{headers:{'Content-Type':'image/svg+xml'}});
    }
    if (!['/','/index.html'].includes(path)) return new Response(null,{status:404});
    return new Response(request.method==='HEAD'?null:page,{headers:{
      'Content-Type':'text/html; charset=utf-8',
      'Cache-Control':'no-cache',
      'Referrer-Policy':'no-referrer',
      'X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src data:; img-src 'self' data:; connect-src 'self' wss://relay.walletconnect.org wss://relay.walletconnect.com https://verify.walletconnect.org https://verify.walletconnect.com https://rpc-testnet.bitkubchain.io " + new URL(solanaDevnetRpc).origin + "; frame-src https://verify.walletconnect.org https://verify.walletconnect.com; base-uri 'none'; object-src 'none'; form-action 'none'"
    }});
  }
};
