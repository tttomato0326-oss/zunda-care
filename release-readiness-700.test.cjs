'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {classify,check,bind}=require('./release-readiness-700.js');
const good={service:'zunda-care',serverBuild:'6.9.0-preview',providerRoutesEnabled:false,aiConnected:false};
const response=(data,ok=true,type='application/json')=>({ok,headers:{get:()=>type},json:async()=>data});
test('current build and explicit disabled flags recognized',()=>assert.match(classify(good),/^ビルド一致/));
test('legacy missing marker not marked current',()=>assert.match(classify({service:'zunda-care',aiConnected:false}),/一致しません/));
test('other build not marked current',()=>assert.match(classify({...good,serverBuild:'6.8.0-preview'}),/一致しません/));
test('wrong service rejected',()=>assert.match(classify({...good,service:'other'}),/形式/));
test('malformed payload rejected',()=>{for(const d of [null,[],42,'x'])assert.match(classify(d),/形式/);});
test('provider flag true or absent rejected',()=>{for(const x of [true,undefined,'false'])assert.match(classify({...good,providerRoutesEnabled:x}),/フラグ/);});
test('AI flag true or absent rejected',()=>{for(const x of [true,undefined,'false'])assert.match(classify({...good,aiConnected:x}),/フラグ/);});
test('single health GET, no credentials, no body, no redirect',async()=>{
 let calls=0;const controller=new AbortController();
 const text=await check(async(url,opts)=>{calls++;assert.equal(url,'https://zunda-care-api.tttomato0326.workers.dev/health');assert.deepEqual(opts,{method:'GET',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});return response(good)},controller.signal);
 assert.equal(calls,1);assert.match(text,/ビルド一致/);
});
test('failed status rejected',async()=>assert.rejects(check(async()=>response(good,false))));
test('non-JSON rejected',async()=>assert.rejects(check(async()=>response(good,true,'text/html'))));
test('network error propagated without retry',async()=>{let calls=0;await assert.rejects(check(async()=>{calls++;throw Error('network');}));assert.equal(calls,1);});
function fake(){
 const handlers={};const button={disabled:false,addEventListener:(k,v)=>handlers[k]=v};const output={textContent:'未確認'};
 return {handlers,button,output,doc:{getElementById:id=>id==='checkServer'?button:output},host:{addEventListener:(k,v)=>handlers[k]=v}};
}
test('manual only; double click suppressed; result shown',async()=>{
 const a=fake();let call=0,resolve;bind(a.doc,()=>{call++;return new Promise(r=>resolve=r)},a.host);
 assert.equal(call,0);const p=a.handlers.click();await a.handlers.click();assert.equal(call,1);assert.equal(a.button.disabled,true);
 resolve(response(good));await p;assert.match(a.output.textContent,/ビルド一致/);assert.equal(a.button.disabled,false);
});
test('failed request restores control',async()=>{
 const a=fake();bind(a.doc,async()=>{throw Error('network')},a.host);await a.handlers.click();assert.match(a.output.textContent,/確認できません/);assert.equal(a.button.disabled,false);
});
test('leaving page aborts and discards stale response',async()=>{
 const a=fake();let finish,signal;bind(a.doc,(_url,opts)=>{signal=opts.signal;return new Promise(r=>finish=r)},a.host);
 const pending=a.handlers.click();a.handlers.pagehide();assert.equal(signal.aborted,true);assert.equal(a.output.textContent,'未確認');
 finish(response(good));await pending;assert.equal(a.output.textContent,'未確認');assert.equal(a.button.disabled,false);
});
