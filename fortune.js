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
function gallery(){detail.hidden=true;grid.hidden=false;title.textContent='八福神';intro.innerHTML='お参りを終えたあなたへ、八つの福を。<br>福の神をタップして、新年のお守りを受け取りましょう。';modal.scrollTop=0}
function choose(g){const [id,name,word,temple]=g;grid.hidden=true;detail.hidden=false;title.textContent=name+'のお守り';intro.textContent=word+' · 新春限定オリジナルデザイン';
const asset='fortune-'+id+'-omamori.jpg?v=10';detail.innerHTML='<img src="'+asset+'" alt="'+name+' '+word+'の2027年限定デジタルお守り"><div class="fortune-actions"><a class="fortune-save" href="'+asset+'" download="2027_'+name+'_'+word+'.jpg">お守りをダウンロード（無料）</a><a class="fortune-back" href="'+asset+'" target="_blank" rel="noopener">画像を開く（長押しで保存）</a><button class="fortune-back" type="button">八福神の一覧に戻る</button></div><p class="fortune-note">LINE内で保存できない場合は画像を開き、長押しして保存してください。</p>';
detail.querySelector('button').onclick=gallery;modal.scrollTop=0;detail.querySelector('.fortune-save').focus({preventScroll:true})}
for(const [i,g] of gods.entries()){const [id,name,word,temple]=g;const b=document.createElement('button');b.type='button';b.className='fortune-god';b.style.setProperty('--i',i);b.setAttribute('aria-label',name+' '+word+'のお守りを見る');b.innerHTML='<img src="fortune-'+id+'.webp" alt="'+name+'の3D像" decoding="async"><strong>'+name+'</strong><b>'+word+'</b><span>お守りを受け取る</span>';b.addEventListener('click',()=>choose(g));grid.appendChild(b)}
function close(){modal.hidden=true;document.body.style.overflow=oldOverflow||'';oldFocus?.focus({preventScroll:true})}
window.openFortune=function(){if(!modal.hidden)return;oldFocus=document.activeElement;oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';gallery();modal.hidden=false;modal.querySelector('.fortune-close').focus({preventScroll:true});if(window.greetingAudioEnabled){const a=document.querySelector('#suzu');if(a){a.currentTime=0;a.volume=.65;a.play().catch(()=>{})}}};
modal.querySelector('.fortune-close').onclick=close;modal.querySelector('#fortuneExit').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden){e.stopImmediatePropagation();close()}},true)
})();
