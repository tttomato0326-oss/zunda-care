'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.StudyPrefs800=api;})(typeof globalThis==='object'?globalThis:this,()=>{
 const KEY='zunda-care.study-preferences.v1';
 const HOBBIES=Object.freeze(['ゲーム','読書','音楽','科学','旅行','スポーツ','アニメ']);
 const DEFAULT=Object.freeze({hobbies:[],length:'standard',textSize:'normal',contrast:'normal'});
 const valid=v=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join(',')==='contrast,hobbies,length,textSize'&&Array.isArray(v.hobbies)&&v.hobbies.length<=HOBBIES.length&&v.hobbies.every(x=>HOBBIES.includes(x))&&new Set(v.hobbies).size===v.hobbies.length&&['short','standard','detail'].includes(v.length)&&['normal','large'].includes(v.textSize)&&['normal','high'].includes(v.contrast);
 const defaults=()=>({...DEFAULT,hobbies:[]});
 function load(storage){try{const r=storage.getItem(KEY);if(r===null)return {ok:true,saved:false,data:defaults()};if(r.length>1200)return {ok:false,saved:false,data:defaults()};const v=JSON.parse(r);return valid(v)?{ok:true,saved:true,data:v}:{ok:false,saved:false,data:defaults()};}catch{return {ok:false,saved:false,data:defaults()};}}
 function save(storage,data){if(!valid(data))return false;try{storage.setItem(KEY,JSON.stringify(data));return storage.getItem(KEY)===JSON.stringify(data);}catch{return false;}}
 function clear(storage){try{storage.removeItem(KEY);return storage.getItem(KEY)===null;}catch{return false;}}
 return Object.freeze({KEY,HOBBIES,defaults,valid,load,save,clear});
});
