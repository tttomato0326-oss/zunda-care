'use strict';
(()=>{
 const api=window.ZundaModelReview730,$=id=>document.getElementById(id),el=(tag,txt)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;return x;};
 const labels={missing:'未提出',pending:'担当者評価が未確認',reviewed:'数値照合・申告評価完了',revision:'数値不一致または要修正',blocked:'重大な問題・試験停止'};
 let serial=0;
 for(const c of api.CASES){const d=el('details');d.className='case';d.append(el('summary',c.title),el('p',c.prompt),el('p','出力項目：'+c.format));$('cases').append(d);}
 function download(data,name){try{const b=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(b),a=el('a');a.href=url;a.download=name;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{$('status').textContent='この端末ではファイルを作成できませんでした。';}}
 function display(d){
  $('caseResults').replaceChildren();
  if(!d){$('summary').textContent='実出力の評価票：未提出（0/5）';return;}
  const s=d.summary;
  $('summary').textContent='担当者の申告評価：'+s.submitted+'/5提出、'+s.missing+'未提出。\n数値照合・申告評価完了 '+s.reviewed+'、評価未確認 '+s.pending+'、要修正 '+s.revision+'、重大 '+s.blocked+'。\n生成元の認証：未実施／公開承認：未実施';
  for(const r of d.cases){const div=el('div',api.CASES.find(x=>x.id===r.caseId).title+'：'+labels[r.status]);div.className='result';$('caseResults').append(div);}
 }
 function clear(){serial++;$('receipt').value='';$('read').disabled=true;$('status').textContent='';display(null);}
 $('questions').onclick=()=>download(api.taskPack(),'zunda-fixed-study-730.json');
 $('blank').onclick=()=>download(api.blankReceipt(),'zunda-study-receipt-730.json');
 $('receipt').onchange=()=>{serial++;display(null);$('status').textContent='';$('read').disabled=!$('receipt').files?.length;};
 $('read').onclick=async()=>{
  const id=++serial,file=$('receipt').files?.[0];display(null);if(!file||file.size>24000){$('status').textContent='ファイルがないか、24KBを超えています。';return;}
  $('read').disabled=true;
  try{const raw=await file.text();if(id!==serial)return;const d=api.parseReceipt(raw);if(d.ok){display(d);$('status').textContent='評価票を端末内で確認しました。生成元は未認証です。';}else $('status').textContent=d.reason;}
  catch{if(id===serial)$('status').textContent='ファイルを読み込めませんでした。';}
  finally{if(id===serial)$('read').disabled=false;}
 };
 $('clear').onclick=()=>{clear();$('status').textContent='選択と結果を消去しました。';};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});window.addEventListener('pagehide',clear);window.addEventListener('pageshow',e=>{if(e.persisted)clear();});clear();
})();
