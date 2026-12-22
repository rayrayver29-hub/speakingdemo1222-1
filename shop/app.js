"use strict";
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 play:'<path d="M6 3.9v16.2a1 1 0 001.6.85l13-8.1a1 1 0 000-1.7l-13-8.1A1 1 0 006 3.9Z" stroke="none" fill="currentColor"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a5.7 5.7 0 010 8m3-11a10 10 0 010 14"/>',
 replay:'<path d="M4 4v6h6M4 10a8.3 8.3 0 118 10.5 8.5 8.5 0 01-7-3.7"/>',
 sliders:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/>',
 focus:'<path d="M4 9V5a1 1 0 011-1h4m6 0h4a1 1 0 011 1v4m0 6v4a1 1 0 01-1 1h-4m-6 0H5a1 1 0 01-1-1v-4"/>',
 bag:'<path d="M5 7h14l2 13a1 1 0 01-1 1H4a1 1 0 01-1-1L5 7Z"/><path d="M9 10V6a3 3 0 016 0v4"/>',
 check:'<path d="M4 12l5 5L20 6" stroke-width="2.5"/>',
 close:'<path d="M6 6l12 12M6 18L18 6"/>',
 skip:'<path d="M4 6l8 6-8 6M12 6l8 6-8 6"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0014 0v-2m-7 9v3m-3 0h6"/>',
 pick:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
 book:'<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14"/>',
 swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
 chat:'<path d="M21 12a9 9 0 01-13 8l-5 1 1-5a9 9 0 1117-4zm-13-1h.1m4 0h.1m4 0h.1"/>',
 pin:'<path d="M20 10c0 5.8-8 12-8 12S4 15.8 4 10a8 8 0 1116 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
 wave:'<path d="M3 10v5m4.5-9v12M12 3v18m4.5-14v10M21 9v6" stroke-width="2.5"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
 video:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="M16 10l6-4v12l-6-4"/>'
};
function icon(name){return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none">'+icons[name]+'</svg>'}
$$('[data-ico]').forEach(n=>n.innerHTML=icon(n.dataset.ico));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const phone='Is this compatible with my phone?',tablet='Is this compatible with my tablet?',system='Is this compatible with my operating system?';
const lesson=[[],[]];let draft='';
let level=0,index=0,phase='intro',muted=false,paused=false,helped=false,reveal=false,rec=false,typing=false;
let earned=[new Map(),new Map()],active=0,token=0,timer=0,tipTimer=0,loopID=0,part=0,parts=[],lastCap='',closing=false;
const movies=[$('v0'),$('v1')],voice=new Audio(),board=$('board'),panel=$('panel');
const step=()=>lesson[level][index],steps=()=>lesson[level].length,vid=()=>movies[active],page=()=>parts[part],size=()=>steps();
const n2=n=>('0'+n).slice(-2);
const mediaUrl=s=>window.embedded?.[s]||s;
function tip(t){$('tip').textContent=t;$('tip').hidden=false;clearTimeout(tipTimer);tipTimer=setTimeout(()=>$('tip').hidden=true,2400)}
let voiceTimer=0,voiceRun=0;
function cancelVoice(){
 ++voiceRun;clearTimeout(voiceTimer);voice.pause();voice.onended=voice.onplaying=voice.onerror=null;
}
function say(id,rate=1){
 if(!id)return;
 if(phase==='play'&&!paused)toggle();
 cancelVoice();
 const run=voiceRun;
 const url=mediaUrl(id+'.mp3');
 if(phase==='ask'&&!typing){playingModel=true;syncRecording()}
 if(voice.getAttribute('src')!==url||voice.error)voice.src=url;
 else voice.currentTime=0;
 voice.playbackRate=rate;
 const done=failed=>{
  if(run!==voiceRun)return;
  cancelVoice();finishModel();reflectReplay();
  if(failed)tip('示范暂时没能播放，可以再点一次')
 };
 voice.onended=()=>done(false);
 voice.onerror=()=>done(true);
 voice.onplaying=()=>{
  if(run!==voiceRun)return;
  clearTimeout(voiceTimer);
  voiceTimer=setTimeout(()=>done(true),2000+1000*(voice.duration||5)/rate)
 };
 voiceTimer=setTimeout(()=>done(true),4500);
 voice.play().catch(()=>done(true))
}
const transport=$('transport'),slider=$('slider'),poster=$('poster'),exampleAudio=new Audio();
let track=[],wholeLength=0,nowPos=0,clockStart=0,sequence=0,transportTimer=0,sliding=false,resumeDrag=false,lastSample='',currentImage='';
let speed=1;
function resetClock(){clockStart=performance.now()-nowPos*1000/speed}
function rateMenu(open){
 $('speeds').hidden=!open;
 $('speed').setAttribute('aria-expanded',String(open))
}
function setSpeed(rate){
 if(![1,1.25,1.5,2].includes(rate))return;
 speed=rate;
 resetClock();
 for(const el of [...movies,exampleAudio]){
  el.defaultPlaybackRate=rate;el.playbackRate=rate;el.preservesPitch=true
 }
 const value=rate+'x';
 $('speed').textContent=value;
 $('speed').setAttribute('aria-label','播放倍速 '+value);
 $$('#speeds button').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.rate===rate)));
 rateMenu(false)
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#speeds,#speed'))rateMenu(false)
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('speeds').hidden){e.stopImmediatePropagation();rateMenu(false);$('speed').focus()}
});
const stamp=x=>Math.floor(x/60)+':'+n2(Math.floor(x%60));
const cachePics={};
// Reuse the actual playback element for a card's audio.
function preloadModel(number){
 const q=lesson[level][number];
 if(!q?.sound||!voice.paused||playingModel)return;
 const src=mediaUrl(q.sound+'.mp3');
 if(voice.getAttribute('src')===src)return;
 voice.preload='auto';voice.src=src
}
function updateRail(){trip.shell(true);trip.rail()}
function show(what){
 $('stage').dataset.state=what;
 $('start').hidden=what!=='intro';$('lesson').hidden=what!=='play';panel.hidden=what!=='ask';$('finish').hidden=what!=='finish';transport.hidden=what!=='play';
 if(what!=='play'){rateMenu(false);clearTimeout(transportTimer);transport.classList.remove('on')}
}
function controls(){
 if(phase!=='play')return;
 clearTimeout(transportTimer);transport.classList.add('on');
 if(!paused&&!sliding)transportTimer=setTimeout(()=>transport.classList.remove('on'),2200)
}
function picture(name){
 if(currentImage!==name){poster.src=cachePics[name]?.src||mediaUrl(name);currentImage=name}
 poster.hidden=false;movies.forEach(v=>v.classList.remove('front'))
}
function stop(keepCaption=false){
 if(level===2)trip.resetScene();
 clearMovieBinding();restartMovie=false;sliding=false;
 ++token;clearTimeout(timer);clearTimeout(transportTimer);cancelAnimationFrame(loopID);stopRec();exampleAudio.pause();movies.forEach(v=>v.pause());paused=false;
 $('tip').hidden=true;clearTimeout(tipTimer);if(!keepCaption){lastCap='';board.innerHTML=''}reveal=false;helped=false;
}
function setMovie(v,r,offset,url){
 if(v.dataset.key!==r.video||v.getAttribute('src')!==url||v.error){
  v.dataset.key=r.video;v.preload='auto';v.src=url;v.load()
 }
 v.defaultPlaybackRate=speed;v.playbackRate=speed;v.preservesPitch=true;
 const target=r.start+offset;
 // WebKit may discard a pre-metadata seek. Never apply an old seek after a jump.
 const owner=token;
 const seek=()=>{
  if(owner===token&&v.dataset.key===r.video&&(v.ended||Math.abs(v.currentTime-target)>.025))v.currentTime=target
 };
 if(v.readyState>=1)seek();
 else if(target>0)v.addEventListener('loadedmetadata',seek,{once:true})
}
function start(i=0,openControls=true){
 if(level===2){trip.start(i,openControls);return}
}
function goTo(p,offset,stay,openControls=false){
 const before=false;
 const carry=track[p].retry||helped&&phase==='play'&&index===track[p].i;
 const keepControls=phase==='play'&&transport.classList.contains('on');
 stop();
 part=p;parts=track;let r=page();index=r.i;lastTimeDraw=-1;
 closing=index===steps();phase='play';paused=stay;
 nowPos=Math.min(Math.max(0,offset),r.dur);resetClock();
 show('play');updateRail();board.classList.toggle('continuous',before);lastSample='';
 if((openControls&&!level)||stay||keepControls)controls();
 if(level===2)trip.enter(r);
 if(r.video){
  timeUI(r.at+nowPos);openClip(r,nowPos);return
 }
 paint();warmSuccessor(r);
 if(!paused)loopID=requestAnimationFrame(tick)
}
function playVideo(){
 if(sliding||paused)return;
 const v=vid(),t=token;
 if(phase==='play')watchProgress();
 v.play().catch(e=>{
  if(t!==token||v!==vid()||paused||sliding||phase!=='play')return;
  if(e.name==='AbortError'&&!v.paused)return;
  showVideoProblem(e.name==='NotAllowedError')
 })
}
let lastTimeDraw=-1,lastStamp='';
function timeUI(sec){
 const label=stamp(sec);
 if(label!==lastStamp){$('now').textContent=label;lastStamp=label}
 if(!sliding&&Math.abs(sec-lastTimeDraw)<.066&&sec<wholeLength-.02)return;
 lastTimeDraw=sec;
 if(!sliding)slider.value=sec;
 slider.style.setProperty('--played',Math.min(100,sec/wholeLength*100).toFixed(2)+'%')
}
function paint(){
 const r=page();timeUI(r.at+nowPos);
 let which=0;r.words.forEach((w,n)=>{if(nowPos>=w.at)which=n});
 const word=r.words[which];
 if(level===2){trip.draw(r,word);return}
}
function tick(){
 if(paused||sliding)return;
 const r=page(),v=vid();if(!r)return;
 if(phase==='play'){
  if(r.video&&(v.seeking||v.readyState<2&&!v.ended)){loopID=requestAnimationFrame(tick);return}
  nowPos=Math.max(0,Math.min(r.dur,r.video?v.currentTime-r.start:(performance.now()-clockStart)*speed/1000));
  if(level===2&&trip.waitForLine(r))resetClock();
  paint();
  if(nowPos>=r.dur-.014||(r.video&&v.ended)){
   if(level===2){trip.cueEnd(r);return}
  }
 }else if(phase==='ask'||phase==='ok'){
  if(!r.video||r.freeze||r.settle||r.end-r.wait<=.6)return;
  if(v.currentTime>=Math.min(r.end-.1,r.wait+3.7)||v.ended){
   v.currentTime=r.wait+.065;if(v.paused)playVideo()
  }
 }else return;
 loopID=requestAnimationFrame(tick)
}
function toggle(){
 if(phase==='intro'){start(0);return}
 if(phase!=='play'||sliding)return;
 if(paused&&restartMovie){
  delete vid().dataset.key;goTo(part,nowPos,false,true);return
 }
 paused=!paused;updateRail();controls();cancelAnimationFrame(loopID);
 if(level===2)trip.pause(paused);
 if(paused){hideBuffer();vid().pause();exampleAudio.pause()}
 else{
  voice.pause();resetClock();
  const r=page(),current=r.words.filter(w=>w.at<=nowPos).at(-1);
  if(r.video)playVideo();
  loopID=requestAnimationFrame(tick)
 }
}
function atTime(sec,hold=paused){
 if(phase!=='play')return;
 const clamped=Math.max(0,Math.min(wholeLength-.015,sec));let dest=0;
 for(let j=0;j<track.length;j++)if(track[j].at<=clamped)dest=j;
 let target=clamped-track[dest].at;
 const r=track[dest];
 if(level===2&&!r.video&&target<r.dur-.06){
  const w=r.words.filter(w=>w.at<=target).at(-1);
  if(w?.txt)target=w.at
 }
 goTo(dest,target,hold,true)
}
function jump(sec){if(phase==='play')atTime(page().at+nowPos+sec)}
function skip(){
 if(phase!=='play')return;
 if(level===2){trip.skip();return}
}
function scrubStart(){
 if(sliding||phase!=='play')return;
 if(level===2)trip.pause(true);
 hideBuffer();resumeDrag=!paused;sliding=true;vid().pause();exampleAudio.pause();cancelAnimationFrame(loopID);controls()
}
slider.addEventListener('pointerdown',scrubStart);
slider.addEventListener('input',()=>{
 scrubStart();
 timeUI(Number(slider.value))
});
function scrubEnd(){
 if(!sliding)return;
 sliding=false;atTime(Number(slider.value),!resumeDrag)
}
slider.addEventListener('change',scrubEnd);slider.addEventListener('pointercancel',scrubEnd);slider.addEventListener('pointerup',scrubEnd);slider.addEventListener('blur',scrubEnd);slider.addEventListener('lostpointercapture',scrubEnd);
$('stage').addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&phase==='play')controls()});
document.addEventListener('keydown',e=>{
 if(phase!=='play'||$('rail').classList.contains('open')||e.target.matches('input:not([type=range]),textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(e.key==='ArrowRight'?5:-5)}
 if(e.code==='Space'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();toggle()}
},true);

// Quiet mode follows the learner across questions, but each task has its own response.
const isListening=q=>typing&&!!q?.sound&&!q.type;
const isFilling=q=>typing&&(q?.type==='swap'||q?.type==='chat');
function reflectReplay(){
 const next=$('listenNext');
 if(!next)return;
 const playing=!voice.paused&&!voice.ended&&!voice.error;
 panel.classList.toggle('listening',playing);
 next.disabled=playing;
 next.textContent=playing?'播放中…':'继续';
}
for(const event of ['playing','ended','pause','error','emptied'])voice.addEventListener(event,reflectReplay);
function startReplay(){
 if(phase!=='ask'||!isListening(step()))return;
 say(step().sound);
 reflectReplay()
}
function speakButton(){
 return '<button type="button" data-do="listen" class="pronounce" aria-label="播放发音">'+icon('volume')+'</button>'
}
function renderAsk(){trip.panel()}
function grade(val){
 const q=step();
 if(phase!=='ask'||!isFilling(q))return;
 if(!val.trim()){$('typed').focus();return}
 const typed=val.trim().toLowerCase().replace(/\s+/g,' ').replace(/[?.!。！？]+$/,'').trim();
 if(level===2){trip.submit(typed);return}
}
function reward(){
 if(phase!=='ask')return;
 if(level===2){trip.answer(true);return}
}
let playingModel=false;
function recordTools(hint,fail){
 const wave='<span class="soundWave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
 return '<div class="tools">'+hint+'<div class="recordGroup">'+wave+
  '<button type="button" class="mic" aria-label="结束录音" id="mic" data-do="mic">'+icon('stop')+'</button>'+
  wave+'<span class="recStatus" id="recStatus" role="status"></span></div>'+fail+'</div>'
}
function syncRecording(){
 const mic=$('mic');
 rec=!!(mic&&phase==='ask'&&!typing&&!playingModel&&!document.hidden&&!$('rail').classList.contains('open'));
 panel.classList.toggle('rec',rec);
 if(!mic)return;
 mic.disabled=!rec;
 $('recStatus').textContent=rec?'录音中 · 点按结束':playingModel?'示范播放中':'录音已暂停';
}
function stopRec(){
 cancelVoice();rec=false;playingModel=false;
 panel.classList.remove('rec');
 if($('mic')){$('mic').disabled=true;$('recStatus').textContent='录音已暂停'}
}
function finishModel(){
 if(!playingModel)return;
 playingModel=false;syncRecording()
}

function endRec(){
 if(!rec||phase!=='ask'||typing)return;
 reward()
}
let overlayResume=false;
function menu(open){
 if(open){
 if(!document.body.classList.contains('focus')&&innerWidth>799){const el=document.querySelector('.item.current')||$('items');el.scrollIntoView({behavior:'smooth',block:'nearest'});el.focus({preventScroll:true});tip('可在左侧目录切换环节');return}
 if(phase==='ask'){stopRec();voice.pause()}
 overlayResume=phase==='play'&&!paused;if(overlayResume)toggle()
 }
 $('rail').classList.toggle('open',open);$('shade').hidden=!open;
 if(!open&&phase==='ask')syncRecording()
}
function closeMenu(resume=false){
 const restore=$('rail').classList.contains('open')&&overlayResume;
 menu(false);overlayResume=false;if(resume&&restore&&paused)toggle()
}
function change(l){
 if(l!==2){location.assign('../index.html');return}
 closeMenu();
 if(location.hash!=='#v2'){try{history.replaceState(null,'',location.pathname+location.search+'#v2')}catch{}}
 trip.home()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 const a=b.dataset.do,n=Number(b.dataset.i);
 if(a==='toStore'){change(2);return}
 if(level===2&&trip.handle(a,n))return;
 if(a==='toggle')toggle();
 if(a==='surface'){
  if(phase==='intro')start(0);
  else if(phase==='play'){if(paused)toggle();else if(transport.classList.contains('on'))transport.classList.remove('on');else controls()}
 }
 if(a==='back')jump(-5);
 if(a==='forward')jump(5);
 if(a==='begin')start(0);
 if(a==='speed')rateMenu($('speeds').hidden);
 if(a==='rate'){setSpeed(+b.dataset.rate);$('speed').focus({preventScroll:true})}
 if(a==='skip')skip();
 if(a==='menu')menu(true);
 if(a==='close')closeMenu(true);
 if(a==='focus'){closeMenu();document.body.classList.toggle('focus');if(document.body.classList.contains('focus'))tip('按 Esc 退出专注模式')}
 if(a==='level'){change(n);return}
 if(a==='type'&&phase==='ask'&&step()?.type!=='scene'){
  stopRec();voice.pause();reveal=false;typing=!typing;renderAsk()
 }
 if(a==='mic'&&!b.disabled)endRec()
 if(a==='listen'&&phase==='ask'){if(!level)helped=true;if(isListening(step()))startReplay();else say(step().sound)}
 if(a==='listenNext'&&phase==='ask'&&isListening(step()))reward();
 if(a==='leaveFocus'){document.body.classList.remove('focus');closeMenu(true)}
})
document.addEventListener('keydown',e=>{
 if(e.target.matches('input, textarea'))return;
 if(e.key==='Escape'){if($('rail').classList.contains('open'))closeMenu(true);else document.body.classList.remove('focus')}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();if(phase==='ask')endRec();else toggle()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(sliding){resumeDrag=false;scrubEnd()}if(phase==='play'&&!paused)toggle();stopRec();voice.pause()}else if(phase==='ask')syncRecording()})


// Lift the card above the on-screen keyboard on phones using the visual viewport.
function fitAnswerCard(){
 const vp=window.visualViewport;
 const gap=vp?Math.max(0,innerHeight-vp.height-vp.offsetTop):0;
 panel.style.setProperty('--ime',gap+'px');
 panel.style.setProperty('--vheight',(vp?.height||innerHeight)+'px')
}
window.visualViewport?.addEventListener('resize',fitAnswerCard);
window.visualViewport?.addEventListener('scroll',fitAnswerCard);
fitAnswerCard();
function normalAnswer(value){
 return value.toLowerCase().replace(/[?？!！.。]/g,'').replace(/\bos\b/g,'operating system').replace(/\s+/g,' ').trim()
}
