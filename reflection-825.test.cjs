'use strict';
const {format825,init825,CHOICES}=require('./reflection-825.js');
function runTests(format,init,choices){
 let n=0;function ok(v,label){if(!v)throw Error(label);n++;}
 ok(format(["","",""],"")===null,"empty");
 ok(format(["学校・受験","",""],"")==="話題：学校・受験","one");
 ok(format(["","疲れている",""],"")==="今の気持ち：疲れている","feeling");
 ok(format(["","","話を聞いてほしい"],"")==="伝えたい希望：話を聞いてほしい","wish");
 ok(format(["","",""],"  メモ  ")==="補足メモ：\nメモ","note");
 ok(format(["不明","",""],"")===null,"unknown");
 ok(format(["","",""],"a".repeat(201))===null,"max");
 ok(format(["","",""],"a".repeat(200))!==null,"boundary");
 ok(format(null,"")===null,"bad array");
 ok(format(["","",1],"")===null,"bad value");
 ok(format(["","",""],null)===null,"bad note");
 let combinations=0;
 for(const a of ["",...choices.topic])for(const b of ["",...choices.feeling])for(const c of ["",...choices.wish]){if((format([a,b,c],"")===null)!==(!a&&!b&&!c))throw Error("combination");combinations++;}
 ok(combinations===252,"all combinations");
 function target(){return {events:{},value:"",textContent:"",hidden:false,addEventListener(k,f){this.events[k]=f;},fire(k,e={}){this.events[k](e);}}}
 const els={};for(const id of ["topic","feeling","wish","note825","result825","output825","status825","count825","make825","clear825"])els[id]=target();
 const doc=Object.assign(target(),{getElementById:id=>els[id]}),win=target();
 init(doc,win);ok(els.output825.hidden&&els.count825.textContent==="0 / 200","initial");
 els.make825.fire("click");ok(els.output825.hidden&&els.status825.textContent.length>0,"empty UI");
 els.topic.value="学校・受験";els.note825.value="<b>test</b>";els.note825.fire("input");els.make825.fire("click");ok(!els.output825.hidden&&els.result825.textContent.includes("<b>test</b>"),"literal text");
 els.feeling.value="疲れている";els.feeling.fire("change");ok(els.output825.hidden&&els.result825.textContent==="","stale cleared");
 els.make825.fire("click");els.clear825.fire("click");ok(els.topic.value===""&&els.note825.value===""&&els.output825.hidden,"manual clear");
 els.note825.value="x";win.fire("pagehide");ok(els.note825.value==="","pagehide");
 els.note825.value="x";win.fire("pageshow",{persisted:true});ok(els.note825.value==="","bfcache");
 els.note825.value="x";doc.hidden=true;doc.fire("visibilitychange");ok(els.note825.value==="","hidden");
 return {checks:n,combinations};
}
console.log(runTests(format825,init825,CHOICES));
