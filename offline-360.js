'use strict';
(function(root){
 const VERSION='360',MARKER='<meta name="app-version" content="3.6.0">',CACHE='zunda-static-v360';
 const PAGES=Object.freeze(['index.html','study-support-360.html','guide-360.html']);
 const STATIC=Object.freeze(['icon.png','manifest.webmanifest','display-350.css','display-350.js','offline-360.js']);
 const REQUIRED=Object.freeze([...PAGES,...STATIC]);
 function classify(scope,input,method,mode){
  if(method!=='GET')return null;
  let base,url;try{base=new URL(scope);url=new URL(input,base);}catch{return null;}
  if(url.origin!==base.origin)return null;
  let name;
  if(mode==='navigate'&&url.pathname===base.pathname)name='index.html';
  else name=REQUIRED.find(n=>new URL(n,base).pathname===url.pathname);
  if(!name)return null;
  if(mode==='navigate'){
   if(!PAGES.includes(name))return null;
   const entries=[...url.searchParams.entries()];
   if(entries.length!==0&&!(entries.length===1&&entries[0][0]==='v'&&entries[0][1]===VERSION))return null;
   return {kind:'page',name,key:new URL(name,base).href};
  }
  if(!STATIC.includes(name)||url.search)return null;
  return {kind:'asset',name,key:new URL(name,base).href};
 }
 function hasReleaseMarker(html){return typeof html==='string'&&html.includes(MARKER);}
 function markCachedPage(html){return hasReleaseMarker(html)?html.replace('<html lang="ja">','<html lang="ja" data-offline-cache="true">'):null;}
 root.ZUNDA_OFFLINE=Object.freeze({VERSION,MARKER,CACHE,PAGES,STATIC,REQUIRED,classify,hasReleaseMarker,markCachedPage});
})(globalThis);
