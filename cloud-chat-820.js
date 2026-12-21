'use strict';
(()=>{
 const $=x=>document.getElementById(x),root=document.documentElement,base='https://zunda-care-api.tttomato0326.workers.dev',endpoint=base+'/app-learning-820',voiceEndpoint=base+'/app-learning-voice-820';
 const player=$('player'),thread=$('thread');let config=null,receipt='',operation=null,serial=0,audioURL=null,prepared=null,checking=false,checkCtl=null;
 const themeKey='zunda-care.cloud-theme.v1';
 const styleLabels={normal:'ノーマル',amaama:'あまあま',tsuntsun:'ツンツン',sasayaki:'ささやき',hisohiso:'ヒソヒソ',herohero:'ヘロヘロ',namidame:'なみだめ'};
 function setTheme(t){root.dataset.theme=t;try{localStorage.setItem(themeKey,t);}catch{}$('theme').textContent=t==='dark'?'ライト':'ダーク';}
 try{setTheme(localStorage.getItem(themeKey)==='dark'?'dark':'light');}catch{setTheme('light');}
 $('theme').onclick=()=>setTheme(root.dataset.theme==='dark'?'light':'dark');
 function auth(){return /^[a-f0-9]{64}$/.test($('access').value);}
 // First-line browser privacy check. Not a complete personal-information detector.
 function obviousPrivateInput(value){
  const t=value.normalize('NFKC').toLowerCase();
  return /https?:\/\/|www\.|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|(?:\+?\d[ -]?){10,}|(?:私の|僕の|ぼくの|自分の)(?:本名|住所|電話番号|メールアドレス|パスワード)|(?:api.?キー|カード番号|マイナンバー)/iu.test(t);
 }
 function ready(){return !!config?.learningConfigured&&auth()&&$('consent').checked&&!operation&&!document.hidden;}
 function voiceReady(){return ready()&&!!config?.voiceConfigured&&$('voiceConsent').checked&&!!receipt;}
 function sync(){const v=config?.voiceConfigured===true&&$('voiceConsent').checked;$('autoVoice').disabled=!v;if(!v)$('autoVoice').checked=false;$('send').disabled=!ready()||!$('question').value.trim();$('generateVoice').disabled=!voiceReady()||!!prepared&&prepared.receipt===receipt&&prepared.style===$('style').value;$('check').disabled=checking||!!operation;$('budget').disabled=!config||!(config.learningConfigured||config.voiceConfigured)||!auth()||checking||!!operation||document.hidden;root.dataset.connected=String(!!config?.learningConfigured);$('count').textContent=$('question').value.length+' / 240';if($('cancelRequest'))$('cancelRequest').hidden=!operation;}
 function setStatus(t){$('status').textContent=t;}
 function resetBudget(){ $('budgetStatus').textContent='月額予約上限3,000円。実際の請求額とは異なります。'; }
 function markBudgetStale(){ $('budgetStatus').textContent='予約額は再確認してください（実際の請求額とは異なります）。'; }
 function clearAudio({preserve=false}={}){if(preserve&&!player.paused&&audioURL)return;try{player.pause();player.removeAttribute('src');player.load();}catch{}if(audioURL)URL.revokeObjectURL(audioURL);audioURL=null;prepared=null;player.hidden=true;root.dataset.playing='false';}
 function cancel(){serial++;if(operation){operation.abort();operation=null;}if(checkCtl){checkCtl.abort();checkCtl=null;checking=false;}sync();}
 function erase({preserve=false}={}){
  cancel();checking=false;receipt='';resetBudget();$('access').value='';$('question').value='';$('consent').checked=false;$('voiceConsent').checked=false;$('autoVoice').checked=false;$('background').checked=false;
  for(const n of [...thread.querySelectorAll('.bubble')])n.remove();$('welcome').hidden=false;if($('reportHelp'))$('reportHelp').hidden=true;clearAudio({preserve});$('playStatus').textContent=preserve?'現在再生中の音声のみ継続しています。':'';setStatus('会話と利用許可を消去しました。');sync();
 }
 async function check(){
  if(checking||operation||document.hidden)return;
  checking=true;config=null;resetBudget();sync();$('connectionStatus').textContent='サーバーの状態を確認中…';const token=++serial,ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8000);checkCtl=ctl;
  try{const r=await fetch(endpoint,{method:'GET',cache:'no-store',credentials:'omit',redirect:'error',signal:ctl.signal});const d=await r.json();if(token!==serial||document.hidden)return;if(!r.ok||d?.version!=='8.2.0'||d.scope!=='supervised-school-and-general-knowledge'||d.monthlyReservationCapYen!==3000||d.budgetGuardVersion!=='8.2.0'||typeof d.learningConfigured!=='boolean'||typeof d.voiceConfigured!=='boolean'||!Array.isArray(d.styles))throw Error('not_ready');config=d;$('connectionStatus').textContent=d.learningConfigured?'文章生成の管理者設定あり（実生成は未確認）':'文章生成は管理者設定待ち';$('voiceStatus').textContent=d.voiceConfigured?'音声生成の管理者設定あり（実生成は未確認）':'音声生成は管理者設定待ち';$('style').replaceChildren();for(const s of d.styles){if(!Object.hasOwn(styleLabels,s))continue;const o=document.createElement('option');o.value=s;o.textContent=styleLabels[s];$('style').append(o);}if(!$('style').options.length)throw Error('styles');}
  catch{if(token===serial){config=null;$('connectionStatus').textContent='接続状態を確認できません。端末内チャットを利用できます。';$('voiceStatus').textContent='新規音声合成は未確認です。';}}
  finally{clearTimeout(timer);if(token===serial){checking=false;checkCtl=null;sync();}}
 }
 function addBubble(text,who){const el=document.createElement('div');el.className='bubble '+who;if(who==='answer'){const s=document.createElement('span');s.className='source';s.textContent='AI生成・学習回答';el.append(s);}el.append(document.createTextNode(text));thread.append(el);$('welcome').hidden=true;while(thread.querySelectorAll('.bubble').length>24)thread.querySelector('.bubble').remove();el.scrollIntoView({block:'nearest',behavior:'auto'});}
 function errorMessage(status,d){if(status===429)return '予算予約上限または利用回数上限に達しました。追加の自動再試行はしません。';if(status===401)return 'アプリ利用専用コードを確認してください。';if(d?.error==='context_expired')return '前の回答の有効期限が切れました。消去して新しい質問を入力してください。';if(d?.error==='outside_scope')return '学習用AIでは答えられない質問です。個人的な相談や健康・安全に関することは信頼できる大人や専門家にも相談してください。';return '生成できませんでした。管理者設定や予算の状態を確認してください。自動再試行はしません。';}
 async function send(){
  if(!ready())return;const draft=$('question').value,question=draft.trim();if(!question||question.length>240)return;if(obviousPrivateInput(question)){setStatus('個人情報が含まれる可能性があるため、送信していません。個人情報を除いた学習の質問にしてください。');return;}
  const data={question,subject:$('subject').value,length:$('length').value,context:receipt};const code=$('access').value,auto=$('autoVoice').checked&&$('voiceConsent').checked;
  clearAudio();markBudgetStale();const token=++serial,ctl=new AbortController();operation=ctl;const timer=setTimeout(()=>ctl.abort(),65000);sync();setStatus('文章を生成し、安全性を確認中…');
  let autoPlay=false;
  try{
   const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+code},body:JSON.stringify(data),signal:ctl.signal,cache:'no-store',credentials:'omit',redirect:'error'});
   const d=await r.json();if(token!==serial||document.hidden)return;
   if(!r.ok||d?.ok!==true){if(d?.error==='outside_scope')receipt='';setStatus(errorMessage(r.status,d));return;}
   if(d.source!=='openai'||typeof d.answer!=='string'||!d.answer.trim()||d.answer.length>700||typeof d.receipt!=='string'||d.receipt.length>6500||!(/^[A-Za-z0-9_.-]+$/.test(d.receipt)))throw Error('response');
   receipt=d.receipt;addBubble(question,'user');addBubble(d.answer,'answer');if($('question').value===draft)$('question').value='';setStatus('学習回答を生成しました。');autoPlay=auto;
  }catch{if(token===serial)setStatus('文章生成の結果を確認できませんでした。自動再試行はしません。');}
  finally{clearTimeout(timer);if(token===serial){operation=null;sync();}}
  if(autoPlay&&token===serial&&voiceReady())await makeVoice(true);
 }
 function audioSetting(){player.playbackRate=Number($('speed').value)||1;try{player.volume=Number($('volume').value)/100;}catch{}}
 // Only fixed, non-sensitive error categories are shown. Never display provider error details.
 const VOICE_ERROR_CODES=new Set(['not_enabled','monthly_budget','limit','locked','unavailable','budget_unavailable','invalid_budget','invalid_receipt','invalid_request','invalid_voice','voice_unavailable','generation_unavailable','unauthorized','origin_not_allowed']);
 async function readVoiceErrorCode(response){
  if(!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')||'')||!response.body)return '';
  const reader=response.body.getReader(),parts=[];let size=0;
  try{
   while(true){const {done,value}=await reader.read();if(done)break;if((size+=value.length)>2048){void reader.cancel().catch(()=>{});return '';}parts.push(value);}
   const bytes=new Uint8Array(size);let off=0;for(const part of parts){bytes.set(part,off);off+=part.length;}
   const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
   return typeof d?.error==='string'&&VOICE_ERROR_CODES.has(d.error)?d.error:'';
  }catch{return '';}finally{reader.releaseLock();}
 }
 function voiceErrorMessage(status,code){
  const suffix=' 自動再試行はしません。';
  if(status===429)return '音声生成は利用上限または予算予約上限に達したため停止しました。'+suffix;
  if(status===401||status===403)return '音声生成は利用許可の確認で停止しました。管理者にご相談ください。'+suffix;
  if(status===400){
   if(code==='invalid_receipt')return '学習回答の有効性を確認できなかったため、音声生成を停止しました。'+suffix;
   return '音声生成の要求を確認できませんでした。管理者にご相談ください。'+suffix;
  }
  if(status===503){
   if(code==='not_enabled')return '音声生成は管理者による利用準備の確認待ちです。'+suffix;
   if(code==='locked'||code==='unavailable'||code==='budget_unavailable'||code==='invalid_budget')return '安全のため音声生成を停止しました。利用記録・予約予算の確認が必要です。'+suffix;
   if(code==='voice_unavailable')return '音声合成サービスから正常な音声を取得できませんでした。'+suffix;
   return '音声生成サーバーで処理が停止しました（503）。詳細な原因は未確認です。'+suffix;
  }
  if(status===502||status===504)return '音声生成サーバーとの通信に問題が発生しました。'+suffix;
  return '音声生成を完了できませんでした。原因は未確認です。'+suffix;
 }
 async function makeVoice(play=false){
  if(!voiceReady())return;const target=receipt,style=$('style').value,code=$('access').value;
  if(prepared?.receipt===target&&prepared.style===style){if(play)try{await player.play();}catch{}return;}
  clearAudio();markBudgetStale();const token=++serial,ctl=new AbortController();operation=ctl;const timer=setTimeout(()=>ctl.abort(),40000);sync();$('playStatus').textContent='ずんだもん音声を生成中…';
  let stage='request';
  try{
   const r=await fetch(voiceEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+code},body:JSON.stringify({receipt:target,style}),signal:ctl.signal,cache:'no-store',credentials:'omit',redirect:'error'});
   if(token!==serial||document.hidden)return;
   if(!r.ok){const reason=await readVoiceErrorCode(r);if(token===serial&&!document.hidden)$('playStatus').textContent=voiceErrorMessage(r.status,reason);return;}
   stage='audio';
   if(r.headers.get('content-type')!=='audio/wav'||!r.body)throw Error('audio');
   const reader=r.body.getReader(),parts=[];let total=0;
   try{while(true){const {done,value}=await reader.read();if(done)break;if(token!==serial||ctl.signal.aborted||(total+=value.length)>3*1024*1024)throw Error('size');parts.push(value);}}catch(e){void reader.cancel().catch(()=>{});throw e;}finally{reader.releaseLock();}
   if(token!==serial||document.hidden||target!==receipt||!$('voiceConsent').checked)return;
   if(total<44)throw Error('wave');
   const blob=new Blob(parts,{type:'audio/wav'}),head=new Uint8Array(await blob.slice(0,12).arrayBuffer());if(token!==serial||document.hidden)return;if(String.fromCharCode(...head.slice(0,4))!=='RIFF'||String.fromCharCode(...head.slice(8,12))!=='WAVE')throw Error('wave');
   audioURL=URL.createObjectURL(blob);prepared={receipt:target,style};player.src=audioURL;player.hidden=false;audioSetting();player.load();$('playStatus').textContent='VOICEVOX:ずんだもん · 再生できます（再生し直すだけなら新規合成しません）';
   if(play)try{await player.play();}catch{$('playStatus').textContent='生成できました。再生ボタンを押してください。';}
  }catch{if(token===serial)$('playStatus').textContent=ctl.signal.aborted?'音声生成の待機時間を超えました。処理結果や予約額は未確認です。自動再試行はしません。':stage==='audio'?'取得した音声データを確認できませんでした。自動再試行はしません。':'音声生成サーバーに接続できませんでした。原因は未確認です。自動再試行はしません。';}
  finally{clearTimeout(timer);if(token===serial){operation=null;sync();}}
 }
 $('budget').onclick=async()=>{
  if($('budget').disabled)return;const token=++serial,ctl=new AbortController();operation=ctl;sync();const timer=setTimeout(()=>ctl.abort(),8000);
  try{
   const r=await fetch(base+'/app-budget-820',{method:'GET',headers:{Authorization:'Bearer '+$('access').value},cache:'no-store',credentials:'omit',redirect:'error',signal:ctl.signal});const d=await r.json();if(token!==serial||document.hidden)return;
   if(!r.ok||d?.ok!==true||d.capMilliYen!==3000000||!Number.isSafeInteger(d.reservedMilliYen)||d.reservedMilliYen<0||d.reservedMilliYen>3000000||d.remainingMilliYen!==3000000-d.reservedMilliYen)throw Error('budget');
   $('budgetStatus').textContent='予約済み '+(d.reservedMilliYen/1000).toLocaleString('ja-JP')+'円／残り '+(d.remainingMilliYen/1000).toLocaleString('ja-JP')+'円（実請求額ではありません）';
  }catch{if(token===serial)$('budgetStatus').textContent='予約予算を確認できません。';}finally{clearTimeout(timer);if(token===serial){operation=null;sync();}}
 };
 if($('report'))$('report').onclick=()=>{erase();setStatus('会話と利用許可を消去しました。心配な回答があった場合は、信頼できる大人・契約管理者に直接伝えてください。報告内容は外部に送信していません。');if($('reportHelp'))$('reportHelp').hidden=false;};
 $('check').onclick=check;$('send').onclick=send;$('generateVoice').onclick=()=>makeVoice(false);$('clear').onclick=()=>erase();$('stop').onclick=()=>{cancel();try{player.pause();}catch{}$('playStatus').textContent='停止しました。';};
 $('question').oninput=sync; // Enter inserts a newline; only the explicit Send button submits.
 if($('cancelRequest'))$('cancelRequest').onclick=()=>{if(!operation)return;cancel();setStatus('待機を中止しました。送信済みの処理や料金を取り消せるとは限りません。自動再試行はしません。');$('playStatus').textContent='';};
 $('access').oninput=()=>{resetBudget();if(receipt||operation||$('consent').checked||$('voiceConsent').checked||thread.querySelectorAll('.bubble').length){const next=$('access').value;erase();$('access').value=next;setStatus('利用コードが変更されたため、以前の会話と許可を消去しました。');}else{cancel();receipt='';clearAudio();}sync();};$('consent').onchange=()=>{if(!$('consent').checked)erase();sync();};
 $('voiceConsent').onchange=()=>{if(!$('voiceConsent').checked){cancel();clearAudio();$('autoVoice').checked=false;}sync();};$('style').onchange=()=>{cancel();clearAudio();sync();};$('subject').onchange=()=>{cancel();receipt='';clearAudio();setStatus('教科を変更しました。新しい学習文脈で開始します。');sync();};$('speed').onchange=audioSetting;$('volume').oninput=audioSetting;
 player.onplay=()=>root.dataset.playing='true';player.onpause=()=>root.dataset.playing='false';player.onended=()=>{root.dataset.playing='false';if(document.hidden)clearAudio();};player.onerror=()=>{clearAudio();$('playStatus').textContent='音声を再生できませんでした。';sync();};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){const preserve=$('background').checked&&!player.paused;erase({preserve});}else sync();});window.addEventListener('pagehide',()=>erase());window.addEventListener('pageshow',e=>{if(e.persisted)erase();});
 sync();
})();
