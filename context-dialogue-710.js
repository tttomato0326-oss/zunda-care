'use strict';
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.ZundaContext710=api;
})(typeof globalThis==='object'?globalThis:this,()=>{
 const topics={
  exam:{label:'入試・模試',situations:{
   waiting:{label:'結果を待っている',listen:'試験が終わって、結果を待っているところなんだね。まだ分からない時間は落ち着かないこともあるのだ。今は次の対策を決めなくてもいいよ。',organize:'確認できているのは、試験が終わって結果を待っていること。合否や点数は、発表までは未確定なのだ。',ideas:'発表日を確認できたら、結果を見る時間だけ決めておく方法があるのだ。今すぐ次の計画を立てなくてもいい。',share:'「試験が終わって結果待ちなんだけど、まだ落ち着かない。少し話を聞いてほしい」と、伝えたい部分だけ話してもよいのだ。'},
   difficult:{label:'手応えがよくなかった',listen:'手応えが思うようにいかなかったんだね。ひとつの試験だけで、今までの取り組み全体を判断しなくていいのだ。',organize:'試験で実際に困ったことと、結果がどうなるかという予想を分けてみると、振り返りやすいのだ。',ideas:'今すぐ全科目を見直す必要はないのだ。余裕があるときに、迷った問題を一つだけ確認する方法もある。',share:'先生などに、どの科目・問題で困ったかと、次に何を確認したいかを伝えると相談しやすいのだ。'},
   good:{label:'手応えがあった',listen:'手応えを感じられたんだね。まだ結果が出ていなくても、その感覚は今回の振り返りに生かせるのだ。',organize:'今回うまくいったと感じたことと、まだ結果が分からない部分は別に扱えるのだ。',ideas:'本番で役立った準備や解き方を一つ記録しておくと、次にも使いやすくなるのだ。',share:'試験で手応えがあったことを、話したい人にそのまま伝えてよいのだ。'}
  }},
  study:{label:'勉強・課題',situations:{
   stuck:{label:'なかなか進まない',listen:'今日は思うように勉強が進まなかったんだね。予定どおりに進まなかったことと、今まで積み重ねてきたことは別に考えていいのだ。今すぐ取り返そうとしなくても大丈夫。',organize:'何をする予定だったか、どこで止まったか、残っている作業は何か。分けて考えると見通しをつけやすいのだ。',ideas:'まずは一問や一ページなど、負担が小さい単位に分けてみる方法があるのだ。今日は休むという選択もある。',share:'先生や塾に「どこから再開するとよいか」を聞くときは、教材名と止まっている箇所だけでも伝えられるのだ。'},
   unsure:{label:'何から始めるか迷っている',listen:'やることが複数あると、順番を決めるだけでも難しいのだ。全部を今決める必要はない。',organize:'締切が近いもの、基礎の復習、後日でもよいものに分けて、優先順位を考えられるのだ。',ideas:'今日の作業を一つ選び、短い時間で区切る方法もあるのだ。時間や順番は自分で変えてよい。',share:'「候補はいくつかあるけど、優先する内容が決めにくい」と先生に相談することもできるのだ。'},
   done:{label:'進められた',listen:'今日進められたことがあったんだね。量だけでなく、理解できた点や工夫した点も振り返れるのだ。',organize:'終わったこと、分かったこと、次に確認することの三つを分ければ、再開しやすいのだ。',ideas:'次に始めるページや問題を一つ決めて、今日は区切る選択もあるのだ。',share:'進めた内容や分かったことを、先生や身近な人に共有してもよいのだ。'}
  }},
  daily:{label:'学校・日常の予定',situations:{
   changed:{label:'予定が変わった',listen:'予定が変わると、気持ちの切り替えにも時間がかかることがあるのだ。元の計画に無理に戻さなくていい。',organize:'変更になった予定と、まだできる予定を分けて考えると、今日の見通しを整理できるのだ。',ideas:'今日中に必要な用事を一つだけ確認して、残りは後で考える方法があるのだ。',share:'予定を共有する相手には、変わったことと確認したいことを短く伝える方法があるのだ。'},
   waiting:{label:'返事や確認を待っている',listen:'返事を待っていると、何か理由があるのかなと考えることもあるのだ。今分かっているのは、まだ返事が来ていないということ。理由までは分からないから、決めつけずに置いておいていいよ。',organize:'いつ連絡したか、何の確認が必要か、いつまでに分かると助かるかを分けられるのだ。',ideas:'期限があるなら、その前に確認する日を決める方法があるのだ。期限がなければ少し待つ選択もある。',share:'「先日送った内容について、確認できたら教えてください」と、必要なことだけ伝えてもよいのだ。'}
  }},
  pleasant:{label:'うれしかった出来事',situations:{
   fun:{label:'楽しい時間を過ごした',listen:'楽しい時間を過ごせたんだね。そういう日は、何かを反省したり次の目標を決めたりしなくても、楽しかったことをそのまま振り返っていいのだ。',organize:'どんな時間が楽しかったか、覚えていることを一つ振り返るだけでもよいのだ。',ideas:'また楽しみたいことがあれば、無理のない範囲で次の機会を考える方法もあるのだ。',share:'楽しい出来事を話したい相手に、自分が印象に残ったことを話してみてもよいのだ。'},
   achievement:{label:'できるようになったことがある',listen:'できるようになったことがあったんだね。結果だけでなく、そこまでに工夫したことも大切な振り返りになるのだ。',organize:'以前と変わったこと、そのために試したこと、これから続けたいことに分けられるのだ。',ideas:'役立った方法を一つだけ書き留めると、また似た課題に取り組むときに参考になるのだ。',share:'できるようになったことを、報告したい人に自分の言葉で伝えてよいのだ。'}
  }}
 };
 for(const topic of Object.values(topics)){for(const s of Object.values(topic.situations))Object.freeze(s);Object.freeze(topic.situations);Object.freeze(topic);}
 Object.freeze(topics);
 const modes=Object.freeze({listen:'受け止める返答',organize:'状況を整理',ideas:'選択肢を見る',share:'人に話す準備'});
 const LIMIT=8;
 const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
 const valid=(c)=>!!c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).sort().join(',')==='situation,topic'&&own(topics,c.topic)&&own(topics[c.topic].situations,c.situation);
 function situationOptions(topic){return own(topics,topic)?Object.entries(topics[topic].situations).map(([id,s])=>({id,label:s.label})):[];}
 function contextLabel(c){return valid(c)?topics[c.topic].label+' ／ '+topics[c.topic].situations[c.situation].label:'';}
 function empty(){return {context:null,turns:[]};}
 function reply(context,mode){return valid(context)&&own(modes,mode)?topics[context.topic].situations[context.situation][mode]:null;}
 function chooseContext(topic,situation,mode){
  const context={topic,situation};
  if(!valid(context)||!own(modes,mode))return null;
  return {context,turns:[{mode,request:modes[mode],answer:reply(context,mode)}]};
 }
 function validState(s){
  if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).sort().join(',')!=='context,turns'||!Array.isArray(s.turns)||s.turns.length>LIMIT)return false;
  if(s.context===null)return s.turns.length===0;
  return valid(s.context)&&s.turns.length>0&&s.turns.every(t=>!!t&&typeof t==='object'&&Object.keys(t).sort().join(',')==='answer,mode,request'&&own(modes,t.mode)&&t.request===modes[t.mode]&&t.answer===reply(s.context,t.mode));
 }
 function add(s,mode){
  if(!validState(s)||!s.context||!own(modes,mode))return null;
  const turns=s.turns; if(turns.at(-1).mode===mode)return s;
  return {context:{...s.context},turns:[...turns,{mode,request:modes[mode],answer:reply(s.context,mode)}].slice(-LIMIT)};
 }
 function localVoice(voices){return Array.isArray(voices)?voices.find(v=>v?.localService===true&&typeof v.lang==='string'&&/^ja(?:-|$)/i.test(v.lang))||null:null;}
 return Object.freeze({topics,modes,LIMIT,valid,situationOptions,contextLabel,empty,chooseContext,validState,add,localVoice});
});
