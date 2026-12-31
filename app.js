import * as THREE from './three.module.min.js';
import {FontLoader} from './FontLoader.js';
import {TextGeometry} from './TextGeometry.js';

const stage=document.getElementById('stage'),canvas=document.getElementById('scene'),label=document.getElementById('stageLabel'),prog=document.getElementById('prog'),music=document.getElementById('music'),status=document.getElementById('status'),sound=document.getElementById('sound');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const phase=(t,a,b)=>smooth((t-a)/(b-a));
const lerp=(a,b,p)=>a+(b-a)*p;
const rng=(i)=>{const f=Math.sin(i*127.41+17.29)*43758.5453;return f-Math.floor(f)};
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});}
catch(e){window.cardFallback();throw e}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2.25));
renderer.setClearColor(0xf7efe0,0);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.02;
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xf8f1df,.022);
const camera=new THREE.PerspectiveCamera(43,1,.1,65);
const hemi=new THREE.HemisphereLight(0xd6efff,0xefcba1,2.2);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffedcc,3.0);sun.position.set(-4,9,7);scene.add(sun);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-6;sun.shadow.camera.right=6;sun.shadow.camera.top=7;sun.shadow.camera.bottom=-7;sun.shadow.normalBias=.025;sun.shadow.bias=-.0004;sun.shadow.radius=4;
const fill=new THREE.DirectionalLight(0xc4eaff,1.6);fill.position.set(6,4,-6);scene.add(fill);
// A small procedural studio environment, no external runtime assets.
const ec=document.createElement('canvas');ec.width=256;ec.height=128;const ex=ec.getContext('2d');let eg=ex.createLinearGradient(0,0,0,128);eg.addColorStop(0,'#b1d9f7');eg.addColorStop(.40,'#fff8e5');eg.addColorStop(.62,'#f6e3c6');eg.addColorStop(1,'#bda37e');ex.fillStyle=eg;ex.fillRect(0,0,256,128);ex.fillStyle='#ffffff';ex.fillRect(22,12,42,26);ex.fillStyle='#fff6d8';ex.fillRect(175,35,40,20);
const envTexture=new THREE.CanvasTexture(ec);envTexture.mapping=THREE.EquirectangularReflectionMapping;envTexture.colorSpace=THREE.SRGBColorSpace;const pmrem=new THREE.PMREMGenerator(renderer);const environment=pmrem.fromEquirectangular(envTexture);scene.environment=environment.texture;scene.environmentIntensity=.9;pmrem.dispose();envTexture.dispose();
const m=(color,metalness=0,roughness=.55,emissive=0x000000,emissiveIntensity=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity});
const gold=m(0xd9ab4b,.63,.24),goldDark=m(0x9c651e,.52,.28),ivory=m(0xfff8e8,.02,.72),white=m(0xfefff6,.0,.6),paper=m(0xf8e8c1,.04,.6),blue=m(0xcce8f0,.09,.52);
const wool=[m(0xfff8e5,0,.95),m(0xffffff,0,.92),m(0xf4e9d8,0,.9),m(0xfffdf4,0,.9)];
const skin=m(0xe6c49e,.01,.8),pink=m(0xe99f9b,.0,.85),hoof=m(0x6a4c3d,0,.7),eyes=m(0x241e20,0,.15),shine=m(0xffffff,0,.25,0xffffff,.12);
const ball=new THREE.SphereGeometry(1,18,12),smallBall=new THREE.SphereGeometry(1,12,9);
function mesh(geo,mat,pos,scale,par=scene){const o=new THREE.Mesh(geo,mat);if(pos)o.position.set(...pos);if(scale)o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;par.add(o);return o}
const ground=mesh(new THREE.PlaneGeometry(80,80),m(0xf8f1e1,.0,.9),[0,-.04,0]);ground.rotation.x=-Math.PI/2;ground.castShadow=false;
const base=new THREE.Group();base.position.set(0,.07,0);scene.add(base);
mesh(new THREE.BoxGeometry(5.55,.14,4.35),paper,[0,0,0],null,base);
mesh(new THREE.BoxGeometry(5.37,.035,4.19),ivory,[0,.085,0],null,base);
for(const x of [-2.60,2.60])mesh(new THREE.BoxGeometry(.027,.023,4.00),gold,[x,.113,0],null,base);
for(const z of [-1.99,1.99])mesh(new THREE.BoxGeometry(5.23,.023,.027),gold,[0,.113,z],null,base);
const panel=new THREE.Group();panel.position.set(0,.165,-2.18);scene.add(panel);
mesh(new THREE.BoxGeometry(5.55,4.35,.145),paper,[0,2.175,0],null,panel);
mesh(new THREE.BoxGeometry(5.35,4.17,.035),ivory,[0,2.175,.085],null,panel);
function canvasTex(kind){
 const c=document.createElement('canvas');c.width=1024;c.height=804;const d=c.getContext('2d');
 let g=d.createLinearGradient(0,0,1024,804);g.addColorStop(0,'#fffef5');g.addColorStop(.5,'#f8efd6');g.addColorStop(1,'#e6d5b7');d.fillStyle=g;d.fillRect(0,0,1024,804);
 d.strokeStyle='#bf9241';d.lineWidth=5;d.strokeRect(30,30,964,744);d.strokeStyle='#dfc58c';d.lineWidth=2;d.strokeRect(43,43,938,718);
 const jpg=(str,y,size,color='#a16e27')=>{d.fillStyle=color;d.font='bold '+size+'px "Yu Mincho","Hiragino Mincho ProN",serif';d.textAlign='center';d.textBaseline='middle';d.fillText(str,512,y)};
 // Artful gold foil seigaiha semi-circles in the corners.
 d.save();d.strokeStyle='#dcba73';d.lineWidth=2.5;
 for(let side=0;side<2;side++)for(let row=0;row<4;row++)for(let col=0;col<5;col++){
  const x=side?1024-(47+col*28+row%2*14):47+col*28+row%2*14,y=710-row*23;
  for(let k=0;k<3;k++){d.beginPath();d.arc(x,y,8+k*7,Math.PI,2*Math.PI);d.stroke()}
 }
 d.restore();
 if(kind==='closed'){
   d.strokeStyle='#c9b17a';d.lineWidth=3;
   d.beginPath();d.moveTo(32,32);d.lineTo(512,400);d.lineTo(994,32);d.moveTo(32,770);d.lineTo(415,350);d.moveTo(992,770);d.lineTo(609,350);d.stroke();
   jpg('2027',166,112);jpg('A GIFT FOR YOU',268,36,'#896322');
   d.shadowColor='#98703366';d.shadowBlur=13;d.shadowOffsetY=7;d.fillStyle='#c69b42';d.beginPath();d.arc(512,401,57,0,Math.PI*2);d.fill();d.shadowBlur=0;d.shadowOffsetY=0;jpg('賀',401,55,'#fff6d4');jpg('HAPPY NEW YEAR',604,56);
 }else{
   for(const side of [-1,1]){
  const x0=side===-1?133:890;d.strokeStyle='#bd8e48';d.lineWidth=6;d.beginPath();d.moveTo(x0,550);d.quadraticCurveTo(x0-side*12,390,x0+side*70,306);d.stroke();
  for(let j=0;j<3;j++){const cx=x0+side*25*j,cy=475-65*j;
   for(let k=0;k<5;k++){let a=k*2*Math.PI/5;d.fillStyle=j===1?'#e7a99b':'#d9635f';d.beginPath();d.ellipse(cx+Math.cos(a)*15,cy+Math.sin(a)*15,13,10,a,0,Math.PI*2);d.fill()}
   d.fillStyle='#f4cc74';d.beginPath();d.arc(cx,cy,7,0,Math.PI*2);d.fill();
  }
 }
 for(let i=0;i<20;i++){let x=70+rng(i+5)*900,y=70+rng(i+35)*650,r=7+rng(i+73)*16;d.strokeStyle=['#e2b965','#a1d7e6','#efc3b1'][i%3];d.lineWidth=3;d.beginPath();for(let j=0;j<10;j++){let a=j*Math.PI/5;let rr=j%2?r*.36:r;let xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr;j?d.lineTo(xx,yy):d.moveTo(xx,yy)}d.closePath();d.stroke()}
   jpg('HAPPY NEW YEAR',146,66);jpg('あけましておめでとうございます',252,36,'#315b70');jpg('世界に、笑顔と幸せを。',626,37,'#315b70');jpg('Bonne année · Feliz Año Nuevo',690,29,'#927032');
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t
}
const outer=canvasTex('closed');outer.center.set(.5,.5);outer.rotation=Math.PI;
const outerP=mesh(new THREE.PlaneGeometry(5.37,4.17),new THREE.MeshStandardMaterial({map:outer,roughness:.83,side:THREE.DoubleSide}),[0,2.175,-.088],null,panel);outerP.rotation.y=Math.PI;outerP.castShadow=false;
const insideP=mesh(new THREE.PlaneGeometry(5.37,4.17),new THREE.MeshStandardMaterial({map:canvasTex('inside'),roughness:.77}),[0,2.175,.108],null,panel);insideP.castShadow=false;
// Extruded, beveled real 3D numerals.
const yearGroup=new THREE.Group();scene.add(yearGroup);
let yearMesh;
function addYear(font){
 const g=new TextGeometry('2027',{font,size:1.03,depth:.22,curveSegments:14,bevelEnabled:true,bevelThickness:.063,bevelSize:.040,bevelSegments:3});
 g.computeBoundingBox();const box=g.boundingBox;g.translate(-(box.max.x+box.min.x)/2,-box.min.y,-.1);
 yearMesh=mesh(g,gold,[0,0,0],null,yearGroup);yearMesh.material.envMapIntensity=1.3;
}
let yearLoaded=false;
new FontLoader().load('./font.json',f=>{if(yearMesh){yearGroup.remove(yearMesh);yearMesh.geometry.dispose();}addYear(f);yearLoaded=true},undefined,()=>{});
function addYearFallback(){
 if(yearLoaded)return;
 const c=document.createElement('canvas');c.width=768;c.height=256;const d=c.getContext('2d');let g=d.createLinearGradient(0,0,0,256);g.addColorStop(0,'#694110');g.addColorStop(.25,'#fbe5a0');g.addColorStop(.6,'#ba852d');g.addColorStop(1,'#ffd779');d.fillStyle=g;d.font='bold 222px Georgia';d.textAlign='center';d.textBaseline='middle';d.fillText('2027',384,137);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 yearMesh=mesh(new THREE.PlaneGeometry(4,1.35),new THREE.MeshBasicMaterial({map:tex,transparent:true}),[0,.63,0],null,yearGroup);yearLoaded=true;
}
setTimeout(addYearFallback,1500);
// Lambs: instanced curved wool tufts, rounded eyes, pink ears and articulated legs.
const FLOCK=18,parts=[],buckets=new Map();
function part(g,ma,pos,scale,rot=[0,0,0],leg=null){const key=g.uuid+ma.uuid;let b=buckets.get(key);if(!b){b={g,ma,parts:[]};buckets.set(key,b)}const p={pos,scale,rot,leg};b.parts.push(p)}
part(ball,wool[1],[0,.68,0],[.52,.46,.58]);
for(let i=0;i<49;i++){
 const z=-.83+1.83*(i+.5)/49,theta=i*2.399963,a=Math.sqrt(Math.max(0,1-z*z));let rad=.105+.034*rng(i+4);
 part(smallBall,wool[i%4],[.48*a*Math.cos(theta),.68+.41*z,.53*a*Math.sin(theta)],[rad*1.12,rad*.94,rad*1.02])
}
part(ball,skin,[0,.79,.50],[.23,.25,.20]);
part(ball,skin,[0,.72,.62],[.20,.15,.14]);
part(ball,hoof,[0,.745,.758],[.055,.033,.022]);
for(const sign of [-1,1]){
 part(ball,skin,[sign*.25,.84,.44],[.16,.075,.071],[0,0,sign*.40]);
 part(smallBall,pink,[sign*.28,.84,.498],[.10,.048,.031],[0,0,sign*.40]);
 part(ball,eyes,[sign*.113,.85,.677],[.053,.066,.040]);
 part(smallBall,shine,[sign*.113-.014,.873,.710],[.015,.017,.009]);
 part(smallBall,pink,[sign*.159,.75,.676],[.040,.024,.016]);
}
for(let i=0;i<22;i++){let a=i*2.399963,r=.20*Math.sqrt((i+.5)/22),z=.44+r*Math.sin(a);part(smallBall,wool[i%4],[r*Math.cos(a),1.003+.052*(1-r/.2),z],[.075,.071,.078])}
part(ball,wool[0],[0,.72,-.60],[.15,.14,.16]);
for(let i=0;i<7;i++){let x=(i-3)*.014,y=.692+.017*Math.pow(Math.abs(i-3)/3,2);part(smallBall,hoof,[x,y,.748],[.009,.008,.008])}
const legs=[[-.23,-.33],[.23,-.33],[-.23,.34],[.23,.34]];
for(let i=0;i<4;i++){const [x,z]=legs[i];part(ball,wool[1],[x,.38,z],[.10,.185,.10],[0,0,0],{i,kind:'upper'});part(ball,skin,[x,.19,z],[.062,.142,.068],[0,0,0],{i,kind:'lower'});part(smallBall,hoof,[x,.071,z],[.081,.066,.093],[0,0,0],{i,kind:'hoof'})}
const ldata=[];
for(const b of buckets.values()){
 b.inst=new THREE.InstancedMesh(b.g,b.ma,FLOCK*b.parts.length);b.inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);b.inst.frustumCulled=false;b.inst.castShadow=true;b.inst.receiveShadow=true;scene.add(b.inst);ldata.push(b)
}
const q=new THREE.Quaternion(),eul=new THREE.Euler(),local=new THREE.Matrix4(),rootMat=new THREE.Matrix4(),v=new THREE.Vector3(),sc=new THREE.Vector3(),rv=new THREE.Vector3(),rs=new THREE.Vector3(),rq=new THREE.Quaternion(),dummy=new THREE.Matrix4();
const lambs=Array.from({length:FLOCK},(_,i)=>({start:2.25+i*.105,size:i===0?1.27:(.69+rng(i+22)*.26),phase:rng(i+60)*Math.PI*2,lane:i===0?0:(i%6-2.5)*.86+(rng(i+10)-.5)*.31,row:Math.floor(i/6)}));
function lambStep(t){
 for(let i=0;i<FLOCK;i++){
  const s=lambs[i],p=clamp((t-s.start)/3.1),arrive=smooth(p),appearing=phase(t,s.start,s.start+.55);
  const motion=Math.max(0,1-phase(t,7.7+i*.013,9.45+i*.02));const run=(t-s.start)*17.5+s.phase;
  let x=s.lane*(.72+.70*arrive)+.14*Math.sin(run*.36)*motion,z=lerp(-1.63+s.row*.10, i===0?3.52:2.9-s.row*.65,arrive);
  let jump=Math.sin(Math.PI*p)*.44+Math.abs(Math.sin(run*.5))*.12*motion;
  let y=.128+jump; if(t<s.start)y=-.75;
  let size=s.size*appearing;rv.set(x,y,z);rs.setScalar(Math.max(.0001,size));rq.setFromEuler(eul.set(.025*Math.sin(run),.10*Math.sin(s.phase)*motion,0));rootMat.compose(rv,rq,rs);
  for(const b of ldata){
   for(let j=0;j<b.parts.length;j++){
    let a=b.parts[j],px=a.pos[0],py=a.pos[1],pz=a.pos[2],rx=a.rot[0],ry=a.rot[1],rz=a.rot[2];
    if(a.leg){const l=a.leg;let g=Math.sin(run+(l.i===0||l.i===3?0:Math.PI))*motion;let lift=Math.max(0,g)*.075;let shift=(l.kind==='upper'?.055:l.kind==='lower'?.12:.14)*g;pz+=shift;py+=lift*(l.kind==='upper'?.35:1);rx=g*.39;}
    local.compose(v.set(px,py,pz),q.setFromEuler(eul.set(rx,ry,rz)),sc.set(...a.scale));dummy.multiplyMatrices(rootMat,local);b.inst.setMatrixAt(i*b.parts.length+j,dummy);
   }
  }
 }
 for(const b of ldata)b.inst.instanceMatrix.needsUpdate=true
}
// Physical fireworks / paper confetti. GPU-driven star points with animated paths.
const bursts=[{t:4.4,x:-2.65,y:4.1,z:-2.9,c:new THREE.Color(0xc99635)},{t:5.18,x:2.65,y:4.2,z:-2.9,c:new THREE.Color(0xe3aa47)},{t:6.20,x:-2.8,y:3.4,z:-2.0,c:new THREE.Color(0x6bbad9)},{t:7.0,x:2.8,y:3.65,z:-2.0,c:new THREE.Color(0xe6a88d)},{t:8.05,x:0,y:5.15,z:-3.5,c:new THREE.Color(0xc89b35)}];
const sparkN=130*bursts.length,sp=new Float32Array(sparkN*3),cl=new Float32Array(sparkN*3),sgeo=new THREE.BufferGeometry();sgeo.setAttribute('position',new THREE.BufferAttribute(sp,3));sgeo.setAttribute('color',new THREE.BufferAttribute(cl,3));
const sprite=document.createElement('canvas');sprite.width=sprite.height=32;let ctx=sprite.getContext('2d');let gg=ctx.createRadialGradient(16,16,0,16,16,16);gg.addColorStop(0,'#ffffff');gg.addColorStop(.32,'#fff9cf');gg.addColorStop(1,'#ffffff00');ctx.fillStyle=gg;ctx.fillRect(0,0,32,32);
const spr=new THREE.CanvasTexture(sprite);
const sparks=new THREE.Points(sgeo,new THREE.PointsMaterial({size:.13,vertexColors:true,map:spr,transparent:true,depthWrite:false,opacity:.92,blending:THREE.NormalBlending}));sparks.frustumCulled=false;scene.add(sparks);
const rays=Array.from({length:sparkN},(_,i)=>{let z=2*rng(i+445)-1,a=2*Math.PI*rng(i+992),r=Math.sqrt(1-z*z),vel=1.25+1.8*rng(i+123);return[r*Math.cos(a)*vel,r*Math.sin(a)*vel,z*vel]});
function fireworks(t){
 for(let i=0;i<sparkN;i++){const b=bursts[Math.floor(i/130)],a=t-b.t,j=i*3,d=rays[i];
  if(a<=0||a>1.9){sp[j]=0;sp[j+1]=-50;sp[j+2]=0;continue}
  let u=1-Math.exp(-2.4*a),fade=clamp(1-a/2);sp[j]=b.x+d[0]*u;sp[j+1]=b.y+d[1]*u-.35*a*a;sp[j+2]=b.z+d[2]*u;cl[j]=b.c.r*fade;cl[j+1]=b.c.g*fade;cl[j+2]=b.c.b*fade;
 }sgeo.attributes.position.needsUpdate=true;sgeo.attributes.color.needsUpdate=true
}
const confettiGeo=new THREE.BoxGeometry(.065,.024,.115);const confettiMat=new THREE.MeshStandardMaterial({color:0xffffff,metalness:.35,roughness:.34});const confetti=new THREE.InstancedMesh(confettiGeo,confettiMat,75);confetti.instanceMatrix.setUsage(THREE.DynamicDrawUsage);confetti.frustumCulled=false;scene.add(confetti);
const colors=[0xdab45c,0x7bc1df,0xefb2a8,0xf8e6a6,0xdec7f0];
for(let i=0;i<75;i++)confetti.setColorAt(i,new THREE.Color(colors[i%5]));
let celebrateAt=-100;
function conf(t){for(let i=0;i<75;i++){
 const st=celebrateAt>-1?celebrateAt:3.55+(i%7)*.19,age=t-st;let px,py,pz;
 if(age<0||age>5){px=0;py=-50;pz=0;}else{let a=rng(i+218)*Math.PI*2,vel=1.2+rng(i+44)*2.6;px=Math.cos(a)*vel*(age*.55)+.3*Math.sin(age*3+i);py=.4+(2.3+rng(i+81)*1.4)*age-.82*age*age;pz=-.35+Math.sin(a)*vel*(age*.42)+age*.3}
 local.compose(v.set(px,py,pz),q.setFromEuler(eul.set(age*4+i*.3,age*3+i*.66,age*5+i)),sc.setScalar(1));confetti.setMatrixAt(i,local)
 }confetti.instanceMatrix.needsUpdate=true}
