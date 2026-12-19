'use strict';
(function(){
const p=window.ZUNDA_PLAN500,$=id=>document.getElementById(id);
let state=null,result=null,utterance=null,serial=0,timer=null;
function option(value,label){const op=document.createElement('option');op.value=value;op.textContent=label;return op;}
function fillSecondary(preferred='none'){const first=$('primary').value;$('secondary').replaceChildren(option('none','なし'));for(const [id,t] of Object.entries(p.TASKS))if(id!==first)$('secondary').append(option(id,t.name));$('secondary').value=preferred!==first&&(preferred==='none'||Object.hasOwn(p.TASKS,preferred))?preferred:'none';if(!$('secondary').value)$('secondary').value='none';}
function sync(){
 $('primary').value=state.primary;fillSecondary(state.secondary);$('minutes').value=String(state.minutes);$('mode').value=state.mode;$('restFirst').checked=state.restFirst;
}
function availableVoice(){try{return 'speechSynthesis'in window&&'SpeechSynthesisUtterance'in window?p.localJapaneseVoice(speechSynthesis.getVoices()):null;}catch{return null;}}
function updatePlay(){
 const allowed=$('audioConsent').checked, voice=availableVoice(), str=result?p.speechText(result):'';
 $('play').disabled=!!utterance||!p.canRead(allowed,document.hidden,voice,str);
}
function stopAudio(message='音声を停止しました。'){
 serial++;clearTimeout(timer);timer=null;const old=utterance;utterance=null;
 if(old){old.onstart=old.onend=old.onerror=null;try{speechSynthesis.cancel();}catch{}}
 $('audioStatus').textContent=message;updatePlay();
}
function playAudio(){
 const voice=availableVoice(),str=result?p.speechText(result):'';
 if(!p.canRead($('audioConsent').checked,document.hidden,voice,str)||utterance)return;
 stopAudio('再生準備中…');const current=serial;
 try{
 const u=new SpeechSynthesisUtterance(str);utterance=u;u.lang=voice.lang;u.voice=voice;u.rate=[0.85,0.95,1.1].includes(Number($('audioRate').value))?Number($('audioRate').value):0.95;
 const finish=message=>{if(serial===current)stopAudio(message);};
 u.onstart=()=>{if(serial!==current)return;clearTimeout(timer);$('audioStatus').textContent='読み上げ中…';timer=setTimeout(()=>finish('読み上げを停止しました（時間切れ）。'),90000);};
 u.onend=()=>finish('読み上げ終了');u.onerror=()=>finish('読み上げに失敗しました。再生を停止しました。');
 timer=setTimeout(()=>finish('音声が開始されませんでした。'),10000);updatePlay();speechSynthesis.speak(u);
 }catch{stopAudio('端末音声が利用できませんでした。');}
}
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
function render(message){
 stopAudio($('audioConsent').checked?'手動で読み上げできます。':'読み上げ許可なし');
 result=p.reply(state);if(!result){clearAll('選択を確認してください。');return;}
 sync();$('result').hidden=false;$('resultTitle').textContent=result.title;$('lead').textContent=result.lead;$('advice').textContent=result.advice;
 $('context').replaceChildren();for(const item of result.context){const cell=el('div');cell.append(el('small','',item.label),el('strong','',item.value));$('context').append(cell);}
 $('plans').replaceChildren();for(const item of result.plans){const card=el('article','plan');card.append(el('h3','',item.label+'（'+item.plan.total+'分）'));
 for(const step of item.plan.steps){const line=el('div','step'+(step.kind==='break'?' break':''));line.append(el('b','',step.minutes+'分'),el('span','',step.label));card.append(line);}
 if(result.plans.length>1){const b=el('button','','この案にする');b.type='button';b.onclick=()=>{state=p.next(item.state,'plan');render('選んだ案に切り替えました。');};card.append(b);}
 $('plans').append(card);}
 $('followups').replaceChildren();for(const action of p.available(state)){const button=el('button','',action.label);button.type='button';button.onclick=()=>{if(action.id==='end'){clearAll('ここで終了しました。');return;}const n=p.next(state,action.id);if(!n)return;state=n;render(action.label+'：条件を引き継いで更新しました。');};$('followups').append(button);}
 $('changeStatus').textContent=message||'';$('chooseStatus').textContent='';updatePlay();
}
function clearResult(){
 state=null;result=null;stopAudio('読み上げ許可なし');$('audioConsent').checked=false;$('audioRate').value='0.95';$('result').hidden=true;$('resultTitle').textContent='整理結果';for(const id of ['context','plans','followups'])$(id).replaceChildren();for(const id of ['lead','advice','changeStatus'])$(id).textContent='';updatePlay();
}
function clearAll(message='選択と結果を消去しました。'){
 clearResult();$('primary').value='math';fillSecondary();$('minutes').value='30';$('mode').value='plan';$('restFirst').checked=false;$('chooseStatus').textContent=message;
}
function chooseChanged(){if(state||result)clearResult();$('chooseStatus').textContent='';}
for(const [id,t] of Object.entries(p.TASKS))$('primary').append(option(id,t.name));
for(const n of p.MINUTES)$('minutes').append(option(String(n),n+'分'));
$('primary').onchange=()=>{const previous=$('secondary').value;fillSecondary(previous);chooseChanged();};
for(const id of ['secondary','minutes','mode','restFirst'])$(id).onchange=chooseChanged;
$('start').onclick=()=>{const input={primary:$('primary').value,secondary:$('secondary').value,minutes:Number($('minutes').value),mode:$('mode').value,restFirst:$('restFirst').checked};const s=p.start(input);if(!s){clearResult();$('chooseStatus').textContent='選択内容を確認してください。';return;}state=s;render('新しい条件で整理しました。');$('resultTitle').focus();};
$('clear').onclick=()=>clearAll();$('audioConsent').onchange=()=>{if(!$('audioConsent').checked){stopAudio('読み上げ許可なし');return;}$('audioStatus').textContent=availableVoice()?'手動で読み上げできます。':'端末内の日本語音声が見つかりません。文章表示を利用できます。';updatePlay();};
$('audioRate').onchange=()=>stopAudio($('audioConsent').checked?'速度を変更しました。手動で読み上げできます。':'読み上げ許可なし');
$('play').onclick=playAudio;$('stop').onclick=()=>stopAudio();try{if('speechSynthesis'in window)speechSynthesis.addEventListener('voiceschanged',()=>{if($('audioConsent').checked&&!utterance)$('audioStatus').textContent=availableVoice()?'手動で読み上げできます。':'端末内の日本語音声が見つかりません。';updatePlay();});}catch{}
$('runTests').onclick=()=>{const checks=p.selfTests();$('testList').replaceChildren();for(const [name,ok] of checks)$('testList').append(el('li','',(ok?'成功：':'失敗：')+name));$('testStatus').textContent=checks.filter(x=>x[1]).length+'/'+checks.length+' 成功（端末内の技術確認／有料AI・音声API呼び出し0回）';};
function leave(){clearAll('画面を離れたため選択・結果・音声許可を消去しました。');$('testStatus').textContent='';$('testList').replaceChildren();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});window.addEventListener('pagehide',leave);window.addEventListener('pageshow',e=>{if(e.persisted)leave();});
clearAll('');
})();
