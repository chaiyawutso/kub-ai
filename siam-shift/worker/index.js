// This module and its self-contained game page are bundled into a single ESM Worker.
const page = '__GAME__';
export default {
  async fetch(request,env) {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/api/')) return api(request,env);
    if (!['/','/index.html'].includes(path)) return new Response(null,{status:404});
    return new Response(request.method==='HEAD'?null:page,{headers:{
      'Content-Type':'text/html; charset=utf-8',
      'Cache-Control':'no-cache',
      'Referrer-Policy':'no-referrer',
      'X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src data:; img-src 'self' data:; connect-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'"
    }});
  }
};
