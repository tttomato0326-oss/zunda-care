'use strict';
const fs=require('fs'),vm=require('vm'),test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
function fixture(){
 class El{constructor(tag='div'){this.tag=tag;this.children=[];this.value='';this.textContent='';this.disabled=false;this.checked=false;this.hidden=false;}
  append(...nodes){for(const node of nodes){this.children.push(node);if(this.tag==='select'&&this.children.length===1)this.value=node.value;}}
  replaceChildren(...nodes){this.children=[];this.textContent='';if(this.tag==='select')this.value='';this.append(...nodes);}
  get lastElementChild(){return this.children.at(-1);}set selectedIndex(i){this.value=this.children[i]?.value||'';}setAttribute(){}focus(){}
 }
 const nodes={};for(const m of read('context-dialogue-710.html').matchAll(/<([a-z0-9]+)\b[^>]*\bid="([^"]+)"/gi))nodes[m[2]]=new El(m[1]);
 const handlers={doc:{},window:{}};let spoken=[],cancelled=0,voices=[{localService:true,lang:'ja-JP'}];
 const doc={hidden:false,getElementById:id=>nodes[id],createElement:t=>new El(t),addEventListener:(n,fn)=>handlers.doc[n]=fn};
 const win={ZundaContext710:require('./context-dialogue-710.js'),addEventListener:(n,fn)=>handlers.window[n]=fn};
 const ctx=vm.createContext({window:win,document:doc,speechSynthesis:{getVoices:()=>voices,addEventListener(){},speak:u=>spoken.push(u),cancel:()=>cancelled++},SpeechSynthesisUtterance:function(text){this.text=text;},setTimeout:()=>1,clearTimeout(){},fetch:()=>{throw Error('unexpected network')},localStorage:{getItem(){throw Error('storage read')},setItem(){throw Error('storage write')}}});
 vm.runInContext(read('context-dialogue-ui-710.js'),ctx);
 return {nodes,handlers,doc,spoken,setVoices:v=>voices=v,cancelled:()=>cancelled};
}
test('initial screen has no conversation and no allowed audio',()=>{const {nodes:n}=fixture();assert.ok(n.conversation.hidden);assert.equal(n.topic.value,'exam');assert.equal(n.situation.value,'waiting');assert.equal(n.consent.checked,false);assert.ok(n.play.disabled);});
test('start and change modes retains context and renders turns',()=>{const {nodes:n}=fixture();n.start.onclick();assert.equal(n.conversation.hidden,false);assert.match(n.context.textContent,/結果を待っている/);assert.equal(n.thread.children.length,1);n.choices.children[1].onclick();assert.equal(n.thread.children.length,2);assert.match(n.context.textContent,/結果を待っている/);assert.match(n.thread.children[1].children[1].textContent,/未確定/);});
test('new topic removes old conversation when started',()=>{const {nodes:n}=fixture();n.start.onclick();n.choices.children[1].onclick();n.topic.value='pleasant';n.topic.onchange();n.start.onclick();assert.equal(n.thread.children.length,1);assert.match(n.context.textContent,/うれしかった出来事/);});
test('manual only, permission and local voice required',()=>{const f=fixture(),n=f.nodes;n.start.onclick();n.play.onclick();assert.equal(f.spoken.length,0);f.setVoices([{lang:'ja-JP',localService:false}]);n.consent.checked=true;n.consent.onchange();n.play.onclick();assert.equal(f.spoken.length,0);f.setVoices([{lang:'ja-JP',localService:true}]);n.consent.onchange();assert.equal(f.spoken.length,0);n.play.onclick();assert.equal(f.spoken.length,1);assert.ok(n.play.disabled);});
test('changing reply stops playback and rejects stale completion',()=>{const f=fixture(),n=f.nodes;n.start.onclick();n.consent.checked=true;n.consent.onchange();n.play.onclick();const stale=f.spoken[0].onend;n.choices.children[1].onclick();assert.equal(f.cancelled(),1);stale();assert.equal(n.play.disabled,false);assert.match(n.voiceStatus.textContent,/手動/);});
test('finish clears context, history and audio permission',()=>{const f=fixture(),n=f.nodes;n.start.onclick();n.consent.checked=true;n.consent.onchange();n.play.onclick();n.finish.onclick();assert.equal(f.cancelled(),1);assert.ok(n.conversation.hidden);assert.equal(n.context.textContent,'');assert.equal(n.thread.children.length,0);assert.equal(n.consent.checked,false);assert.ok(n.play.disabled);});
test('background and BFCache restore clear all current session data',()=>{const f=fixture(),n=f.nodes;n.start.onclick();n.consent.checked=true;n.consent.onchange();f.doc.hidden=true;f.handlers.doc.visibilitychange();assert.ok(n.conversation.hidden);assert.equal(n.consent.checked,false);assert.equal(n.thread.children.length,0);f.doc.hidden=false;n.start.onclick();f.handlers.window.pageshow({persisted:true});assert.ok(n.conversation.hidden);assert.equal(n.context.textContent,'');});
