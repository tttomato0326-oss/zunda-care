'use strict';
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.ZundaReview600=api;
})(typeof globalThis==='object'?globalThis:this,()=>{
 const EVENTS=Object.freeze({
   exam:Object.freeze({label:'入試・模試',outcomes:Object.freeze({
    good:['手応えがあった','手応えがあったところは、次の試験でも生かせる材料なのだ。','うまくいった問題の解き方を一つ思い出す'],
    difficult:['思うようにいかなかった','思うようにいかなかった試験の振り返りは、全部を一度にしなくてもよいのだ。','時間が足りなかった問題や迷った問題を一つ整理する'],
    waiting:['結果待ち','まだ結果が出ていないなら、予想だけで結論を出す必要はないのだ。','結果の確認日と必要な手続きを確かめる'],
    unclear:['まだ分からない','今すぐ手応えを決めなくてもよいのだ。','覚えている問題や試験の進め方を一つ振り返る']
   })}),
   study:Object.freeze({label:'今日の勉強',outcomes:Object.freeze({
    good:['進められた','進められた内容は、次に取り組むときの手がかりになるのだ。','学んだことを一つ確認する'],
    difficult:['予定どおりではなかった','計画どおりに進まない日はあるのだ。学習量だけで自分を評価しなくてもよいのだ。','残った課題から一つを選ぶ'],
    waiting:['まだ途中','途中の状態を把握しておけば、次に再開しやすくなるのだ。','再開するページや問題を一つ決める'],
    unclear:['まだ分からない','分かったことと分からないことを、少しずつ整理すればよいのだ。','疑問点を一つ見つける']
   })}),
   school:Object.freeze({label:'学校・日常の予定',outcomes:Object.freeze({
    good:['うまく進んだ','うまく進んだことは、次の予定を考える参考になるのだ。','役立った準備を一つ確認する'],
    difficult:['予定が変わった','予定が変わったら、元の計画にこだわらずに調整してよいのだ。','今日中に必要な用事を一つ確認する'],
    waiting:['返事・確認待ち','確認待ちのことは、今できることと分けて考えられるのだ。','確認先と確認する日を決める'],
    unclear:['まだ分からない','分かっていることから整理すると、考えやすくなるのだ。','確認できていることを一つ挙げる']
   })})
 });
 for(const e of Object.values(EVENTS))for(const o of Object.values(e.outcomes))Object.freeze(o);
 const MODES=Object.freeze({reflect:'振り返りを整理',next:'次の行動を考える',share:'人に話す準備'});
 const TIMES=Object.freeze([0,5,10,20]);
 const own=(obj,k)=>typeof k==='string'&&Object.hasOwn(obj,k);
 function options(event){return own(EVENTS,event)?Object.entries(EVENTS[event].outcomes).map(([id,o])=>({id,label:o[0]})):[];}
 function valid(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).sort().join(',')==='event,minutes,mode,outcome'&&own(EVENTS,s.event)&&own(EVENTS[s.event].outcomes,s.outcome)&&own(MODES,s.mode)&&TIMES.includes(s.minutes);}
 function result(s){
  if(!valid(s))return null;
  const e=EVENTS[s.event],o=e.outcomes[s.outcome];
  const context=[{label:'話題',value:e.label},{label:'状況',value:o[0]},{label:'希望',value:MODES[s.mode]}];
  let items=[],heading;
  if(s.mode==='reflect'){
   heading='振り返りの観点';
   items=['実際に起きたことと、まだ確認できていないことを分ける',o[2],'今の時点で判断できないことは保留してよい'];
  }else if(s.mode==='share'){
   heading='話すときの順番';
   items=[e.label+'について話したいことを伝える','今の状況（'+o[0]+'）と、知っている事実を伝える','話を聞いてほしい、情報を確認したい、予定を調整したい、など必要なことを伝える'];
  }else if(s.minutes===0){
   heading='今日はここまで';
   items=['今すぐ作業する必要はない','次の機会に「'+o[2]+'」から始める'];
  }else{
   heading=s.minutes+'分以内の小さな予定';
   const rest=s.minutes>=10?5:0;
   items=[(s.minutes-rest)+'分：'+o[2],rest?rest+'分：休憩・終了':'終わったら区切る。続ける必要はない'];
  }
  return {context,lead:o[1],heading,items};
 }
 function defaults(){return {event:'exam',outcome:'waiting',mode:'reflect',minutes:0};}
 function update(s,patch){
  if(!valid(s)||!patch||typeof patch!=='object'||Array.isArray(patch)||Object.keys(patch).some(k=>!['event','outcome','mode','minutes'].includes(k)))return null;
  const n={...s,...patch};
  if(n.event!==s.event&&own(EVENTS,n.event)&&!own(patch,'outcome'))n.outcome=options(n.event)[0].id;
  return valid(n)?n:null;
 }
 function voiceRate(v){return ['0.85','0.95','1.1'].includes(v)?Number(v):0.95;}
 function localVoice(voices){return Array.isArray(voices)?voices.find(v=>v&&v.localService===true&&typeof v.lang==='string'&&/^ja(?:-|$)/i.test(v.lang))||null:null;}
 // Keep only recent structured choices; never persist or include user-written notes.
 const TRAIL_LIMIT=5;
 const same=(a,b)=>valid(a)&&valid(b)&&a.event===b.event&&a.outcome===b.outcome&&a.mode===b.mode&&a.minutes===b.minutes;
 function cleanTrail(trail){
  if(!Array.isArray(trail)||trail.length>TRAIL_LIMIT||!trail.every(valid))return [];
  return trail.map(s=>({...s}));
 }
 function appendTrail(trail,s){
  const t=cleanTrail(trail);
  if(!valid(s))return t;
  if(t.length&&same(t.at(-1),s))return t;
  return [...t,{...s}].slice(-TRAIL_LIMIT);
 }
 function restoreTrail(trail,index){
  const t=cleanTrail(trail);
  if(!Number.isInteger(index)||index<0||index>=t.length)return null;
  return {state:{...t[index]},trail:t.slice(0,index+1)};
 }
 function trailLabel(s){
  if(!valid(s))return '';
  const r=result(s);
  return r.context.map(x=>x.value).join(' ／ ')+(s.mode==='next'?' ／ '+(s.minutes?s.minutes+'分':'今は予定を立てない'):'');
 }
 return Object.freeze({EVENTS,MODES,TIMES,options,valid,result,defaults,update,voiceRate,localVoice,TRAIL_LIMIT,appendTrail,restoreTrail,trailLabel});
});
