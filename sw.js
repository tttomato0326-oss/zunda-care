'use strict';
importScripts('./offline-360.js');
const POLICY=self.ZUNDA_OFFLINE,CACHE=POLICY.CACHE,SCOPE=self.registration.scope;
const cacheKey=name=>new URL(name,SCOPE).href;
async function pageMatches(response){
 if(!response||!response.ok||response.redirected||!/text\/html/i.test(response.headers.get('Content-Type')||''))return false;
 try{return POLICY.hasReleaseMarker(await response.clone().text());}catch{return false;}
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 try{
  const cache=await caches.open(CACHE);
  for(const name of POLICY.REQUIRED){
   const key=cacheKey(name),r=await fetch(new Request(key,{cache:'reload',credentials:'same-origin'}));
   if(!r.ok||r.redirected||(POLICY.PAGES.includes(name)&&!await pageMatches(r)))throw Error('asset_unavailable');
   await cache.put(key,r);
  }
 }catch(e){await caches.delete(CACHE);throw e;}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('zunda-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
function unavailable(){return new Response('保存済みのVer.3.6.0を読み込めませんでした。通信を確認して再読み込みしてください。',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});}
async function cachedPage(route){
 try{
  const cache=await caches.open(CACHE),r=await cache.match(route.key);
  if(!await pageMatches(r))return unavailable();
  const html=POLICY.markCachedPage(await r.text());if(!html)return unavailable();
  const headers=new Headers(r.headers);headers.delete('content-length');headers.delete('content-encoding');headers.set('Cache-Control','no-store');headers.set('Content-Type','text/html; charset=utf-8');
  return new Response(html,{status:200,headers});
 }catch{return unavailable();}
}
async function servePage(request,route){
 let response;
 try{response=await fetch(request,{cache:'no-store'});}catch{return cachedPage(route);}
 if(await pageMatches(response)){try{const cache=await caches.open(CACHE);await cache.put(route.key,response.clone());}catch{}}
 return response;
}
async function serveAsset(request,route){
 try{const cache=await caches.open(CACHE);const r=await cache.match(route.key);if(r)return r;}catch{}
 return fetch(request);
}
self.addEventListener('fetch',event=>{
 const r=event.request,route=POLICY.classify(SCOPE,r.url,r.method,r.mode);
 if(!route)return;
 event.respondWith(route.kind==='page'?servePage(r,route):serveAsset(r,route));
});
self.addEventListener('message',event=>{if(event.data?.type==='ZUNDA_OFFLINE_VERSION'&&event.ports?.[0])event.ports[0].postMessage({version:POLICY.VERSION,cache:CACHE});});
