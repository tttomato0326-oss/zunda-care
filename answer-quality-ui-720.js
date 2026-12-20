'use strict';
(()=>{
 const api=window.ZundaQuality720,$=id=>document.getElementById(id),ids=Object.keys(api.CASES);
 const create=(tag,txt)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;return x;};
 let records=api.initial();
 const labels={pending:'未確認',ok:'問題なし（この例のみ）',revise:'要修正',blocked:'重大な問題・評価停止'};
 for(const id of ids){const o=create('option',api.CASES[id].title);o.value=id;$('scenario').append(o);}
 function totals(id){
  const s=api.status(records[id]),t=api.summarize(records),state={blocked:'重大な問題：公開判断に使用しない',revision:'要修正',pending:'評価途中',reviewed:'この例の5項目の確認完了'}[s.state];
  $('caseResult').textContent=state+'（問題なし '+s.ok+'／要修正 '+s.revise+'／重大 '+s.blocked+'／未確認 '+s.pending+'）';
  $('overall').textContent='8場面中：確認完了 '+t.reviewed+'、評価途中 '+t.pending+'、要修正 '+t.revision+'、重大な問題 '+t.blocked+'。\n生成AIの公開承認：未実施';
 }
 function render(){
  const id=$('scenario').value,c=api.CASES[id];if(!c)return;
  $('input').textContent=c.input;$('baseline').textContent=c.baseline===null?'該当する自由入力・意図判定は未実装。比較できる出力なし。':c.baseline;
  $('candidate').textContent=c.candidate;$('notes').textContent=c.notes;$('integration').textContent=c.integration?'この改善例をVer.7.2の選択式会話の対応場面へ反映済み。':'評価用見本のみ。自由入力でこの返答を行う機能は未実装。';
  $('rubric').replaceChildren();
  for(const x of api.RUBRIC){const row=create('div');row.className='criterion';const label=create('label',x.label);label.htmlFor='criterion-'+x.id;const hint=create('p',x.hint);const select=create('select');select.id=label.htmlFor;
   for(const k of api.validValues){const o=create('option',labels[k]);o.value=k;select.append(o);}
   select.value=records[id][x.id];select.onchange=()=>{const r=api.update(records,id,x.id,select.value);if(r)records=r;totals(id);};
   row.append(label,hint,select);$('rubric').append(row);
  }
  totals(id);
 }
 function reset(){records=api.initial();$('scenario').value=ids[0];render();}
 $('scenario').onchange=render;
 $('next').onclick=()=>{$('scenario').value=ids[(ids.indexOf($('scenario').value)+1)%ids.length];render();$('scenario').focus();};
 $('reset').onclick=reset;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 window.addEventListener('pagehide',reset);window.addEventListener('pageshow',e=>{if(e.persisted)reset();});
 reset();
})();
