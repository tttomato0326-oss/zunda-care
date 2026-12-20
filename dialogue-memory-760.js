'use strict';
(function(root,factory){
 const api=factory(typeof module==='object'&&module.exports?require('./dialogue-750.js'):root.ZundaDialogue750);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.ZundaMemory760=api;
})(typeof globalThis==='object'?globalThis:this,dialogue=>{
 const KEY='zunda-care.dialogue-topics.v1', LIMIT=5;
 // Only general topic and reply-style identifiers. No notes, answers, situations,
 // third-party data, audio permissions, health details, or timestamps.
 const validItem=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')==='mode,topic'&&typeof x.topic==='string'&&Object.hasOwn(dialogue.topics,x.topic)&&typeof x.mode==='string'&&Object.hasOwn(dialogue.modes,x.mode);
 const validList=x=>Array.isArray(x)&&x.length<=LIMIT&&x.every(validItem)&&new Set(x.map(y=>y.topic)).size===x.length;
 const result=(ok,items=[])=>({ok,items});
 function read(storage){
  try{const raw=storage.getItem(KEY);if(raw===null)return result(true);if(typeof raw!=='string'||raw.length>2000)return result(false);
   const items=JSON.parse(raw);return validList(items)?result(true,items.map(x=>({topic:x.topic,mode:x.mode}))):result(false);
  }catch{return result(false);}
 }
 function write(storage,items){
  if(!validList(items))return result(false);
  try{if(items.length)storage.setItem(KEY,JSON.stringify(items));else storage.removeItem(KEY);
   const saved=read(storage);return saved.ok&&JSON.stringify(saved.items)===JSON.stringify(items)?saved:result(false);
  }catch{return result(false);}
 }
 function save(storage,topic,mode){
  const item={topic,mode},previous=read(storage);
  if(!validItem(item)||!previous.ok)return result(false);
  return write(storage,[item,...previous.items.filter(x=>x.topic!==topic)].slice(0,LIMIT));
 }
 function remove(storage,topic){const previous=read(storage);if(!previous.ok||typeof topic!=='string')return result(false);return write(storage,previous.items.filter(x=>x.topic!==topic));}
 function clear(storage){try{storage.removeItem(KEY);return storage.getItem(KEY)===null;}catch{return false;}}
 return Object.freeze({KEY,LIMIT,validItem,read,save,remove,clear});
});
