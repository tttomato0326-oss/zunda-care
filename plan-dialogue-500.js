/* Ver.5.0 bounded local planning engine. Not an AI model; no personal text or network. */
(function(root){
'use strict';
const TASKS=Object.freeze({
 english:Object.freeze({name:'英語',prepare:'単語帳や英文を一つ選ぶ',work:'単語・例文を確認する',close:'覚え直す単語や表現を一つ確認する'}),
 math:Object.freeze({name:'数学',prepare:'例題や問題を一問選ぶ',work:'式を立て、考え方を確認する',close:'分からなかった式や考え方を確認する'}),
 physics:Object.freeze({name:'物理',prepare:'現象や問題を一つ選ぶ',work:'図・法則・単位を確認して取り組む',close:'使った法則と条件を確認する'}),
 chemistry:Object.freeze({name:'化学',prepare:'用語・反応式・例題から一つ選ぶ',work:'反応式や考え方を確認する',close:'覚え直す用語・式を一つ確認する'}),
 school:Object.freeze({name:'学校の課題',prepare:'締切と提出方法を確認する',work:'提出に必要な作業を一つ進める',close:'残りの作業と提出方法を確認する'}),
 daily:Object.freeze({name:'日常の用事',prepare:'必要な用事を一つ選ぶ',work:'選んだ用事を無理のない範囲で進める',close:'残りの用事を確認する'})
});
const MINUTES=Object.freeze([5,10,20,30,45,60]);
const MODES=Object.freeze(['organize','plan','compare']);
const ACTIONS=Object.freeze(['organize','plan','compare','shorter','focus','both','swap','rest','end']);
const INPUT_KEYS=Object.freeze(['primary','secondary','minutes','mode','restFirst']);
const STATE_KEYS=Object.freeze([...INPUT_KEYS,'strategy']);
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
function keysEqual(o,k){return !!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));}
function validInput(o){return keysEqual(o,INPUT_KEYS)&&own(TASKS,o.primary)&&(o.secondary==='none'||(own(TASKS,o.secondary)&&o.secondary!==o.primary))&&MINUTES.includes(o.minutes)&&MODES.includes(o.mode)&&typeof o.restFirst==='boolean';}
function validState(s){if(!keysEqual(s,STATE_KEYS))return false;const {strategy,...i}=s;return validInput(i)&&(strategy==='main'||(strategy==='both'&&s.secondary!=='none'&&s.minutes>=10));}
function start(o){if(!validInput(o))return null;return Object.freeze({...o,strategy:o.secondary!=='none'&&o.minutes>=10?'both':'main'});}
function next(s,action){
 if(!validState(s)||!ACTIONS.includes(action))return null;if(action==='end')return null;
 let n={...s};
 if(MODES.includes(action))n.mode=action;
 if(action==='shorter'){n.minutes=MINUTES[Math.max(0,MINUTES.indexOf(n.minutes)-1)];if(n.minutes<10)n.strategy='main';n.mode='plan';}
 if(action==='focus'){n.strategy='main';n.mode='plan';}
 if(action==='both'){if(n.secondary==='none'||n.minutes<10)return null;n.strategy='both';n.mode='plan';}
 if(action==='swap'){if(n.secondary==='none')return null;[n.primary,n.secondary]=[n.secondary,n.primary];n.mode='plan';}
 if(action==='rest'){n.restFirst=!n.restFirst;n.mode='plan';}
 return validState(n)?Object.freeze(n):null;
}
const taskName=k=>TASKS[k].name;
const shorter=m=>MINUTES[Math.max(0,MINUTES.indexOf(m)-1)];
function schedule(s){
 if(!validState(s))return null;
 const prep=s.minutes>=30?3:1, close=s.minutes>=30?4:1;
 const breakTime=s.restFirst?(s.minutes>=30?5:Math.max(1,Math.min(3,Math.floor(s.minutes/4)))):(s.minutes>=30?4:0);
 const work=s.minutes-prep-close-breakTime;
 const steps=[], add=(label,minutes,kind,task=null)=>steps.push({label,minutes,kind,task});
 if(s.restFirst)add('先に休む時間',breakTime,'break');
 add(TASKS[s.primary].prepare,prep,'prepare',s.primary);
 if(s.strategy==='both'){
  const second=Math.max(1,Math.floor(work/3));
  add(TASKS[s.primary].work,work-second,'work',s.primary);
  if(!s.restFirst&&breakTime)add('休憩',breakTime,'break');
  add(TASKS[s.secondary].work,second,'work',s.secondary);
 }else{
  if(!s.restFirst&&breakTime){
   const first=Math.ceil(work/2);
   add(TASKS[s.primary].work,first,'work',s.primary);
   add('休憩',breakTime,'break');
   add('続き：'+TASKS[s.primary].work,work-first,'work',s.primary);
  }else add(TASKS[s.primary].work,work,'work',s.primary);
 }
 add(TASKS[s.primary].close,close,'close',s.primary);
 return {total:s.minutes,steps,primary:s.primary,secondary:s.strategy==='both'?s.secondary:'none'};
}
function validateSchedule(p,s){
 if(!validState(s)||!p||p.total!==s.minutes||p.primary!==s.primary||p.secondary!==(s.strategy==='both'?s.secondary:'none')||!Array.isArray(p.steps)||p.steps.length<3||p.steps.length>6)return false;
 const expected=schedule(s);
 if(!expected||p.steps.length!==expected.steps.length)return false;
 return p.steps.every((x,i)=>{const e=expected.steps[i];return keysEqual(x,['label','minutes','kind','task'])&&x.label===e.label&&Number.isInteger(x.minutes)&&x.minutes>0&&x.minutes===e.minutes&&x.kind===e.kind&&x.task===e.task;})&&p.steps.reduce((a,x)=>a+x.minutes,0)===s.minutes;
}
function reply(s){
 if(!validState(s))return null;
 const main=taskName(s.primary),second=s.secondary==='none'?null:taskName(s.secondary);
 const context=[{label:'優先：',value:main},{label:'もう一つ：',value:second||'なし'},{label:'使える時間：',value:s.minutes+'分'},{label:'休憩：',value:s.restFirst?'先に休む':'必要に応じて取る'}];
 if(s.mode==='organize'){
  const lead=second?main+'と'+second+'を、'+s.minutes+'分の中でどう扱うか整理したいのだね。':main+'について、'+s.minutes+'分使えるという条件なのだね。';
  return {title:'条件を整理',lead,context,advice:'今決めている内容はここまで。締切など、まだ分からない条件は決めつけずに考えよう。',plans:[]};
 }
 if(s.mode==='compare'){
  const mainState={...s,strategy:'main'};
  let other,lead,labelA='優先する作業を中心に',labelB;
  if(second&&s.minutes>=10){
   other={...s,strategy:'both'};lead='一つを集中して進める方法と、二つに時間を分ける方法を比較するのだ。';labelB='二つに時間を分ける';
  }else if(second){
   other={...s,primary:s.secondary,secondary:s.primary,strategy:'main'};lead='短い時間なので、'+main+'と'+second+'のどちらを先にするか比べるのだ。';labelA=main+'を優先';labelB=second+'を優先';
  }else if(s.minutes===5){
   other={...s,strategy:'main',restFirst:!s.restFirst};lead='先に休憩を取る案と、休憩時間を指定しない案を比べるのだ。';labelA=s.restFirst?'先に休む':'休憩を指定しない';labelB=s.restFirst?'休憩を指定しない':'先に休む';
  }else{
   other={...s,strategy:'main',minutes:shorter(s.minutes),restFirst:true};lead='今の時間を使う案と、休む時間を先に入れて短めに進める案を比べるのだ。';labelB='短くして先に休む';
  }
  const a=schedule(mainState),b=schedule(other);
  return {title:'選択肢を比較',lead,context,advice:'どちらも目安。今の都合に合う方を選んで、途中で休んだり予定を変えたりして大丈夫。',plans:[{label:labelA,plan:a,state:Object.freeze(mainState)},{label:labelB,plan:b,state:Object.freeze(other)}]};
 }
 const p=schedule(s);
 if(!validateSchedule(p,s))return null;
 return {title:'時間の使い方',lead:main+(s.strategy==='both'?'と'+second+'を進める':'を優先する')+'、'+s.minutes+'分の案なのだ。',context,advice:'全部こなす必要はないのだ。途中で終了したり、別の日に回したりしてね。',plans:[{label:'今回の計画',plan:p,state:s}]};
}
function available(s){
 if(!validState(s))return [];
 return [{id:'organize',label:'条件を整理'}, {id:'plan',label:'手順を作る'}, {id:'compare',label:'別の案を比較'},
 ...(s.minutes>5?[{id:'shorter',label:'時間を短くする'}]:[]),
 ...(s.secondary!=='none'?[{id:'swap',label:'順番を入れ替える'}, ...(s.strategy==='both'?[{id:'focus',label:'優先する一つだけにする'}]:s.minutes>=10?[{id:'both',label:'二つとも進める'}]:[])]:[]),
 {id:'rest',label:s.restFirst?'休憩を先に指定しない':'休憩を先に取る'},{id:'end',label:'ここで終了'}];
}
function speechText(r){if(!r||typeof r.lead!=='string'||!Array.isArray(r.plans))return '';return [r.lead,...r.plans.flatMap(x=>[x.label,...x.plan.steps.map(y=>y.minutes+'分、'+y.label+'。')]),r.advice].join(' ');}
function localJapaneseVoice(voices){return Array.from(voices||[]).find(v=>v&&v.localService===true&&typeof v.lang==='string'&&/^ja(?:-|$)/i.test(v.lang))||null;}
function canRead(consent,hidden,voice,text){return consent===true&&hidden===false&&!!localJapaneseVoice(voice?[voice]:[])&&typeof text==='string'&&text.length>0&&text.length<=1200;}
function selfTests(){
 const base={primary:'math',secondary:'english',minutes:30,mode:'plan',restFirst:false}, s=start(base);
 const all=Object.keys(TASKS);
 const every=all.every(a=>['none',...all.filter(b=>a!==b)].every(b=>MINUTES.every(minutes=>MODES.every(mode=>[true,false].every(restFirst=>{const st=start({primary:a,secondary:b,minutes,mode,restFirst}),r=reply(st);return !!r&&r.plans.every(e=>validateSchedule(e.plan,e.state))&&(mode!=='compare'||JSON.stringify(r.plans[0].plan)!==JSON.stringify(r.plans[1].plan));})))));
 const local={lang:'ja-JP',localService:true},remote={lang:'ja-JP',localService:false};
 return [
 ['全組合せで計画の時間が一致する',every],
 ['入力の余分な項目を拒否する',start({...base,text:'test'})===null],
 ['未定義の教科を拒否する',start({...base,primary:'__proto__'})===null],
 ['重複する作業を拒否する',start({...base,secondary:'math'})===null],
 ['範囲外の時間を拒否する',start({...base,minutes:500})===null],
 ['不明な形式を拒否する',start({...base,mode:'invalid'})===null],
 ['整理には予定を押し付けない',reply(start({...base,mode:'organize'})).plans.length===0],
 ['比較では二つの選択肢が出る',reply(start({...base,mode:'compare'})).plans.length===2],
 ['計画の教科と時間を引き継ぐ',reply(next(s,'plan')).context[0].value==='数学'&&next(s,'plan').minutes===30],
 ['短縮時に時間と計画を再計算する',next(s,'shorter').minutes===20&&schedule(next(s,'shorter')).total===20],
 ['最短時間を下回らない',next(start({...base,minutes:5}),'shorter').minutes===5],
 ['順番変更で両方の作業を維持する',next(s,'swap').primary==='english'&&next(s,'swap').secondary==='math'],
 ['一つに絞っても選択した候補は保持する',next(s,'focus').strategy==='main'&&next(s,'focus').secondary==='english'],
 ['二つの作業へ戻せる',next(next(s,'focus'),'both').strategy==='both'],
 ['短時間では分割をしない',start({...base,minutes:5}).strategy==='main'],
 ['休憩を先にできる',schedule(next(s,'rest')).steps[0].kind==='break'],
 ['長めの計画は途中に休憩を含む',schedule(s).steps.some(x=>x.kind==='break')],
 ['範囲外の追加操作を拒否する',next(s,'invalid')===null],
 ['終了で状態を破棄する',next(s,'end')===null],
 ['改ざんした予定を不合格にする',!validateSchedule({...schedule(s),total:999},s)],
 ['端末音声は日本語のローカル音声だけ',localJapaneseVoice([remote,local])===local&&localJapaneseVoice([remote])===null],
 ['許可なし・非表示では読み上げない',!canRead(false,false,local,'a')&&!canRead(true,true,local,'a')],
 ['音声の許可・端末日本語音声がある場合のみ再生可能',canRead(true,false,local,'a')&&!canRead(true,false,remote,'a')],
 ['読み上げ内容も現在の計画に対応する',speechText(reply(s)).includes('数学')&&speechText(reply(s)).includes('30分')]
 ].map(([name,pass])=>[name,Boolean(pass)]);
}
const api=Object.freeze({TASKS,MINUTES,MODES,validInput,validState,start,next,schedule,validateSchedule,reply,available,speechText,localJapaneseVoice,canRead,selfTests});
if(typeof module==='object'&&module.exports)module.exports=api;
else Object.defineProperty(root,'ZUNDA_PLAN500',{value:api,writable:false,configurable:false});
})(typeof globalThis!=='undefined'?globalThis:this);
