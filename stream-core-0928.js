/* v0.9.28: shared fixed-trial transport and WAV validation. No network or storage in this module. */
(function(root){
'use strict';
function parser(onEvent,maxLine=2800000){
 let pending='',state='start',turns=0,failed=false;
 function line(raw){
  if(!raw.trim())return;
  if(raw.length>maxLine||state==='end')throw Error('invalid stream line');
  const d=JSON.parse(raw);
  if(!d||typeof d!=='object'||Array.isArray(d))throw Error('invalid event');
  if(state==='start'){if(d.type!=='start'||d.version!=='0.9.26'||d.testOnly!==true||d.remaining!==0)throw Error('invalid start');state='turns';}
  else if(d.type==='turn'){if(turns>=2||d.turn!==turns+1)throw Error('invalid turn order');turns++;}
  else if(d.type==='done'){if(turns!==2||d.ok!==true||d.version!=='0.9.26'||d.testOnly!==true||d.remaining!==0)throw Error('invalid completion');state='end';}
  else if(d.type==='error'){if(typeof d.error!=='string')throw Error('invalid error');failed=true;state='end';}
  else throw Error('unknown event');
  onEvent(d);
 }
 return {push(chunk){if(typeof chunk!=='string')throw Error('invalid chunk');pending+=chunk;let pos;while((pos=pending.indexOf('\n'))>=0){line(pending.slice(0,pos));pending=pending.slice(pos+1);}if(pending.length>maxLine)throw Error('line too large');},finish(){if(pending.trim())line(pending);pending='';if(state!=='end')throw Error('incomplete stream');return {turns,failed};}};
}
async function read(response,onEvent,signal){
 if(!response.ok||!response.body||!response.headers.get('content-type')?.includes('application/x-ndjson'))throw Error('invalid stream response');
 const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true}),p=parser(onEvent);
 const abort=()=>{void reader.cancel().catch(()=>{});};
 if(signal)signal.addEventListener('abort',abort,{once:true});
 try{
  while(true){if(signal?.aborted)throw Error('cancelled');const {done,value}=await reader.read();if(signal?.aborted)throw Error('cancelled');if(done)break;p.push(decoder.decode(value,{stream:true}));}
  p.push(decoder.decode());return p.finish();
 }finally{if(signal)signal.removeEventListener('abort',abort);try{await reader.cancel();}catch{}try{reader.releaseLock();}catch{}}
}
function gate(){let active=0,next=0;return {begin(){if(active)return null;active=++next;return active;},valid(id){return id!==null&&active===id;},end(id){if(active===id)active=0;},cancel(){active=0;}};}
function wav(str){if(typeof str!=='string'||str.length>2666670||str.length<60||!/^[A-Za-z0-9+/]+={0,2}$/.test(str))throw Error('invalid audio');const raw=atob(str);if(raw.length<44||raw.length>2000000||raw.slice(0,4)!=='RIFF'||raw.slice(8,12)!=='WAVE')throw Error('invalid wav');return new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:'audio/wav'});}
root.ZundaStream0928=Object.freeze({parser,read,gate,wav});
})(globalThis);