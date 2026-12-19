'use strict';
(function(){
 const KEY='zunda-care.display.v1';
 const DEFAULT=Object.freeze({size:'standard',contrast:'standard',motion:'system'});
 const SIZES=['standard','large','xlarge'],CONTRASTS=['standard','high'],MOTIONS=['system','reduce'];
 function validate(p){
  if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).sort().join(',')!=='contrast,motion,size')return null;
  if(!SIZES.includes(p.size)||!CONTRASTS.includes(p.contrast)||!MOTIONS.includes(p.motion))return null;
  return {size:p.size,contrast:p.contrast,motion:p.motion};
 }
 let applied={...DEFAULT};
 function apply(p){const v=validate(p);if(!v)return false;applied=v;const d=document.documentElement.dataset;d.displaySize=v.size;d.displayContrast=v.contrast;d.displayMotion=v.motion;return true;}
 function current(){return {...applied};}
 function readSaved(){try{const raw=localStorage.getItem(KEY);return raw===null?null:validate(JSON.parse(raw));}catch{return null;}}
 function save(p){const v=validate(p);if(!v)return false;try{localStorage.setItem(KEY,JSON.stringify(v));return true;}catch{return false;}}
 function clear(){let ok=false;try{localStorage.removeItem(KEY);ok=localStorage.getItem(KEY)===null;}catch{}apply(DEFAULT);return ok;}
 function refresh(){apply(readSaved()||DEFAULT);}
 window.ZUNDA_DISPLAY=Object.freeze({KEY,DEFAULT,validate,apply,current,readSaved,save,clear,refresh});
 refresh();
 window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)refresh();});
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
})();
