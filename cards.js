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

const panel=$('panel'),voice=new Audio('compatible.mp3'),v=$('movie'),stage=$('stage'),rail=$('rail');
const level=0,questions=[
 {name:'compatible',kind:'跟读单词',ans:'compatible',cn:'兼容的 · 能一起用的',sound:'compatible',hold:'word-hold.jpg',retry:'再试一次，重读第二个音节 PAT。'},
 {name:'哪部手机能充电？',kind:'点选实物',type:'scene',scene:'A03',key:0,ok:'左边的手机正在充电，和这根线兼容。',tip:'再看一眼，哪部手机正在充电？'},
 {name:'compatible with my phone',kind:'跟读短语',ans:'compatible with my phone',cn:'和我的手机兼容',sound:'phone',hold:'phrase-hold.jpg',retry:'再试一次，记得在 compatible 后面加 with。'},
 {name:'tablet',kind:'跟读单词',ans:'tablet',cn:'平板电脑',sound:'tablet',hold:'tablet-hold.jpg',retry:'再试一次，重读第一个音节 tab。'},
 {name:'哪个是 tablet？',kind:'点选实物',type:'scene',scene:'A07',key:1,hold:'desk-hold.jpg',ok:'右边是平板电脑，tablet。',tip:'左边是手机。再找找平板电脑。'},
 {name:'和我的平板兼容',kind:'口头翻译',type:'swap',ans:'compatible with my tablet',missing:'my tablet',cn:'和我的平板兼容',hold:'swap-hold.jpg',retry:'再试一次，想想「我的平板」怎么说。'},
 {name:'operating system',kind:'跟读短语',ans:'operating system',cn:'操作系统',sound:'system',hold:'system-hold.jpg',retry:'再试一次，把 operating 和 system 连起来读。'},
 {name:'哪部手机显示了系统信息？',kind:'点选实物',type:'scene',scene:'A10',key:0,ok:'Android 12 是左边这部手机的操作系统版本。',tip:'右边显示的是风景照。找找哪部手机标出了系统版本。'},
 {name:'和我的操作系统兼容',kind:'口头翻译',type:'swap',ans:'compatible with my operating system',missing:'operating system',cn:'和我的操作系统兼容',hold:'os-phrase-hold.jpg',sound:'system-phrase',retry:'再试一次，想想「操作系统」怎么说。'},
 {name:'Is this compatible with my operating system?',kind:'跟读问句',ans:'Is this compatible with my operating system?',cn:'这个跟我的操作系统兼容吗？',sound:'system-question',hold:'os-question-hold.jpg',retry:'再试一次，用 Is this 开头，问完整句。'}
];
let phase='intro',index=0,typing=false,playingModel=false,rec=false;
const step=()=>questions[index];
function speakButton(){
 return '<button type="button" data-do="listen" class="pronounce" aria-label="播放发音">'+icon('volume')+'</button>'
}
function questionHtml(q,good){
 if(q.type==='swap'){
  const missing=missingWords(q),start=esc(q.ans.slice(0,-missing.length));
  const gap=isFilling(q)
    ?'<input id="swapInput" type="text" lang="en" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="填写缺失的英文" aria-describedby="retryMessage" placeholder="在此填写">'
    :'<span class="blank" aria-hidden="true"></span>';
  const prompt=good?'':'<div id="swapGap" class="target swapPhrase" lang="en">'+start+gap+'</div>';
  const answer='<div id="swapAnswer" class="target swapPhrase" lang="en" aria-live="polite"'+(good?'':' hidden')+'>'+start+'<em>'+esc(missing)+'</em></div>';
  const meaning='<div class="mean">'+esc(q.cn)+'</div>';
  return prompt+answer+meaning
 }
 return '<div class="reading spoken"><div class="target'+(q.sound==='phone'?' phonePhrase':q.sound==='system'?' osPhrase':'')+'" lang="en">'+esc(q.ans)+'</div>'+(good?'':speakButton())+'</div><div class="mean">'+q.cn+'</div>'
}
const isListening=q=>typing&&!!q?.sound&&!q.type;
const isFilling=q=>typing&&(q?.type==='swap'||q?.type==='chat');
const missingWords=q=>q.missing??q.ans.split('my ').at(-1).replace(/\?$/,'');
function taskTitle(q){
 if(isListening(q))return '再听一遍';
 if(isFilling(q))return '填入缺失部分';
 if(q.type==='swap')return '读出完整表达';
 return q.type==='pick'?'选择正确表达':q.type==='chat'?'读出完整表达':'跟读这个表达'
}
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
 say();
 reflectReplay()
}
function renderAsk(message=''){
 const q=step(),good=phase==='ok',listenOnly=isListening(q);

 if(q.type==='scene'){touches8.render(q.scene,good,message);return}
 panel.className=good?'correct':'';
 let top='<div class="row panelTop"><span class="typeTitle">'+(good?icon('check')+(listenOnly?'已完成':'回答正确'):taskTitle(q))+'</span><span class="spacer"></span>';
 if(good)top+='<div class="coin"><i>◆</i>铜板 +1</div>';
 else top+='<button class="quiet" type="button" data-do="type" role="switch" aria-checked="'+typing+'">现在不方便开口<span class="track" aria-hidden="true"></span></button>';
 let h=top+'</div><div id="question">'+questionHtml(q,good)+'</div>';
 if(message)h+='<div class="feedback" role="status">'+esc(message)+'</div>';
 if(!good&&!listenOnly)h+='<div id="retryMessage" class="retryMessage" role="status" aria-live="polite" hidden></div>';
 const hint=good||q.type!=='swap'?'':'<button type="button" class="assist" data-do="answerHint" aria-controls="swapAnswer" aria-expanded="false">'+icon('eye')+'<span>看提示</span></button>';
 const fail=good?'':'<button class="fail" type="button" data-do="simWrong">模拟答错</button>';
 if(listenOnly){
  h+=good?'<div class="listenDone">'+icon('check')+'</div>':'<button type="button" id="listenNext" data-do="listenNext" class="go">继续</button>';
 }else if(!good&&isFilling(q)){
  h+='<div class="fillActions">'+hint+'<button type="button" class="go" data-do="checkSwap">检查答案</button></div>'
 }else{
  h+=good?'<div class="tools"><button class="mic" disabled aria-label="回答正确">'+icon('check')+'</button></div>':recordTools(hint,fail)
 }
 panel.removeAttribute('data-direct');
 panel.dataset.item=String(index);
 panel.innerHTML=h;syncRecording();
 if(listenOnly&&!good)startReplay();
}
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
 $('recStatus').textContent=rec?'模拟录音中 · 点按结束':playingModel?'示范播放中':'录音已暂停';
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

