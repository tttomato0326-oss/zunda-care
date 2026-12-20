'use strict';
(()=>{
 const api=window.ZundaDialogue750,memory=window.ZundaMemory760,$=id=>document.getElementById(id);
 let state=api.empty(),serial=0,timer=null,audio=null,utterance=null;
 const pack=window.ZundaDialogueVoice750||{};
 const cloud=window.ZundaAppVoice780.makeVoice({getReply:current,stopOther:()=>stop()});
 const el=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e;};
 function fill(s,options){s.replaceChildren();for(const [id,label] of options){const o=el('option',label);o.value=id;s.append(o);}}
 function situations(selected){fill($('situation'),api.situationOptions($('topic').value).map(x=>[x.id,x.label]));if(selected)$('situation').value=selected;}
 function storage(){try{return window.localStorage;}catch{return null;}}
 function refreshMemory(message=''){
  const saved=memory.read(storage()),list=$('savedTopics');list.replaceChildren();
  $('savedEmpty').hidden=saved.ok&&saved.items.length>0;
  $('savedEmpty').textContent=saved.ok?'保存した話題はありません。':'保存内容を読み取れません。必要なら削除してやり直せます。';
  $('saveTopic').disabled=!saved.ok;
  for(const item of saved.items){
   const row=el('div');row.className='saved-topic';
   row.append(el('p',api.topics[item.topic].label+' ／ '+api.modes[item.mode]));
   const open=el('button','この話題から続ける');open.type='button';open.onclick=()=>{
    const latest=memory.read(storage());if(!latest.ok||!latest.items.some(x=>x.topic===item.topic&&x.mode===item.mode)){refreshMemory('保存内容が変更されました。');return;}
    stop();$('topic').value=item.topic;situations();$('situation').selectedIndex=-1;$('mode').value=item.mode;
    $('status').textContent='保存した話題と返答方法を選びました。現在の状況を確認してください。';$('situation').focus();
   };
   const del=el('button','削除');del.type='button';del.onclick=()=>{const r=memory.remove(storage(),item.topic);refreshMemory(r.ok?'この話題を削除しました。':'削除を確認できませんでした。');};
   row.append(open,del);list.append(row);
  }
  $('savedStatus').textContent=message;
 }
 function count(){$('length').textContent=$('memo').value.length+' / '+api.NOTE_LIMIT;}
 function voice(){try{return api.localVoice(speechSynthesis.getVoices());}catch{return null;}}
 function rate(){const r=Number($('rate').value);return [0.85,0.95,1.1].includes(r)?r:0.95;}
 function canPlay(text){return !!text&&!document.hidden&&(!!api.clipFor(text,pack)||($('deviceConsent').checked&&!!voice()));}
 function current(){return state.turns.at(-1)?.answer||'';}
 function refresh(){const playing=!!audio||!!utterance;$('play').disabled=playing||!canPlay(current());$('playIntro').disabled=playing||document.hidden||!api.clipFor(api.INTRO,pack);for(const b of $('thread').querySelectorAll('button[data-read]'))b.disabled=playing||!canPlay(state.turns[Number(b.dataset.read)]?.answer);}
 function stop(message){serial++;clearTimeout(timer);timer=null;if(audio){const a=audio;audio=null;a.onplaying=a.onended=a.onerror=null;try{a.pause();a.removeAttribute('src');a.load();}catch{}}
  if(utterance){utterance.onstart=utterance.onend=utterance.onerror=null;utterance=null;try{speechSynthesis.cancel();}catch{}}
  $('voiceStatus').textContent=message||'停止しました。';refresh();
 }
 function play(text,onlyPack=false){
  if(!text||document.hidden||audio||utterance)return;
  cloud.pause();
  const clip=api.clipFor(text,pack),v=!onlyPack&&$('deviceConsent').checked?voice():null;
  if(!clip&&!v){$('voiceStatus').textContent='この返答の収録済み音声がなく、許可済みの端末内日本語音声もありません。';refresh();return;}
  const id=++serial,finish=m=>{if(id===serial)stop(m);};
  try{
   if(clip){const a=new Audio();audio=a;a.preload='none';a.src=clip;a.playbackRate=rate();a.onplaying=()=>{if(id!==serial)return;clearTimeout(timer);$('voiceStatus').textContent='VOICEVOX:ずんだもん（収録済み）を再生中…';timer=setTimeout(()=>finish('時間切れのため停止しました。'),90000);};a.onended=()=>finish('ずんだもん音声の再生終了');a.onerror=()=>finish('収録済み音声を再生できませんでした。自動で切り替えません。');timer=setTimeout(()=>finish('音声の開始を確認できませんでした。'),10000);$('voiceStatus').textContent='ずんだもん音声を準備中…';refresh();const p=a.play();if(p&&typeof p.catch==='function')p.catch(()=>finish('ずんだもん音声を開始できませんでした。'));return;}
   const u=new SpeechSynthesisUtterance(text);utterance=u;u.voice=v;u.lang=v.lang;u.rate=rate();u.onstart=()=>{if(id!==serial)return;clearTimeout(timer);$('voiceStatus').textContent='端末内の日本語音声を再生中…';timer=setTimeout(()=>finish('時間切れのため停止しました。'),90000);};u.onend=()=>finish('端末内音声の再生終了');u.onerror=()=>finish('端末内音声を停止しました。');timer=setTimeout(()=>finish('音声を開始できませんでした。'),10000);$('voiceStatus').textContent='端末内音声を準備中…';refresh();speechSynthesis.speak(u);
  }catch{finish('音声を開始できませんでした。');}
 }
 function restore(i){const x=api.restore(state,i);if(!x)return;stop();$('topic').value=x.topic;situations(x.situation);$('mode').value=x.mode;$('memo').value='';count();$('status').textContent='前の話題に戻しました。続きの返答方法を選んでください。';$('topic').focus();}
 function render(focus=false){
  const thread=$('thread');thread.replaceChildren();$('conversation').hidden=!state.turns.length;$('historyCount').textContent=state.turns.length+'件／最大8件';
  $('context').textContent=state.turns.length?'最新の話題：'+api.label(state.turns.at(-1).context):'';
  for(const [i,t] of state.turns.entries()){
   const turn=el('div');turn.className='turn';const choice=el('p',api.label(t.context)+'\n'+api.modes[t.mode]);choice.className='choice';turn.append(choice);
   if(t.note){const m=el('p','自分のメモ：'+t.note);m.className='memo';turn.append(m);}
   const answer=el('p',t.answer);answer.className='reply';turn.append(answer);
   const actions=el('div');actions.className='turn-actions';
   const read=el('button',api.clipFor(t.answer,pack)?'ずんだもん音声':'端末内音声');read.type='button';read.dataset.read=String(i);read.onclick=()=>play(t.answer);actions.append(read);
   const back=el('button','この話題に戻る');back.type='button';back.onclick=()=>restore(i);actions.append(back);
   if(t.note){const del=el('button','メモだけ消去');del.type='button';del.onclick=()=>{const next=api.removeNote(state,i);if(next){state=next;render();$('status').textContent='メモを消去しました。';}};actions.append(del);}
   turn.append(actions);thread.append(turn);
  }
  refresh();cloud.changed();if(focus)$('conversationTitle').focus();
 }
 function clear(message){cloud.reset();state=api.empty();$('memo').value='';$('deviceConsent').checked=false;stop();$('topic').selectedIndex=0;situations();$('mode').selectedIndex=0;$('rate').value='0.95';count();render();$('status').textContent=message||'';$('voiceStatus').textContent='未再生';}
 $('introText').textContent=api.INTRO;
 fill($('topic'),Object.entries(api.topics).map(([id,t])=>[id,t.label]));situations();fill($('mode'),Object.entries(api.modes));
 $('topic').onchange=situations.bind(null,undefined);$('memo').oninput=count;
 $('saveTopic').onclick=()=>{const r=memory.save(storage(),$('topic').value,$('mode').value);refreshMemory(r.ok?'話題と返答方法だけを端末に保存しました。':'保存できませんでした。');};
 $('eraseSaved').onclick=()=>{const ok=memory.clear(storage());refreshMemory(ok?'保存した話題をすべて削除しました。':'削除を確認できませんでした。');};
 $('send').onclick=()=>{const n=api.add(state,$('topic').value,$('situation').value,$('mode').value,$('memo').value);if(!n){$('status').textContent='入力と選択を確認してください。';return;}stop();state=n;$('memo').value='';count();render(true);$('status').textContent='話題と返答を会話に追加しました。';};
 $('clear').onclick=()=>clear('会話とメモ、読み上げ許可を消去しました。');$('finish').onclick=()=>{clear('会話を終了しました。');$('topic').focus();};
 $('playIntro').onclick=()=>play(api.INTRO,true);$('play').onclick=()=>play(current());$('stop').onclick=$('stopIntro').onclick=()=>{cloud.pause();stop();};
 $('deviceConsent').onchange=()=>stop($('deviceConsent').checked?'端末内音声を許可しました。':'端末内音声の許可を解除しました。');$('rate').onchange=()=>stop('速度を変更しました。');
 try{speechSynthesis.addEventListener('voiceschanged',refresh);}catch{}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear('画面を離れたため会話と許可を消去しました。');else refreshMemory();});window.addEventListener('pagehide',()=>clear(''));window.addEventListener('pageshow',e=>{if(e.persisted)clear('');refreshMemory();});
 window.addEventListener('storage',e=>{if(e.key===memory.KEY||e.key===null)refreshMemory();});
 clear('');refreshMemory();
})();
