'use strict';
const FIELDS=Object.freeze([{id:'event450',label:'出来事'},{id:'feeling450',label:'気持ち'},{id:'thought450',label:'気になっていること'},{id:'wish450',label:'希望・大切にしたいこと'}]);
const MAX=300;
function formatReflection(values){
 if(!Array.isArray(values)||values.length!==FIELDS.length||!values.every(x=>typeof x==='string'&&x.length<=MAX))return null;
 const lines=[];
 for(let i=0;i<FIELDS.length;i++){const value=values[i].trim();if(value)lines.push(FIELDS[i].label+'\n'+value);}
 return lines.length?lines.join('\n\n'):null;
}
const $=id=>document.getElementById(id);
function syncCounts(){for(const {id} of FIELDS)$(id+'Count').textContent=$(id).value.length+' / '+MAX;}
function invalidate(){$('reflectionOutput').hidden=true;$('reflectionResult').textContent='';$('reflectionStatus').textContent='';syncCounts();}
function clearReflection(){for(const {id} of FIELDS)$(id).value='';invalidate();}
for(const {id} of FIELDS)$(id).addEventListener('input',invalidate);
$('makeReflection').onclick=()=>{invalidate();const text=formatReflection(FIELDS.map(f=>$(f.id).value));if(text===null){$('reflectionStatus').textContent='書ける範囲で、どれか一つの欄に入力してください。';return;}$('reflectionResult').textContent=text;$('reflectionOutput').hidden=false;$('reflectionStatus').textContent='入力したメモを整理しました。';};
$('clearReflection').onclick=()=>{clearReflection();$('reflectionStatus').textContent='入力と結果を消去しました。';};
window.addEventListener('pagehide',clearReflection);window.addEventListener('pageshow',e=>{if(e.persisted)clearReflection();});document.addEventListener('visibilitychange',()=>{if(document.hidden)clearReflection();});
clearReflection();
