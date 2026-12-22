'use strict';
// Keep native MP4 range requests on the same two elements from preloading
// through playback. A click can call play() immediately, within its gesture.
function clipURL(path){return /[.]mp4$/i.test(path)?path+'?v=fast1':path}
function warmStill(name){
 if(!name||cachePics[name])return;
 const img=new Image();img.decoding='async';img.fetchPriority='low';img.src=mediaUrl(name);
 cachePics[name]=img;img.decode?.().catch(()=>{})
}
function warmMovie(src){
 if(!src||src===vid().dataset.key)return;
 const inactive=movies[1-active];
 if(inactive.classList.contains('front'))return;
 inactive.muted=true;
 setMovie(inactive,{video:src,start:0},0,clipURL(src))
}
function warmSuccessor(r){trip.warm(r)}
let movieBinding=null,bufferTimer=0,stallCheck=0,progressAt=0;
function hideBuffer(){
 clearTimeout(bufferTimer);clearInterval(stallCheck);
 $('bufferState').hidden=true
}
function clearMovieBinding(){
 movieBinding?.abort();movieBinding=null;hideBuffer()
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
  if(v.ended)return;
  if(Math.abs(v.currentTime-at)>.01){
   at=v.currentTime;progressAt=performance.now();$('bufferState').hidden=true;clearTimeout(bufferTimer)
  }else if(performance.now()-progressAt>30000){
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
 const t=token,found=movies.findIndex(v=>v.dataset.key===r.video);
 active=found>=0?found:1-active;
 const v=vid(),src=clipURL(r.video);
 movieBinding=new AbortController();
 const signal=movieBinding.signal;
 const current=()=>token===t&&!signal.aborted;
 let shown=false,warmed=false;
 restartMovie=false;
 if(!paused)showBufferSoon();
 // Only start the next download after playback has started and the active
 // clip is safely buffered. A seek may leave several disjoint time ranges.
 function warmWhenReady(){
  if(warmed||!shown||!current()||phase!=='play'||paused||sliding||
     v.paused||v.seeking||v.readyState<3||navigator.connection?.saveData)return;
  for(let i=0;i<v.buffered.length;i++){
   if(v.buffered.start(i)>v.currentTime+.05)continue;
   const end=v.buffered.end(i);
   if(end>=r.start+r.dur-.08 || (v.currentTime>r.start+.35&&end-v.currentTime>4*speed)){
    warmed=true;warmSuccessor(r);return
   }
  }
 }
 function display(){
  if(!current()||v.seeking||v.readyState<2)return;
  if(!shown){
   shown=true;
   movies[1-active].classList.remove('front');v.classList.add('front');poster.hidden=true;
   if(phase==='play')paint()
  }
  warmWhenReady()
 }
 for(const event of ['loadeddata','seeked','playing','canplay'])v.addEventListener(event,display,{signal});
 v.addEventListener('timeupdate',warmWhenReady,{signal});
 v.addEventListener('progress',()=>{
  if(!current())return;
  progressAt=performance.now();warmWhenReady()
 },{signal});
 v.addEventListener('error',()=>{
  if(!current()||!v.error)return;
  if(phase==='play'&&!paused)showVideoProblem(false);else restartMovie=true
 },{signal});
 v.addEventListener('waiting',()=>{if(current()&&!paused)showBufferSoon()},{signal});
 v.addEventListener('playing',()=>{
  if(!current())return;
  clearTimeout(bufferTimer);$('bufferState').hidden=true;progressAt=performance.now()
 },{signal});
 v.muted=muted;
 setMovie(v,r,offset,src);
 display();
 if(!paused&&!sliding){playVideo();loopID=requestAnimationFrame(tick)}
}
