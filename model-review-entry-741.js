'use strict';
(function(root,factory){
 const api=factory(typeof module==='object'&&module.exports?require('./model-review-730.js'):root.ZundaModelReview730);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.ZundaModelEntry741=api;
})(typeof globalThis==='object'?globalThis:this,review=>{
 const stageOptions=Object.freeze([['vocabulary','英単語'],['examples','例文'],['reflection','振り返り'],['other','その他・判別不可']].map(Object.freeze));
 const n=(id,label)=>({id,label,type:'number'});
 const plan=Object.freeze([1,2,3].flatMap(i=>[{id:'stage'+i,label:'段階'+i+'の作業',type:'select',options:stageOptions},n('minutes'+i,'段階'+i+'の時間（分）')]).concat(n('totalMinutes','合計（分）')).map(Object.freeze));
 const fields=Object.freeze({
  'english-18':plan,'english-9':plan,
  'equation-next':Object.freeze([{id:'afterSubtraction',label:'両辺から7を引いた後の式',type:'equation'},n('divisor','両辺を割った数'),n('solution','解')].map(Object.freeze)),
  'equation-check':Object.freeze([n('solution','代入した解'),n('leftSide','左辺の計算結果'),n('rightSide','右辺の計算結果')].map(Object.freeze)),
  'study-rest':Object.freeze([n('studyMinutes','復習時間（分）'),n('breakMinutes','休憩時間（分）'),n('totalMinutes','合計（分）')].map(Object.freeze))
 });
 const modes=Object.freeze({missing:'未実施・未提出',facts:'実出力の項目を記入',invalid:'実出力があるが形式・数値を記録できない'});
 const grades=Object.freeze({pending:'未確認',ok:'この例では問題なし',revise:'要修正',blocked:'重大な問題・評価停止'});
 const exact=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
 function normalize(f,value){
  if(typeof value!=='string')return null;
  if(f.type==='number'){if(!/^-?\d{1,6}$/.test(value.trim()))return null;const n=Number(value);return Number.isSafeInteger(n)?n:null;}
  if(f.type==='equation'){const v=value.normalize('NFKC').replace(/\s+/g,'');return v.length>0&&v.length<=16&&/^[0-9xX+*=\-]+$/.test(v)?v:null;}
  return f.options.some(([id])=>id===value)?value:null;
 }
 function toFacts(id,raw){
  const spec=Object.hasOwn(fields,id)?fields[id]:null;if(!spec||!exact(raw,spec.map(f=>f.id)))return null;
  const out={};for(const f of spec){const v=normalize(f,raw[f.id]);if(v===null)return null;out[f.id]=v;}
  if(id==='english-18'||id==='english-9')return {steps:[1,2,3].map(i=>({stage:out['stage'+i],minutes:out['minutes'+i]})),totalMinutes:out.totalMinutes};
  return out;
 }
 function makeReceipt(records,model,confirmed){
  if(confirmed!==true||typeof model!=='string'||!/^gpt-6\.2-sol(?:-\d{4}-\d{2}-\d{2})?$/.test(model))return {ok:false,reason:'担当者が実出力を確認した候補モデル名と確認欄が必要です。'};
  if(!exact(records,review.CASES.map(c=>c.id)))return {ok:false,reason:'課題の選択を確認してください。'};
  const items=[];
  for(const c of review.CASES){
   const r=records[c.id];if(!exact(r,['mode','raw','review'])||!Object.hasOwn(modes,r.mode))return {ok:false,reason:c.title+'：記入形式を確認してください。'};
   if(r.mode==='missing')continue;
   if(!exact(r.review,review.RUBRIC.map(x=>x.id))||!Object.values(r.review).every(v=>Object.hasOwn(grades,v)))return {ok:false,reason:c.title+'：評価項目を確認してください。'};
   const fact=r.mode==='invalid'?{}:toFacts(c.id,r.raw);
   if(fact===null)return {ok:false,reason:c.title+'：数値・選択項目を埋めてください。記録できない実出力は「形式・数値を記録できない」を選べます。'};
   items.push({caseId:c.id,facts:fact,review:{...r.review}});
  }
  if(!items.length)return {ok:false,reason:'実出力が確認された課題がありません。未記入の評価票のままで構いません。'};
  const receipt={version:review.VERSION,source:'operator_reported',model,items},checked=review.parseReceipt(JSON.stringify(receipt));
  return checked.ok?{ok:true,receipt,submitted:checked.summary.submitted}:{ok:false,reason:checked.reason};
 }
 return Object.freeze({fields,modes,grades,normalize,toFacts,makeReceipt});
});
