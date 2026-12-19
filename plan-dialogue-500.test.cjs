const test=require('node:test'),assert=require('node:assert/strict');
const p=require('./plan-dialogue-500.js');
for(const [name,pass] of p.selfTests())test(name,()=>assert.equal(pass,true));
test('comparison selection produces exact selected plan',()=>{
 const s=p.start({primary:'chemistry',secondary:'physics',minutes:30,mode:'compare',restFirst:false});
 const [a,b]=p.reply(s).plans;
 assert.notDeepEqual(a.plan,b.plan);
 for(const item of [a,b])assert.deepEqual(p.reply(p.next(item.state,'plan')).plans[0].plan,item.plan);
});
test('state is immutable and prior state cannot be overwritten by follow-ups',()=>{
 const s=p.start({primary:'math',secondary:'english',minutes:45,mode:'plan',restFirst:false});
 const n=p.next(s,'shorter'); assert.equal(s.minutes,45);assert.equal(n.minutes,30);assert.equal(Object.isFrozen(s),true);
});
