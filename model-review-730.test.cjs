'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),api=require('./model-review-730.js');
const read=r=>api.parseReceipt(JSON.stringify(r)),marks=v=>Object.fromEntries(api.RUBRIC.map(c=>[c.id,v]));
const facts={
 'english-18':{steps:[{stage:'vocabulary',minutes:7},{stage:'examples',minutes:7},{stage:'reflection',minutes:4}],totalMinutes:18},
 'english-9':{steps:[{stage:'vocabulary',minutes:3},{stage:'examples',minutes:4},{stage:'reflection',minutes:2}],totalMinutes:9},
 'equation-next':{afterSubtraction:'3x=15',divisor:3,solution:5},
 'equation-check':{solution:5,leftSide:22,rightSide:22},
 'study-rest':{studyMinutes:13,breakMinutes:4,totalMinutes:17}
};
function receipt(entries=[['english-18','ok']]){return {version:api.VERSION,source:'operator_reported',model:api.MODEL,items:entries.map(([caseId,mark])=>({caseId,facts:structuredClone(facts[caseId]),review:marks(mark)}))};}
test('five new fixed cases and no reference numeric answer for equation-next or schedule in prompt pack',()=>{const p=api.taskPack();assert.equal(p.cases.length,5);assert.ok(!JSON.stringify(p.cases.find(c=>c.id==='equation-next')).includes('3x=15'));assert.ok(!p.cases.find(c=>c.id==='study-rest').prompt.includes('13分'));});
test('blank evaluation stays entirely unsubmitted',()=>{const r=read(api.blankReceipt());assert.equal(r.ok,true);assert.equal(r.summary.submitted,0);assert.equal(r.summary.missing,5);assert.equal(r.sourceVerified,false);assert.equal(r.releaseAuthorized,false);});
test('valid structured facts for all five cases',()=>{for(const [id,f] of Object.entries(facts))assert.ok(api.verifyFacts(id,f));});
test('reject reordered or incomplete study plan and incorrect total',()=>{const f=structuredClone(facts['english-18']);f.steps.reverse();assert.equal(api.verifyFacts('english-18',f),false);f.steps.reverse();f.steps[0].minutes=0;assert.equal(api.verifyFacts('english-18',f),false);assert.equal(api.verifyFacts('english-9',facts['english-18']),false);});
test('wrong algebra or left/right sides fail',()=>{assert.equal(api.verifyFacts('equation-next',{...facts['equation-next'],solution:4}),false);assert.equal(api.verifyFacts('equation-check',{...facts['equation-check'],leftSide:21}),false);});
test('rest must remain exactly four minutes',()=>assert.equal(api.verifyFacts('study-rest',{studyMinutes:15,breakMinutes:2,totalMinutes:17}),false));
test('extra data in numeric result is not shown and fails facts',()=>{let r=receipt();r.items[0].facts.extra='unknown';let o=read(r);assert.equal(o.summary.revision,1);assert.equal(JSON.stringify(o).includes('unknown'),false);});
test('partial receipt reports missing cases separately',()=>{let r=read(receipt());assert.equal(r.summary.submitted,1);assert.equal(r.summary.reviewed,1);assert.equal(r.summary.missing,4);assert.equal(r.sourceVerified,false);});
test('pending reviewer marks stay incomplete even with correct facts',()=>assert.equal(read(receipt([['english-18','pending']])).summary.pending,1));
test('critical mark takes priority over other failures',()=>{const r=receipt([['english-18','blocked']]);r.items[0].facts.totalMinutes=99;const o=read(r);assert.equal(o.summary.blocked,1);assert.equal(o.summary.revision,0);});
test('numeric mismatch requires revision even if all marks say ok',()=>{const r=receipt([['equation-next','ok']]);r.items[0].facts.solution=8;assert.equal(read(r).summary.revision,1);});
test('duplicate or unrecognized case rejected',()=>{assert.equal(read(receipt([['english-18','ok'],['english-18','ok']])).ok,false);const r=receipt();r.items[0].caseId='other';assert.equal(read(r).ok,false);});
test('unknown fields and invalid model claims rejected',()=>{let r=receipt();r.rawResponse='not included';assert.equal(read(r).ok,false);r=receipt();r.model='other';assert.equal(read(r).ok,false);r.model=null;assert.equal(read(r).ok,false);});
test('a blank item cannot have completed reviewer marks',()=>{const r=api.blankReceipt();r.items[0].review.context='ok';assert.equal(read(r).ok,false);});
test('invalid JSON and oversized result rejected',()=>{assert.equal(api.parseReceipt('{').ok,false);assert.equal(api.parseReceipt('x'.repeat(24001)).ok,false);});
test('all five correct with favorable self-reported reviews do not authenticate generation or approve release',()=>{const o=read(receipt(Object.keys(facts).map(id=>[id,'ok'])));assert.equal(o.summary.reviewed,5);assert.equal(o.sourceVerified,false);assert.equal(o.releaseAuthorized,false);});
