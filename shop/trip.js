'use strict';
const trip=(()=>{
 const stage=$('stage'),screen=$('threeLines');
 const title=document.querySelector('#rail h1'),oldTitle=title.innerHTML;
 const answers=[phone,tablet,system];
 const topics=['手机','平板','操作系统'];
 const cn=topics.map(x=>'这个和我的'+x+'兼容吗？');
 const sounds=['B03','B06','B09'];
 const names=['数据线和手机','充电宝和平板','App 和操作系统'];
 const still=id=>id==='room'?'No_answer.jpg':'trip/'+id+'.webp';
 const models=[1,2,3].map(i=>'trip/'+i+'.mp4');
 const warmSec=[55/24,58/24,72/24];
 const round=answers.map((ans,i)=>({ans,cn:cn[i],sound:sounds[i]}));
 lesson.push([...round.map((x,i)=>({...x,sound:'trip/warm'+(i+1)})),...round.map(x=>({...x,type:'chat'}))]);
 earned.push(new Map());
 const points=()=>earned[2]||(earned[2]=new Map());
 let shot='',line=null,retry='',launch='',during=null;
 const missed=new Set(),looked=new Set();
 const guide=(at,txt,scene)=>({at,txt,scene});
 const clerk=(at,en,txt,scene,audio)=>({at,en,txt,scene,audio});
 const cue=(key,i,dur,words,next,video='')=>({key,i,dur,words,next,video,freeze:true,start:0,wait:dur,end:dur});
 // Each prop is handled automatically before its speaking prompt.
 const scenes={
  hello:cue('hello',0,243/24,[
   guide(0,'','introFilm'),
   guide(.18,'走，带你去门店把这几句话用出来！','introFilm'),
   guide(3.27,'','introFilm'),
   guide(3.80,'不过，去之前，先快速热身一下吧！','introFilm'),
   guide(6.87,'','introFilm'),
   guide(7.28,'来，跟我读这三句话。','introFilm')
  ],'read0','trip/B00.mp4'),
  portal:cue('portal',3,175/24,[
   guide(0,'走，跟我来！','portalFilm'),
   guide(1.20,'','portalFilm')
  ],'arrival','trip/P01.mp4'),
  arrival:cue('arrival',3,9.16,[
   guide(0,'看，这儿有数据线。','storeFilm'),
   guide(2.28,'你来问，我就在旁边。','storeFilm'),
   clerk(4.42,'Hi there! Feel free to take a look.','你好，随便看看！','storeFilm'),
   guide(6.47,'','storeFilm')
  ],'ask','trip/B04.mp4'),
  phoneOK:cue('phoneOK',4,8,[
   clerk(0,'Yes, that’s the right cable for your phone.','可以，这根线正好适配你的手机。','storeFilm'),
   guide(2.58,'拿好这根线，咱们再逛逛！','storeFilm'),
   guide(5.23,'这儿还有充电宝！问问能不能给你的平板用。','storeFilm')
  ],'ask','trip/B05.mp4'),
  tabletOK:cue('tabletOK',5,13.68,[
   clerk(0,'Yes, it can charge your tablet, too.','可以，它也能给你的平板充电。','storeFilm'),
   guide(2.43,'','storeFilm'),
   {...clerk(4.21,'How do we get photos onto the tablet?','那怎么把照片传到平板上呢？','storeFilm'),teacher:true},
   clerk(6.72,'You can send them from your phone with this app.','用这个 App 就能从手机传过去。','storeFilm'),
   guide(9.72,'你用的是安卓 12，问问这个 App 能不能装。','storeFilm'),
   guide(13.33,'','storeFilm')
  ],'ask','trip/B06.mp4'),
  appOK:cue('appOK',5,5.50,[
   clerk(0,'Yes, it works on Android 12 and up.','可以，安卓 12 及以上版本都能用。','storeFilm'),
   guide(2.43,'看，传过来了！','storeFilm'),
   guide(3.87,'三句话你都用上了。','storeFilm')
  ],'done','trip/B07.mp4')
 };
 warmSec.forEach((dur,i)=>scenes['read'+i]=cue('read'+i,i,dur,[{at:0,txt:cn[i],scene:'video'}],'ask',models[i]));
 screen.innerHTML=topics.map((s,i)=>'<div><b>0'+(i+1)+'</b><span>Is this compatible with<br><strong>my '+['phone','tablet','operating system'][i]+'?</strong></span></div>').join('');
 function shell(on){
  if(stage.classList.contains('outing')===on)return;
  stage.classList.toggle('outing',on);document.body.classList.toggle('inTrip',on);
  $('tripTab').setAttribute('aria-selected',on);
  title.innerHTML=on?'逛逛数码店，<br>问清能不能用。':oldTitle;
  if(!on){screen.hidden=true;delete stage.dataset.scene;poster.alt='本课老师'}
 }
 function rail(){
  $('items').innerHTML=Array.from({length:6},(_,i)=>{
   const active=i===index&&phase!=='finish',done=points().has(i);
   let before=i===0?'<h3>热身</h3>':i===3?'<button class="crossTo" data-do="portal">'+icon('pin')+'穿过传送门<span>电子产品店</span></button>':'';
   return before+'<button class="item '+(active?'current ':'')+(done?'done':'')+'" data-do="step" data-i="'+i+'" '+(active?'aria-current="step"':'')+'><span class="num">'+(done?icon('check'):'B'+(i+1))+'</span><span class="name">'+(i<3?topics[i]:names[i-3])+'</span><small>'+(i<3?'整句跟读':'向店员提问')+'</small></button>'
  }).join('');
  $('instructions').textContent='先跟读三句，再和老师一起进店。看着手中的物品或指向的 App，向店员提问。';
  $('voiceHelp').textContent='题板弹出后自动模拟录音。点结束视为答对，也可以模拟答错或切换为打字。';
  $('mediaLabel').textContent='第二关 · 3 句热身 · 3 次实战';
  $('label').textContent='第二关 · 进店实战';
  const percent=100*points().size/6;
  $('meter').firstChild.style.width=percent+'%';$('meter').setAttribute('aria-valuenow',Math.round(percent));
  $('pause').innerHTML=icon(paused?'play':'pause');$('pause').setAttribute('aria-label',paused?'继续播放':'暂停')
 }
 function resetScene(){
  stopLine();shot='';line=null;retry='';
  screen.hidden=true;
  delete stage.dataset.speaker;
  stopEffect()
 }
 function clearTrip(){points().clear();looked.clear();missed.clear()}
 function home(route){
  stop();level=2;index=0;phase='intro';closing=false;clearTrip();show('intro');shell(true);
  launch=route||'hello';
  if(/^[1-6]$/.test(launch)){start(+launch-1,false);return}
  if(launch==='store'||launch==='portal')index=3;
  setShot(launch==='store'?'b4Cover':launch==='portal'?'portalCover':'introCover',-1);
  $('start').innerHTML='<div class="tripLead"><span>'+icon('pin')+(launch==='store'?'电子产品专卖店':'第二关 · 进店实战')+'</span><strong>'+(launch==='store'?'从挑一根数据线开始':'和老师一起逛数码店')+'</strong></div><button class="go" data-do="begin">'+(launch==='store'?'开始门店对话':launch==='portal'?'穿过传送门':'开始热身')+'</button>';
  updateRail();
  if(index===0){warmStill(still('room'));warmMovie(scenes.hello.video)}
  else if(launch==='portal')warmMovie(scenes.portal.video)
  else warm(scenes.portal);
  if(window.speechSynthesis)window.speechSynthesis.getVoices()
 }
 function begin(){
  clearTrip();launch='hello';play('hello')
 }
 function start(i,intro){
  if(intro&&phase==='intro'){
   const route=launch;launch='hello';
   if(route==='portal'||route==='store'){play(route==='portal'?'portal':'arrival');return}
   begin();return
  }
  if(i<=2)play('read'+i);
  else play(['arrival','phoneOK','tabletOK'][i-3])
 }
 function play(key){
  const r=scenes[key];track=[r];r.at=0;wholeLength=r.dur;
  slider.max=r.dur;$('total').textContent=stamp(Math.ceil(r.dur));
  goTo(0,0,false,false)
 }
 function warm(r){
  const k=r.key;
  if(k==='hello')warmMovie(models[0]);
  if(k==='read2'){warmStill(still('portalCover'));warmMovie(scenes.portal.video)}
  if(k==='read0'||k==='read1')warmMovie(models[r.i+1]);
  const next={portal:'arrival',arrival:'phoneOK',phoneOK:'tabletOK',tabletOK:'appOK'}[k];
  if(next)warmMovie(scenes[next].video);
  const pictures={read2:['b4Cover'],portal:['b4Cover'],arrival:['b4End','b5Cover'],phoneOK:['b5End','b6Cover'],tabletOK:['b6End','b7Cover','b7End'],appOK:['b7End']};
  (pictures[k]||[]).forEach(x=>warmStill(still(x)));
 }
 function enter(r){
  if(r.video){
   if(r.key==='hello'||r.key==='portal'||r.words[0].scene==='storeFilm'){
    const cover=r.key==='hello'?'introCover':r.key==='portal'?'portalCover':r.key==='appOK'?'b7Cover':'b'+(r.i+1)+'Cover';
    if(!vid().classList.contains('front'))setShot(cover);
    else stage.style.setProperty('--underlay','url("'+still(cover)+'")')
   }else if(!vid().classList.contains('front'))setShot('room',r.i);
   else stage.style.setProperty('--underlay','url("No_answer.jpg")')
  }
 }
 function setShot(id,i){
  if(shot===id)return;
  shot=id;stage.dataset.scene=id;
  const isVid=id==='video',room=id==='room'||isVid;
  if(!isVid&&id!=='introFilm'&&id!=='portalFilm'&&id!=='storeFilm'){
   const path=still(id);
   stage.style.setProperty('--underlay','url("'+path+'")');
   picture(path);
   poster.alt=({b4Cover:'老师和店员在数据线展台旁',b5Cover:'店员看向你手中的数据线',b6Cover:'向店员展示充电宝',b4End:'你举起手中的数据线向店员提问',b5End:'你举着充电宝，老师在一旁鼓励你',b6End:'你指向手机上的蓝色 App 图标',introCover:'老师走向电子屏',portalCover:'老师邀请你跟他走',welcome:'老师在电子屏前邀请你出发',room:'老师在电子屏旁示范',
    cables:'白色数据线摆在展台上，店员在左边，老师在右边',grasp:'你用左手拿起白色数据线',carry:'你举起手中的数据线向店员提问',
    browse:'左手拿着数据线，跟着老师逛到下一个展台',bankShelf:'老师示意你看看桌上的充电宝，右边是平板',
    grabBank:'左手仍拿着数据线，右手拿起充电宝',bank:'你举着充电宝，老师在一旁鼓励你',
    transfer:'充电宝已放回桌上，店员展示传照片的 App',pointApp:'你用右手指向店员手机上的蓝色 App 图标',
    b7Cover:'店员拿着手机，准备演示如何传照片',b7End:'手机和平板上出现了同一张照片，老师竖起大拇指'})[id];
  }
  screen.hidden=!room;
  if(room)Array.from(screen.children).slice(0,3).forEach((n,j)=>n.classList.toggle('lit',i===j));
 }
 function draw(r,w){
  const canShow=!r.video||vid().classList.contains('front')&&poster.hidden;
  if(!canShow)return;
  if(line!==w){
   line=w;setShot(w.scene,r.video?r.i:-1);
   stage.dataset.speaker=w.en&&!w.teacher?'clerk':w.scene==='storeFilm'?'teacher':r.video?'model':'teacher';
   board.innerHTML=w.txt?'<div class="caption">'+(w.en?'<span class="who">'+(w.teacher?'老师':'店员')+'</span><strong lang="en">'+esc(w.en)+'</strong><span class="trans">'+esc(w.txt)+'</span>':(r.i>=3&&r.key!=='portal'?'<span class="who">老师</span>':'')+esc(w.txt))+'</div>':'';
   if(!r.video&&!paused&&w.txt&&!muted&&nowPos-w.at<.22)talk(w,r);
  }
  if(r.key==='hello'){
   screen.hidden=nowPos<7.73;
   if(!screen.hidden){
    const f=Math.max(0,Math.min(1,(nowPos-7.73)/.53));
    screen.style.setProperty('--inset',(29-8*f)+'%');
    screen.style.setProperty('--screenTop',(27-1.5*f)+'%');
    screen.style.setProperty('--typeSize',(3+f*.4)+'cqw');
    screen.style.setProperty('--lineBlock',(10.45+Math.max(0,Math.min(1,(nowPos-8.17)/.45))*3.6)+'%');
   }
  }
  if(r.key==='portal')stage.style.setProperty('--exitWhite', Math.max(0,Math.min(1,(nowPos-6.86)/.39)));

 }
 function cueEnd(r){
  if(r.next==='ask')askCard(r.i);
  else if(r.next==='done')finish();
  else {
   play(r.next);
   if(r.key==='portal'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('passage').animate([{opacity:1},{opacity:0}],{duration:340,easing:'ease-out'})
  }
 }
 function skip(){
  const r=page();
  if(r.next==='ask')askCard(r.i,r.i>=3);
  else if(r.key==='hello')play('read0');
  else if(r.key==='portal')play('arrival');
  else finish()
 }
 function askCard(i,skipped=false){
  const scene=i<3?'video':'storeFilm';
  const frozen=!skipped&&shot===scene&&vid().classList.contains('front')&&vid().readyState>=2&&!moviePending;
  stop();index=i;phase='ask';closing=false;draft='';
  if(frozen){
   vid().pause();vid().muted=true;setShot(scene,i);
  }else setShot(i<3?'room':['b4End','b5End','b6End'][i-3],i);
  show('ask');updateRail();preloadModel(i);renderPanel();
  if(i===2)warm(scenes.read2)
 }
 function english(i,canHear){
  const end=['my phone?','my tablet?','my operating system?'][i];
  return '<div class="reading spoken"><div class="target long '+(i===2?'largest':'')+'" lang="en">Is this compatible with<br>'+end+'</div>'+(canHear?speakButton():'')+'</div><div class="mean">'+cn[i]+'</div>'
 }
 function renderPanel(){
  const q=step(),i=index%3,correct=phase==='ok',echo=index<3,quiet=echo&&typing;
  const heading=correct?(quiet?'已完成':echo?'跟读完成':'提问成功'):echo?(quiet?'再听一遍':'跟读这个表达'):typing?'用英文提问':'问问店员';
  const mode='<button class="quiet" type="button" data-do="type" role="switch" aria-checked="'+typing+'">现在不方便开口<span class="track" aria-hidden="true"></span></button>';
  let html='<div class="row panelTop"><span class="typeTitle">'+(correct?icon('check'):'')+heading+'</span><span class="spacer"></span>'+(correct?'<div class="coin"><i>◆</i>铜板 +1</div>':mode)+'</div><div id="question">';
  if(echo||reveal||correct)html+=english(i,!correct);
  else html+='<div class="target cn">'+cn[i]+'</div>';
  html+='</div>';
  if(!correct){
   if(retry)html+='<div class="feedback" role="status">'+esc(retry)+'</div>';
   const hint=echo?'':'<button class="assist" data-do="help" aria-expanded="'+reveal+'">'+icon('eye')+(reveal?'收起提示':'看提示')+'</button>';
   const fail='<button class="fail" data-do="simWrong">模拟答错</button>';
   if(quiet)html+='<button class="go" id="listenNext" data-do="listenNext">继续</button>';
   else if(typing)html+='<form id="typeForm"><input id="typed" autocomplete="off" spellcheck="false" lang="en" aria-label="输入英文" placeholder="输入完整问句" enterkeyhint="send"><button class="primary" type="submit">提交</button></form><div class="auxRow">'+hint+fail+'</div>';
   else html+=recordTools(hint,fail);
  }
  panel.className='exercise liveTask'+(correct?' correct':'');
  panel.innerHTML=html;syncRecording();
  if(correct)return;
  if(quiet)startReplay();
  else if(typing){
   const field=$('typed');field.value=draft;
   field.oninput=()=>{draft=field.value;const f=panel.querySelector('.feedback');if(f)f.hidden=true};
   $('typeForm').onsubmit=e=>{e.preventDefault();grade(field.value)};
   field.focus({preventScroll:true})
  }
 }
 function submit(value){
  const s=normalAnswer(value);
  answer([step().ans,step().ans.replace('this','it')].some(x=>normalAnswer(x)===s))
 }
 function answer(ok){
  if(phase!=='ask')return;
  stopRec();
  if(!ok){
   missed.add(index);
   retry=index<3?'再跟老师读一遍，注意把 compatible 和 with 连起来。':
   ['指着这根线，用 my phone 再问一次。','这次换成平板，试着再问一次。','指着蓝色图标，问这个 App 支不支持你的系统。'][index-3];
   if(typing)retry='试试用 Is this compatible with …? 来问。';
   renderPanel();return
  }
  points().set(index,looked.has(index)||missed.has(index)?'help':isListening(step())?'listen':'ok');
  phase='ok';renderPanel();updateRail();
  const next=['read1','read2','portal','phoneOK','tabletOK','appOK'][index];
  function advance(){
   if(phase!=='ok'||level!==2)return;
   if(document.hidden||$('rail').classList.contains('open')){timer=setTimeout(advance,200);return}
   play(next)
  }
  timer=setTimeout(advance,index<3?700:980)
 }
 function finish(){
  stop();phase='finish';closing=true;show('finish');setShot('b7End');updateRail();
  const count=[3,4,5].filter(i=>points().has(i)).length;
  $('finish').innerHTML='<div class="loc">'+icon('check')+'门店实战 · 已完成 '+count+' 次提问</div><h2>照片传到平板了！</h2><div class="review">'+answers.map((q,i)=>'<button data-do="tripReview" data-i="'+i+'">'+icon('volume')+'<span>'+q+'</span></button>').join('')+'</div><button class="go" data-do="againStore">再去一次门店</button><button class="link" data-do="restart">从热身开始</button>'
 }
 function resetStore(){
  for(let i=3;i<=5;i++){points().delete(i);missed.delete(i);looked.delete(i)}
 }
 function handle(a,n){
  switch(a){
   case 'portal':closeMenu();resetStore();play('portal');return true;
   case 'step':closeMenu();if(phase==='finish')clearTrip();start(n,false);return true;
   case 'simWrong':answer(false);return true;
   case 'help':
    if(phase==='ask'&&index>2){stopRec();reveal=!reveal;retry='';looked.add(index);renderPanel()}
    return true;
   case 'againStore':resetStore();
    play('arrival');return true;
   case 'tripReview':say(sounds[n]);return true;
   case 'restart':closeMenu();begin();return true;
   default:return false
  }
 }
 // New dialogue uses local device voices. Keep timed captions and a bundled
 // English track on devices without a matching local speech engine.
 const synth=window.speechSynthesis,backup=new Audio();
 function stopLine(){
  if(during){
   const old=during;during=null;
   if(old.u){old.u.onend=old.u.onerror=null;synth.cancel()}
  }
  backup.onended=backup.onerror=null;backup.pause()
 }
 function talk(w,r){
  stopLine();
  const en=!!w.en,a={w,wall:performance.now(),at:nowPos};during=a;
  const done=()=>{if(during===a)during=null};
  const fallback=()=>{
   if(during!==a)return;
   if(!en||!w.audio){done();return}
   a.u=null;backup.src='trip/'+w.audio+'.mp3';backup.playbackRate=speed;
   backup.onended=backup.onerror=done;
   backup.play().catch(done)
  };
  const candidates=(synth?.getVoices()||[]).filter(v=>v.localService&&(en?/^en[-_](US|GB|AU|CA)/i:/^zh[-_](CN|Hans)/i).test(v.lang));
  if(w.teacher&&candidates.length>1)candidates.reverse();
  const v=candidates.find(v=>/Aaron|Evan|Alex|Daniel|Tom|Nathan|David|Guy|Yunxi|Yunyang|Li-?mu|Reed|Kangkang|男/i.test(v.name))||candidates[0];
  if(!v||!window.SpeechSynthesisUtterance){fallback();return}
  try{
   const u=new SpeechSynthesisUtterance(w.en||w.txt);u.lang=v.lang;u.voice=v;
   u.rate=(en?.98:1.06)*speed;
   u.onend=done;u.onerror=fallback;a.u=u;synth.resume();synth.speak(u)
  }catch{fallback()}
 }
 function waitForLine(r){
  if(!during||during.w!==line||r.video)return false;
  const end=r.words.find(w=>w.at>line.at)?.at??r.dur;
  if(nowPos<end-.02)return false;
  if((performance.now()-during.wall)>1000*(end-during.at)/speed+1900){stopLine();return false}
  nowPos=end-.03;return true
 }
 function pause(yes){
  if(yes){
   if(during){during.pause=performance.now();if(during.u)synth.pause();else backup.pause()}
   if(soundCtx?.state==='running')soundCtx.suspend().catch(()=>{});
  }else{
   if(during){
    if(during.pause)during.wall+=performance.now()-during.pause;
    if(during.u)synth.resume();else {const active=during;backup.play().catch(()=>{if(during===active)during=null})}
   }else if(line?.txt&&!page().video&&nowPos-line.at<.2)talk(line,page());
   if(soundCtx?.state==='suspended')soundCtx.resume().catch(()=>{})
  }
 }
 let soundCtx,playingFx=[];
 function stopEffect(){for(const o of playingFx){try{o.stop()}catch{}}playingFx=[]}
 function effect(kind){
  if(muted)return;
  try{
   if(!soundCtx)soundCtx=new (window.AudioContext||window.webkitAudioContext)();
   if(soundCtx.state==='suspended')soundCtx.resume().catch(()=>{});
   const t=soundCtx.currentTime;
   function tone(at,from,to,dur,volume,type='sine'){
    const o=soundCtx.createOscillator(),g=soundCtx.createGain();
    o.type=type;o.frequency.setValueAtTime(from,t+at);o.frequency.exponentialRampToValueAtTime(to,t+at+dur);
    g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(volume,t+at+.025);g.gain.exponentialRampToValueAtTime(.0001,t+at+dur);
    o.connect(g).connect(soundCtx.destination);o.start(t+at);o.stop(t+at+dur+.02);playingFx.push(o)
   }
   tone(.05,kind==='card'?700:460,185,.09,.035,'triangle')
  }catch{}
 }
 return {shell,rail,home,begin,start,warm,resetScene,enter,draw,cueEnd,skip,handle,panel:renderPanel,submit,answer,waitForLine,pause}
})();
function openLessonLink(){
 const tour=/^#v2(?:-(store|portal|[1-6]))?$/i.exec(location.hash);
 closeMenu();trip.home(tour?.[1]?.toLowerCase())
}
openLessonLink();
window.addEventListener('hashchange',openLessonLink);
