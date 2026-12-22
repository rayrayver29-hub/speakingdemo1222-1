'use strict';
const selector=$('slider'),transport=$('transport'),layer=document.querySelector('.videoLayer'),scene=$('scene');
// Frame positions refer to this one continuous 30 fps cut, without answer time.
const beats=[30.66,40.36,1988/30,2823/30,2923/30,3299/30,4182/30,4340/30,4889/30,5404/30];
const returns=[33.80,40.70,1989/30,2824/30,2924/30,3300/30,4183/30,4341/30,4890/30,5405/30];
const systemStart=3860/30;
const earned=new Set();
const exercise=(i,t)=>[questions[i].name,questions[i].kind,t,i];
const entries=[
 ['项目群的新消息','剧情',0],exercise(0,568/30),exercise(1,33.80),
 ['小林的回复','剧情',40.70],['小林检查手机','剧情',45.80],
 exercise(2,1533/30),['检测结果','剧情',1998/30],
 exercise(3,2288/30),exercise(4,2829/30),
 exercise(5,3065/30),['检查平板型号','剧情',3306/30],['系统太老了？','剧情',3514/30],
 exercise(6,systemStart),exercise(7,4183/30),
 ['好几年没更新了','剧情',4341/30],exercise(8,4663/30),exercise(9,4890/30),
 ['上周末的加班','剧情',5405/30],['抽屉里的秘密','剧情',5748/30]
];
const filmDuration=6003/30;
selector.max=filmDuration;
const skip=$('skip'),still=$('still');
let pending=null,mouseOutside=false,touchMode=false,loadedBlob='',seekTimer=0;
const position=()=>hold?+selector.value:pending?.time??v.currentTime;
const wantsPlay=()=>pending?.resume??!v.paused;
const questionAt=t=>returns.filter(end=>t>=end-.001).length;
const sectionStill=(src='')=>{
 if(src&&still.getAttribute('src')!==src)still.src=src;
 still.hidden=!src
};
const sounds=Object.fromEntries(['tap','ready','right'].map(k=>[k,new Audio(k+'.mp3')]));
let hold=false,autoResume=false,speed=1,animation=0,autoHide=0,toast=0,delay=0,soundDelay=0,voiceToken=0,stuck=0;
let rewardLeft=0,rewardEnd=0,chimePending=false,replayPending=false;
const suspended=()=>document.hidden||rail.classList.contains('open');
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=(x,a,b)=>{const z=clamp((x-a)/(b-a));return z*z*(3-2*z)};
const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function tip(s){$('tip').textContent=s;$('tip').hidden=false;clearTimeout(toast);toast=setTimeout(()=>$('tip').hidden=true,2100)}
function hit(which){const a=sounds[which];a.currentTime=0;a.play().catch(()=>{})}
function cancelVoice(){voiceToken++;voice.onended=voice.onerror=null;voice.pause();playingModel=false}
function pendingReplayButton(){
 const next=$('listenNext');
 if(!next||!replayPending)return;
 next.disabled=suspended();next.textContent=next.disabled?'示范已暂停':'播放示范'
}
voice.addEventListener('pause',pendingReplayButton);
function say(which=index){
 if(phase!=='finish'&&phase!=='ask')return;
 const q=questions[which];
 if(!q?.sound)return;
 if(suspended()){replayPending=true;return}
 replayPending=false;
 cancelVoice();const id=voiceToken;
 const file=q.sound+'.mp3';
 if(voice.getAttribute('src')!==file)voice.src=file;
 voice.currentTime=0;playingModel=true;syncRecording();
 const done=()=>{if(id!==voiceToken)return;finishModel();reflectReplay()};
 voice.onended=done;voice.onerror=done;voice.play().catch(e=>{
  if(id!==voiceToken)return;
  done();
  if(typing&&e.name==='NotAllowedError'){replayPending=true;pendingReplayButton()}
  tip('请再点一次播放示范')
 });
 reflectReplay()
}
function fit(){scene.style.width=Math.min(layer.clientWidth,layer.clientHeight*9/16)+'px'}
new ResizeObserver(fit).observe(layer);fit();
function rowFor(t){return entries.findLastIndex(row=>t>=row[2]-.001)}
let currentRow=-2;
function updateRail(t,force=false){
 const nextRow=phase==='finish'?-1:phase==='ask'||phase==='ok'?entries.findIndex(row=>row[3]===index):rowFor(t);
 if(!force&&currentRow===nextRow)return;currentRow=nextRow;
 $('items').innerHTML=entries.map(([name,kind,time],i)=>{
  const selected=i===currentRow,done=earned.has(entries[i][3]);
  return '<button class="item '+(selected?'current ':'')+(done?'done':'')+'" data-do="step" data-i="'+i+'" '+(selected?'aria-current="step"':'')+'><span class="num">'+(done?icon('check'):String(i+1).padStart(2,'0'))+'</span><span class="name">'+name+'</span><small>'+kind+'</small></button>'
 }).join('');
 const row=$('items').querySelector('[aria-current]');
 if(row&&row.offsetWidth&&(matchMedia('(min-width:800px)').matches||rail.classList.contains('open'))){
  const box=row.getBoundingClientRect(),bounds=rail.getBoundingClientRect();
  if(box.bottom>bounds.bottom-8)rail.scrollTop+=box.bottom-bounds.bottom+24;
  else if(box.top<bounds.top)rail.scrollTop=Math.max(0,rail.scrollTop+box.top-bounds.top-24)
 }
 $('result').textContent=earned.size+' / '+questions.length;
 $('meter').firstChild.style.width=earned.size*100/questions.length+'%';$('meter').setAttribute('aria-valuenow',earned.size*100/questions.length)
}
function mode(p){
 phase=p;stage.dataset.state=p;
 $('start').hidden=p!=='intro';$('finish').hidden=p!=='finish';
 panel.hidden=p!=='ask'&&p!=='ok';$('lesson').hidden=transport.hidden=p!=='play';
 if(p!=='play'){hideControls();rateMenu(false);$('bufferState').hidden=true}
 updateRail(v.currentTime,true)
}
function rateMenu(on){$('speeds').hidden=!on;$('speed').setAttribute('aria-expanded',String(on))}
function controlIcon(){
 const active=wantsPlay();
 $('pause').innerHTML=icon(active?'pause':'play');
 $('pause').setAttribute('aria-label',active?'暂停':'继续播放')
}
function hideControls(){clearTimeout(autoHide);transport.classList.remove('on')}
function controls(){
 if(phase!=='play'||hold||mouseOutside||suspended())return;
 clearTimeout(autoHide);transport.classList.add('on');controlIcon();
 if(wantsPlay())autoHide=setTimeout(hideControls,2150)
}
function pointerHere(e){
 touchMode=e.pointerType==='touch';mouseOutside=false;
 if(!touchMode&&phase==='play'&&!hold)controls()
}
stage.addEventListener('pointerenter',pointerHere);
stage.addEventListener('pointermove',pointerHere);
stage.addEventListener('pointerdown',e=>{touchMode=e.pointerType==='touch';mouseOutside=false});
stage.addEventListener('pointerleave',e=>{
 if(e.pointerType==='touch')return;
 mouseOutside=true;hideControls();rateMenu(false)
});
window.addEventListener('blur',hideControls);
function phoneFrame(t){
 const os=t>=4183/30&&t<4341/30;
 const on=os||(t>=33.80&&t<40.7);
 const at=os?t-systemStart:t;
 const z=os?ease(at,10.77,11.49):ease(t,33.80,35.61);
 const full=os?ease(at,15.06,15.94):ease(t,39.31,40.20);
 v.style.transform=on?'translateY('+((201.25*z+315*full)/4.8)+'%) scale('+(1-.254717*z)+')':'none';
 v.classList.toggle('moving',on);
 const start=os?11.39:35.75;
 const pop=at>=start&&on;
 $('pop').toggleAttribute('hidden',!pop);
 if(!pop)return;
 $('devices').style.display=os?'none':'';
 $('osDevices').style.display=os?'':'none';
 const a=1-clamp((at-start)/.35),b=1-2.3*a*a*a+1.3*a*a;
 const x=45*(1-full),y=-18+(os?36:31)*full;
 $(os?'osDevices':'devices').setAttribute('transform','translate(135 186) scale('+b+') translate('+(x-135)+' '+(y-186)+') scale('+(.65+.35*full)+')')
}
// Position the existing storyboard thought cloud opposite the raised thumb.
// Drive all its motion from the movie time so pause and seeking stay exact.
const drops=$$('#tiny .drop');
function thoughtFrame(t){
 const shown=t>1.30&&t<3.32;
 $('thought').toggleAttribute('hidden',!shown);
 if(!shown)return;
 const a=1-clamp((t-1.30)/.30);
 const scale=.62*(1-2.3*a*a*a+1.3*a*a)*(1-ease(t,2.96,3.32));
 $('cloud').setAttribute('transform','translate(148 291) scale('+scale+') translate(-83 -8)');
 $('tiny').setAttribute('transform','translate('+1.25*Math.sin(34*t)+' '+Math.sin(31*t)+')');
 drops.forEach((dot,k)=>{
  const u=((t-1.30)/.56+Math.floor(k/2)/3)%1;
  dot.setAttribute('cx',(k%2?1:-1)*(10+12*u));
  dot.setAttribute('cy',-22+52*u*u);
  dot.setAttribute('opacity',Math.sin(u*Math.PI))
 })
}
const spokenCues=[
 [1533/30,[
  [.46,2.16,'想说「和什么兼容」'],[3.10,4.09,'后面要加'],
  [7.76,8.35,'就是'],[11.36,12.56,'跟我连起来说']
 ]],
 [1998/30,[[.95,1.54,'兼容。']]],
 [2047/30,[[1.03,1.65,'Nice!']]],
 [2148/30,[[.52,1.56,'你那台 iPad 呢？'],[1.80,2.72,'我也帮你看一下。']]],
 [2288/30,[
  [.52,1.88,'小林说的 iPad'],[1.93,3.39,'专指苹果的平板'],
  [3.92,6.39,'但如果你想泛指所有品牌的平板'],[6.66,8.27,'就要用 tablet 这个词'],
  [8.97,10.69,'想记住这个词很简单'],[16.37,17.02,'跟我读']
 ]],
 [2829/30,[[.53,1.75,'桌子上两个设备'],[2.10,3.05,'哪个是 tablet？']]],
 [3065/30,[
  [.50,2.10,'刚才「和我的手机兼容」'],[2.39,3.12,'咱们说的是'],
  [5.11,6.67,'换成「和我的平板兼容」'],[6.91,7.68,'你会怎么说？']
 ]],
 [3514/30,[
  [.68,1.94,'这个型号我刚查了'],[2.35,2.90,'也兼容。']
 ]],
 [3539/30,[
  [6.00,7.63,'看起来你这平板很老了啊。'],[8.12,9.08,'操作系统太老'],[9.20,10.05,'也可能装不上。']
 ]],
 [systemStart,[
  [.53,1.55,'你用的 iOS'],[1.67,2.36,'或者安卓'],[2.58,3.57,'就是操作系统'],
  [3.78,4.28,'英文叫'],[6.53,7.63,'就是「操作」的意思。'],[8.13,8.98,'来，跟我读。'],
  [11.32,12.22,'这两部手机'],[12.37,13.40,'哪一部显示的是'],
  [13.43,14.95,'operating system 的信息？'],[15.12,15.94,'点给我看。']
 ]],
 [4452/30,[
  [.50,1.80,'我这平板的操作系统'],[1.90,3.07,'都好几年没更新了。'],
  [3.45,4.46,'也不知道这个软件'],[4.55,5.93,'和我的操作系统兼不兼容。']
 ]],
 [4663/30,[
  [.59,2.13,'「和我的平板兼容」是'],[4.41,6.27,'那「和我的操作系统兼容」'],[6.30,7.34,'用英语怎么说？'],
  [8.08,9.63,'把刚刚学到的表达'],[9.63,10.85,'变成完整句子试试。'],
  [11.24,12.03,'如果想问'],[12.03,14.15,'这个跟我的操作系统兼容吗？'],[20.08,21.34,'来，跟我一起问。']
 ]],
 [5405/30,[[2.60,3.85,'你要是上周五问我，'],[3.98,4.82,'还真不兼容。'],[5.81,6.41,'不过，'],[6.42,7.94,'我上周末加了两天班，']]],
 [5646/30,[[.10,1.46,'现在兼容了！']]],
 [5878/30,[[.50,1.38,'其实……'],[2.25,3.66,'这才是我的手机。']]]
].flatMap(([offset,rows])=>rows.map(([a,b,text])=>[offset+a,offset+b,text]));
const expressions=[
 [1533/30+2.59,1638/30,'<strong>compatible</strong>'],
 [1785/30,1988/30,'compatible <b>with</b> my phone'],
 [2288/30+1.93,2288/30+3.45,'<strong>iPad</strong> <span>苹果平板</span>'],
 [2288/30+7.15,2614/30,'<strong>tablet</strong> <span>平板电脑</span>'],
 [2777/30,2823/30,'<strong>tablet</strong> <span>平板电脑</span>'],
 [3065/30+3.15,beats[5],'compatible <b>with</b> my phone'],
 [systemStart+0.88,systemStart+1.67,'<strong>iOS</strong>'],
 [systemStart+1.67,systemStart+2.53,'<strong>iOS</strong> <span>／ 安卓</span>'],
 [systemStart+2.58,systemStart+4.30,'<span>操作系统</span>'],
 [systemStart+4.30,4023/30,'<strong>operating system</strong> <span>操作系统</span>'],
 [4103/30,4182/30,'<strong>operating system</strong> <span>操作系统</span>'],
 [4663/30+2.13,beats[8],'compatible <b>with</b> my tablet'],
 [5263/30,beats[9],'<b>Is this</b> compatible with<br>my operating system<b>?</b>']
];
let lastExpression='';
function lessonOverlay(t,teaching){
 thoughtFrame(teaching?t-2047/30:-1);
 const note=teaching&&expressions.find(([a,b])=>t>=a&&t<b)?.[2]||'';
 if(note!==lastExpression){
  lastExpression=note;
  $('expression').innerHTML=note?'<div class="inkNote'+(note.includes('<br>')?' fullQuestion':'')+'">'+note+'</div>':'';
  $('expression').hidden=!note
 }
 return teaching?spokenCues.find(([a,b])=>t>=a&&t<b)?.[2]||'':''
}

