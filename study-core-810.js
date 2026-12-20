'use strict';
(function(root,factory){const common=typeof module==='object'&&module.exports;const api=factory(common?require('./study-core-800.js'):root.StudyCore800,common?require('./study-math-810.js'):root.StudyMath810);if(common)module.exports=api;else root.StudyCore810=api;})(typeof globalThis==='object'?globalThis:this,(old,math)=>{
 const extra={
 '仮定法':{aliases:['仮定法','仮定法過去'],short:'仮定法は、事実とは異なる仮定や願望などを表すのだ。',standard:'仮定法過去では、現在の事実と異なる仮定を過去形で表し、主節で would / could などを使うよ。ここでの過去形は、必ずしも過去の時刻を表さないのだ。',detail:'If I had more time, I would read more books. は「もっと時間があれば、もっと本を読むのに」。過去の事実と異なる仮定なら if + had + 過去分詞を使うことがあるよ。',example:'If I were you, I would ask the teacher.（私があなたなら先生に聞くだろう。）'},
 '比較級':{aliases:['比較級','比較','comparative'],short:'比較級は、2つのものの程度を比べる表現なのだ。',standard:'比較級は「より〜だ」を表すのだ。tall → taller のように -er を付ける語と、more interesting のように more を使う語があり、than で比較対象を示すことが多いよ。',detail:'as ... as は同程度を示し、the most ... は最上級。good → better → best など不規則な変化にも注意するのだ。',example:'This book is more interesting than that one.（この本はあの本より面白い。）'},
 '不定詞':{aliases:['不定詞','to不定詞','to infinitive'],short:'to不定詞は to + 動詞の原形からなる表現なのだ。',standard:'to不定詞は名詞的用法、形容詞的用法、副詞的用法が代表的なのだ。文の中で何の役割を果たすかを考えるよ。',detail:'名詞的用法は「〜すること」、形容詞的用法は名詞に説明を加え、副詞的用法では目的などを表すよ。',example:'I went to the library to study. の to study は目的を表すのだ。'},
 '分詞':{aliases:['分詞','現在分詞','過去分詞'],short:'分詞は動詞から作られ、名詞の説明などに使われる形なのだ。',standard:'現在分詞（-ing）と過去分詞があるよ。名詞を説明する場合、現在分詞は能動的な意味、過去分詞は受動的・完了的な意味を持つことが多いのだ。',detail:'a running dog は走っている犬、a broken window は壊れた窓。文全体の構造で分詞の働きを判断するよ。',example:'The students studying in the room are quiet. の studying in the room が students を説明するのだ。'},
 '積分':{aliases:['積分','不定積分','定積分'],short:'積分は、微分の逆の操作や、変化の積み重ねを求める操作なのだ。',standard:'不定積分では元の関数を求め、定積分では区間での積み重ねを求めるよ。グラフでは符号付き面積として理解できるのだ。',detail:'例えば x² の不定積分は x³/3+C。定積分では原始関数の上端での値から下端での値を引く方法が使えるよ。',example:'0から2まで 3x² を定積分すると、2³−0³ = 8 なのだ。'},
 '対数':{aliases:['対数','ログ','log','指数対数'],short:'対数は、ある数を何乗すると別の数になるかを表すのだ。',standard:'logₐ b = c は a^c = b と同じ意味なのだ。実数で考える場合、底 a は正で1ではなく、真数 b は正の数だよ。',detail:'logₐ(MN) = logₐ M + logₐ N。掛け算を足し算に直せる性質があるのだ。',example:'log₂ 8 = 3。2を3乗すると8になるからだよ。'},
 '数列':{aliases:['数列','等差数列','等比数列'],short:'数列は、順序をつけて並べた数の列なのだ。',standard:'等差数列は隣り合う項の差が一定で、等比数列は各項が前の項の一定倍になる数列なのだ。初項と公差・公比から一般項を求められるよ。',detail:'初項 a、公差 d の等差数列は aₙ=a+(n−1)d。初項 a、公比 r の等比数列は aₙ=ar^(n−1) だよ。',example:'3, 5, 7, 9,... は初項3、公差2の等差数列なのだ。'},
 'ベクトル':{aliases:['ベクトル','内積'],short:'ベクトルは大きさと向きをもつ量なのだ。',standard:'ベクトルは大きさと向きを持ち、成分ごとに足し算や引き算ができるのだ。内積は2つのベクトルの向きの関係を調べる方法だよ。',detail:'a=(a₁,a₂), b=(b₁,b₂) なら a・b=a₁b₁+a₂b₂。どちらも零ベクトルでない場合、内積が0なら垂直なのだ。',example:'(1,2) と (2,−1) の内積は1×2+2×(−1)=0なのだ。'},
 '波の基本式':{aliases:['波の基本式','波の速さ','v=fλ','v=flambda'],short:'波の速さ v は、振動数 f と波長 λ の積なのだ。',standard:'波の基本式は v=fλ。振動数は1秒間に繰り返す回数、波長は同じ位相にある隣り合う点の間隔を表すのだ。',detail:'振動数の単位は Hz、波長は m、速さは m/s。周期 T と振動数は f=1/T の関係にあるよ。',example:'波長2 m、振動数3 Hzなら、速さは6 m/sなのだ。'},
 '運動量':{aliases:['運動量','運動量保存','運動量保存則'],short:'運動量は質量と速度の積なのだ。',standard:'運動量 p=mv は向きを持つ量だよ。外力の合力が0の系では、全運動量は保存されるのだ。',detail:'力積は運動量の変化に等しいよ。一定の力 F が時間 Δt 作用するなら、FΔt=Δp と表せるのだ。',example:'質量2 kg、速度3 m/sの物体の運動量の大きさは6 kg·m/sだよ。'},
 '電力':{aliases:['電力','電気エネルギー','p=vi'],short:'電力は1秒あたりに消費・供給されるエネルギーなのだ。',standard:'直流回路では電力 P=VI。電圧 V と電流 I の積で求められるよ。単位はワット (W) なのだ。',detail:'一定の電力を時間 t だけ使うと、エネルギーは W=Pt になるよ。抵抗では P=I²R などにも書き換えられるのだ。',example:'電圧6 V、電流2 Aでは電力は12 Wなのだ。'},
 '熱力学第一法則':{aliases:['熱力学第一法則','熱力学の第一法則','熱力学第1法則'],short:'熱力学第一法則は、熱・仕事・内部エネルギーの関係を表すのだ。',standard:'物体が受け取る熱を Q、物体が外部にする仕事を W とすれば、内部エネルギーの変化は ΔU=Q−W なのだ。',detail:'符号は仕事の定義によって変わるので、教科書でどちら向きの仕事を正としているか確認するよ。',example:'100 Jの熱を受け取り、30 Jの仕事を外部にしたなら、内部エネルギーは70 J増えるのだ。'},
 '化学平衡':{aliases:['化学平衡','平衡','化学反応の平衡'],short:'化学平衡は、正反応と逆反応の速さが等しくなった状態なのだ。',standard:'化学平衡では正反応と逆反応が同じ速さで進むので、各物質の濃度が見かけ上一定になるのだ。反応が止まったわけではないよ。',detail:'濃度、温度、気体が関わる場合の圧力の変化によって平衡組成が変わることがあるよ。平衡定数は主に温度に依存するのだ。',example:'正反応と逆反応が絶えず進み、同じ速さになっている状態を動的平衡と呼ぶよ。'},
 '酸と塩基':{aliases:['酸と塩基','酸塩基','ブレンステッド','中和'],short:'ブレンステッドの定義では、酸は H⁺ を与え、塩基は H⁺ を受け取るのだ。',standard:'ブレンステッドの定義では、酸は H⁺ を与える物質、塩基は H⁺ を受け取る物質なのだ。酸・塩基の強さと溶液の濃度は別の概念だよ。',detail:'水溶液で酸と塩基が反応する現象の一つが中和なのだ。酸と塩基がどんな粒子をやり取りするかを考えると整理しやすいよ。',example:'アンモニア NH₃ は H⁺ を受け取ると NH₄⁺ になるので、この定義では塩基として働くのだ。'},
 '共有結合':{aliases:['共有結合','covalentbond'],short:'共有結合は、原子が電子対を共有することで生じる結合なのだ。',standard:'共有結合では原子が電子対を共有して結びつくのだ。共有する電子対の数によって単結合や二重結合などに分けられるよ。',detail:'結合する原子の電気陰性度の違いによって電子の分布に偏りが生じる場合があるのだ。',example:'水分子 H₂O には、酸素原子と水素原子の間に共有結合があるよ。'},
 '反応速度':{aliases:['反応速度','化学反応速度'],short:'反応速度は、単位時間に物質の濃度がどれだけ変化するかを表すのだ。',standard:'反応速度は、単位時間当たりの反応物・生成物の濃度変化で表すのだ。温度、濃度、触媒などで変化することがあるよ。',detail:'活性化エネルギーは反応が進むためのエネルギー障壁なのだ。温度上昇によってこの障壁を越えられる粒子の割合が増える場合があるよ。',example:'濃度が時間とともに変化するグラフを用いて、平均反応速度を調べられるのだ。'}
 };
 const concepts=Object.freeze({...old.concepts,...extra});
 const categories=Object.freeze({
  '数学':['二次方程式','微分','積分','対数','数列','ベクトル'],
  '英語':['現在完了','関係代名詞','仮定法','比較級','不定詞','分詞'],
  '物理':['ニュートンの運動方程式','エネルギー保存','電気抵抗','波の基本式','運動量','電力','熱力学第一法則'],
  '化学':['物質量','酸化還元','触媒','化学平衡','酸と塩基','共有結合','反応速度'],
  '一般知識':['光合成','地球温暖化']
 });
 const examples=Object.freeze({
  '数学':['(2+3)×4','1/3+1/6','x²−5x+6=0','微分：3x³−2x+1'],
  '英語':['現在完了って何？','仮定法を説明して','比較級とは'],
  '物理':['運動方程式とは','波の基本式を教えて','運動量とは'],
  '化学':['酸化還元って何？','化学平衡とは','物質量を教えて'],
  '一般知識':['地球温暖化とは','光合成について']
 });
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/[。?!？]$/g,'');
 function term(s){let v=norm(s);v=v.replace(/^(?:質問[:：]?|教えて[:：]?)/,'').replace(/(?:とは何ですか|とは何|って何ですか|って何|ってなに|を教えてください|を教えて|を説明してください|を説明して|について教えて|について|の意味は|の意味|とは|は何ですか|ってどういう意味|ってどういうこと)$/,'');for(const [k,c] of Object.entries(concepts)){if([k,...c.aliases].some(a=>norm(a)===v))return k;}return null;}
 function identify(s){if(typeof s!=='string'||s.length>180)return null;try{const m=math.identify(s);if(m)return m;}catch{}const k=term(s);return k?{kind:'concept',key:k,label:k}:null;}
 const noAnswer='この質問は、今の端末内の学習機能ではまだ答えられないのだ。計算式や対応する用語を入力してみてね。自由な生成AI会話は未接続です。';
 function follow(s){const v=norm(s);if(['詳しく','もっと詳しく','途中式','途中式を教えて','どうして','なぜ','理由','解説して','もう少し詳しく','なんで','わからない','まだ分からない'].includes(v))return 'detail';if(['例','例を教えて','具体例','例題','例えば','具体例を教えて','ほかの例'].includes(v))return 'example';if(['短く','簡単に','答えだけ','要点','要点を教えて'].includes(v))return 'short';if(['もう一度','標準','もう一回'].includes(v))return 'standard';if(['確認して','解を確認して','答えを確認して','検算','検算して','合ってるか確認'].includes(v))return 'verify';return null;}
 function answer(t,mode){if(t.kind==='concept'){const c=concepts[t.key];return mode==='short'?c.short:mode==='detail'?c.standard+'\n\n'+c.detail:mode==='example'?c.example:mode==='verify'?c.standard+'\n'+c.example:c.standard;}
  if(mode==='example'){const ex=t.kind==='derivative'?'微分:x^3+2x':t.kind==='polynomial-equation'?'x^2-3x+2=0':'(2+3)*4';return '同じ種類の例題なのだ。\n'+ex+'\n'+math.answer(math.identify(ex),'detail');}
  return math.answer(t,mode);
 }
 function respond(s,prev,mode='standard'){if(typeof s!=='string'||s.length>180)return {task:null,label:'未対応の質問',text:noAnswer};if(!['short','standard','detail'].includes(mode))mode='standard';let t=identify(s);let f=follow(s);if(t){try{return {task:t,label:t.label,text:answer(t,mode)};}catch{return {task:null,label:'対応範囲外の計算',text:noAnswer};}}
  if(f&&prev){try{return {task:prev,label:({detail:'詳しく説明',short:'要点',example:'例を教えて',verify:'確認して',standard:'もう一度'})[f],text:answer(prev,f)};}catch{return {task:null,label:'対応範囲外の計算',text:noAnswer};}}
  return {task:null,label:'未対応の質問',text:noAnswer};
 }
 return Object.freeze({concepts,categories,examples,identify,respond,answer});
});
