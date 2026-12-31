const stage=document.querySelector('.stage'),canvas=document.querySelector('#render'),soft=document.querySelector('#software'),kind=document.querySelector('#renderKind'),name=document.querySelector('#objectName'),desc=document.querySelector('#objectDescription'),freeze=document.querySelector('#freeze');
const names=['INFINITY','RIBBON','BLOOM'],descList=['想像の連続','自由な流れ','創造の開花'],PALETTES=[[[.05,.39,.53],[.2,.73,.64],[1,.74,.37],[.95,.47,.35]],[[.19,.25,.56],[.49,.55,1],[.95,.54,.62],[1,.82,.52]],[[.30,.46,.28],[.63,.79,.31],[1,.82,.28],[.95,.56,.31]]];
const PI=Math.PI,TAU=2*PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let n=Math.hypot(...a)||1;return a.map(x=>x/n)},times=(a,k)=>a.map(v=>v*k);
let selected=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,drag=false,lastX=0,lastY=0,offsetX=.16,offsetY=.1,rotY=0,rotX=.18,last=0,time=0,zoom=1,renderer=null,renderMode='software',model=null;
function center(u,mode){
 if(mode===0){let r=1.38+.48*Math.cos(3*u);return [r*Math.cos(2*u),r*Math.sin(2*u),.56*Math.sin(3*u)]}
 if(mode===1){let r=1.43+.18*Math.cos(3*u);return [r*Math.cos(u),r*Math.sin(u),.70*Math.sin(2*u)]}
 let r=1.10+.63*(.5+.5*Math.cos(5*u));return [r*Math.cos(u),r*Math.sin(u),.58*Math.sin(5*u)]
}
function colorAt(t,p){let a=PALETTES[p],v=(t*3.999)%4,i=Math.floor(v),q=v-i;return a[i].map((v,k)=>mix(v,a[(i+1)%4][k],q*q*(3-2*q)))}
function geometry(mode,N=112,M=20){
 const pos=[],norm=[],colors=[],faces=[];
 for(let i=0;i<=N;i++){const u=i/N*TAU,c=center(u,mode),T=unit(sub(center(u+.001,mode),center(u-.001,mode)));
 let B=unit(cross(T,[0,0,1]));if(Math.hypot(...B)<.1)B=unit(cross(T,[0,1,0]));let C=unit(cross(B,T));
 const twist=mode===1?u*2+.5:mode===2?u*2:0,bb=add(times(B,Math.cos(twist)),times(C,Math.sin(twist))),cc=add(times(B,-Math.sin(twist)),times(C,Math.cos(twist)));
 const a=mode===1?.42:mode===2?.29:.31,b=mode===1?.10:mode===2?.25:.31;
 for(let j=0;j<=M;j++){const v=j/M*TAU,p=add(c,add(times(bb,a*Math.cos(v)),times(cc,b*Math.sin(v)))),n=unit(add(times(bb,Math.cos(v)/a),times(cc,Math.sin(v)/b)));
 pos.push(p);norm.push(n);colors.push(colorAt((i/N+.11*Math.sin(v)+1)%1,mode))}
 }
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){let a=i*(M+1)+j,b=a+M+1;faces.push([a,b,a+1],[a+1,b,b+1])}
 // Ensure outward winding by agreement with the first vertex normal.
 if(dot(cross(sub(pos[faces[0][1]],pos[faces[0][0]]),sub(pos[faces[0][2]],pos[faces[0][0]])),norm[faces[0][0]])<0){for(let f of faces)[f[1],f[2]]=[f[2],f[1]]}
 return{pos,norm,colors,faces};
}
const cpuModels=[0,1,2].map(i=>geometry(i,80,16));
let THREE,scene,cam,group,webglMeshes=[];
function installWebGL(T){
 THREE=T;renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.55));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.11;
 scene=new T.Scene();cam=new T.PerspectiveCamera(38,1,.1,100);cam.position.set(0,0,7.5);cam.lookAt(0,0,0);
 // Studio reflections: locally generated equirectangular "softbox" texture.
 const e=document.createElement('canvas');e.width=512;e.height=256;const ctx=e.getContext('2d'),gr=ctx.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#f6fbff');gr.addColorStop(.42,'#b8d0d9');gr.addColorStop(.57,'#54788e');gr.addColorStop(1,'#d2d7c1');ctx.fillStyle=gr;ctx.fillRect(0,0,512,256);
 for(const [x,y,w,h,c] of [[20,30,90,86,'#fff'],[220,15,44,170,'#fff9d7'],[342,28,100,40,'#ffffff'],[400,150,80,64,'#d7f4eb']]){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const env=new T.CanvasTexture(e);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;scene.environment=env;
 scene.add(new T.HemisphereLight(0xf0fbff,0x6b7b83,2));for(const [color,intensity,p] of [[0xffffff,4,[4,5,7]],[0xffdac0,3,[-4,1,3]],[0xb6dcff,2,[0,3,-5]]]){let l=new T.DirectionalLight(color,intensity);l.position.set(...p);scene.add(l)}
 group=new T.Group();scene.add(group);
 for(let i=0;i<3;i++){const g=geometry(i,152,30),bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(g.pos.flat(),3));bg.setAttribute('normal',new T.Float32BufferAttribute(g.norm.flat(),3));bg.setAttribute('color',new T.Float32BufferAttribute(g.colors.flat(),3));bg.setIndex(g.faces.flat());const mat=new T.MeshPhysicalMaterial({vertexColors:true,metalness:.70,roughness:.22,clearcoat:.85,clearcoatRoughness:.15,envMapIntensity:1.35});const mesh=new T.Mesh(bg,mat);mesh.visible=i===selected;group.add(mesh);webglMeshes.push(mesh)}
 const rings=new T.Group();let ringMat=new T.MeshBasicMaterial({color:0x839fac,transparent:true,opacity:.15});for(let i=0;i<2;i++){const rr=new T.Mesh(new T.TorusGeometry(2.4+i*.24,.01,4,90),ringMat);rr.rotation.set(.49,.19+i*.2,.35);rings.add(rr)}scene.add(rings);
 renderMode='webgl';stage.classList.remove('software','loading');kind.textContent='WEBGL / 3D';resize();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();useSoftware()},{once:true});
}
const ctx=soft.getContext('2d',{alpha:true});
function useSoftware(){renderMode='software';stage.classList.add('software');stage.classList.remove('loading');kind.textContent='CPU / 3D';resize()}
function resize(){const b=stage.getBoundingClientRect();if(!b.width||!b.height)return;const r=Math.min(devicePixelRatio||1,1.25);soft.width=Math.round(b.width*r);soft.height=Math.round(b.height*r);if(renderer&&renderMode==='webgl'){renderer.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;cam.fov=cam.aspect<.85?44:38;cam.updateProjectionMatrix()}if(paused)draw(time)}
new ResizeObserver(resize).observe(stage);
function rotate(v){let a=Math.cos(rotY),b=Math.sin(rotY),c=Math.cos(rotX),d=Math.sin(rotX);let x=a*v[0]+b*v[2],z=-b*v[0]+a*v[2];return[x,c*v[1]-d*z,d*v[1]+c*z]}
function softwareDraw(){const W=soft.width,H=soft.height;if(!W||!H)return;ctx.clearRect(0,0,W,H);let scale=Math.min(W*.217,H*.209)*zoom,ox=W*.50,oy=H*.492;
 // soft stage shadow and orbit paths
 ctx.save();ctx.translate(ox,oy+H*.27);ctx.scale(1,.26);const rg=ctx.createRadialGradient(0,0,0,0,0,W*.37);rg.addColorStop(0,'#3e5a6660');rg.addColorStop(1,'#3e5a6600');ctx.fillStyle=rg;ctx.fillRect(-W*.40,-W*.40,W*.80,W*.80);ctx.restore();
 ctx.save();ctx.translate(ox,oy);ctx.rotate(-.34);ctx.strokeStyle='#658e9b28';ctx.lineWidth=Math.max(1,W/650);for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(0,0,Math.min(W*.44,H*.43)+i*12,Math.min(W*.31,H*.30)+i*8,.15,0,TAU);ctx.stroke()}ctx.restore();
 const g=cpuModels[selected],P=g.pos.map(rotate),N=g.norm.map(rotate),pr=P.map(v=>{let z=6.6/(6.6-v[2]);return[ox+v[0]*scale*z,oy-v[1]*scale*z,v[2]]}),visible=[];
 for(const f of g.faces){const a=P[f[0]],b=P[f[1]],c=P[f[2]],n=unit(add(add(N[f[0]],N[f[1]]),N[f[2]])),view=unit([-a[0],-a[1],6.6-a[2]]);if(dot(n,view)<0)continue;visible.push({f,n,z:(a[2]+b[2]+c[2])/3,view})}
 visible.sort((a,b)=>a.z-b.z);
 const L=unit([-.55,.72,.8]),L2=unit([.85,-.15,.6]);
 for(const o of visible){let {f,n,view}=o,c=g.colors[f[0]],diff=Math.max(0,dot(n,L)),fill=Math.max(0,dot(n,L2)),half=unit(add(L,view)),spec=Math.pow(Math.max(0,dot(n,half)),34),spec2=Math.pow(Math.max(0,dot(n,unit(add(L2,view)))),14),fres=Math.pow(1-Math.max(0,dot(n,view)),2.6),rgb=c.map((v,k)=>Math.round(255*clamp(.13+v*(.34+.75*diff+.18*fill)+spec*.62+spec2*.22+fres*.15)));ctx.fillStyle='rgb('+rgb.join(',')+')';ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.55;ctx.beginPath();for(let i=0;i<3;i++){const a=pr[f[i]];i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1])}ctx.closePath();ctx.fill();ctx.stroke()}
}
function draw(t){if(renderMode==='webgl'&&renderer){group.rotation.set(rotX,rotY,.12);group.scale.setScalar(zoom);renderer.render(scene,cam)}else softwareDraw()}
function frame(now){if(!last)last=now;const dt=Math.min(.05,(now-last)/1000);last=now;if(!paused&&!drag){time+=dt;rotY+=dt*.27;rotX=mix(rotX,.17+Math.sin(time*.36)*.16,.055)}if(!paused||drag)draw(time);requestAnimationFrame(frame)}
function pick(i){selected=i;name.textContent=names[i];desc.textContent=descList[i];for(const b of document.querySelectorAll('[data-shape]')){const yes=+b.dataset.shape===i;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes))}webglMeshes.forEach((m,j)=>m.visible=j===i);draw(time)}
for(const b of document.querySelectorAll('[data-shape]'))b.addEventListener('click',()=>pick(+b.dataset.shape));
freeze.addEventListener('click',()=>{paused=!paused;freeze.setAttribute('aria-pressed',String(paused));freeze.textContent=paused?'▶':'⏸';freeze.setAttribute('aria-label',paused?'アニメーションを再開':'アニメーションを一時停止');draw(time)});
for(const c of [canvas,soft]){c.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;c.setPointerCapture?.(e.pointerId)});c.addEventListener('pointermove',e=>{if(!drag)return;rotY+=(e.clientX-lastX)*.012;rotX=clamp(rotX+(e.clientY-lastY)*.010,-1.15,1.15);lastX=e.clientX;lastY=e.clientY;draw(time)});c.addEventListener('pointerup',()=>drag=false);c.addEventListener('pointercancel',()=>drag=false)}
useSoftware();draw(time);requestAnimationFrame(frame);
if(!location.search.includes('renderer=cpu'))import('./three.module.min.js').then(T=>{try{installWebGL(T);draw(time)}catch(e){useSoftware()}}).catch(useSoftware);
