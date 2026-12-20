'use strict';
(()=>{
 const core=window.StudyCore810,prefs=window.StudyPrefs800,$=id=>document.getElementById(id);
 const root=document.documentElement,thread=$('thread'),intro=thread.firstElementChild;
 let lastTask=null,lastReply='',utterance=null,serial=0;
 function el(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
 function storage(){try{return localStorage;}catch{return null;}}
 function speaking(){root.dataset.speaking=String(!!utterance||(!$('cloudAudio').hidden&&!$('cloudAudio').paused));}
 function stopLocal(){serial++;if(utterance){try{speechSynthesis.cancel();}catch{}utterance=null;}speaking();refreshLocal();}
 const cloud=window.ZundaAppVoice800.makeVoice({getReply:()=>lastReply,stopOther:stopLocal});
 function localVoice(){try{return speechSynthesis.getVoices().find(v=>v?.localService===true&&/^ja(?:-|$)/i.test(v.lang))||null;}catch{return null;}}
 function refreshLocal(){const allowed=$('localConsent').checked&&!!localVoice()&&!utterance&&!document.hidden;$('readLocal').disabled=!lastReply||!allowed;for(const b of thread.querySelectorAll('button[data-read]'))b.disabled=!allowed;}
 function speak(text=lastReply){
  if(!text||!$('localConsent').checked||document.hidden||utterance)return;
  const v=localVoice();if(!v){$('localStatus').textContent='端末内の日本語音声がありません。';return;}
  cloud.pause();const id=++serial,u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.rate=Number($('voiceSpeed').value)||1;u.volume=Number($('voiceVolume').value)/100;utterance=u;
  const end=(message='読み上げが終了しました。')=>{if(serial!==id)return;utterance=null;$('localStatus').textContent=message;speaking();refreshLocal();};
  u.onstart=()=>{if(serial===id){$('localStatus').textContent='端末内音声で読み上げ中…';speaking();}};u.onend=()=>end();u.onerror=()=>end('読み上げできませんでした。');
  speaking();refreshLocal();try{speechSynthesis.speak(u);}catch{end('読み上げできませんでした。');}
 }
 function show(who,text){
  const row=el('div');row.className='msg '+who;
  if(who==='assistant'){const img=el('img');img.src='./icon.png';img.alt='';row.append(img);}
  const bubble=el('div',text);bubble.className='bubble';if(who==='assistant'){const actions=el('div');actions.className='reply-actions';const read=el('button','読み上げ');read.type='button';read.dataset.read='true';read.onclick=()=>speak(text);actions.append(read);bubble.append(actions);}row.append(bubble);thread.append(row);
  while(thread.children.length>31)thread.children[1].remove();
 }
 function ask(text){
  if(typeof text!=='string'||!text.trim()||text.length>180||document.hidden)return;
  stopLocal();cloud.cancel();const r=core.respond(text,lastTask,$('length').value);lastTask=r.task;lastReply=r.text;
  const safeLabel=r.label;
  intro.hidden=true;show('user',safeLabel);show('assistant',r.text);$('followups').hidden=!lastTask;$('message').value='';count();refreshLocal();cloud.changed();
  thread.lastElementChild.scrollIntoView({block:'nearest',behavior:'auto'});
 }
 function count(){$('count').textContent=$('message').value.length+' / 180';}
 function erase({keepBackground=false}={}){
  lastTask=null;lastReply='';stopLocal();$('localConsent').checked=false;$('message').value='';count();while(thread.children.length>1)thread.lastElementChild.remove();intro.hidden=false;$('followups').hidden=true;
  if(keepBackground)cloud.background();else {cloud.reset();$('backgroundAudio').checked=false;}
  speaking();refreshLocal();
 }
 function apply(data){$('length').value=data.length;$('textSize').value=data.textSize;$('contrast').value=data.contrast;root.dataset.textSize=data.textSize;root.dataset.contrast=data.contrast;for(const n of $('hobbies').querySelectorAll('input'))n.checked=data.hobbies.includes(n.value);}
 function describe(r){$('savedInfo').textContent=r.ok?(r.saved?'保存中：'+(r.data.hobbies.join('・')||'趣味の登録なし')+'／返答・表示設定':'保存された設定はありません。'):'保存設定を読み込めません。削除してやり直せます。';}
 for(const hobby of prefs.HOBBIES){const label=el('label'),input=el('input');input.type='checkbox';input.value=hobby;label.append(input,document.createTextNode(hobby));$('hobbies').append(label);}
 function load(){const r=prefs.load(storage());apply(r.data);describe(r);}
 $('savePrefs').onclick=()=>{const data={hobbies:[...$('hobbies').querySelectorAll('input:checked')].map(x=>x.value),length:$('length').value,textSize:$('textSize').value,contrast:$('contrast').value};if(prefs.save(storage(),data))describe(prefs.load(storage()));else $('savedInfo').textContent='保存できませんでした。';};
 $('removePrefs').onclick=()=>{if(prefs.clear(storage()))load();else $('savedInfo').textContent='削除を確認できませんでした。';};
 $('textSize').onchange=()=>root.dataset.textSize=$('textSize').value;$('contrast').onchange=()=>root.dataset.contrast=$('contrast').value;
 $('settingsOpen').onclick=()=>{$('settings').open=true;$('settings').scrollIntoView({block:'start'});};
 $('voiceOpen').onclick=()=>{$('audioSettings').open=true;$('audioSettings').scrollIntoView({block:'start'});};
 $('quickStop').onclick=()=>{stopLocal();cloud.pause();};
 $('send').onclick=()=>ask($('message').value);$('message').oninput=count;$('message').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask($('message').value);}};
 $('clear').onclick=()=>erase();
 for(const b of document.querySelectorAll('[data-follow]'))b.onclick=()=>ask(b.dataset.follow);
 function choose(subject){
  for(const b of $('subjects').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===subject));
  $('examples').replaceChildren();
  for(const q of core.examples[subject]){const b=el('button',q);b.type='button';b.onclick=()=>ask(q);$('examples').append(b);}
 }
 for(const [subject,terms] of Object.entries(core.categories)){const choice=el('button',subject);choice.type='button';choice.onclick=()=>choose(subject);$('subjects').append(choice);
  const group=el('section');group.className='topic-group';group.append(el('h3',subject));const list=el('div');list.className='chips';
  for(const k of terms){const b=el('button',k);b.type='button';b.onclick=()=>ask(k);list.append(b);}group.append(list);$('topics').append(group);
 }
 choose('数学');
 $('localConsent').onchange=()=>{if(!$('localConsent').checked)stopLocal();refreshLocal();};$('readLocal').onclick=()=>speak();$('stopLocal').onclick=()=>{stopLocal();cloud.pause();};
 for(const type of ['play','pause','ended','emptied'])$('cloudAudio').addEventListener(type,speaking);
 $('voiceSpeed').onchange=()=>cloud.settings();$('voiceVolume').oninput=()=>{$('volumeLabel').textContent=$('voiceVolume').value+'%';cloud.settings();};
 $('cloudStop').addEventListener('click',speaking);
 try{speechSynthesis.addEventListener('voiceschanged',refreshLocal);}catch{}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)erase({keepBackground:true});else {load();speaking();refreshLocal();}});
 window.addEventListener('pagehide',()=>erase());window.addEventListener('pageshow',e=>{if(e.persisted){erase();load();}});window.addEventListener('storage',e=>{if(e.key===prefs.KEY||e.key===null)load();});
 if(location.hash==='#settings'||location.hash==='#audioSettings')$(location.hash.slice(1)).open=true;
 load();count();refreshLocal();
})();