let start=performance.now(),over=false,trackX=0,trackY=0,camX=0,camY=0,muted=true,animating=true,lastMsg='',lastSize='';
function resize(){let w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=clamp(43*(.7/camera.aspect),43,53);camera.updateProjectionMatrix()}
const ro=new ResizeObserver(resize);ro.observe(stage);resize();
function playMusic(){window.playGreetingAudio?.()}
function reset(withAudio=true){window.resetShrinePrompt?.();start=performance.now();over=false;celebrateAt=-100;lastMsg='';if(withAudio)playMusic();animating=true}
document.getElementById('replay').onclick=()=>reset();
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();trackX=clamp((e.clientX-r.left)/r.width-.5,-.5,.5);trackY=clamp((e.clientY-r.top)/r.height-.5,-.5,.5)});
canvas.addEventListener('pointerleave',()=>{trackX=trackY=0});
canvas.addEventListener('pointerdown',()=>{const t=(performance.now()-start)/1000;celebrateAt=t;status.textContent='幸せが、あなたのもとに届きますように。';});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();animating=false;music.pause();window.cardFallback()});
function showMsg(s){if(lastMsg===s)return;lastMsg=s;label.firstChild.textContent=s}
function tick(now){
 if(!animating)return;requestAnimationFrame(tick);let raw=(now-start)/1000,t=reduced?10.4:Math.min(raw,10.6);if(!yearLoaded&&t>1.4)addYearFallback();
 // physical paper hinge opens toward top; gold title pops and turns toward viewer.
 panel.rotation.x=lerp(Math.PI/2,-.12,phase(t,.38,2.05));yearGroup.position.set(0,lerp(-.95,1.05,phase(t,1.63,2.65))+.06*Math.sin(t*2)*phase(t,2,3),-.79);let s=phase(t,1.65,2.85);yearGroup.scale.setScalar(.0001+s*(1+.10*Math.sin(t*4.8)*Math.max(0,1-phase(t,2.85,3.55))));yearGroup.rotation.x=-.06*Math.sin(t*3);yearGroup.rotation.y=.10*Math.sin(t*1.9)*Math.max(0,1-phase(t,2.8,4));
 lambStep(t);if(t>=7.4||reduced)window.showShrinePrompt?.();fireworks(t);conf(celebrateAt>-1?Math.min(raw,celebrateAt+5):t);
 camX=lerp(camX,trackX,.055);camY=lerp(camY,trackY,.055);const open=phase(t,0,2.7),rush=phase(t,3.5,7.4);
 camera.position.set(camX*1.8+lerp(.35,0,open),lerp(6.85,5.35,open)-rush*.55+camY*.4,lerp(13.6,11.5,open)-rush*.66);
 camera.lookAt(0,lerp(.25,1.48,open),.1+rush*.65);
 if(raw<=10.8&&!reduced){prog.style.transform='scaleX('+clamp(raw/10.6)+')';if(raw<1.6)showMsg('金色の封筒を開いています…');else if(raw<4)showMsg('2027年の幸せが飛び出します。');else if(raw<7.8)showMsg('世界に、笑顔と幸せを。');else showMsg('世界に、笑顔と幸せを。')}
 else if(!over){over=true;prog.style.transform='scaleX(1)';showMsg('世界に、笑顔と幸せを。もう一度開けます。')}
 renderer.render(scene,camera)
}
window.stopWebGL=()=>{animating=false;music.pause()};
window.cardReady=true;stage.classList.add('ready');requestAnimationFrame(tick);
