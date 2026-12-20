'use strict';
(function(root,factory){
 const api=factory(typeof module==='object'&&module.exports?require('./context-dialogue-710.js'):root.ZundaContext710);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.ZundaDialogue750=api;
})(typeof globalThis==='object'?globalThis:this,base=>{
 const INTRO='話せる範囲で、今の気持ちを整理してみるのだ。話を聞くことと、具体的な工夫を考えること、どちらも選べるよ。';
 const STUDY_LISTEN='勉強や学校のことが負担になっているのかもしれないね。\n結果への不安、疲れ、やることの多さのうち、どれが近い？';
 const STUDY_IDEAS='勉強や学校のことが負担になっているのかもしれないね。\n今日できる小さなことを一つ決め、休む時間も確保する方法があるよ。\n結果への不安、疲れ、やることの多さのうち、どれが近い？';
 const audioTexts=Object.freeze([INTRO,STUDY_LISTEN,STUDY_IDEAS]);
 const addStudy=Object.freeze({label:'勉強や学校の負担を整理したい',listen:STUDY_LISTEN,organize:'今すぐ全部を整理しなくても大丈夫なのだ。試験の結果、課題の量、休息が必要かどうか、というように、分けて考えられるよ。',ideas:STUDY_IDEAS,share:'先生や塾などに、今気になっていることと、どんな手助けがあるとよいかを伝える準備ができるのだ。'});
 const chat=Object.freeze({label:'雑談・趣味',situations:Object.freeze({
  hobby:Object.freeze({label:'趣味について話したい',listen:'趣味の話をしたくなったんだね。好きなことについて話すだけの日があってもいいのだ。',organize:'趣味のどんなところが好きか、最近印象に残ったことを一つ選んで振り返ってもいいのだ。',ideas:'ゆっくり楽しみたい日と新しいことを試したい日で、過ごし方を変えてもいいよ。',share:'趣味の話を誰かに伝えるなら、どんなところがおもしろいか、自分の言葉で紹介してみるのだ。'}),
  game:Object.freeze({label:'ゲームについて話したい',listen:'ゲームの話題なんだね。楽しんだことや試したことを振り返るだけでもいいのだ。',organize:'今回うまくいったこと、気になったこと、次に試したいことに分けると、遊び方を整理しやすいのだ。',ideas:'新しい作戦を試したり、気に入った遊び方を続けたり、自分に合う楽しみ方を選んでいいよ。',share:'友達とゲームの話をするなら、今回印象に残った場面や工夫したことを伝えてみてもいいのだ。'}),
  everyday:Object.freeze({label:'何気ない日常の話',listen:'特別な出来事がなくても、何気ない日常のことを話題にしていいのだ。',organize:'今日あった出来事から、覚えておきたいことを一つ選ぶだけでもいいよ。',ideas:'今日の予定を振り返るだけでも、次の楽しみを考えてみてもよいのだ。',share:'話したい相手がいれば、今日の出来事を短く話すだけでもいいのだ。'})
 })});
 const topics=Object.freeze({...base.topics,study:Object.freeze({...base.topics.study,situations:Object.freeze({...base.topics.study.situations,load:addStudy})}),chat});
 const modes=base.modes,LIMIT=8,NOTE_LIMIT=500;
 const own=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key);
 const exact=(o,k)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
 function validContext(c){return exact(c,['topic','situation'])&&own(topics,c.topic)&&own(topics[c.topic].situations,c.situation);}
 function situationOptions(t){return own(topics,t)?Object.entries(topics[t].situations).map(([id,s])=>({id,label:s.label})):[];}
 function label(c){return validContext(c)?topics[c.topic].label+' ／ '+topics[c.topic].situations[c.situation].label:'';}
 function reply(c,mode){return validContext(c)&&own(modes,mode)?topics[c.topic].situations[c.situation][mode]:null;}
 function noteValue(s){return typeof s==='string'&&s.length<=NOTE_LIMIT?s.trim():null;}
 function empty(){return {turns:[]};}
 function valid(s){return exact(s,['turns'])&&Array.isArray(s.turns)&&s.turns.length<=LIMIT&&s.turns.every(t=>exact(t,['context','mode','note','answer'])&&validContext(t.context)&&own(modes,t.mode)&&noteValue(t.note)===t.note&&t.answer===reply(t.context,t.mode));}
 // Free notes are held by the UI/session only. The response depends solely on the explicit topic and mode.
 function add(s,topic,situation,mode,note=''){
  const context={topic,situation},n=noteValue(note),answer=reply(context,mode);
  if(!valid(s)||n===null||answer===null)return null;
  const last=s.turns.at(-1);
  if(last&&last.context.topic===topic&&last.context.situation===situation&&last.mode===mode&&last.note===n)return s;
  return {turns:[...s.turns,{context,mode,note:n,answer}].slice(-LIMIT)};
 }
 function restore(s,index){
  if(!valid(s)||!Number.isInteger(index)||index<0||index>=s.turns.length)return null;
  const t=s.turns[index];return {topic:t.context.topic,situation:t.context.situation,mode:t.mode};
 }
 function removeNote(s,index){if(!valid(s)||!Number.isInteger(index)||index<0||index>=s.turns.length)return null;return {turns:s.turns.map((t,i)=>i===index?{...t,note:''}:t)};}
 function clipFor(text,pack){if(!audioTexts.includes(text)||!pack||!Object.hasOwn(pack,text))return null;const v=pack[text];return typeof v==='string'&&v.length<=1000000&&v.startsWith('data:audio/mpeg;base64,')?v:null;}
 return Object.freeze({INTRO,audioTexts,topics,modes,LIMIT,NOTE_LIMIT,validContext,situationOptions,label,reply,noteValue,empty,valid,add,restore,removeNote,clipFor,localVoice:base.localVoice});
});
