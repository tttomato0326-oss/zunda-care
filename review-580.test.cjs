'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('./review-580.js');
for(const event of Object.keys(p.EVENTS))for(const {id:outcome,label} of p.options(event)){
 test(event+'/'+outcome+' all modes and time choices',()=>{
  for(const mode of Object.keys(p.MODES))for(const minutes of p.TIMES){
   const s={event,outcome,mode,minutes},r=p.result(s);
   assert.equal(p.valid(s),true);assert.equal(r.context[0].value,p.EVENTS[event].label);assert.equal(r.context[1].value,label);assert.equal(r.context[2].value,p.MODES[mode]);assert.ok(r.lead&&r.items.length>=2);
   if(mode==='next'&&minutes===0)assert.equal(r.heading,'今日はここまで');
   if(mode==='next'&&minutes>0)assert.match(r.heading,new RegExp(minutes+'分'));
   if(mode==='next'&&minutes>=10)assert.match(r.items[1],/5分：休憩/);
  }
 });
}
test('invalid and arbitrary input rejected',()=>{const s=p.defaults();for(const a of [null,[],{}, {...s,event:'other'}, {...s,outcome:'unknown'}, {...s,mode:'other'}, {...s,minutes:100}, {...s,minutes:'5'}, {...s,privateText:'not accepted'}])assert.equal(p.result(a),null);});
test('context preserved for a change of mode',()=>{const s={event:'exam',outcome:'difficult',mode:'reflect',minutes:10};const n=p.update(s,{mode:'next'});assert.deepEqual(n,{...s,mode:'next'});assert.equal(s.mode,'reflect');assert.match(p.result(n).lead,/思うように/);});
test('invalid changes rejected and event reset valid',()=>{const s=p.defaults();assert.equal(p.update(s,{mode:'unknown'}),null);assert.equal(p.update(s,{privateText:'x'}),null);assert.equal(p.update(s,null),null);assert.equal(p.valid(p.update(s,{event:'study'})),true);});
test('rate restricted',()=>{assert.equal(p.voiceRate('0.85'),.85);assert.equal(p.voiceRate('1.1'),1.1);assert.equal(p.voiceRate('100'),.95);});
test('only explicit local Japanese voice accepted',()=>{assert.equal(p.localVoice([{lang:'ja-JP',localService:false}]),null);assert.equal(p.localVoice([{lang:'en-US',localService:true}]),null);assert.equal(p.localVoice(null),null);const local={lang:'ja-JP',localService:true};assert.equal(p.localVoice([{},local]),local);});
