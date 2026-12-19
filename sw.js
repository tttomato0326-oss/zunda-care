const CACHE='zunda-static-v350';
const ASSETS=['./index.html','./icon.png','./manifest.webmanifest','./display-350.js','./display-350.css'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('zunda-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 const url=new URL(event.request.url);
 const paths=ASSETS.map(p=>new URL(p,self.registration.scope).pathname);
 if(event.request.mode==='navigate'&&[new URL('./',self.registration.scope).pathname,paths[0]].includes(url.pathname)){
   event.respondWith((async()=>{const unavailable=()=>new Response('最新版を取得できませんでした。通信を確認し、再読み込みしてください。',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});const home=new URL('./index.html',self.registration.scope).href;try{const r=await fetch(event.request,{cache:'no-store'});if(r.ok&&!r.redirected&&/text\/html/i.test(r.headers.get('Content-Type')||'')){try{const c=await caches.open(CACHE);await c.put(home,r.clone());}catch{}}return r;}catch{if(url.searchParams.has('v'))return unavailable();return (await caches.match(home))||unavailable();}})());return;
 }
 if(paths.includes(url.pathname))event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));
});
