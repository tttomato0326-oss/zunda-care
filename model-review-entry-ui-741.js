'use strict';
(()=>{
 const base=window.ZundaModelReview730,api=window.ZundaModelEntry741,$=id=>document.getElementById(id);
 const el=(t,txt)=>{const e=document.createElement(t);if(txt!==undefined)e.textContent=txt;return e;};
 let controls={};
 function select(options,initial){const s=el('select');for(const [id,label] of options){const o=el('option',label);o.value=id;s.append(o);}s.value=initial;return s;}
 function labelled(container,id,label,control){const d=el('div'),l=el('label',label);l.htmlFor=id;control.id=id;d.append(l,control);container.append(d);}
 function count(){const n=Object.values(controls).filter(x=>x.mode.value!=='missing').length;$('count').textContent='実出力記入の選択：'+n+'件／5件';}
 function adjust(c){const mode=c.mode.value;c.rawPanel.hidden=mode!=='facts';c.reviewPanel.hidden=mode==='missing';count();}
 function render(){
  $('cases').replaceChildren();controls={};
  for(const [i,c] of base.CASES.entries()){
   const d=el('details');d.className='case';d.open=i===0;d.append(el('summary',c.title),el('p',c.prompt));
   const mode=select(Object.entries(api.modes),'missing');labelled(d,c.id+'-mode','実施状況',mode);
   const rawPanel=el('div');rawPanel.className='fields';const raw={};
   for(const f of api.fields[c.id]){
    const input=f.type==='select'?select([['','選択してください'],...f.options],''):el('input');
    if(f.type!=='select'){input.type=f.type==='number'?'number':'text';input.autocomplete='off';input.value='';if(f.type==='number'){input.min='-999999';input.max='999999';input.step='1';}else{input.maxLength=16;input.spellcheck=false;}}
    raw[f.id]=input;labelled(rawPanel,c.id+'-'+f.id,f.label,input);
   }
   d.append(rawPanel);
   const reviewPanel=el('div');reviewPanel.className='review-fields';reviewPanel.append(el('strong','担当者の評価'));const review={};
   for(const r of base.RUBRIC){const s=select(Object.entries(api.grades),'pending');review[r.id]=s;labelled(reviewPanel,c.id+'-review-'+r.id,r.label,s);}
   d.append(reviewPanel);$('cases').append(d);
   const item={mode,raw,review,rawPanel,reviewPanel};controls[c.id]=item;
   mode.onchange=()=>adjust(item);adjust(item);
  }
  count();
 }
 function values(obj){return Object.fromEntries(Object.entries(obj).map(([id,ctrl])=>[id,ctrl.value]));}
 function collect(){return Object.fromEntries(Object.entries(controls).map(([id,c])=>[id,{mode:c.mode.value,raw:values(c.raw),review:values(c.review)}]));}
 function reset(){ $('model').value='';$('confirmed').checked=false;$('status').textContent='';render();}
 function download(receipt){const url=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)+'\n'],{type:'application/json;charset=utf-8'}));const a=el('a');a.href=url;a.download='zunda-study-receipt-730-completed.json';a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 $('save').onclick=()=>{const r=api.makeReceipt(collect(),$('model').value.trim(),$('confirmed').checked);if(!r.ok){$('status').textContent=r.reason;return;}try{download(r.receipt);$('status').textContent=r.submitted+'件の担当者申告評価票を保存しました。生成元は未認証です。';}catch{$('status').textContent='評価票ファイルを保存できませんでした。';}};
 $('clear').onclick=()=>{reset();$('status').textContent='記入内容を消去しました。';};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});window.addEventListener('pagehide',reset);window.addEventListener('pageshow',e=>{if(e.persisted)reset();});
 reset();
})();
