'use strict';
(()=>{
 const api=globalThis.ZundaReview600,$=id=>document.getElementById(id);
 let state=null,current=null,utterance=null,serial=0,timer=null,trail=[];
 const el=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x;};
 function fill(select,values){select.replaceChildren();for(const [id,label] of values){const o=el('option',label);o.value=id;select.append(o);}}
 function outcomes(selected){fill($('outcome'),api.options($('event').value).map(x=>[x.id,x.label]));if(selected)$('outcome').value=selected;}
 function sync(s){$('event').value=s.event;outcomes(s.outcome);$('mode').value=s.mode;$('minutes').value=String(s.minutes);}
 function get(){return {event:$('event').value,outcome:$('outcome').value,mode:$('mode').value,minutes:Number($('minutes').value)};}
 function voice(){try{return api.localVoice(speechSynthesis.getVoices());}catch{return null;}}
 function enabled(){$('play').disabled=!!utterance||!current||document.hidden||!$('consent').checked||!voice();}
 function stop(message){serial++;clearTimeout(timer);timer=null;const old=utterance;utterance=null;if(old){old.onstart=old.onend=old.onerror=null;try{speechSynthesis.cancel();}catch{}}$('audioStatus').textContent=message||'停止しました。';enabled();}
 function audioReady(){return !$('consent').checked?'読み上げ許可なし':voice()?'手動で読み上げできます。':'端末内日本語音声が見つかりません。';}
 function play(){
  const v=voice();if(!current||document.hidden||!$('consent').checked||!v||utterance)return;
  stop('再生準備中…');const id=serial;
  try{const u=new SpeechSynthesisUtterance([current.lead,current.heading,...current.items].join('。'));utterance=u;u.voice=v;u.lang=v.lang;u.rate=api.voiceRate($('rate').value);
   const finish=msg=>{if(id===serial)stop(msg);};
   u.onstart=()=>{if(id!==serial)return;clearTimeout(timer);$('audioStatus').textContent='読み上げ中…';timer=setTimeout(()=>finish('時間切れのため停止しました。'),90000);};
   u.onend=()=>finish('読み上げ終了');u.onerror=()=>finish('読み上げを停止しました。');
   timer=setTimeout(()=>finish('音声を開始できませんでした。'),10000);enabled();speechSynthesis.speak(u);
  }catch{stop('端末音声を利用できませんでした。');}
 }
 function resetChecks(){$('items').replaceChildren();$('progress').textContent='';}
 function hide(){state=null;current=null;stop(audioReady());$('output').hidden=true;$('context').replaceChildren();$('lead').textContent='';$('listTitle').textContent='';resetChecks();}
 function paintTrail(){
  $('trailList').replaceChildren();$('trailPanel').hidden=trail.length===0;$('backStep').disabled=trail.length<2;
  for(const [i,item] of trail.entries()){
   const li=el('li');li.append(el('span',api.trailLabel(item)));
   if(i===trail.length-1&&state){li.setAttribute('aria-current','step');li.append(el('strong','現在の選択'));}
   else{const b=el('button','この選択に戻る');b.type='button';b.onclick=()=>restore(i);li.append(b);}
   $('trailList').append(li);
  }
 }
 function restore(i){
  const r=api.restoreTrail(trail,i);if(!r)return;
  trail=r.trail;render(r.state,true,false);$('status').textContent='以前の条件に戻しました。チェックは初期化しました。';
 }
 function reset(message){trail=[];$('consent').checked=false;$('rate').value='0.95';hide();sync(api.defaults());paintTrail();$('status').textContent=message||'';}
 function render(s,focus,record=true){const r=api.result(s);if(!r){hide();paintTrail();$('status').textContent='選択を確認してください。';return;}stop(audioReady());state=s;current=r;if(record)trail=api.appendTrail(trail,s);sync(s);$('output').hidden=false;$('context').replaceChildren();for(const x of r.context){const row=el('div');row.append(el('span',x.label),el('strong',x.value));$('context').append(row);}
 $('lead').textContent=r.lead;$('listTitle').textContent=r.heading;resetChecks();const checks=[];const progress=()=>{$('progress').textContent=checks.filter(x=>x.checked).length+' / '+checks.length+' 項目を確認';};
 for(const item of r.items){const label=el('label'),box=el('input');box.type='checkbox';box.onchange=progress;checks.push(box);label.append(box,el('span',item));$('items').append(label);}progress();paintTrail();$('status').textContent='選んだ内容で整理しました。';enabled();if(focus)$('resultTitle').focus();}
 fill($('event'),Object.entries(api.EVENTS).map(([k,v])=>[k,v.label]));fill($('mode'),Object.entries(api.MODES));reset('');
 $('event').onchange=()=>{outcomes();hide();paintTrail();$('status').textContent='状況を選んで整理してください。';};
 for(const id of ['outcome','mode','minutes'])$(id).onchange=()=>{hide();paintTrail();$('status').textContent='条件を変更しました。';};
 $('make').onclick=()=>render(get(),true);$('backStep').onclick=()=>restore(trail.length-2);
 for(const id of ['reflect','next','share'])$(id).onclick=()=>{if(state)render(api.update(state,{mode:id}),true);};
 $('reset').onclick=()=>reset('選択と結果を消去しました。');$('end').onclick=()=>reset('ここで終了しました。');
 $('consent').onchange=()=>stop(audioReady());$('rate').onchange=()=>stop(audioReady());$('play').onclick=play;$('stop').onclick=()=>stop();
 try{speechSynthesis.addEventListener('voiceschanged',()=>{if(!utterance)$('audioStatus').textContent=audioReady();enabled();});}catch{}
 const leave=()=>reset('画面を離れたため、選択・結果・許可を消去しました。');
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});window.addEventListener('pagehide',leave);window.addEventListener('pageshow',e=>{if(e.persisted)leave();});
})();
