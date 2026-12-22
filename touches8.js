'use strict';
// Coordinates below are percentages of each uncropped 9:16 still.
const touches8=(()=>{
 const scenes={
  A03:{ask:'哪部手机和这根线 <b lang="en">compatible</b>？',key:0,
  done:'左边的手机正在充电，和这根线兼容。',choices:[
   ['左边的手机',6,23,42,46.5,26.67,60],
   ['右边的手机',52,23,42,46.5,73.33,60]
  ]},
  A07:{ask:'桌上的两台设备，哪个是 <b lang="en">tablet</b>？',title:'点选一台设备',key:1,
   done:'右边是平板电脑，tablet。',choices:[
    ['左边的黑色设备',0,37,25,28,12.3,51],
    ['右边的白边设备',33,29,52,43,59.3,50]
   ]},
  A10:{ask:'哪部手机显示的是 <b lang="en">operating system</b> 的信息？',key:0,
   done:'左边显示的是 Android 12。',choices:[
    ['左边的手机，关于手机，Android 12',6,29.1,42,40.5,26.67,62.7],
    ['右边的手机，风景相册',52,29.1,42,40.5,73.33,62.7]
   ]}
 };
 const film=document.querySelector('#stage .film'),card=document.getElementById('panel');
 let overlay,scene,observer;
 function clear(){
  observer?.disconnect();observer=null;overlay?.remove();overlay=null;scene=null;
  film.classList.remove('t8scene');
  if(card.classList.contains('t8card')){
   card.classList.remove('t8card','correct','t8retry','t8compact');card.replaceChildren()
  }
 }
 function mount(id){
  clear();scene=id;
  film.classList.add('t8scene');
  overlay=document.createElement('div');
  overlay.className='t8frame';
  overlay.dataset.scene=id;
  overlay.setAttribute('role','group');
  overlay.setAttribute('aria-labelledby','t8question');
  film.insertBefore(overlay,card);
  const fit=()=>{
   if(!overlay)return;
   const width=Math.min(film.clientWidth,film.clientHeight*9/16);
   overlay.style.width=width+'px';
   overlay.style.height=width*16/9+'px';
   card.classList.toggle('t8compact',film.clientHeight<530);
  };
  fit();observer=new ResizeObserver(fit);observer.observe(film);
  scenes[id].choices.forEach(([label,x,y,w,h,px,py],i)=>{
   const btn=document.createElement('button');
   btn.type='button';btn.className='t8target';
   btn.dataset.do='choose';btn.dataset.i=String(i);
   btn.setAttribute('aria-label',label+(id==='A03'?(i?'，此配件不受支持':'，正在充电'):''));
   btn.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';
   const dot=document.createElement('span');
   dot.className='t8dot';dot.setAttribute('aria-hidden','true');
   dot.style.left=(px-x)*100/w+'%';dot.style.top=(py-y)*100/h+'%';
   btn.appendChild(dot);
   // Downward extensions cover the curved real cables, including the plugs.
   if(id==='A03'){
    const cord=document.createElement('span');cord.className='t8cord';btn.appendChild(cord)
   }
   overlay.appendChild(btn)
  })
 }
 function render(id,good=false,message='',wrongIndex){
  const info=scenes[id];if(!info){clear();return}
  if(scene!==id||!overlay?.isConnected)mount(id);
  const retry=!good&&(!!message||wrongIndex!=null);
  card.hidden=false;
  card.removeAttribute('data-direct');card.removeAttribute('data-item');
  card.className='t8card'+(good?' correct':retry?' t8retry':'')+(film.clientHeight<530?' t8compact':'');
  overlay.querySelectorAll('.t8target').forEach((btn,i)=>{
   const right=good&&i===info.key,miss=retry&&wrongIndex!=null&&i===Number(wrongIndex);
   btn.disabled=good;
   btn.classList.toggle('t8yes',right);btn.classList.toggle('t8no',miss);
   btn.querySelector('.t8dot').textContent=right?'✓':miss?'×':''
  });
  const title=good?'回答正确':retry?'再选一次':(info.title||'点选一部手机');
  card.innerHTML='<div class="t8head"><span>'+title+'</span>'+
   (good?'<div class="coin"><i>◆</i>铜板 +1</div>':'')+
   '</div><div id="t8question" class="t8question" role="status" aria-live="polite"></div>';
  const text=card.querySelector('.t8question');
  if(good||retry)text.textContent=message||(good?info.done:'再看一眼，点选一部手机。');
  else text.innerHTML=info.ask;
 }
 return {render,clear}
})();
