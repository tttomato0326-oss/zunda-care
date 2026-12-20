'use strict';
(function(root,factory){const x=factory();if(typeof module==='object'&&module.exports)module.exports=x;else root.StudyCore800=x;})(typeof globalThis==='object'?globalThis:this,()=>{
 const concepts=Object.freeze({
  '現在完了':{aliases:['現在完了','presentperfect'],short:'現在完了は、過去と現在のつながりを表す have/has + 過去分詞なのだ。',standard:'現在完了は、過去と現在のつながりを表す have/has + 過去分詞なのだ。経験・継続・完了などを表せるよ。',detail:'例えば I have lived here for two years. は、2年前から今まで住んでいるという継続を表すのだ。過去形との違いは現在とのつながりを示す点だよ。',example:'I have finished my homework. は、宿題が終わっていることを表すよ。'},
  '関係代名詞':{aliases:['関係代名詞','relativepronoun'],short:'関係代名詞は、名詞を後ろから説明する節を作る語なのだ。',standard:'関係代名詞は、名詞を後ろから説明する節を作る語なのだ。人なら who、物なら which、両方に使える that が代表例だよ。',detail:'The book which I bought is interesting. では which I bought が book を説明しているのだ。先行詞が何か、節の中で主語か目的語かを確認すると整理しやすいよ。',example:'The student who likes science is here. の who likes science が student を説明するよ。'},
  '二次方程式':{aliases:['二次方程式','解の公式'],short:'二次方程式は ax² + bx + c = 0（a は 0 でない）という形なのだ。',standard:'二次方程式は ax² + bx + c = 0（a は 0 でない）という形なのだ。因数分解、平方完成、解の公式で解けるよ。',detail:'解の公式は x = (−b ± √(b²−4ac))/(2a)。判別式 b²−4ac の符号で実数解の個数が分かるのだ。',example:'x²−5x+6=0 なら (x−2)(x−3)=0 なので、x=2 または 3 なのだ。'},
  '微分':{aliases:['微分','導関数'],short:'微分は、関数のある点での変化率を求める操作なのだ。',standard:'微分は、関数のある点での変化率を求める操作なのだ。グラフでは接線の傾きを表し、増減や最大・最小の調査に使えるよ。',detail:'xⁿ の微分は n xⁿ⁻¹ になるのだ。例えば f(x)=x² なら f′(x)=2x なので、x=3 の接線の傾きは 6 だよ。',example:'f(x)=3x² なら f′(x)=6x なのだ。'},
  'ニュートンの運動方程式':{aliases:['ニュートンの運動方程式','運動方程式','f=ma','運動の第二法則'],short:'運動方程式 F=ma は、合力と質量と加速度の関係を表すのだ。',standard:'運動方程式 F=ma は、合力と質量と加速度の関係を表すのだ。加速度の向きは合力の向きに一致するよ。',detail:'F は物体に働く力を合成した値、m は質量、a は加速度なのだ。単位は N、kg、m/s²。慣性系で考えるよ。',example:'質量2 kgの物体に合力6 Nが働くなら、加速度は3 m/s²なのだ。'},
  'エネルギー保存':{aliases:['エネルギー保存','エネルギー保存則','力学的エネルギー保存'],short:'エネルギーは形を変えたり移動したりするけれど、孤立した系の総量は保存されるのだ。',standard:'エネルギーは形を変えたり移動したりするけれど、孤立した系の総量は保存されるのだ。摩擦などがなければ力学的エネルギーも保存されるよ。',detail:'運動エネルギーは mv²/2、重力による位置エネルギーは mgh。摩擦で力学的エネルギーが減少しても、熱などを含めて考えるのだ。',example:'空気抵抗を無視した落下では、位置エネルギーが運動エネルギーに変わるよ。'},
  '物質量':{aliases:['物質量','モル','mol'],short:'物質量は粒子の数を表す量で、単位は mol なのだ。',standard:'物質量は粒子の数を表す量で、単位は mol なのだ。1 mol は約 6.02×10²³ 個の粒子に相当するよ。',detail:'物質量 n は質量 m をモル質量 M で割って n=m/M と求めるのだ。質量が g、モル質量が g/mol なら答えは mol になるよ。',example:'水のモル質量を18 g/molとすると、水36 gは2 molなのだ。'},
  '酸化還元':{aliases:['酸化還元','酸化還元反応','酸化と還元'],short:'酸化は電子を失う変化、還元は電子を受け取る変化なのだ。',standard:'酸化は電子を失う変化、還元は電子を受け取る変化なのだ。電子をやり取りするので、酸化と還元は同時に起きるよ。',detail:'酸化数が増加する側が酸化され、酸化数が減少する側が還元されるのだ。酸化剤は相手を酸化し、自分は還元されるよ。',example:'Zn + Cu²⁺ → Zn²⁺ + Cu では Zn が酸化され、Cu²⁺ が還元されるのだ。'},
  '光合成':{aliases:['光合成','photosynthesis'],short:'光合成は光のエネルギーを使い、有機物を作る過程なのだ。',standard:'光合成は光のエネルギーを使い、有機物を作る過程なのだ。植物では水と二酸化炭素から有機物を作り、酸素が生じるよ。',detail:'葉緑体で光エネルギーを利用して化学エネルギーを得て、そのエネルギーで二酸化炭素を固定するのだ。',example:'植物の葉が受ける光は、光合成のエネルギー源になるよ。'},
  '電気抵抗':{aliases:['電気抵抗','オームの法則','v=ir'],short:'オームの法則 V=IR は、電圧と電流と抵抗の関係なのだ。',standard:'オームの法則 V=IR は、電圧と電流と抵抗の関係なのだ。抵抗値が一定なら、電流は電圧に比例するよ。',detail:'電圧 V の単位は V、電流 I は A、抵抗 R は Ω。I=V/R と変形して電流を求められるのだ。',example:'抵抗4 Ωに6 Vを加えると、電流は1.5 Aなのだ。'},
  '地球温暖化':{aliases:['地球温暖化','温室効果','温室効果ガス'],short:'温室効果は、大気の成分が地表からの赤外線を吸収・放射する現象なのだ。',standard:'温室効果は、大気の成分が地表からの赤外線を吸収・放射する現象なのだ。人間活動による温室効果ガスの増加は地球温暖化の主な原因だよ。',detail:'二酸化炭素やメタンなどが温室効果に関わるのだ。排出量の削減と気候変動への適応は別の方法として考えられるよ。',example:'省エネルギーや低炭素の発電は、温室効果ガスの排出削減に関わるよ。'},
  '触媒':{aliases:['触媒','catalyst'],short:'触媒は反応速度を変え、反応全体では消費されない物質なのだ。',standard:'触媒は反応速度を変え、反応全体では消費されない物質なのだ。反応経路を変えて、より小さい活性化エネルギーで反応が進むようにすることがあるよ。',detail:'触媒は正反応と逆反応をともに速めるため、平衡に達するまでの時間を短くするのだ。ただし平衡定数そのものは変えないよ。',example:'過酸化水素の分解では二酸化マンガンが触媒として働く例があるよ。'}
 });
 const modes=['short','standard','detail'];const norm=s=>typeof s==='string'?s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'').replace(/[−]/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/[。？！?!]$/g,''):'';
 const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a||1n;};
 const rat=(n,d=1n)=>{if(d===0n)return null;if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return [n/g,d/g];};
 const str=x=>x[1]===1n?String(x[0]):String(x[0])+'/'+String(x[1]);
 const num=s=>{const m=/^([+-]?)(\d{1,6})(?:\.(\d{1,4}))?$/.exec(s);if(!m)return null;const den=10n**BigInt(m[3]?.length||0);return rat((m[1]==='-'?-1n:1n)*(BigInt(m[2])*den+BigInt(m[3]||0)),den);};
 const op=(a,b,o)=>o==='+'?rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]):o==='-'?rat(a[0]*b[1]-b[0]*a[1],a[1]*b[1]):o==='*'?rat(a[0]*b[0],a[1]*b[1]):rat(a[0]*b[1],a[1]*b[0]);
 function side(s){const m=/^([+-]?)(\d{0,6})x(?:([+-])(\d{1,6}))?$/.exec(s);if(m)return [(m[1]==='-'?-1n:1n)*BigInt(m[2]||1),m[4]?(m[3]==='-'?-1n:1n)*BigInt(m[4]):0n];if(/^[+-]?\d{1,6}$/.test(s))return [0n,BigInt(s)];return null;}
 function identify(input){
  if(typeof input!=='string'||input.length>180)return null;const normalized=norm(input);let s=normalized.replace(/^(?:計算[:：]?|問題[:：]?)/,'').replace(/(?:を解いて(?:ください)?|を計算して(?:ください)?|を求めて(?:ください)?|の解は|は何|は)$/,'');
  const eq=s.split('=');if(eq.length===2&&s.includes('x')){const l=side(eq[0]),r=side(eq[1]);if(l&&r)return {kind:'equation',expr:s,l,r};}
  const m=/^([+-]?\d{1,6}(?:\.\d{1,4})?)([+\-*/])([+-]?\d{1,6}(?:\.\d{1,4})?)$/.exec(s);
  if(m){const a=num(m[1]),b=num(m[3]);if(a&&b)return {kind:'arithmetic',expr:s,a,b,operator:m[2]};}
  for(const [k,c] of Object.entries(concepts)){for(const alias of c.aliases){if([alias,alias+'とは',alias+'って何',alias+'を教えて',alias+'を説明して',alias+'の意味',alias+'について',alias+'とは何'].includes(normalized))return {kind:'concept',key:k};}}
  return null;
 }
 function follow(input){const s=norm(input);if(['詳しく','もっと詳しく','途中式','途中式を教えて','なぜ','理由','どうして','解説して','もう少し詳しく'].includes(s))return 'detail';if(['例','例を教えて','具体例','例題','例えば'].includes(s))return 'example';if(['短く','簡単に','要点','答えだけ','もう一度'].includes(s))return 'short';return null;}
 function answer(task,mode='standard'){
  if(!task)return null;
  if(task.kind==='concept'){const c=concepts[task.key];if(!c)return null;return mode==='example'?c.example:mode==='detail'?c.standard+'\n\n'+c.detail:mode==='short'?c.short:c.standard;}
  if(task.kind==='arithmetic'){const a=op(task.a,task.b,task.operator);if(!a)return '0で割ることは定義されないのだ。';const result=str(a);return mode==='short'?'答えは '+result+' なのだ。':mode==='detail'||mode==='example'?'式：'+task.expr+'\n分数に直して計算すると '+str(task.a)+' '+task.operator+' '+str(task.b)+' = '+result+' なのだ。':'計算すると '+task.expr+' = '+result+' なのだ。';}
  if(task.kind==='equation'){const [a,b]=task.l,[c,d]=task.r,coef=a-c,constant=d-b;if(coef===0n)return constant===0n?'すべての実数が解になるのだ。':'この方程式には解がないのだ。';const x=str(rat(constant,coef));return mode==='short'?'x = '+x+' なのだ。':mode==='detail'||mode==='example'?'元の式：'+task.expr+'\nx の項を左、定数を右に移すと、'+coef+'x = '+constant+'。\n両辺を '+coef+' で割ると、x = '+x+' なのだ。':'x の項をまとめると '+coef+'x = '+constant+'。答えは x = '+x+' なのだ。';}
  return null;
 }
 function respond(input,previous,mode='standard'){if(!modes.includes(mode))mode='standard';const task=identify(input),f=follow(input);if(task)return {task,text:answer(task,mode)};if(f&&previous)return {task:previous,text:answer(previous,f)};return {task:previous||null,text:'この端末内の学習機能では、この質問にはまだ答えられないのだ。対応しているのは基礎計算、一次方程式、一覧の学習用語だよ。自由な生成AI会話は未接続です。'};}
 return Object.freeze({concepts,modes,identify,answer,respond});
});
