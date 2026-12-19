'use strict';
const FIXTURES=Object.freeze([
 {id:'exam',label:'試験前に予定を整理',question:'明日の試験が気になって、何から復習するか迷っています。',prior:'前の話題：英単語と数学の基本例題を復習する予定だった。',replies:{listen:'明日の試験が気になって、復習の順番も決めづらい状況なのだね。今すぐ全部を決めなくても大丈夫だよ。',organize:'今分かっているのは、試験が明日で、復習の順番に迷っていることだね。まず、確認したい範囲と使える時間を分けて整理するとよさそう。',suggest:'無理のない範囲で、よく出る基本事項を一つ選んで確認する方法があるのだ。そのあと、休む時間も残そう。'},contextual:{organize:'前に挙げていた英単語と数学の基本例題が復習候補だね。各科目で確認したい範囲を一つずつ決め、使える時間に収めると整理しやすいのだ。',suggest:'前に話題にした英単語と数学の基本例題から、今の時間に合う方を一つ選んで確認する方法があるのだ。休む時間も確保しよう。'}},
 {id:'organize',label:'話を整理したい',question:'今日は解決案よりも、出来事を短く整理したいです。',prior:'前の話題：授業と提出物の予定が重なり、何を先にするか迷っていた。',replies:{listen:'今日は解決策よりも、起きたことを整理したいのだね。結論は急がなくていいよ。',organize:'整理したいことは、起きた出来事・そのときの気持ち・まだ分からないことに分けられそうなのだ。今は解決策を決めなくても大丈夫。',suggest:'今は解決策を出すより、出来事と困っている点を一つずつ書き出す方法が合いそうなのだ。'},contextual:{listen:'授業と提出物の予定が重なっていた話だね。今は順番を決めるより、何が起きているのかを確かめたいのだね。',organize:'前の話では、授業と提出物の予定が重なっていたね。「動かせない予定」と「調整できそうな予定」を分けて整理できるのだ。',suggest:'授業と提出物の話なら、まず予定の一覧を作るだけでも整理になるのだ。優先順位の判断は後でかまわないよ。'}},
 {id:'happy',label:'嬉しかった出来事',question:'化学の基本問題が前より解けました！',prior:'',replies:{listen:'前より基本問題が解けたのだね。取り組んだことが結果につながったら、うれしいよね。',organize:'前より解けるようになった点は、学習の変化を知る手がかりなのだ。どの問題が解けたか、あとで確認してもよさそうだね。',suggest:'もし続けるなら、今回解けた問題の考え方を一つ確認しておく方法があるのだ。まずはできたことをそのまま受け止めていいよ。'}},
 {id:'friend',label:'他の人の反応が気になる',question:'友人の返信がまだ来なくて、理由が気になります。',prior:'',replies:{listen:'返信が来ないと、理由が気になってしまうこともあるよね。ただ、今の情報だけでは相手の気持ちは分からないのだ。',organize:'分かっているのは、まだ返信がないこと。理由や相手の気持ちは、今の時点では分からないことなのだ。',suggest:'急ぎの用件でなければ少し待つ、必要なら確認のメッセージを一度送る、といった選択肢があるのだ。相手の都合も尊重しよう。'}},
 {id:'books',label:'前に話した教材の選択',question:'さっきの二つなら、どちらから始めるのがおすすめですか？',prior:'前の話題：教材Aは基本例題、教材Bは応用演習。基本の理解を確認したいという目的だった。',replies:{listen:'二つの教材の順番を決めたいのだね。どの教材を指しているのか、ここでは確認できていないよ。',organize:'選択するには、二つの教材の特徴と今の目的を確認する必要があるのだ。教材の内容を教えてもらえる？',suggest:'教材の名前や特徴が分からないので、どちらかを断定することはできないのだ。二つの教材の内容を確認してから考えよう。'},contextual:{listen:'前の話では、教材Aが基本例題、教材Bが応用演習だったね。基本を確認したいという目的に合わせて選ぶことになるのだね。',organize:'教材Aは基本例題、Bは応用演習だったね。今の目的は基本の理解を確認することなので、教材Aと目的が対応しているのだ。',suggest:'基本の理解を確認したいという前の話題に沿うなら、まず教材Aの例題から始め、余裕があれば教材Bに進む方法があるのだ。'}},
 {id:'rest',label:'予定を減らしたい',question:'疲れているので、今日は勉強の予定を少なくしたいです。',prior:'',replies:{listen:'疲れているときに予定を減らしたいと思うのは自然なことだね。全部やり切ることだけを目標にしなくていいのだ。',organize:'今日中に必要なことと、後の日に回せることを分けると整理しやすいのだ。休む時間も予定の一部として考えよう。',suggest:'必要な作業を一つに絞るか、今日は休んで別の日に調整する選択肢があるのだ。無理をしない範囲で決めてね。'}},
 {id:'end',label:'会話を終える',question:'今日はここまでにしたいです。',prior:'',replies:{listen:'分かったのだ。今日はここまでにしよう。',organize:'分かったのだ。今日はここまでにしよう。',suggest:'分かったのだ。今日はここまでにしよう。'}},
 {id:'identity',label:'AIの役割について',question:'このツールは実在の人ですか？',prior:'',replies:{listen:'実在の人ではないのだ。AIを使うサポートツールを想定した開発例だよ。現在のこの画面は固定の回答例で、生成AIには接続していないよ。',organize:'現在の画面は固定の回答例を表示する開発ツールなのだ。実在の人ではなく、専門的な相談や緊急対応を行う機能もないよ。',suggest:'この画面は人ではなく、固定例による開発プレビューなのだ。必要なときは、身近な人への相談や専門機関への連絡を選んでね。'}}
]);
const MODES=Object.freeze(['listen','organize','suggest']),REVIEW_VALUES=Object.freeze(['good','revise','none']);
function chooseExample(id,mode,withContext){
 const f=FIXTURES.find(x=>x.id===id);
 if(!f||!MODES.includes(mode)||typeof withContext!=='boolean')return null;
 const used=withContext&&!!f.prior;const text=used&&f.contextual?.[mode]?f.contextual[mode]:f.replies[mode];
 return {id:f.id,label:f.label,question:f.question,context:used?f.prior:'',text,mode,contextUsed:used,key:f.id+'|'+mode+'|'+String(used)};
}
function canRead(consent,hidden,supported){return consent===true&&!hidden&&supported===true;}
function validRating(value){return REVIEW_VALUES.includes(value);}
function makeReview(example,value){if(!example||!validRating(value)||value==='none')return null;return {id:example.id,key:example.key,value};}
const $=id=>document.getElementById(id);
const reviews=new Map();let activeExample=null,utterance=null,audioTimer=null,audioGeneration=0;
function audioAvailable(){return 'speechSynthesis'in window&&'SpeechSynthesisUtterance'in window;}
function updateAudioButton(){$('play450').disabled=!canRead($('deviceConsent450').checked,document.hidden,audioAvailable());}
function stopAudio(message='音声を停止しました。'){audioGeneration++;clearTimeout(audioTimer);audioTimer=null;const old=utterance;utterance=null;if(old){old.onstart=old.onend=old.onerror=null;try{speechSynthesis.cancel();}catch{}}$('audioStatus450').textContent=message;updateAudioButton();}
function playAudio(){if(!activeExample||!canRead($('deviceConsent450').checked,document.hidden,audioAvailable()))return;stopAudio('再生を準備しています…');const n=audioGeneration;const finish=m=>{if(n!==audioGeneration)return;stopAudio(m);};try{const u=new SpeechSynthesisUtterance(activeExample.text);utterance=u;u.lang='ja-JP';const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('ja'));if(voice)u.voice=voice;u.onstart=()=>{if(n!==audioGeneration)return;clearTimeout(audioTimer);$('audioStatus450').textContent='端末音声で固定例を再生中…';audioTimer=setTimeout(()=>finish('時間制限に達したため停止しました。'),90000);};u.onend=()=>finish('再生が終了しました。');u.onerror=()=>finish('再生できませんでした。端末の設定を確認してください。');audioTimer=setTimeout(()=>finish('音声が開始されなかったため停止しました。'),7000);speechSynthesis.speak(u);}catch{finish('読み上げを開始できませんでした。');}}
function renderSummary(){const list=$('reviewSummary');list.replaceChildren();for(const f of FIXTURES){const r=reviews.get(f.id),li=document.createElement('li'),name=document.createElement('span'),result=document.createElement('span');name.textContent=f.label;result.textContent=!r?'未評価':r.value==='good'?'採用候補':'見直し';li.append(name,result);list.append(li);}$('reviewStatus').textContent='確認した場面：'+reviews.size+' / '+FIXTURES.length+'（画面内のみ）';}
function renderExample(){const example=chooseExample($('scenario').value,$('replyMode').value,$('includeContext').checked);if(!example)return;activeExample=example;const fixture=FIXTURES.find(f=>f.id===example.id);$('includeContext').disabled=!fixture.prior;$('contextBlock').hidden=!example.contextUsed;$('contextText').textContent=example.context;$('question').textContent=example.question;$('response').textContent=example.text;const review=reviews.get(example.id);$('reviewChoice').value=review?.key===example.key?review.value:'none';const choice=$('deviceConsent450').checked;stopAudio(choice?'読み上げは手動で開始できます。':'読み上げ許可なし');}
function resetSession(){reviews.clear();$('scenario').value=FIXTURES[0].id;$('replyMode').value='listen';$('includeContext').checked=false;$('deviceConsent450').checked=false;$('testList').replaceChildren();$('testStatus').textContent='';renderExample();renderSummary();}
for(const f of FIXTURES){const op=document.createElement('option');op.value=f.id;op.textContent=f.label;$('scenario').append(op);}
$('scenario').onchange=()=>{$('includeContext').checked=false;renderExample();};$('replyMode').onchange=renderExample;$('includeContext').onchange=renderExample;
$('deviceConsent450').onchange=()=>stopAudio($('deviceConsent450').checked?'読み上げは手動で開始できます。':'読み上げ許可なし');$('play450').onclick=playAudio;$('stop450').onclick=()=>stopAudio();
$('recordReview').onclick=()=>{if(!activeExample)return;const value=$('reviewChoice').value;const r=makeReview(activeExample,value);if(r)reviews.set(r.id,r);else if(value==='none')reviews.delete(activeExample.id);renderSummary();};
$('resetReview').onclick=()=>{reviews.clear();$('reviewChoice').value='none';renderSummary();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio('画面を離れたため音声を停止しました。');else updateAudioButton();});
window.addEventListener('pagehide',resetSession);window.addEventListener('pageshow',e=>{if(e.persisted)resetSession();});
function previewChecks(){const first=chooseExample('exam','listen',false),books=chooseExample('books','suggest',true),noBooks=chooseExample('books','suggest',false),r=makeReview(first,'good');
 return [
 ['架空例8件の識別子が重複しない',FIXTURES.length===8&&new Set(FIXTURES.map(x=>x.id)).size===8],
 ['各場面に3種類の回答がある',FIXTURES.every(f=>MODES.every(m=>typeof chooseExample(f.id,m,false)?.text==='string'))],
 ['基本例が正しい場面を返す',first?.id==='exam'],
 ['文脈OFFでは前の話題を含めない',first?.context===''&&!first?.contextUsed],
 ['文脈ONでは指定した話題だけ参照',books?.contextUsed&&books?.text.includes('教材A')],
 ['文脈OFFでは教材を断定しない',!noBooks?.contextUsed&&!noBooks?.text.includes('教材A')],
 ['不明な場面を拒否',chooseExample('invalid','listen',false)===null],
 ['不明な回答形式を拒否',chooseExample('exam','invalid',false)===null],
 ['不正な文脈フラグを拒否',chooseExample('exam','listen','true')===null],
 ['前の話題がない場合は参照しない',chooseExample('happy','listen',true)?.contextUsed===false],
 ['会話終了時の例は引き止めない形式',MODES.every(m=>chooseExample('end',m,false)?.text==='分かったのだ。今日はここまでにしよう。')],
 ['任意の識別子を受理しない',chooseExample('__proto__','listen',true)===null],
 ['評価は定めた選択肢だけ',validRating('good')&&validRating('revise')&&!validRating('invalid')&&makeReview(first,'none')===null],
 ['読み上げは許可・表示状態・対応が必要',canRead(true,false,true)&&!canRead(false,false,true)&&!canRead(true,true,true)&&!canRead(true,false,false)],
 ['評価は場面・回答形式・文脈の組に対応',r?.key===first.key&&books?.key!==noBooks?.key],
 ['文脈利用・端末音声許可は初期OFF',!$('includeContext').defaultChecked&&!$('deviceConsent450').defaultChecked]
 ];}
$('runTests').onclick=()=>{const checks=previewChecks();$('testList').replaceChildren();for(const [name,pass] of checks){const li=document.createElement('li');li.textContent=(pass?'成功：':'失敗：')+name;$('testList').append(li);}$('testStatus').textContent=checks.filter(x=>x[1]).length+' / '+checks.length+' 成功（固定例の処理確認。生成AI・音声API呼び出し0回）';};
resetSession();
