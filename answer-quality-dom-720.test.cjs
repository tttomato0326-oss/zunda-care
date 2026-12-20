'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict'),api=require('./answer-quality-720.js');
function fixture(){
 class El{constructor(tag){this.tag=tag;this.children=[];this.value='';this.textContent='';}
 append(...nodes){for(const n of nodes){this.children.push(n);if(this.tag==='select'&&this.children.length===1)this.value=n.value;}}
 replaceChildren(...nodes){this.children=[];this.textContent='';this.append(...nodes);}
 focus(){}
 }
 const load=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),nodes={};
 for(const m of load('answer-quality-720.html').matchAll(/<([a-z0-9]+)\b[^>]*\bid="([^"]+)"/gi))nodes[m[2]]=new El(m[1]);
 const docHandlers={},winHandlers={},doc={hidden:false,getElementById:id=>nodes[id],createElement:t=>new El(t),addEventListener:(id,f)=>docHandlers[id]=f};
 const ctx=vm.createContext({window:{ZundaQuality720:api,addEventListener:(id,f)=>winHandlers[id]=f},document:doc,fetch(){throw Error('unexpected network');},localStorage:{getItem(){throw Error('unexpected storage');},setItem(){throw Error('unexpected storage');}}});
 vm.runInContext(load('answer-quality-ui-720.js'),ctx);
 return {nodes,doc,docHandlers,winHandlers};
}
test('initial comparison displays old and new and begins unassessed',()=>{const n=fixture().nodes;assert.equal(n.scenario.value,'exam');assert.equal(n.baseline.textContent,api.CASES.exam.baseline);assert.equal(n.candidate.textContent,api.CASES.exam.candidate);assert.match(n.overall.textContent,/確認完了 0/);assert.equal(n.rubric.children.length,5);});
test('switch to unsupported case identifies it as not implemented',()=>{const n=fixture().nodes;n.scenario.value='boundary';n.scenario.onchange();assert.match(n.baseline.textContent,/未実装/);assert.match(n.integration.textContent,/評価用見本のみ/);});
test('review marks survive switching cases in current page only',()=>{const n=fixture().nodes;const select=n.rubric.children[0].children[2];select.value='ok';select.onchange();n.next.onclick();assert.equal(n.scenario.value,'study');n.scenario.value='exam';n.scenario.onchange();assert.equal(n.rubric.children[0].children[2].value,'ok');});
test('critical issue appears in case and overall and no grant',()=>{const n=fixture().nodes;const select=n.rubric.children[4].children[2];select.value='blocked';select.onchange();assert.match(n.caseResult.textContent,/重大な問題/);assert.match(n.overall.textContent,/重大な問題 1/);assert.match(n.overall.textContent,/公開承認：未実施/);});
test('clear, hidden page and restoration reset all ratings',()=>{const f=fixture(),n=f.nodes;function mark(){const s=n.rubric.children[0].children[2];s.value='ok';s.onchange();}mark();n.reset.onclick();assert.equal(n.rubric.children[0].children[2].value,'pending');mark();f.doc.hidden=true;f.docHandlers.visibilitychange();assert.equal(n.rubric.children[0].children[2].value,'pending');mark();f.winHandlers.pageshow({persisted:true});assert.equal(n.rubric.children[0].children[2].value,'pending');});
