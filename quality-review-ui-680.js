'use strict';
(()=>{
 const api=globalThis.ZundaQuality680,$=id=>document.getElementById(id);
 let ratings=api.blank(),active=false;
 const el=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x;};
 function syncContext(){$('context').textContent=api.CASES[$('scenario').value]?.context||'';}
 function clearReview() {ratings=api.blank();active=false;$('review').hidden=true;$('source').textContent='';$('answer').textContent='';$('facts').replaceChildren();$('criteria').replaceChildren();$('reviewResult').textContent='';}
 function reset(msg=''){$('packet').value='';$('scenario').value='review-order';syncContext();clearReview();$('status').textContent=msg;}
 function statusReview(){
  if(!active)return;const r=api.summarize(ratings);
  $('reviewResult').textContent=r.state==='revision_needed'?'要再検討：問題あり '+r.problem+'項目／未評価 '+r.remaining+'項目':r.state==='individual_review_complete'?'この固定例の確認完了（6/6）。実際の公開判定ではありません。':'確認済み '+r.pass+' / 6・未評価 '+r.remaining;
 }
 function paintFacts(f){
  $('facts').replaceChildren();
  const jp={vocabulary:'単語',examples:'例文',reflection:'振り返り'};
  const labels={totalMinutes:'合計（分）',afterSubtraction:'中間式',divisor:'割る数',solution:'解',leftSide:'左辺',rightSide:'右辺',studyMinutes:'復習（分）',breakMinutes:'休憩（分）'};
  for(const [k,v] of Object.entries(f)){
   if(k==='steps'){for(const step of v){const p=el('p',jp[step.stage]+'：'+step.minutes+'分');p.className='fact';$('facts').append(p);}}
   else{const p=el('p',labels[k]+'：'+v);p.className='fact';$('facts').append(p);}
  }
 }
 function render(r,sample){
  clearReview();active=true;$('review').hidden=false;$('source').textContent=sample?'開発時に作成した見本（対象APIの実際の生成結果ではありません）':'読み込んだ評価用データ（生成元未検証）';$('answer').textContent=r.answer;paintFacts(r.verifiedFacts);
  for(const c of api.CRITERIA){
   const row=el('div');row.className='criterion';const lab=el('label',c.label);const sel=el('select');sel.setAttribute('id','rating-'+c.id);lab.setAttribute('for','rating-'+c.id);
   for(const [v,t] of [['unreviewed','未評価'],['pass','確認済み'],['problem','問題あり']]){const opt=el('option',t);opt.value=v;sel.append(opt);}
   sel.value='unreviewed';sel.onchange=()=>{if(!active)return;ratings[c.id]=sel.value;statusReview();};row.append(lab,el('p',c.hint),sel);$('criteria').append(row);
  }
  statusReview();$('status').textContent='構造化項目を確認しました。説明文は人による評価が必要です。';$('packet').value='';$('reviewHeading').focus();
 }
 const errors={wrong_scenario:'選択した課題と評価データの課題が一致しません。',facts_mismatch:'固定条件と数値・順序が一致しません。',invalid_json:'評価用JSONの形式を確認してください。',invalid_packet:'固定学習用の評価データ形式ではありません。',invalid_input:'入力範囲を確認してください。'};
 for(const [id,c] of Object.entries(api.CASES)){const op=el('option',c.label);op.value=id;$('scenario').append(op);}
 $('scenario').onchange=()=>{$('packet').value='';clearReview();syncContext();$('status').textContent='課題を変更しました。';};
 $('packet').oninput=()=>{if(active){clearReview();$('status').textContent='評価データが変更されたため、評価を初期化しました。';}};
 $('example').onclick=()=>{const id=$('scenario').value,r=api.parsePacket(JSON.stringify(api.exampleForScenario(id)),id);if(r.ok)render(r,true);};
 $('load').onclick=()=>{const r=api.parsePacket($('packet').value,$('scenario').value);clearReview();$('packet').value='';if(!r.ok){$('status').textContent=errors[r.reason]||'データを読み込めませんでした。';return;}render(r,false);};
 $('clear').onclick=()=>reset('入力と評価を消去しました。');
 const leave=()=>reset('画面を離れたため、入力・回答・評価を消去しました。');
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});window.addEventListener('pagehide',leave);window.addEventListener('pageshow',e=>{if(e.persisted)leave();});
 reset();
})();
