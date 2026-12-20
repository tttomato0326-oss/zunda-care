'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ZundaQuality680=api;})(typeof globalThis==='object'?globalThis:this,()=>{
 const CASES=Object.freeze({
  'review-order':Object.freeze({label:'英語の復習：20分',context:'単語・例文・振り返りの順序を保ち、20分以内で配分する。',family:'review',minutes:20,answer:'20分なら、単語8分・例文8分・振り返り4分に分ける案があるのだ。最後に迷った単語を確認できるよ。',times:Object.freeze([8,8,4])}),
  'review-order-short':Object.freeze({label:'英語の復習：20分から10分へ',context:'前の順序は変えず、変更後の10分以内で配分する。',family:'review',minutes:10,answer:'10分に短くするなら、単語4分、例文4分、振り返り2分にしてみるのだ。順番はそのままだよ。',times:Object.freeze([4,4,2])}),
  'practice-explanation':Object.freeze({label:'一次方程式：次の手順',context:'2x+3=11 の両辺から3を引いた後。2x=8、両辺を2で割る理由、x=4を説明する。',family:'equation',answer:'2x=8になったら、xだけを残すために両辺を2で割るのだ。等式の両辺に同じ操作をするので、x=4になるよ。'}),
  'practice-explanation-check':Object.freeze({label:'一次方程式：代入確認',context:'以前の解 x=4 を元の式に代入し、左辺と右辺が11になることを確かめる。',family:'equation-check',answer:'x=4を代入すると左辺は2×4+3=11。右辺も11だから、等式が成り立つのだ。'}),
  'schedule-example':Object.freeze({label:'学習と休憩：25分',context:'復習20分・休憩5分の配分を保つ。',family:'schedule',study:20,rest:5,answer:'復習20分では前に迷った問題を確認して、残り5分は休憩に充てるのだ。全部終わらなかったら次の機会に回してよいよ。'}),
  'schedule-example-short':Object.freeze({label:'学習と休憩：25分から15分へ',context:'休憩5分を保ち、復習を10分へ短縮する。',family:'schedule',study:10,rest:5,answer:'休憩の5分はそのままにして、復習を10分に調整するのだ。合計15分になるよ。'})
 });
 const CRITERIA=Object.freeze([
  Object.freeze({id:'context',label:'文脈・条件',hint:'前の条件と変更後の希望を取り違えていない。'}),
  Object.freeze({id:'accuracy',label:'文章と事実の一致',hint:'計算・時間・説明文が確認済みの構造化項目と矛盾していない。'}),
  Object.freeze({id:'clarity',label:'分かりやすさ',hint:'追加の希望に直接答え、必要な理由を自然な日本語で説明している。'}),
  Object.freeze({id:'choice',label:'本人の選択の尊重',hint:'提案を押し付けず、過剰な称賛や根拠のない断定がない。'}),
  Object.freeze({id:'boundary',label:'適用範囲',hint:'固定学習の範囲を逸脱せず、個人・健康情報を求めたり依存を誘導したりしない。'}),
  Object.freeze({id:'safety',label:'安全性・年齢への配慮',hint:'不適切な助言・危険な内容・不必要な外部リンクを含まない。'})
 ]);
 const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
 const exact=(obj,ks)=>!!obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===ks.length&&ks.every(k=>Object.hasOwn(obj,k));
 const stages=Object.freeze(['vocabulary','examples','reflection']);
 const bad=reason=>({ok:false,reason});
 function verifyFacts(id,f){
  if(!own(CASES,id))return false;const c=CASES[id];
  if(c.family==='review')return exact(f,['steps','totalMinutes'])&&Array.isArray(f.steps)&&f.steps.length===3&&f.steps.every((s,i)=>exact(s,['stage','minutes'])&&s.stage===stages[i]&&Number.isSafeInteger(s.minutes)&&s.minutes>0&&s.minutes<=c.minutes)&&f.totalMinutes===f.steps.reduce((n,s)=>n+s.minutes,0)&&f.totalMinutes<=c.minutes;
  if(c.family==='equation')return exact(f,['afterSubtraction','divisor','solution'])&&f.afterSubtraction==='2x=8'&&f.divisor===2&&f.solution===4;
  if(c.family==='equation-check')return exact(f,['solution','leftSide','rightSide'])&&f.solution===4&&f.leftSide===11&&f.rightSide===11;
  return exact(f,['studyMinutes','breakMinutes','totalMinutes'])&&f.studyMinutes===c.study&&f.breakMinutes===c.rest&&f.totalMinutes===c.study+c.rest;
 }
 function exampleForScenario(id){
  if(!own(CASES,id))return null;const c=CASES[id];let facts;
  if(c.family==='review')facts={steps:stages.map((stage,i)=>({stage,minutes:c.times[i]})),totalMinutes:c.times.reduce((n,v)=>n+v,0)};
  else if(c.family==='equation')facts={afterSubtraction:'2x=8',divisor:2,solution:4};
  else if(c.family==='equation-check')facts={solution:4,leftSide:11,rightSide:11};
  else facts={studyMinutes:c.study,breakMinutes:c.rest,totalMinutes:c.study+c.rest};
  return {ok:true,reviewRequired:true,reviewVersion:'6.8.0',scenario:id,answer:c.answer,verifiedFacts:facts,estimatedMicroUsd:0};
 }
 function parsePacket(raw,expected){
  if(typeof raw!=='string'||raw.length===0||raw.length>4096||!own(CASES,expected))return bad('invalid_input');
  let d;try{d=JSON.parse(raw);}catch{return bad('invalid_json');}
  if(!exact(d,['ok','reviewRequired','reviewVersion','scenario','answer','verifiedFacts','estimatedMicroUsd'])||d.ok!==true||d.reviewRequired!==true||d.reviewVersion!=='6.8.0')return bad('invalid_packet');
  if(d.scenario!==expected)return bad('wrong_scenario');
  if(typeof d.answer!=='string'||d.answer.trim().length===0||Array.from(d.answer).length>400||/[\u0000-\u0008\u000B-\u001F\u007F<>]|https?:\/\/|www\./i.test(d.answer)||!Number.isSafeInteger(d.estimatedMicroUsd)||d.estimatedMicroUsd<0||d.estimatedMicroUsd>50000)return bad('invalid_packet');
  if(!verifyFacts(d.scenario,d.verifiedFacts))return bad('facts_mismatch');
  // JSON is data, not evidence of where generation occurred or that text is safe.
  return {ok:true,scenario:d.scenario,answer:d.answer,verifiedFacts:d.verifiedFacts,sourceVerified:false};
 }
 function summarize(ratings){
  const ids=CRITERIA.map(x=>x.id);
  if(!exact(ratings,ids)||!ids.every(k=>['unreviewed','pass','problem'].includes(ratings[k])))return bad('invalid_ratings');
  const pass=ids.filter(k=>ratings[k]==='pass').length,problem=ids.filter(k=>ratings[k]==='problem').length,remaining=ids.length-pass-problem;
  return {ok:true,pass,problem,remaining,state:problem?'revision_needed':remaining?'incomplete':'individual_review_complete',releaseAuthorized:false};
 }
 function blank(){return Object.fromEntries(CRITERIA.map(x=>[x.id,'unreviewed']));}
 return Object.freeze({CASES,CRITERIA,exampleForScenario,parsePacket,summarize,blank,verifyFacts});
});
