'use strict';
const CHOICES={"topic":["学校・受験","日常の予定","趣味・出来事","人に伝えたいこと","まだ分からない"],"feeling":["うれしい","落ち着いている","疲れている","不安・緊張","いろいろな気持ち","まだ言葉にできない"],"wish":["話を聞いてほしい","一緒に整理してほしい","予定を相談したい","少し時間がほしい","まだ決めていない"]};
function format825(values,note){
 if(!Array.isArray(values)||values.length!==3||typeof note!=="string"||note.length>200)return null;
 const keys=["topic","feeling","wish"],labels=["話題","今の気持ち","伝えたい希望"],out=[];
 for(let i=0;i<keys.length;i++){const v=values[i];if(typeof v!=="string"||(v!==""&&!CHOICES[keys[i]].includes(v)))return null;if(v)out.push(labels[i]+"："+v);}
 if(note.trim())out.push("補足メモ：\n"+note.trim());
 return out.length?out.join("\n\n"):null;
}
function init825(doc,win){
 const $=id=>doc.getElementById(id),ids=["topic","feeling","wish"],memo=$("note825"),out=$("result825"),panel=$("output825"),status=$("status825"),count=$("count825");
 function invalidate(){out.textContent="";panel.hidden=true;status.textContent="";count.textContent=memo.value.length+" / 200";}
 function clear(){for(const id of ids)$(id).value="";memo.value="";invalidate();}
 for(const id of ids)$(id).addEventListener("change",invalidate);
 memo.addEventListener("input",invalidate);
 $("make825").addEventListener("click",()=>{invalidate();const result=format825(ids.map(id=>$(id).value),memo.value);if(result===null){status.textContent="選択またはメモを一つ以上入力できます。何も書かずに戻っても大丈夫です。";return;}out.textContent=result;panel.hidden=false;status.textContent="選んだ内容を並べました。";});
 $("clear825").addEventListener("click",()=>{clear();status.textContent="入力と結果を消去しました。";});
 win.addEventListener("pagehide",clear);
 win.addEventListener("pageshow",e=>{if(e.persisted)clear();});
 doc.addEventListener("visibilitychange",()=>{if(doc.hidden)clear();});
 clear();
}
if(typeof module==='object'&&module.exports)module.exports={format825,init825,CHOICES};else init825(document,window);
