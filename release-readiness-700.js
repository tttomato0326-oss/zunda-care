'use strict';
(function(root) {
 const url='https://zunda-care-api.tttomato0326.workers.dev/health';
 const expected='6.9.0-preview';
 function classify(data) {
  if(!data || typeof data!=='object' || Array.isArray(data) || data.service!=='zunda-care')return '応答形式が一致しません。版と接続状態は未確認です。';
  if(data.serverBuild!==expected)return '期待するビルドと一致しません（旧版・別版または未配備の可能性）。接続停止状態は未確認です。';
  if(data.providerRoutesEnabled!==false || data.aiConnected!==false)return '期待する接続停止フラグと一致しません。接続状態は未確認です。';
  return 'ビルド一致：6.9.0-preview。応答上の生成AI接続とプロバイダールートはいずれも無効です。';
 }
 async function check(fetcher,signal) {
  const response=await fetcher(url,{method:'GET',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal});
  if(!response.ok || !/application\/json/i.test(response.headers.get('content-type')||''))throw new Error('unexpected_response');
  return classify(await response.json());
 }
 function bind(doc,fetcher,host) {
  const button=doc.getElementById('checkServer'),result=doc.getElementById('checkResult');
  let active=null;
  function cancel(){if(active){active.abort();active=null;}button.disabled=false;result.textContent='未確認';}
  button.addEventListener('click',async()=>{
   if(active)return;
   const controller=new AbortController();active=controller;
   button.disabled=true;result.textContent='公開サーバーに確認中…';
   const timeout=setTimeout(()=>controller.abort(),8000);
   try{const status=await check(fetcher,controller.signal);if(active===controller)result.textContent=status;}
   catch{if(active===controller)result.textContent='確認できませんでした。通信状況または公開版を確認してください。';}
   finally{clearTimeout(timeout);if(active===controller){active=null;button.disabled=false;}}
  });
  host.addEventListener('pagehide',cancel);
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={classify,check,bind};
 if(root.document)bind(root.document,root.fetch.bind(root),root);
})(typeof window!=='undefined'?window:globalThis);
