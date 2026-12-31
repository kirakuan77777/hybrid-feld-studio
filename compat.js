(() => {
const st=document.getElementById('stage'),c=document.getElementById('compatScene'),music=document.getElementById('music'),sound=document.getElementById('sound'),replay=document.getElementById('replay'),label=document.getElementById('stageLabel'),status=document.getElementById('status');
const fireworks=document.getElementById('cssFireworks'),cx=fireworks.getContext('2d'),confetti=document.getElementById('confetti');
let start=0,frame=0,muted=true,active=false,extra=[];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(i)=>{const f=Math.sin(i*14.127+21.17)*43758.5453;return f-Math.floor(f)};
// Every lamb has its own depth, stride, phase, and continuous trajectory.
const spec=[
 {x:-.36,y:.59,size:.66,delay:1.75,angle:-8,depth:0},{x:.36,y:.59,size:.70,delay:1.92,angle:7,depth:0},
 {x:-.22,y:.50,size:.72,delay:1.63,angle:-4,depth:1},{x:.22,y:.51,size:.77,delay:1.82,angle:4,depth:1},
 {x:-.43,y:.76,size:1.02,delay:2.08,angle:-7,depth:2},{x:.43,y:.75,size:1.03,delay:2.25,angle:7,depth:2},
 {x:-.19,y:.72,size:.94,delay:2.10,angle:-4,depth:3},{x:.19,y:.69,size:.94,delay:2.26,angle:4,depth:3},
 {x:.00,y:.785,size:1.76,delay:2.46,angle:0,depth:4}
];
const lambEls=spec.map((s,i)=>{const el=document.createElement('div');el.className='compat-lamb';el.style.zIndex=String(7+s.depth);el.style.setProperty('--idx',i);const img=new Image();img.src='./lamb.webp';img.alt='';img.decoding='async';img.draggable=false;el.append(img);document.getElementById('lambLayer').append(el);return el});
const ease=(x)=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
const mix=(a,b,p)=>a+(b-a)*p;
let sizeRect={width:0,height:0};
function updateLambs(t){
 const w=sizeRect.width,h=sizeRect.height;if(!w||!h)return;
 const settled=reduced?11:t;
 for(let i=0;i<spec.length;i++){
  const s=spec[i],el=lambEls[i],q=settled-s.delay,dur=3.0+.15*(i%3);
  const a=ease(q/dur),appear=ease(q/.26);
  // Perspective speed accelerates gradually; the leading animal gets physically larger as it approaches.
  const close=ease((q-1.65)/2.85);
  const forward=ease((q-2.7)/2.8);
  const movement=reduced?0:1-ease((q-4.9)/1.3);
  const stride=Math.PI*(2.10+(i%3)*.12)*Math.max(0,q)+i*.59;
  const bounce=Math.pow(Math.sin(stride),2)*movement*(.012+.035*a)*h;
  const sway=Math.sin(stride*.5)*movement*(.006+.009*a)*w;
  const x=mix(s.x*.24,s.x,a)*w+sway;
  const y=mix(-.045,s.y-.50,a)*h-bounce+(i===8?forward*.045*h:0);
  const depthScale=s.size*(.13+ .81*Math.pow(a,1.38)+.12*close)+(i===8?forward*.18:0);
  const squash=1+.038*Math.cos(stride*2)*movement;
  const rot=mix(s.angle*.35,s.angle,a)+Math.sin(stride)*movement*(i===8?2.3:3.7);
  el.style.opacity=appear.toFixed(3);
  el.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-50%) rotate('+rot.toFixed(2)+'deg) scale('+(depthScale/squash).toFixed(3)+','+(depthScale*squash).toFixed(3)+')';
 }
}
for(let i=0;i<26;i++){let el=document.createElement('b');el.style.setProperty('--left',(rnd(i+3)*100)+'%');el.style.setProperty('--fall',(rnd(i+41)*50+43)+'%');el.style.setProperty('--drift',((rnd(i+70)-.5)*180)+'px');el.style.setProperty('--angle',(rnd(i+98)*360)+'deg');el.style.setProperty('--duration',(2.7+rnd(i+123)*1.7)+'s');el.style.setProperty('--delay',(2.35+rnd(i+215)*3.8)+'s');el.style.background=['#d4a54d','#fbda89','#df9793','#80c8e1','#efd4a3'][i%5];el.style.width=(4+6*rnd(i+7))+'px';el.style.height=(6+10*rnd(i+32))+'px';confetti.append(el)}
function resize(){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.6);sizeRect={width:r.width,height:r.height};fireworks.width=Math.round(r.width*d);fireworks.height=Math.round(r.height*d);cx.setTransform(d,0,0,d,0,0)}
new ResizeObserver(resize).observe(c);
const bursts=[{t:2.65,x:.19,y:.145,col:'#d6a342'},{t:3.4,x:.80,y:.12,col:'#de8a96'},{t:4.10,x:.53,y:.095,col:'#e5b959'},{t:5.2,x:.82,y:.23,col:'#68bbd8'},{t:6.3,x:.12,y:.24,col:'#e7b14e'},{t:7.3,x:.50,y:.125,col:'#e5a48f'}];
function draw(now){
 if(!active)return;let t=(now-start)/1000,w=sizeRect.width,h=sizeRect.height;updateLambs(Math.min(t,10.5));
 cx.clearRect(0,0,w,h);
 for(const b of bursts.concat(extra)){
   let q=t-b.t;if(q<0||q>1.75)continue;
   for(let j=0;j<38;j++){
     let a=j/38*Math.PI*2+rnd(j+b.t*10)*.13,s=(.14+.15*rnd(j+34))*Math.min(w,h),z=1-Math.exp(-q*3.1),z0=1-Math.exp(-Math.max(0,q-.15)*3.1);
     let x=b.x*w+Math.cos(a)*s*z,y=b.y*h+Math.sin(a)*s*z+q*q*17,x0=b.x*w+Math.cos(a)*s*z0,y0=b.y*h+Math.sin(a)*s*z0+Math.pow(Math.max(0,q-.15),2)*17;
     cx.globalAlpha=Math.max(0,1-q/1.75)*.85;cx.strokeStyle=b.col;cx.lineWidth=1.1;cx.shadowColor=b.col;cx.shadowBlur=1;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x,y);cx.stroke();
     cx.globalAlpha=Math.max(0,1-q/1.75);cx.fillStyle='#fffbe2';cx.beginPath();cx.arc(x,y,1.05,0,Math.PI*2);cx.fill()
   }
 }
 cx.globalAlpha=1;cx.shadowBlur=0;extra=extra.filter(b=>t-b.t<1.9);
 const p=document.getElementById('prog');if(p)p.style.transform='scaleX('+Math.min(1,t/9)+')';
 if(t>=6.1||reduced)window.showShrinePrompt?.();
 let next=t<1.5?'年賀状を開いています…':t<3.7?'2027年の幸せが飛び出します。':'世界に、笑顔と幸せを。';
 if(label.firstChild.textContent!==next)label.firstChild.textContent=next;
 if(t<10||extra.length>0)frame=requestAnimationFrame(draw);
}
function playAudio(){window.playGreetingAudio?.()}
function reset(withAudio=true){window.resetShrinePrompt?.();cancelAnimationFrame(frame);start=performance.now();extra=[];c.classList.remove('playing','reduced');void c.offsetWidth;c.classList.add(reduced?'reduced':'playing');if(withAudio)playAudio();resize();updateLambs(reduced?11:0);frame=requestAnimationFrame(draw)}
window.stopCompat=function(){active=false;cancelAnimationFrame(frame);music.pause()};
window.startCompat=function(){
 if(active)return;active=true;st.classList.remove('ready','fallback','posterOnly');st.classList.add('compat-ready');window.cardReady=true;
 if(location.search.includes('mode=3d'))status.textContent='端末に合った立体カード演出を表示しています。';
 replay.onclick=()=>reset();
 c.addEventListener('pointerdown',e=>{let rect=c.getBoundingClientRect(),t=(performance.now()-start)/1000;extra.push({t,x:Math.max(.15,Math.min(.85,(e.clientX-rect.left)/rect.width)),y:Math.min(.45,Math.max(.12,(e.clientY-rect.top)/rect.height-.18)),col:'#d7a249'});cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);status.textContent='幸せがあなたのもとに届きますように。'});
 c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*5+'deg')});c.addEventListener('pointerleave',()=>c.style.setProperty('--tilt','0deg'));
 reset(false)
};
})();
