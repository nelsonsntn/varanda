/* Service worker da Varanda: guarda o aplicativo para funcionar sem internet.
   A versão muda a cada atualização (atualizar.sh), e o cache antigo é descartado. */
const VERSAO="varanda-20261128-214943";
const ESSENCIAIS=["./","./index.html","./manifest.webmanifest","./icone.svg","./icone-180.png","./icone-192.png","./icone-512.png","./icone-mascara-512.png"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ESSENCIAIS)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET") return;
  const u=new URL(r.url);
  /* fontes da família (Google Fonts): guardadas na primeira abertura, para funcionar sem internet */
  const fonte=/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!fonte) return;
  /* a página: tenta a rede (para receber atualizações) e, sem internet, usa a cópia guardada */
  if(r.mode==="navigate"){
    e.respondWith(fetch(r).then(res=>{ if(res.ok){const cp=res.clone();caches.open(VERSAO).then(c=>c.put("./index.html",cp));} return res; })
      .catch(()=>caches.match("./index.html")));
    return;
  }
  /* ícones, manifesto e fontes: usa o que está guardado e busca na rede só o que falta */
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok||res.type==="opaque"){const cp=res.clone();caches.open(VERSAO).then(c=>c.put(r,cp))}
    return res;
  })));
});
