'use strict';
const CLIPS826=Object.freeze([
 ['intro','気持ちを整理する案内','話せる範囲で、今の気持ちを整理してみるのだ。話を聞くことと、具体的な工夫を考えること、どちらも選べるよ。'],
 ['study','学校・勉強について整理する案内','勉強や学校のことが負担になっているのかもしれないね。\n結果への不安、疲れ、やることの多さのうち、どれが近い？'],
 ['plan','休む時間も含めて予定を考える案内','勉強や学校のことが負担になっているのかもしれないね。\n今日できる小さなことを一つ決め、休む時間も確保する方法があるよ。\n結果への不安、疲れ、やることの多さのうち、どれが近い？']
].map(Object.freeze));
function clip826(id,pack){const row=CLIPS826.find(x=>x[0]===id);if(!row||!pack||!Object.prototype.hasOwnProperty.call(pack,row[2]))return null;const src=pack[row[2]];return typeof src==='string'&&/^data:audio\/(?:wav|wave|x-wav|mpeg|mp3|ogg);base64,[A-Za-z0-9+/=]+$/.test(src)?{text:row[2],src}:null;}
function init826(doc,win,pack){
 const $=id=>doc.getElementById(id),choice=$('clip826'),speed=$('speed826'),audio=$('audio826'),play=$('play826'),status=$('status826'),transcript=$('transcript826');
 let serial=0,active=false;
 for(const [id,label] of CLIPS826){const o=doc.createElement('option');o.value=id;o.textContent=label;choice.append(o);}
 function stop(message='停止しました。'){serial++;active=false;try{audio.pause();audio.removeAttribute('src');audio.load();}catch{}audio.hidden=true;status.textContent=message;play.disabled=doc.hidden||!clip826(choice.value,pack);}
 function select(){stop('未再生');const clip=clip826(choice.value,pack);transcript.textContent=clip?.text||'';transcript.hidden=!clip;if(choice.value&&!clip)status.textContent='収録済み音声を読み込めませんでした。';}
 function clear(){choice.value='';speed.value='1';select();}
 function rate(){const r=Number(speed.value);return [0.85,1,1.1].includes(r)?r:1;}
 play.onclick=()=>{const clip=clip826(choice.value,pack);if(doc.hidden||!clip||active)return;const n=++serial;active=true;play.disabled=true;audio.hidden=false;status.textContent='再生を準備中…';try{audio.src=clip.src;audio.playbackRate=rate();const p=audio.play();if(p&&typeof p.catch==='function')p.catch(()=>{if(n===serial)stop('再生できませんでした。もう一度お試しください。');});}catch{if(n===serial)stop('再生できませんでした。');}};
 audio.onplaying=()=>{if(active)status.textContent='再生中';};
 audio.onpause=()=>{if(active&&!audio.ended)status.textContent='一時停止中（再開は音声の再生ボタンから）';};
 audio.onended=()=>{if(active)stop('再生が終了しました。');};
 audio.onerror=()=>{if(active)stop('音声を再生できませんでした。');};
 speed.onchange=()=>{if(active){try{audio.playbackRate=rate();}catch{}}};
 choice.onchange=select;$('stop826').onclick=()=>stop();
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)clear();else select();});win.addEventListener('pagehide',clear);win.addEventListener('pageshow',e=>{if(e.persisted)clear();});
 clear();
}
if(typeof module==='object'&&module.exports)module.exports={CLIPS826,clip826,init826};else init826(document,window,window.ZundaDialogueVoice750);
