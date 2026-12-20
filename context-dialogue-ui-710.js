'use strict';
(()=>{
 const api=window.ZundaContext710,$=id=>document.getElementById(id);
 let state=api.empty(),utterance=null,timer=null,serial=0;
 const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 function fill(el,options){el.replaceChildren();for(const [id,label] of options){const o=make('option',label);o.value=id;el.append(o);}}
 function situations(){fill($('situation'),api.situationOptions($('topic').value).map(x=>[x.id,x.label]));}
 function latest(){return state.turns.at(-1)?.answer||'';}
 function findVoice(){try{return api.localVoice(speechSynthesis.getVoices());}catch{return null;}}
 function refreshVoice(){const ok=$('consent').checked&&!!findVoice();$('play').disabled=!ok||!latest()||!!utterance||document.hidden;}
 function stop(message){serial++;clearTimeout(timer);timer=null;if(utterance){utterance.onstart=utterance.onend=utterance.onerror=null;utterance=null;try{speechSynthesis.cancel();}catch{}}
  $('voiceStatus').textContent=message||(!$('consent').checked?'許可なし':findVoice()?'手動で再生できます。':'端末内の日本語音声が見つかりません。');refreshVoice();}
 function play(){const voice=findVoice(),answer=latest();if(!voice||!answer||!$('consent').checked||utterance||document.hidden)return;
  const id=++serial;try{const u=new SpeechSynthesisUtterance(answer);utterance=u;u.voice=voice;u.lang=voice.lang;u.rate=0.95;
   const finish=status=>{if(id===serial)stop(status);};u.onstart=()=>{if(id!==serial)return;clearTimeout(timer);$('voiceStatus').textContent='再生中…';timer=setTimeout(()=>finish('時間切れのため停止しました。'),60000);};u.onend=()=>finish('再生終了');u.onerror=()=>finish('読み上げを停止しました。');
   $('voiceStatus').textContent='再生準備中…';timer=setTimeout(()=>finish('読み上げを開始できませんでした。'),10000);refreshVoice();speechSynthesis.speak(u);
  }catch{stop('読み上げを開始できませんでした。');}}
 function render(focus){
  $('thread').replaceChildren();$('choices').replaceChildren();
  $('conversation').hidden=!state.context;
  $('context').textContent=api.contextLabel(state.context);
  if(!state.context){refreshVoice();return;}
  for(const t of state.turns){const turn=make('div');turn.className='turn';const choice=make('p',t.request);choice.className='choice';const answer=make('p',t.answer);answer.className='reply';turn.append(choice,answer);$('thread').append(turn);}
  for(const [id,label] of Object.entries(api.modes)){
   const b=make('button',label);b.type='button';b.disabled=state.turns.at(-1).mode===id;b.onclick=()=>{const updated=api.add(state,id);if(!updated)return;stop();state=updated;render(false);$('status').textContent='同じ話題で返答の方向を変更しました。';$('thread').lastElementChild?.lastElementChild?.setAttribute('tabindex','-1');$('thread').lastElementChild?.lastElementChild?.focus();};$('choices').append(b);
  }
  refreshVoice();if(focus)$('conversationTitle').focus();
 }
 function clear(message){state=api.empty();$('consent').checked=false;stop();$('topic').selectedIndex=0;situations();$('mode').selectedIndex=0;render(false);$('status').textContent=message||'';}
 fill($('topic'),Object.entries(api.topics).map(([id,t])=>[id,t.label]));situations();fill($('mode'),Object.entries(api.modes));
 $('topic').onchange=()=>{situations();$('status').textContent='新しい話題を始めると以前の会話は消去されます。';};
 for(const key of ['situation','mode'])$(key).onchange=()=>{$('status').textContent='「始める」を押すと新しい条件で会話を開始します。';};
 $('start').onclick=()=>{const next=api.chooseContext($('topic').value,$('situation').value,$('mode').value);if(!next){$('status').textContent='選択を確認してください。';return;}stop();state=next;render(true);$('status').textContent='選択した話題で始めました。';};
 $('clear').onclick=()=>clear('話題・返答・読み上げ許可を消去しました。');
 $('finish').onclick=()=>{clear('会話を終了し、選択と返答を消去しました。');$('topic').focus();};
 $('consent').onchange=()=>stop();$('play').onclick=play;$('stop').onclick=()=>stop('停止しました。');
 try{speechSynthesis.addEventListener('voiceschanged',()=>{if(!utterance)stop();});}catch{}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear('画面を離れたため、選択と許可を消去しました。');});
 window.addEventListener('pagehide',()=>clear(''));window.addEventListener('pageshow',e=>{if(e.persisted)clear('');});
 clear('');
})();
