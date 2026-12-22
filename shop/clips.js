'use strict';
// Store only short built-in clips. A playing element always uses the complete
// local file. An imported whole lesson already has a local URL.
const clipPool=(()=>{
 const entries=new Map(),limit=5;
 let wanted='';
 function release(entry){
  entry.cancelled=true;entry.request?.abort();
  if(entry.src)URL.revokeObjectURL(entry.src);
  entries.delete(entry.key)
 }
 function prune(){
  const pinned=new Set([...movies.map(v=>v.dataset.key),wanted]);
  for(const e of entries.values()){
   if(entries.size<=limit)break;
   if(!pinned.has(e.key))release(e)
  }
 }
 async function download(e,priority){
  const controller=new AbortController();e.request=controller;
  let timeout;
  const reset=()=>{clearTimeout(timeout);timeout=setTimeout(()=>controller.abort(),10000)};
  reset();
  try{
   const response=await fetch(e.key,{signal:controller.signal,priority,credentials:'same-origin'});
   if(!response.ok||response.status===206||/text\/|json/.test(response.headers.get('content-type')||''))throw Error('Invalid clip');
   const length=Number(response.headers.get('content-length'))||0;
   const reader=response.body?.getReader?.();
   const chunks=[];
   if(reader){
    for(;;){
     const {done,value}=await reader.read();if(done)break;
     chunks.push(value);reset()
    }
   }else chunks.push(await response.arrayBuffer());
   const blob=new Blob(chunks,{type:'video/mp4'});
   if(blob.size<512||(!response.headers.has('content-encoding')&&length&&length!==blob.size))throw Error('Incomplete clip');
   if(e.cancelled)return null;
   return e.src=URL.createObjectURL(blob)
  }catch{
   if(entries.get(e.key)===e)entries.delete(e.key);
   return null
  }finally{clearTimeout(timeout);e.request=null}
 }
 function get(key,urgent=false){
  if(!key)return null;
  if(!/^([ABE]\d{2}[ab]?|trip\/(?:[123]|B0[04567]|P01))\.mp4(\?|$)/.test(key))return {src:key};
  if(urgent){
   wanted=key;
   // A direct jump must not queue behind downloads from another lesson.
   for(const e of entries.values()){
    if(!e.request||e.key===key)continue;
    // A same-file seek or buffered correction should not discard the next clip.
    if(entries.get(key)?.src&&e.key.startsWith('A')&&/^[AE]/.test(key))continue;
    release(e)
   }
  }
  let entry=entries.get(key);
  if(entry){
   entries.delete(key);entries.set(key,entry);return entry
  }
  entry={key,src:null,cancelled:false,request:null};
  entries.set(key,entry);prune();
  entry.ready=download(entry,urgent?'high':'low');
  return entry
 }
 function forget(key){
  const e=entries.get(key);if(e)release(e)
 }
 return {get,forget}
})();
function warmStill(name){
 if(!name||cachePics[name])return;
 const img=new Image();img.decoding='async';img.src=mediaUrl(name);
 cachePics[name]=img;img.decode?.().catch(()=>{})
}
// Only predecode the immediate next short clip. Do not compete for bandwidth
// with the current one, or seek a whole-lesson import into a second decoder.
function warmMovie(src){
 if(!src||src===vid().dataset.key)return;
 const inactive=movies[1-active],e=clipPool.get(src),owner=token;
 const prepare=url=>{
  if(!url||owner!==token||inactive===vid()||inactive.classList.contains('front'))return;
  inactive.muted=true;
  setMovie(inactive,{video:src,start:0},0,url)
 };
 if(e.src)prepare(e.src);else e.ready.then(prepare)
}
function warmSuccessor(r){trip.warm(r)}
let movieBinding=null,bufferTimer=0,stallCheck=0,progressAt=0,moviePending=false;
function hideBuffer(){
 clearTimeout(bufferTimer);clearInterval(stallCheck);
 $('bufferState').hidden=true
}
function clearMovieBinding(){
 movieBinding?.abort();movieBinding=null;moviePending=false;hideBuffer()
}
function showBufferSoon(){
 if(!$('bufferState').hidden)return;
 clearTimeout(bufferTimer);
 bufferTimer=setTimeout(()=>{
  if(phase==='play'&&!paused&&!sliding)$('bufferState').hidden=false
 },420)
}
function watchProgress(){
 clearInterval(stallCheck);
 const t=token,v=vid();let at=v.currentTime;progressAt=performance.now();
 stallCheck=setInterval(()=>{
  if(t!==token||phase!=='play'||paused||sliding){hideBuffer();return}
  if(moviePending||v.ended)return;
  if(Math.abs(v.currentTime-at)>.01){
   at=v.currentTime;progressAt=performance.now();$('bufferState').hidden=true;clearTimeout(bufferTimer)
  }else if(performance.now()-progressAt>4500){
   showVideoProblem(false)
  }else if(performance.now()-progressAt>650){
   $('bufferState').hidden=false
  }
 },350)
}
let restartMovie=false;
function showVideoProblem(needsGesture){
 if(phase!=='play'||paused)return;
 hideBuffer();vid().pause();cancelAnimationFrame(loopID);
 
 paused=true;restartMovie=!needsGesture;
 updateRail();controls();tip(needsGesture?'点一下继续播放':'视频加载中断，点播放从这里继续')
}
function openClip(r,offset){
 const t=token;
 let found=movies.findIndex(v=>v.dataset.key===r.video);
 active=found>=0?found:1-active;
 const v=vid(),e=clipPool.get(r.video,true);
 movieBinding=new AbortController();
 const signal=movieBinding.signal;
 const current=()=>token===t&&!signal.aborted;
 moviePending=true;restartMovie=false;
 if(!paused)showBufferSoon();
 const attach=src=>{
  if(!current())return;
  // Let the native player try when the host permits media but not fetch.
  let streaming=!src;
  if(streaming)src=r.video;
  let shown=false;
  const display=()=>{
   if(!current()||shown||v.seeking||v.readyState<2)return;
   shown=true;
   movies[1-active].classList.remove('front');v.classList.add('front');poster.hidden=true;
   if(phase==='play')paint();
   if(!streaming&&(phase==='play'||phase==='ask'))warmSuccessor(r)
  };
  const error=()=>{
   if(!current()||!v.error)return;
   if(!streaming&&src.startsWith('blob:')&&/^([ABE]\d{2}[ab]?|trip\/(?:[123]|B0[04567]|P01))\.mp4/.test(r.video)){
    streaming=true;shown=false;
    cancelAnimationFrame(loopID);
    setMovie(v,r,phase==='play'?nowPos:Math.max(0,r.dur-.06),r.video);
    if(phase==='play'&&!paused&&!sliding){playVideo();loopID=requestAnimationFrame(tick)}
    return
   }
   if(phase==='play'&&!paused)showVideoProblem(false);else restartMovie=true
  };
  for(const event of ['loadeddata','seeked','playing','canplay'])v.addEventListener(event,display,{signal});
  v.addEventListener('error',error,{signal});
  v.addEventListener('waiting',()=>{if(current()&&!paused)showBufferSoon()},{signal});
  v.addEventListener('playing',()=>{
   if(!current())return;
   clearTimeout(bufferTimer);$('bufferState').hidden=true;progressAt=performance.now()
  },{signal});
  const live=phase==='play';
  v.muted=!live||muted;
  setMovie(v,r,live?offset:Math.max(0,r.dur-.06),src);
  moviePending=false;display();
  if(live&&!paused&&!sliding){playVideo();loopID=requestAnimationFrame(tick)}
 };
 if(e.src)attach(e.src);
 else e.ready.then(src=>{
  if(!current())return;
  if(src){attach(src);return}
  // One fresh attempt if an idle preload was interrupted.
  const retry=clipPool.get(r.video,true);
  if(retry.src)attach(retry.src);else retry.ready.then(attach)
 })
}