let lastCaption='';
function draw(t){
 const frame=Math.floor(t*30+.001);
 const blue=(frame>=568&&frame<1221)||(frame>=1533&&frame<1998)||(frame>=2288&&frame<2829)||(frame>=3065&&frame<3306)||(frame>=3860&&frame<4341)||(frame>=4663&&frame<5405);
 layer.classList.toggle('blue',blue);
 const teaching=phase==='play';
 const note=teaching&&((t>=19.11&&frame<679)||(frame>=830&&t<30.66));
 $('note').hidden=!note;$('vocab').hidden=t<21.01;
 phoneFrame(t);
 let cap=lessonOverlay(t,teaching);
 if(teaching){
  if(t>=19.57&&t<21.01)cap='用英语说就是';
  if(t>=22.19&&t<679/30)cap='听';
  if(t>=27.83&&t<29.72)cap='来，跟我读';
  if(t>=34.45&&t<35.63)cap='再确认一下';
  if(t>=36.05&&t<37.42)cap='这两个手机';
  if(t>=37.54&&t<39.26)cap='哪个跟这个数据线是';
  if(t>=39.26&&t<40.32)cap='compatible 的？';
  if(t>=46.18&&t<47.35)cap='我先看看这个软件';
  if(t>=47.35&&t<49.62)cap='跟你的手机兼不兼容';
 }
 if(cap!==lastCaption){$('board').innerHTML=cap?'<div class="caption">'+cap+'</div>':'';lastCaption=cap}
 if(!hold)selector.value=t;
 selector.setAttribute('aria-valuetext',stamp(t)+' / '+stamp(filmDuration));
 selector.style.setProperty('--played',100*t/filmDuration+'%');$('now').textContent=stamp(t);
 updateRail(t)
}
function stopAll(){
 clearTimeout(delay);clearTimeout(soundDelay);clearTimeout(stuck);cancelAnimationFrame(animation);
 clearTimeout(seekTimer);pending=null;sectionStill();hideControls();
 delay=0;rewardLeft=0;chimePending=false;replayPending=false;
 stopRec();v.pause();touches8.clear();hold=false;
 $('bufferState').hidden=true;$('tip').hidden=true;panel.replaceChildren();panel.className='';
 for(const a of Object.values(sounds))a.pause()
}
// Keep the film paused throughout the question and its feedback. Audio cues
// use separate players; only playFrom() advances the film after the card closes.
function ask(which){
 stopAll();index=which;
 sectionStill(step().hold);
 mode('ask');draw(beats[index]);renderAsk();
 if((step().sound||step().type==='swap')&&!typing)hit('ready')
}
function reward(){
 if(phase!=='ask'||suspended())return;
 stopRec();chimePending=step().type==='scene';hit(chimePending?'tap':'right');
 earned.add(index);mode('ok');renderAsk(step().ok||'');
 rewardLeft=chimePending?1000:index===8?1900:930;
 continueReward()
}
function continueReward(){
 if(phase!=='ok'||suspended()||delay)return;
 rewardEnd=performance.now()+rewardLeft;
 if(chimePending)soundDelay=setTimeout(()=>{
  if(phase!=='ok'||suspended())return;
  chimePending=false;hit('right')
 },Math.max(0,rewardLeft-(1000-110)));
 delay=setTimeout(()=>{
  delay=0;rewardLeft=0;
  if(phase==='ok'&&!suspended())playFrom(returns[index])
 },rewardLeft)
}
function suspendInteraction(){
 v.pause();cancelAnimationFrame(animation);
 if(phase==='ask'){
  if(playingModel&&!voice.ended)replayPending=true;
  stopRec();pendingReplayButton()
 }
 if(phase==='ok'&&delay){
  rewardLeft=Math.max(0,rewardEnd-performance.now());
  clearTimeout(delay);delay=0;clearTimeout(soundDelay)
 }
 for(const a of Object.values(sounds))a.pause()
}
function restoreInteraction(){
 if(suspended())return;
 if(phase==='ask'){
  if(replayPending)say();else syncRecording();
 }else if(phase==='ok')continueReward()
}
function finish(){
 stopAll();mode('finish');draw(filmDuration);
 $('finish').querySelector('.loc').innerHTML=icon('check')+'第一关 · 已完成 '+earned.size+' / '+questions.length;
}
function check(t){
 if(phase!=='play'||hold||pending||v.seeking||suspended())return;
 if(index<beats.length&&t>=beats[index]-.002){ask(index);return}
 draw(t)
}
function tick(){
 cancelAnimationFrame(animation);
 if(phase!=='play'||v.paused||hold||pending)return;
 check(v.currentTime);
 if(phase==='play')animation=requestAnimationFrame(tick)
}
// All three files are byte ranges of one MP4. Use a single video timeline.
const filmParts=[9000000,9000000,7987595];
let preparingFilm=false;
async function readPart(size,i){
 const path='office.part'+(i+1)+'.bin?v=14';
 for(let attempt=0;attempt<3;attempt++){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),75000);
  try{
   const response=await fetch(path,{signal:controller.signal,cache:attempt?'reload':'default'});
   if(!response.ok)throw Error(String(response.status));
   const part=await response.blob();
   if(part.size!==size)throw Error('Incomplete media');
   return part
  }catch(e){
   if(attempt===2)throw e;
   await new Promise(ok=>setTimeout(ok,400*(attempt+1)))
  }finally{clearTimeout(timeout)}
 }
}
async function prepareFilm(){
 if(preparingFilm||loadedBlob)return;
 preparingFilm=true;
 try{
  const bytes=new Blob(await Promise.all(filmParts.map(readPart)),{type:'video/mp4'});
  if(await bytes.slice(4,8).text()!=='ftyp')throw Error('Invalid media');
  loadedBlob=URL.createObjectURL(bytes);
  v.src=loadedBlob
 }catch{err()}finally{preparingFilm=false}
}
window.addEventListener('pagehide',e=>{
 if(!e.persisted&&loadedBlob)URL.revokeObjectURL(loadedBlob)
});
function play(){
 if(phase!=='play'||hold||suspended())return;
 if(pending){pending.resume=true;controlIcon();return}
 v.playbackRate=speed;
 v.play().then(()=>{
  if(phase!=='play'||pending)return;
  controlIcon();if(transport.classList.contains('on'))controls();tick()
 }).catch(e=>{
  if(phase==='play'&&!pending&&e.name!=='AbortError'){controls();tip('轻点画面继续播放')}
 })
}
// Only the most recent request may start playback. Discard stale seek events
// after dragging, choosing a chapter or opening a question.
function settle(){
 if(!pending||phase!=='play'||hold||v.seeking||v.readyState<1)return;
 const dest=pending;
 if(Math.abs(v.currentTime-dest.time)>.02){
  if(dest.attempts++>=3){
   clearTimeout(seekTimer);$('bufferState').hidden=true;
   dest.resume=false;controlIcon();tip('定位未完成，轻点画面重试');return
  }
  clearTimeout(seekTimer);
  seekTimer=setTimeout(settle,450);
  v.currentTime=dest.time;
  return
 }
 if(v.readyState<2)return;
 clearTimeout(seekTimer);clearTimeout(stuck);pending=null;
 $('bufferState').hidden=true;sectionStill();draw(dest.time);
 if(dest.resume&&!suspended())play();
 else {controlIcon();controls()}
}
function playFrom(t,stay=false){
 t=Math.max(0,Math.min(filmDuration-.01,t));
 const which=questionAt(t);
 if(which<beats.length&&t>=beats[which]){ask(which);return}
 stopAll();index=which;
 pending={time:t,resume:!stay,attempts:0};
 mode('play');rateMenu(false);
 skip.textContent=index<beats.length?'跳过':'结束';
 skip.title=index<beats.length?'直接进入第'+(index+1)+'题':'结束本段';
 if(which>0&&t===returns[which-1])sectionStill(questions[which-1].hold);
 if(t===returns[1])sectionStill('back.jpg?v=5');
 if(t===returns[7])sectionStill('system-back.jpg');
 draw(t);controlIcon();
 stuck=setTimeout(()=>{if(pending&&phase==='play')$('bufferState').hidden=false},340);
 if(!loadedBlob)prepareFilm();else if(v.error)v.load();
 settle()
}
function toggle(){
 if(phase!=='play'||hold)return;
 if(!loadedBlob&&!preparingFilm){
  if(pending)pending.resume=true;
  else pending={time:Math.max(0,+selector.value||0),resume:true,attempts:0};
  $('bufferState').hidden=false;prepareFilm();controlIcon();controls();return
 }
 if(pending){
  pending.resume=!pending.resume;
  if(pending.resume){pending.attempts=0;if(!loadedBlob)prepareFilm();else if(v.error)v.load();settle()}
 }else if(v.paused)play();else v.pause();
 controls()
}
function menu(open,restore=true){
 if(open===rail.classList.contains('open'))return;
 rail.classList.toggle('open',open);$('shade').hidden=!open;
 if(open){
  autoResume=phase==='play'&&wantsPlay();
  requestAnimationFrame(()=>{if(rail.classList.contains('open'))updateRail(position(),true)});
  suspendInteraction()
 }else{
  if(restore)restoreInteraction();
  if(restore&&autoResume&&phase==='play')play();
  autoResume=false
 }
}
function restart(){earned.clear();menu(false,false);playFrom(0)}
function jump(seconds){
 if(phase==='play'&&!hold){playFrom(position()+seconds,!wantsPlay());controls()}
}
function next(){
 if(phase!=='play')return;
 const which=questionAt(position());
 if(which<beats.length)ask(which);
 else finish()
}
function reply(n){
 if(step().type!=='scene'||phase!=='ask')return;
 if(n!==step().key){touches8.render(step().scene,false,step().tip,n);return}
 reward();
}
function checkSwap(){
 const field=$('swapInput'),q=step();
 if(!field||phase!=='ask'||suspended()||!isFilling(q))return;
 const answer=field.value.normalize('NFKC').toLowerCase().trim().replace(/[.?!,。]+$/u,'').trim().replace(/\s+/g,' ');
 if(answer===missingWords(q)||answer===q.ans){reward();return}
 const msg=$('retryMessage');
 msg.textContent=answer?q.retry:'请填入缺失的英文。';
 msg.hidden=false;field.setAttribute('aria-invalid','true');field.focus()
}
document.addEventListener('input',e=>{
 if(e.target.id==='swapInput'){
  e.target.removeAttribute('aria-invalid');
  if($('retryMessage'))$('retryMessage').hidden=true
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')||
  (phase==='play'&&stage.contains(e.target)&&!e.target.closest('input,button,#speeds')?$('tap'):null);
 if(!b||b.disabled)return;
 const a=b.dataset.do,n=Number(b.dataset.i);
 if(a==='surface'){
  if(phase==='intro')playFrom(0);
  else if(phase==='play'){rateMenu(false);toggle()}
 }
 if(a==='begin')playFrom(0);
 if(a==='store'){stopAll();location.assign('shop/index.html#v2')}
 if(a==='restart')restart();
 if(a==='menu')menu(true);
 if(a==='close')menu(false);
 if(a==='focus'||a==='leaveFocus'){
  document.body.classList.toggle('focus',a==='focus');menu(false);
  if(a==='focus')tip('按 Esc 退出专注模式')
 }
 if(a==='step'){menu(false,false);playFrom(entries[n][2])}
 if(a==='toggle')toggle();
 if(a==='back')jump(-5);
 if(a==='forward')jump(5);
 if(a==='skip')next();
 if(a==='speed')rateMenu($('speeds').hidden);
 if(a==='rate'){
  speed=Number(b.dataset.rate);v.playbackRate=speed;rateMenu(false);$('speed').textContent=speed+'x';
  $('speed').setAttribute('aria-label','播放倍速 '+speed+'x');
  $$('[data-do=rate]').forEach(x=>x.setAttribute('aria-pressed',String(b===x)))
 }
 if(a==='type'&&phase==='ask'&&(step().sound||step().type==='swap')&&!suspended()){
  stopRec();replayPending=false;typing=!typing;renderAsk();
  if(isFilling(step()))$('swapInput').focus({preventScroll:true});
  else if(step().type==='swap')hit('ready')
 }
 if(a==='answerHint'&&phase==='ask'&&step().type==='swap'&&!suspended()){
  const answer=$('swapAnswer'),open=answer.hidden;
  answer.hidden=!open;
  if(!isFilling(step()))$('swapGap').hidden=open;
  b.setAttribute('aria-expanded',String(open));
  b.querySelector('span').textContent=open?'收起提示':'看提示'
 }
 if(a==='checkSwap')checkSwap();
 if(a==='mic'&&phase==='ask'&&rec)reward();
 if(a==='listenNext'&&phase==='ask'&&typing&&!playingModel){if(replayPending)say();else reward()}
 if(a==='review')say(n);
 if(a==='listen')say();
 if(a==='choose')reply(n);
 if(a==='simWrong'&&phase==='ask'){
  stopRec();const msg=$('retryMessage');msg.hidden=false;
  msg.textContent=step().retry;msg.getAnimations?.().forEach(anim=>anim.currentTime=0);syncRecording()
 }
});
let stayPaused=false,dragId=null;
function beginScrub(){
 if(phase!=='play'||hold)return;
 stayPaused=!wantsPlay();hold=true;
 pending=null;clearTimeout(seekTimer);clearTimeout(stuck);cancelAnimationFrame(animation);
 $('bufferState').hidden=true;v.pause();hideControls();rateMenu(false);sectionStill()
}
function previewScrub(t){
 if(!hold)return;
 selector.value=t;t=+selector.value;
 if(v.readyState>=1&&Math.abs(v.currentTime-t)>.005)v.currentTime=t;
 draw(t)
}
function scrubPoint(e){
 const rect=selector.getBoundingClientRect();
 return filmDuration*clamp((e.clientX-rect.left-7)/Math.max(1,rect.width-14))
}
function endScrub(){
 dragId=null;
 if(!hold)return;
 const t=+selector.value;hold=false;playFrom(t,stayPaused)
}
selector.addEventListener('pointerdown',e=>{
 if(phase!=='play'||e.button!==0||!e.isPrimary)return;
 e.preventDefault();beginScrub();dragId=e.pointerId;
 selector.setPointerCapture(dragId);previewScrub(scrubPoint(e))
});
selector.addEventListener('pointermove',e=>{
 if(hold&&e.pointerId===dragId)previewScrub(scrubPoint(e))
});
selector.addEventListener('pointerup',e=>{
 if(e.pointerId!==dragId)return;
 previewScrub(scrubPoint(e));endScrub()
});
for(const name of ['pointercancel','lostpointercapture'])selector.addEventListener(name,e=>{
 if(dragId===e.pointerId)endScrub()
});
selector.addEventListener('input',()=>{
 if(dragId!==null)return;
 beginScrub();previewScrub(+selector.value)
});
selector.addEventListener('change',()=>{if(dragId===null)endScrub()});
selector.addEventListener('blur',endScrub);
selector.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();jump(e.key==='ArrowRight'?5:-5)
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(rail.classList.contains('open'))menu(false);else document.body.classList.remove('focus');rateMenu(false)}
 if(e.target.id==='swapInput'&&e.key==='Enter'&&!e.isComposing&&!e.repeat){e.preventDefault();checkSwap();return}
 if(e.target.tagName==='INPUT'||rail.classList.contains('open'))return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat){
  e.preventDefault();if(phase==='play')toggle();else if(phase==='ask'&&rec)reward();else if(phase==='intro')playFrom(0)
 }
 if(e.key==='ArrowLeft')jump(-5);
 if(e.key==='ArrowRight')jump(5)
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  suspendInteraction();if(phase==='play')controls()
 }else restoreInteraction()
});
v.addEventListener('timeupdate',()=>check(v.currentTime));
for(const name of ['loadedmetadata','loadeddata','canplay','seeked','progress'])v.addEventListener(name,()=>{
 if(pending&&(name!=='progress'||!pending.attempts))settle();
});
v.addEventListener('waiting',()=>{
 clearTimeout(stuck);stuck=setTimeout(()=>{if(phase==='play'&&!hold&&v.readyState<3)$('bufferState').hidden=false},420)
});
for(const ev of ['canplay','playing','pause','seeked'])v.addEventListener(ev,()=>{
 clearTimeout(stuck);$('bufferState').hidden=true;controlIcon()
});
function guardPlayback(){
 if(phase==='play'&&!hold&&!pending&&!suspended())return true;
 v.pause();return false
}
v.addEventListener('play',guardPlayback);
v.addEventListener('playing',()=>{if(guardPlayback())tick()});
v.addEventListener('ended',()=>{if(phase==='play'&&!hold&&!pending&&v.ended)finish()});
function err(){
 if(loadedBlob&&v.src===loadedBlob){
  URL.revokeObjectURL(loadedBlob);loadedBlob='';
  if(pending)pending.attempts=0;
  v.removeAttribute('src');v.load()
 }
 if(pending)pending.resume=false;
 $('bufferState').hidden=true;tip('视频未能载入，点播放重试');if(phase==='play')controls()
}
v.addEventListener('error',err);
mode('intro');draw(0);controlIcon();if(!location.hash.startsWith('#v2'))prepareFilm()
