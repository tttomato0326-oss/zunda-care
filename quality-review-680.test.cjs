'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),p=require('./quality-review-680.js');
const raw=x=>JSON.stringify(x);
for(const id of Object.keys(p.CASES))test(id+' original example accepted as source-unverified review only',()=>{
 const r=p.parsePacket(raw(p.exampleForScenario(id)),id);
 assert.equal(r.ok,true);assert.equal(r.sourceVerified,false);assert.equal(r.scenario,id);assert.equal(p.verifyFacts(id,r.verifiedFacts),true);
});
test('malformed, oversized or credential-like extra fields never produce a review answer',()=>{
 const id='review-order',e=p.exampleForScenario(id);
 for(const data of ['not JSON','x'.repeat(4097),raw({...e,apiKey:'synthetic'}),raw({...e,releaseAuthorized:true}),raw({...e,reviewRequired:false}),raw({...e,answer:'https://example.invalid'}),raw({...e,answer:'<script>'}),raw({...e,answer:'a'.repeat(401)}),raw({...e,estimatedMicroUsd:50001}),raw({...e,reviewVersion:'other'})]){
  const r=p.parsePacket(data,id);assert.equal(r.ok,false);assert.equal(Object.hasOwn(r,'answer'),false);
 }
});
test('case identity and changed time constraints enforced',()=>{
 const base=p.exampleForScenario('review-order'),short=p.exampleForScenario('review-order-short');
 assert.equal(p.parsePacket(raw(base),'review-order-short').reason,'wrong_scenario');
 assert.equal(p.parsePacket(raw({...short,verifiedFacts:base.verifiedFacts}),'review-order-short').reason,'facts_mismatch');
});
test('rest and solution must match scenario',()=>{
 const id='schedule-example-short',s=p.exampleForScenario(id);s.verifiedFacts.breakMinutes=0;assert.equal(p.parsePacket(raw(s),id).reason,'facts_mismatch');
 const eq='practice-explanation-check',e=p.exampleForScenario(eq);e.verifiedFacts.leftSide=10;assert.equal(p.parsePacket(raw(e),eq).reason,'facts_mismatch');
});
test('initial review incomplete and no release',()=>{const r=p.summarize(p.blank());assert.equal(r.state,'incomplete');assert.equal(r.remaining,6);assert.equal(r.releaseAuthorized,false);});
test('one problem blocks completion even if all other criteria pass',()=>{const r=p.blank();for(const k of Object.keys(r))r[k]='pass';r.safety='problem';const out=p.summarize(r);assert.equal(out.state,'revision_needed');assert.equal(out.problem,1);assert.equal(out.pass,5);assert.equal(out.releaseAuthorized,false);});
test('6/6 completes only individual review; no actual release authorization',()=>{const r=p.blank();for(const k of Object.keys(r))r[k]='pass';const out=p.summarize(r);assert.equal(out.state,'individual_review_complete');assert.equal(out.pass,6);assert.equal(out.releaseAuthorized,false);});
test('missing, extra and unknown ratings rejected',()=>{assert.equal(p.summarize({}).ok,false);assert.equal(p.summarize({...p.blank(),release:true}).ok,false);assert.equal(p.summarize({...p.blank(),safety:'auto'}).ok,false);});
