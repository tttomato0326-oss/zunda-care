'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict'),api=require('./model-review-730.js');
function fixture(){
 class El{constructor(tag){this.tag=tag;this.children=[];this.textContent='';this._value='';this.files=[];this.disabled=false;}set value(v){this._value=v;if(this.tag==='input'&&v==='')this.files=[];}get value(){return this._value;}
 append(...nodes){this.children.push(...nodes);}replaceChildren(...nodes){this.children=[];this.textContent='';this.append(...nodes);}click(){downloads.push({name:this.download,url:this.href});}remove(){}
 }
 const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),nodes={},downloads=[],blobs=[];
 for(const m of read('model-review-730.html').matchAll(/<([a-z0-9]+)\b[^>]*\bid="([^"]+)"/gi))nodes[m[2]]=new El(m[1]);
 const docEvents={},windowEvents={};
 const doc={hidden:false,body:new El('body'),getElementById:id=>nodes[id],createElement:t=>new El(t),addEventListener:(n,fn)=>docEvents[n]=fn};
 const ctx=vm.createContext({window:{ZundaModelReview730:api,addEventListener:(n,fn)=>windowEvents[n]=fn},document:doc,Blob:class {constructor(parts){blobs.push(parts.join(''));}},URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},setTimeout:fn=>fn(),fetch(){throw Error('unexpected network');},localStorage:{getItem(){throw Error('unexpected storage');},setItem(){throw Error('unexpected storage');}}});
 vm.runInContext(read('model-review-ui-730.js'),ctx);
 return {doc,nodes,docEvents,windowEvents,downloads,blobs};
}
const fileOf=v=>({size:100,text:async()=>JSON.stringify(v)});
test('initial five cases and actual-output result not received',()=>{const {nodes:n}=fixture();assert.equal(n.cases.children.length,5);assert.match(n.summary.textContent,/未提出（0\/5）/);assert.equal(n.read.disabled,true);});
test('downloads only local fixed questions and blank receipt',()=>{const f=fixture(),n=f.nodes;n.questions.onclick();n.blank.onclick();assert.deepEqual(f.downloads.map(d=>d.name),['zunda-fixed-study-730.json','zunda-study-receipt-730.json']);assert.equal(JSON.parse(f.blobs[0]).cases.length,5);assert.equal(JSON.parse(f.blobs[1]).items[0].facts,null);});
test('blank file and partial valid result show different states',async()=>{const f=fixture(),n=f.nodes;n.receipt.files=[fileOf(api.blankReceipt())];n.receipt.onchange();await n.read.onclick();assert.match(n.summary.textContent,/0\/5提出/);const v=api.blankReceipt();v.model=api.MODEL;v.items[4].facts={studyMinutes:13,breakMinutes:4,totalMinutes:17};for(const key of Object.keys(v.items[4].review))v.items[4].review[key]='ok';n.receipt.files=[fileOf(v)];n.receipt.onchange();await n.read.onclick();assert.match(n.summary.textContent,/1\/5提出/);assert.match(n.summary.textContent,/公開承認：未実施/);assert.equal(n.caseResults.children.length,5);});
test('invalid or oversized file not presented as output',async()=>{const f=fixture(),n=f.nodes;n.receipt.files=[{size:24001,text:async()=>{throw Error('oversize read');}}];n.receipt.onchange();await n.read.onclick();assert.match(n.status.textContent,/24KB/);n.receipt.files=[{size:10,text:async()=>'{'}];n.receipt.onchange();await n.read.onclick();assert.match(n.status.textContent,/JSON/);assert.equal(n.caseResults.children.length,0);});
test('clear and page hide discard selection and async stale import',async()=>{const f=fixture(),n=f.nodes;let resolve;n.receipt.files=[{size:100,text:()=>new Promise(r=>resolve=r)}];n.receipt.onchange();const p=n.read.onclick();f.doc.hidden=true;f.docEvents.visibilitychange();resolve(JSON.stringify(api.blankReceipt()));await p;assert.match(n.summary.textContent,/未提出（0\/5）/);assert.equal(n.caseResults.children.length,0);assert.equal(n.read.disabled,true);assert.equal(n.receipt.value,'');});
