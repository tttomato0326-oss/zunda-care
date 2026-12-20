'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('./review-600.js');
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

test('trail retains only five recent choices and rejects arbitrary additions',()=>{
 const s=p.defaults();let trail=[];
 for(const event of Object.keys(p.EVENTS))for(const {id:outcome} of p.options(event)){
   trail=p.appendTrail(trail,{...s,event,outcome});assert.ok(trail.length<=p.TRAIL_LIMIT);
 }
 assert.equal(trail.length,5);assert.equal(trail.at(-1).event,'school');assert.equal(trail.at(-1).outcome,'unclear');
 assert.deepEqual(p.appendTrail(trail,{...s,privateText:'x'}),trail);
 assert.deepEqual(p.appendTrail(trail,trail.at(-1)),trail);
});
test('restore truncates successors and preserves earlier state without mutation',()=>{
 const first=p.defaults(),second={...first,mode:'next',minutes:10},third={...first,mode:'share'};
 const trail=[first,second,third];const r=p.restoreTrail(trail,1);
 assert.deepEqual(r.state,second);assert.deepEqual(r.trail,[first,second]);assert.equal(trail.length,3);
 r.state.mode='share';assert.equal(trail[1].mode,'next');
 assert.equal(p.restoreTrail(trail,3),null);assert.equal(p.restoreTrail(trail,-1),null);assert.equal(p.restoreTrail(trail,0.5),null);
});
test('invalid trail discarded and label limited to supported choices',()=>{
 const s=p.defaults();assert.deepEqual(p.appendTrail([{privateText:'no'}],s),[s]);assert.equal(p.restoreTrail([{...s,minutes:200}],0),null);
 assert.equal(p.trailLabel({...s,privateText:'no'}),'');
 assert.match(p.trailLabel({...s,mode:'next',minutes:0}),/入試・模試.*結果待ち.*今は予定を立てない/);
});
