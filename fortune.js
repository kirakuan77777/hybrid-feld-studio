(()=>{
const gods=[
['bishamon','毘沙門天','開運勝利','本立寺'],['ebisu','恵比寿天','商売繁盛','傳法院'],
['fukurokuju','福禄寿','福寿無量','金剛院'],['hotei','布袋尊','家庭円満','信松院'],
['daikoku','走大黒天','健康増進','善龍寺'],['benzaiten','新護弁財天','良縁成就','了法寺'],
['juro','寿老尊','不老長寿','宗格院'],['kisshoten','吉祥天','福徳自在','吉祥院']];
const modal=document.createElement('section');modal.id='fortune';modal.className='fortune';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','八福神・新春デジタルお守り');
modal.innerHTML='<div class="fortune-wrap"><header class="fortune-header"><button type="button" class="fortune-close" aria-label="年賀状に戻る">×</button><span class="fortune-kicker">2027 · EIGHT BLESSINGS</span><h2 id="fortuneTitle">八福神</h2><p id="fortuneIntro">お参りを終えたあなたへ、八つの福を。<br>福の神をタップして、新年のお守りを受け取りましょう。</p></header><div class="fortune-grid" id="fortuneGrid"></div><div class="fortune-detail" id="fortuneDetail" hidden></div><a id="fortuneStudio" class="fortune-studio" href="#"><span class="fortune-studio-mark" aria-hidden="true">HF</span><span><small>DIGITAL CREATIVE STUDIO</small><strong>デジタル工房・ハイブリッドフェルド</strong><em>映像・3Dアート・体験型Webをもっと見る</em></span></a><p class="fortune-note">ハイブリッドフェルドのオリジナル3D創作アートです。寺院の公式授与品・実際の御祈祷ではありません。</p><button class="fortune-back" id="fortuneExit" type="button">年賀状へ戻る</button></div>';
document.body.appendChild(modal);modal.querySelector('#fortuneStudio').href=document.querySelector('.creator-link').href;const grid=modal.querySelector('#fortuneGrid'),detail=modal.querySelector('#fortuneDetail'),title=modal.querySelector('#fortuneTitle'),intro=modal.querySelector('#fortuneIntro');
let oldFocus,oldOverflow;
const API='https://happy-new-year-2027-pop-up.woollytanager1.chatgpt.site';
let memoryToken='';
function getToken(){try{return localStorage.getItem('fellowsTokenV12')||memoryToken}catch{return memoryToken}}
function saveToken(t){memoryToken=t;try{if(t)localStorage.setItem('fellowsTokenV12',t);else localStorage.removeItem('fellowsTokenV12')}catch{}}
async function api(path,options={}){return fetch(API+path,{...options,cache:'no-store'})}
function headerMode(isDetail){modal.classList.toggle('fortune-detail-mode',isDetail)}

function gallery(){headerMode(false);detail.hidden=true;grid.hidden=false;title.textContent='八福神';intro.innerHTML='お参りを終えたあなたへ、八つの福を。<br>福の神をタップして、新年のお守りを受け取りましょう。';modal.scrollTop=0}
function choose(g){const [id,name,word]=g;headerMode(true);grid.hidden=true;detail.hidden=false;title.textContent=name+'のお守り';intro.textContent=word+' · 新春限定オリジナルデザイン';
const preview='fortune-'+id+'-preview.webp?v=12';
detail.innerHTML='<img src="'+preview+'" alt="'+name+' '+word+'の2027年限定デジタルお守り"><div class="fortune-actions"><button class="fortune-save" id="fortuneRequest" type="button">ダウンロード</button><form class="fellows-form" hidden><h3>Fellowsで定期的に楽しもう</h3><p>無料登録でお守りを受け取れます。新作映像・デジタルアート・イベントなどのお知らせをお届けします。</p><label>メールアドレス<input type="email" name="email" autocomplete="email" placeholder="example@email.com" required maxlength="254"></label><p class="fellows-terms">登録するとお知らせの受信に同意したことになります。メールアドレスは配信・登録管理のみに使用し、公開しません。配信停止は届いたメールへの返信でいつでもお申し出ください。</p><button class="fortune-save" type="submit">無料登録してダウンロードへ</button></form><button class="fortune-save" id="fortuneDownload" type="button" hidden>お守りをダウンロード</button><p class="fellows-status" role="status" aria-live="polite" hidden></p></div>';
const request=detail.querySelector('#fortuneRequest'), form=detail.querySelector('form'), dl=detail.querySelector('#fortuneDownload'), status=detail.querySelector('.fellows-status');
function message(t){status.hidden=!t;status.textContent=t}
function unlocked(){request.hidden=true;form.hidden=true;dl.hidden=false;message('Fellows登録済み · お守りをお受け取りください。')}
function locked(){request.hidden=true;dl.hidden=true;form.hidden=false;message('');form.querySelector('input').focus({preventScroll:true})}
request.onclick=async()=>{request.disabled=true;const token=getToken();try{if(token){const r=await api('/api/fellows/status',{headers:{'X-Fellows-Token':token}});if(r.ok){unlocked();return}if(r.status===401)saveToken('');else throw Error('status')}locked()}catch{message('接続を確認して、もう一度お試しください。')}finally{request.disabled=false}};
form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button');b.disabled=true;message('登録中…');try{const r=await api('/api/fellows/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:form.email.value.trim(),consent:true})});const result=await r.json();if(!r.ok||!result.token)throw Error('registration');saveToken(result.token);form.reset();unlocked()}catch{message('登録を確認できませんでした。通信状況を確認して、再度お試しください。')}finally{b.disabled=false}};
dl.onclick=async()=>{dl.disabled=true;message('ダウンロード準備中…');try{const r=await api('/api/fellows/download/'+id,{headers:{'X-Fellows-Token':getToken()}});if(r.status===401){saveToken('');locked();message('登録状態をご確認ください。');return}if(!r.ok)throw Error('download');const blob=await r.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='2027_'+name+'_'+word+'.jpg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);message('ダウンロードを開始しました。');}catch{message('ダウンロードに失敗しました。もう一度お試しください。')}finally{dl.disabled=false}};
modal.scrollTop=0;request.focus({preventScroll:true})}
for(const [i,g] of gods.entries()){const [id,name,word,temple]=g;const b=document.createElement('button');b.type='button';b.className='fortune-god';b.style.setProperty('--i',i);b.setAttribute('aria-label',name+' '+word+'のお守りを見る');b.innerHTML='<img src="fortune-'+id+'.webp" alt="'+name+'の3D像" decoding="async"><strong>'+name+'</strong><b>'+word+'</b><span>お守りを受け取る</span>';b.addEventListener('click',()=>choose(g));grid.appendChild(b)}
function close(){modal.hidden=true;document.body.style.overflow=oldOverflow||'';oldFocus?.focus({preventScroll:true})}
window.openFortune=function(){if(!modal.hidden)return;oldFocus=document.activeElement;oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';gallery();modal.hidden=false;modal.querySelector('.fortune-close').focus({preventScroll:true});if(window.greetingAudioEnabled){const a=document.querySelector('#suzu');if(a){a.currentTime=0;a.volume=.65;a.play().catch(()=>{})}}};
modal.querySelector('.fortune-close').onclick=()=>{if(!detail.hidden)gallery();else close()};modal.querySelector('#fortuneExit').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden){e.stopImmediatePropagation();close()}},true)
})();
