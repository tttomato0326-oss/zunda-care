'use strict';
(function(root){
 const ENDPOINT='https://zunda-care-api.tttomato0326.workers.dev/app-voice-780';
 const MAX=3*1024*1024;
 function makeVoice({getReply,stopOther}){
  const $=id=>document.getElementById(id),catalog=root.ZundaVoiceCatalog780;
  let enabled=false,id=null,ready=null,url=null,active=null,serial=0;
  const selected=()=>Object.entries(catalog).find(([,text])=>text===getReply())?.[0]||null;
  function refresh(){
   const available=!!id,consent=$('cloudConsent').checked,code=/^[a-f0-9]{64}$/.test($('cloudCode').value);
   $('cloudGenerate').disabled=!enabled||!available||!consent||!code||!!active||ready===id;
   $('cloudAvailability').textContent=available?'この返答は新規合成の対象です。':'現在の返答は新規合成の対象外です。端末内音声を利用できます（対応する日本語音声がある場合）。';
  }
  function pause(){try{$('cloudAudio').pause();}catch{}}
  function cancel(){
   serial++;if(active){active.abort();active=null;}
   pause();$('cloudAudio').removeAttribute('src');$('cloudAudio').hidden=true;
   try{$('cloudAudio').load();}catch{}
   if(url){URL.revokeObjectURL(url);url=null;}
   ready=null;refresh();
  }
  function settings(){const a=$('cloudAudio');a.playbackRate=Number($('voiceSpeed').value)||1;try{a.volume=Number($('voiceVolume').value)/100;}catch{}}
  function background(){serial++;if(active){active.abort();active=null;}$('cloudConsent').checked=false;$('cloudCode').value='';enabled=false;id=null; if(!$('backgroundAudio').checked||!ready||$('cloudAudio').paused){cancel();return;} $('cloudStatus').textContent='画面を離れたため接続許可を解除しました。再生中の固定音声だけ継続します。';refresh();}
  function reset(){
   $('cloudConsent').checked=false;$('cloudCode').value='';enabled=false;id=null;
   cancel();$('cloudStatus').textContent='未確認。接続状態を確認してください。';
  }
  function changed(){
   const next=selected();
   if(next!==id){id=next;cancel();if(enabled)$('cloudStatus').textContent='接続設定あり。対象の返答のみ新規合成を準備できます。';}
   refresh();
  }
  async function check(){
   if(active)return;
   const token=++serial,ctl=new AbortController();active=ctl;
   $('cloudStatus').textContent='接続状態を確認中…';refresh();
   const deadline=setTimeout(()=>ctl.abort(),8000);
   try{
    const r=await fetch(ENDPOINT,{method:'GET',cache:'no-store',credentials:'omit',redirect:'error',signal:ctl.signal});
    const data=await r.json();if(token!==serial||ctl.signal.aborted)return;
    enabled=r.ok&&data?.ok===true&&data.version==='7.8.0'&&data.scope==='fixed-neutral-reply-ids'&&data.voiceConfigured===true&&data.budgetGuardVersion==='8.0.0'&&data.monthlyReservationCapYen===3000&&data.voiceCatalogSize===Object.keys(catalog).length;
    $('cloudStatus').textContent=enabled?'サーバーに接続設定があります。新規音声を生成できるかはまだ未確認です。':'新規音声合成・予算保護・音声対象の更新が未設定または未反映です。';
   }catch{if(token===serial){enabled=false;$('cloudStatus').textContent='新規音声合成サーバーに接続できませんでした。';}}
   finally{clearTimeout(deadline);if(token===serial){active=null;refresh();}}
  }
  async function generate(){
   refresh();if($('cloudGenerate').disabled||document.hidden)return;
   const target=id,code=$('cloudCode').value;cancel();const token=++serial,ctl=new AbortController();active=ctl;
   const deadline=setTimeout(()=>ctl.abort(),40000);
   $('cloudStatus').textContent='ずんだもん音声を準備中…（この操作では生成サービスを利用します）';refresh();
   try{
    const r=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+code},body:JSON.stringify({id:target}),signal:ctl.signal,cache:'no-store',credentials:'omit',redirect:'error'});
    if(!r.ok||r.headers.get('content-type')!=='audio/wav'||!r.body)throw Error('unavailable');
    const reader=r.body.getReader(),parts=[];let total=0;
    try{while(true){const {done,value}=await reader.read();if(done)break;if(token!==serial||ctl.signal.aborted||(total+=value.length)>MAX)throw Error('size');parts.push(value);}}
    catch(e){void reader.cancel().catch(()=>{});throw e;}finally{reader.releaseLock();}
    if(token!==serial||ctl.signal.aborted||target!==selected()||!$('cloudConsent').checked||document.hidden)return;
    if(total<44)throw Error('audio');
    const blob=new Blob(parts,{type:'audio/wav'}),header=new Uint8Array(await blob.slice(0,12).arrayBuffer());
    if(token!==serial||ctl.signal.aborted)return;
    if(String.fromCharCode(...header.slice(0,4))!=='RIFF'||String.fromCharCode(...header.slice(8,12))!=='WAVE')throw Error('audio');
    url=URL.createObjectURL(blob);ready=target;$('cloudAudio').src=url;$('cloudAudio').hidden=false;settings();$('cloudAudio').load();
    $('cloudStatus').textContent='新規音声を準備しました。再生ボタンを押してください（VOICEVOX:ずんだもん）。';
   }catch{if(token===serial){$('cloudStatus').textContent='音声生成を確認できませんでした。自動再試行はしません。';}}
   finally{clearTimeout(deadline);if(token===serial){active=null;refresh();}}
  }
  $('cloudCheck').onclick=check;$('cloudGenerate').onclick=generate;
  $('cloudConsent').onchange=()=>{if(!$('cloudConsent').checked){cancel();$('cloudCode').value='';$('cloudStatus').textContent='新規合成の許可を解除しました。';}refresh();};
  $('cloudCode').oninput=refresh;$('cloudStop').onclick=()=>{cancel();$('cloudStatus').textContent='新規音声の再生・準備を停止しました。';};
  $('cloudAudio').onplay=()=>stopOther();$('cloudAudio').onerror=()=>{if(!ready)return;cancel();$('cloudStatus').textContent='音声を再生できませんでした。';};
  $('cloudAudio').onended=()=>{if(document.hidden)cancel();};
  reset();return {changed,reset,pause,cancel,settings,background};
 }
 root.ZundaAppVoice800=Object.freeze({makeVoice});
})(window);
