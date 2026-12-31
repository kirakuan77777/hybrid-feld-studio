(()=>{
 const stage=document.querySelector('#stage'),panel=document.querySelector('#shrine'),openBtn=document.querySelector('#shrineOpen'),close=document.querySelector('#shrineClose'),ring=document.querySelector('#shrineRing'),step=document.querySelector('#shrineStep'),status=document.querySelector('#shrineStatus'),music=document.querySelector('#music'),suzu=document.querySelector('#suzu'),clap=document.querySelector('#clap'),title=document.querySelector('#shrineTitle'),v=document.querySelector('#fallback');
 const sound=document.querySelector('#sound');
 let phase=0,claps=0,focusFrom=null,lastRing=0,priorMusic=false;
 function play(a,volume=1){if(!window.greetingAudioEnabled)return;a.pause();a.currentTime=0;a.volume=volume;a.play().catch(()=>{});}
 function start(e){
   if(!panel.hidden)return;
   focusFrom=document.activeElement;priorMusic=!music.paused;v.pause();phase=0;claps=0;lastRing=0;panel.hidden=false;stage.classList.add('visiting');panel.classList.remove('blessed','ringing','bowing','doublebow','clapping');step.hidden=true;ring.disabled=false;title.textContent='新春の初詣';status.textContent='鈴をタップして、新しい年の幸せを願いましょう。';
   // A genuine tap can unlock mobile audio; no automatic sound before a user gesture.
   music.volume=.52;window.playGreetingAudio?.();
   ring.focus({preventScroll:true});
 }
 function leave(){
   if(panel.hidden)return;panel.hidden=true;stage.classList.remove('visiting');music.volume=1;
   if(window.greetingAudioEnabled)window.playGreetingAudio?.();else music.pause();suzu.pause();clap.pause();(focusFrom?.isConnected?focusFrom:openBtn).focus({preventScroll:true});
 }
 function anim(c){panel.classList.remove(c);void panel.offsetWidth;panel.classList.add(c);}
 function bell(){
   const now=performance.now();if(now-lastRing<650&&lastRing)return;lastRing=now;anim('ringing');play(suzu,.92);
   if(phase===0){phase=1;title.textContent='心を込めて';status.textContent='鈴が響きました。ゆっくり二礼しましょう。';step.textContent='二礼する';step.hidden=false;}
 }
 function bow(){
   if(phase===1){phase=2;anim('doublebow');status.textContent='次は、二回拍手をしましょう。';step.textContent='拍手する（1/2）';}
   else if(phase===2){play(clap,.85);anim('clapping');claps++;if(claps===1){step.textContent='拍手する（2/2）';status.textContent='もう一度、心を込めて。';}else{phase=3;step.textContent='最後に一礼する';status.textContent='最後に一礼。心静かに願いごとを。';}}
   else if(phase===3){phase=4;panel.classList.remove('doublebow');anim('bowing');panel.classList.add('blessed');title.textContent='福が訪れますように';status.textContent='参拝できました。2027年、笑顔あふれる一年を。';step.textContent='八福神のお守りを受け取る';ring.disabled=false;setTimeout(()=>{if(phase===4&&!panel.hidden){leave();window.openFortune?.()}},1250);}
   else if(phase===4){leave();window.openFortune?.()}
 }
 openBtn.addEventListener('click',start);close.addEventListener('click',leave);ring.addEventListener('click',bell);step.addEventListener('click',bow);
 stage.addEventListener('click',e=>{if(panel.hidden&&(e.target.closest('.compat-lamb')||e.target.id==='scene'&&stage.classList.contains('ready')))start(e)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)leave()});
})();
