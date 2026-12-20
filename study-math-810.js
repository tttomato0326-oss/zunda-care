'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.StudyMath810=api;})(typeof globalThis==='object'?globalThis:this,()=>{
 const MAX_DEGREE=6, MAX_BITS=512, ZERO=[0n,1n], ONE=[1n,1n];
 const abs=n=>n<0n?-n:n;
 const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n;};
 function rat(n,d=1n){if(d===0n)throw Error('zero');if(d<0n){n=-n;d=-d;}let g=gcd(n,d);n/=g;d/=g;if(abs(n).toString(2).length>MAX_BITS||d.toString(2).length>MAX_BITS)throw Error('bound');return [n,d];}
 const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]), neg=a=>[-a[0],a[1]],sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]),str=a=>a[1]===1n?String(a[0]):a[0]+'/'+a[1];
 const trim=p=>{while(p.length>1&&p.at(-1)[0]===0n)p.pop();if(p.length>MAX_DEGREE+1)throw Error('degree');return p;};
 const plus=(a,b)=>trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>add(a[i]||ZERO,b[i]||ZERO)));
 const minus=(a,b)=>plus(a,b.map(neg));
 function times(a,b){let p=Array.from({length:a.length+b.length-1},()=>ZERO);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)p[i+j]=add(p[i+j],mul(a[i],b[j]));return trim(p);}
 function quotient(a,b){if(b.length!==1)throw Error('not-polynomial');return trim(a.map(x=>div(x,b[0])));}
 function power(a,b){if(b.length!==1||b[0][1]!==1n||b[0][0]<0n||b[0][0]>12n)throw Error('power');if(a.length===1&&a[0][0]===0n&&b[0][0]===0n)throw Error('power');let t=[ONE];for(let i=0n;i<b[0][0];i++)t=times(t,a);return t;}
 function format(p){const terms=[];for(let i=p.length-1;i>=0;i--){let a=p[i];if(!a[0])continue;let s=i?(abs(a[0])===a[1]?'':str([abs(a[0]),a[1]])+(a[1]===1n?'':'×'))+'x'+(i===1?'':'^'+i):str([abs(a[0]),a[1]]);terms.push((a[0]<0n?(terms.length?' − ':'−'):(terms.length?' + ':''))+s);}return terms.join('')||'0';}
 function normalized(s){return s.replace(/[²³⁴⁵⁶⁷⁸]/g,m=>'^'+('²³⁴⁵⁶⁷⁸'.indexOf(m)+2)).normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/[−–]/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/[。?!？]$/g,'');}
 function parse(s){
  if(!s||s.length>100)return null;
  const tokens=s.match(/\d+(?:\.\d+)?|[x+*/^()-]/g);
  if(!tokens||tokens.join('')!==s||tokens.length>65)return null;
  let i=0,depth=0,steps=[];
  function help(fn){if(++depth>35)throw Error('depth');try{return fn();}finally{depth--;}}
  const peek=()=>tokens[i],take=k=>peek()===k?(i++,true):false;
  function value(p,label){return {p,label};}
  function apply(a,o,b){const p=o==='+'?plus(a.p,b.p):o==='-'?minus(a.p,b.p):o==='*'?times(a.p,b.p):o==='/'?quotient(a.p,b.p):power(a.p,b.p);const label='('+a.label+' '+o+' '+b.label+')';if(a.p.length===1&&b.p.length===1&&steps.length<18)steps.push(str(a.p[0])+' '+o+' '+str(b.p[0])+' = '+str(p[0]));return value(p,label);}
  function atom(){return help(()=>{if(take('(')){const a=expr();if(!take(')'))throw Error('parenthesis');return a;}if(take('x'))return value([ZERO,ONE],'x');const n=tokens[i++],m=/^(\d{1,7})(?:\.(\d{1,5}))?$/.exec(n||'');if(!m)throw Error('number');const d=10n**BigInt(m[2]?.length||0);return value([rat(BigInt(m[1])*d+BigInt(m[2]||0),d)],n);});}
  function exp(){let a=atom();if(take('^'))a=apply(a,'^',unary());return a;}
  function unary(){return help(()=>{if(take('+'))return unary();if(take('-')){const a=unary();return value(a.p.map(neg),'−'+a.label);}return exp();});}
  function term(){let a=unary();while(true){if(take('*'))a=apply(a,'*',unary());else if(take('/')){const b=unary();if(peek()==='x'||peek()==='(')throw Error('ambiguous');a=apply(a,'/',b);}else if(peek()==='x'||peek()==='(')a=apply(a,'*',unary());else break;}return a;}
  function expr(){let a=term();while(peek()==='+'||peek()==='-'){const o=tokens[i++];a=apply(a,o,term());}return a;}
  try{const a=expr();if(i!==tokens.length)return null;return {p:trim(a.p),steps};}catch(e){return e?.message==='zero'?{error:'zero'}:null;}
 }
 function identify(input){
  if(typeof input!=='string'||input.length>180)return null;
  const s=normalized(input);
  let m=/^(?:微分(?:して|する|せよ)?[:：]?|導関数[:：])(?:f\(x\)=)?([0-9x+*/^().-]+)$/.exec(s)||/^(?:f\(x\)=)?([0-9x+*/^().-]+)(?:を微分(?:して|してください)?|の導関数(?:は|を求めて)?)$/.exec(s);
  if(m){const a=parse(m[1]);if(a?.p)return {kind:'derivative',expr:m[1],p:a.p,label:'微分：'+m[1]};return null;}
  const t=s.replace(/^(?:計算|問題|方程式)[:：]?/,'').replace(/(?:を解いて(?:ください)?|を計算して(?:ください)?|を求めて(?:ください)?|の解は|は何|は)$/,'');
  if(t.includes('=')){const p=t.split('=');if(p.length!==2||!t.includes('x'))return null;const l=parse(p[0]),r=parse(p[1]);if(!l?.p||!r?.p)return null;const f=minus(l.p,r.p);return f.length<=3?{kind:'polynomial-equation',expr:t,p:f,label:t}:null;}
  if(!/^[0-9x+*/^().-]+$/.test(t)||!/[0-9]/.test(t))return null;
  const a=parse(t);
  if(a?.error==='zero')return {kind:'invalid-division',expr:t,label:t};
  if(!a?.p||a.p.length!==1||t.includes('x'))return null;
  return {kind:'expression',expr:t,label:t,value:a.p[0],steps:a.steps};
 }
 function isqrt(n){if(n<2n)return n;let r=1n<<BigInt(Math.ceil(n.toString(2).length/2));while(true){const q=(r+n/r)/2n;if(q>=r)return r;r=q;}}
 function lcm(a,b){return a/gcd(a,b)*b;}
 function coeffs(p){let d=p.reduce((a,b)=>lcm(a,b[1]),1n),q=p.map(a=>a[0]*(d/a[1]));let g=q.reduce((a,b)=>b===0n?a:a===0n?abs(b):gcd(a,b),0n)||1n;q=q.map(a=>a/g);if(q.at(-1)<0n)q=q.map(a=>-a);return q;}
 function solve(t,mode){const p=t.p;if(p.length===1)return p[0][0]===0n?'すべての実数が解になるのだ。':'この方程式には解がないのだ。';
  if(p.length===2){const x=div(neg(p[0]),p[1]);const ans='x = '+str(x);return mode==='short'?ans+' なのだ。':mode==='verify'?ans+' を代入した左辺−右辺は '+str(add(p[0],mul(p[1],x)))+' になるよ。':format(p)+' = 0\n'+str(p[1])+'x = '+str(neg(p[0]))+'\n両辺を '+str(p[1])+' で割ると、'+ans+' なのだ。';}
  const [c,b,a]=coeffs(p),d=b*b-4n*a*c,eq=format([rat(c),rat(b),rat(a)])+' = 0',context='整理すると '+eq+'。\n判別式 D = b² − 4ac = '+d+'。\n';let ans,roots=[];
  if(d<0n)ans='実数解はないのだ。';else if(d===0n){roots=[rat(-b,2n*a)];ans='x = '+str(roots[0])+'（重解）なのだ。';}
  else{const k=isqrt(d);if(k*k===d){roots=[rat(-b-k,2n*a),rat(-b+k,2n*a)];ans='x = '+str(roots[0])+' または '+str(roots[1])+' なのだ。';}else ans='x = ('+(-b)+' ± √'+d+') / '+(2n*a)+' なのだ。';}
  if(mode==='verify'&&roots.length)return roots.map(x=>'x = '+str(x)+' のとき、左辺−右辺 = '+str(add(add(p[0],mul(p[1],x)),mul(p[2],mul(x,x))))).join('\n')+'\nどの解も式を満たすよ。';
  return mode==='short'?ans:context+(d>=0n?'解の公式 x = (−b ± √D)/(2a) を使うよ。\n':'D が負なので、実数の範囲では解が求まらないよ。\n')+ans;
 }
 function answer(t,mode='standard'){
  if(t.kind==='invalid-division')return '0で割ることは定義されないのだ。';
  if(t.kind==='expression'){const result=str(t.value);return mode==='short'?'答えは '+result+' なのだ。':mode==='detail'||mode==='verify'?'式：'+t.expr+'\n'+(t.steps.length?t.steps.join('\n')+'\n':'')+'答え：'+result+' なのだ。':'計算結果は '+result+' なのだ。';}
  if(t.kind==='polynomial-equation')return solve(t,mode);
  if(t.kind==='derivative'){const d=trim(t.p.slice(1).map((a,i)=>mul(a,rat(BigInt(i+1))))||[ZERO]);const ans="f′(x) = "+format(d.length?d:[ZERO]);return mode==='short'?ans+' なのだ。':'f(x) = '+format(t.p)+'\n'+(mode==='detail'||mode==='verify'?'x^n を微分すると n x^(n−1)。各項にこの法則を適用し、定数項は0にするよ。\n':'')+ans+' なのだ。';}
  return null;
 }
 return Object.freeze({parse,identify,answer,format});
});
