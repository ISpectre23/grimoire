const symbols={
 find:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 8l4 .7M5 12l4 .7M15 8.7l4-.7M15 12.7l4-.7"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 arrow:'<path d="M2 12h19m-6-6 6 6-6 6"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 play:'<path d="m8 6 10 6-10 6z" fill="currentColor"/><circle cx="12" cy="12" r="10"/>',
 expand:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 x:'<path d="m5 5 14 14m0-14L5 19"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 minus:'<path d="M4 12h16"/>',plus:'<path d="M4 12h16m-8-8v16"/>',
 open:'<path d="M14 4h6v6m0-6L9 15M9 5H4v15h15v-5"/>',
 reset:'<path d="M5 9a8 8 0 1 1 1 10M5 3v6h6"/>',
 check:'<path d="M4 13l5 5L20 6"/>'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">'+symbols[k]+'</svg>'}
document.querySelectorAll('[data-i]').forEach(n=>n.innerHTML=icon(n.dataset.i));
document.querySelector('#crest').innerHTML=`<svg viewBox="0 0 100 82" aria-hidden="true">
<defs>
<linearGradient id="g" x2="0.18" y2="1"><stop stop-color="#aa6920"/><stop offset=".29" stop-color="#f8d895"/><stop offset=".56" stop-color="#b6813f"/><stop offset=".8" stop-color="#ffe2a1"/><stop offset="1" stop-color="#72462c"/></linearGradient>
<radialGradient id="emerald" cx=".35" cy=".27" r=".75"><stop stop-color="#9ad7b4"/><stop offset=".38" stop-color="#21876d"/><stop offset="1" stop-color="#00392c"/></radialGradient>
<g id="wing">
 <path fill="#392129" stroke="#573421" d="M50 24Q31 6 3 25q12 2 12 20 9-10 16 3 10-4 19 29Z"/>
 <path stroke="#744520" stroke-width="1.15" fill="url(#g)" d="M50 23Q29 5 2 25q15 3 13 22 7-12 16 3 10-5 19 28V67q-9-24-17-21-5-19 0-25 8-2 17 10ZM10 24q9-5 19-4-5 6-1 20-6-6-11 0-1-12-7-16Z" fill-rule="evenodd"/>
 <path fill="#a7753f" d="M8 33q5 5 4 14l-2-5ZM26 47q7 8 10 14-7-4-10-14Z"/>
 <path fill="none" stroke="#986529" d="M32 13Q40 14 43 7T49 9M24 13l3-3 2 3-3 1Z"/>
 <path fill="#efc271" d="M49 32 36 23l10 19-7-8q7 15 10 30Z"/>
</g></defs>
<use href="#wing"/><use href="#wing" transform="translate(100) scale(-1 1)"/>
<path fill="url(#g)" stroke="#634127" stroke-width="1.6" d="M50 1q-2 18-13 18 2 21 13 35 12-15 13-35Q53 19 50 1Z"/>
<path fill="url(#emerald)" stroke="#422b1f" stroke-width="2" d="m50 14 9 12-9 17-9-17Z"/><path fill="#d0eed8" d="m50 17-2 9-4-1Z"/>
</svg>`;
const sprig=`<svg class="sprig" viewBox="0 0 139 24" aria-hidden="true" fill="currentColor"><path d="m0 12 87-.6q12 .5 26-6-10 6-20 7L0 12zm90 1q13-8 26-10-6 8-18 7 7-1 12-4-8 2-20 7Zm-5 .3q16-2 26 7-8 0-13-5l7 3q-10-5-20-4.7Zm19-.9q8-1 18-5-4 7-18 5m26-5 2 3 6 2-6 1-2 4-2-4-6-1 6-2Z"/><circle cx="82" cy="9" r="1"/><circle cx="116" cy="15" r="1.5"/></svg>`;
const diamond='<svg class="diamond" viewBox="0 0 20 14" aria-hidden="true" fill="currentColor"><path d="m10 1 1.8 4 7 2-7 2-1.8 4-1.8-4-7-2 7-2Z"/></svg>';

'use strict';
const {list,assets,spreads}=JSON.parse(document.getElementById('collection-data').textContent);
const storagePrefix='velika.reader.';
const paths=["10634113e31ef8005acb.webp","1e3e76da2660db9491de.webp","bd0a677aceb57ac619fd.webp","4dc16fc8c68438ea5bae.webp","986ec060010c761d014a.webp","d151f3dbb050aded8bf2.webp","15918dff80cbb3f9e093.webp","480994adf8dd1916f2f8.webp","9efcd2f4189100bc6d2f.webp","b3c27b7304de9d274993.webp","c88f487f7c88cb360415.webp","8870f1a2f2d4f28f1dae.webp","c9f985c51474835ce362.webp","13e4e0aed683d6a10b95.webp","07ceb9f2f4436694203c.webp","4ece53109a147211a6aa.webp","70d1fcdf81068fcc4cfb.webp","a711f3e31d795d2ede5b.webp","6a756d9250bc7393c6e7.webp","955a3da8ec0e25d65838.webp","35a5a82351e60dfc62cd.webp","8c8ba69029965f49ac6d.webp","f4e3e314e9e8086d8f1a.webp","a60b0bb9d52b585f286e.webp","45b46190e4352ef0dd3a.webp","41603bbfdcb6847277bb.webp","25599fe8839a38b67a7e.webp","c4f2412ec97c5f34dcd8.webp","f732ae40f889cece231e.webp","4ba44ac949e0bc92a784.webp","f4bf8daf2a0d44848663.webp","6162e01a9433a0e3989b.webp","85c341cdf441af69b745.webp","10bcba10957c199fff4c.webp","3769a84fa411d90d7531.webp","77a9f300b5b08becbfc6.webp","43429f33bf255956ecd6.webp","6de62c20149219c24348.webp","9803be0c2ab85506bd63.webp","cd527c10cdf2b7e5885b.webp","bae205197f5470d269a0.webp","ba8a0586c034a7987004.webp","c0b1b98cbfeb70d52771.webp","1766c0d06e23d6101483.webp","5a3c5a2c74f3fee99674.webp","24b73ef840ce980d098a.webp","d546193794f36f1b441c.webp","34852a5af5982b694c78.webp","19c03f0927739632e4ce.webp","6f1a2a681a0fb849dd13.webp","5e4d41b5a5c64f261566.webp","9f9dc5998c38e741ae06.webp","adcfb59dad105e5547ac.webp","7a6eb8f6dd9c9014a636.webp","cb54c70d112d7c286ce4.webp","8b285c84e923337ef0f3.webp","99185442e5b1c3ff3713.webp","745f8f6cde15eb48e582.webp","f748e7f63ece3ad6e17c.webp","ded3e1cab7ee2b63d904.webp","9859e2a71b793d85550c.webp","02ace1d274b8879b170e.webp","336c0d88677f9ea436d6.webp","a814d07fcf84be22a519.webp","9895e1b0683cad997a5e.webp","b42a61e75701410406ca.webp","126dbdfb5c9d302a7dc1.webp","5a376bc40bfb50060262.webp","654b99297cfa150c8945.mp4","c1336444681f1f2a2a36.webp","deefcb151b70af09306a.webp","5e14dbfef5b558dab740.webp","8b7318560c4fc8cf384e.webp","575b488f385723ee6447.webp","01ef9aff60d16ba1a90c.webp","8e74e3566d8260cebda9.webp","9f8f5db6fd2b048a0cc7.webp","87bff7b84f78b4492da5.webp","3490b3c913fd0b8f83a5.webp","9a808b15bf7437f86be7.webp","3dcdb8edda6ef9301b6b.webp","36db10cc24c92d8fa69e.webp","c8fff965f1d4fcfc6e82.webp","246d5ad1082eb2720f29.webp","c7a778d31797f693b9bc.webp","d7b756fd55c1eff6bdf4.webp"], originals={"0":"2764df1cae7338561af5.webp","2":"d8bfc0e7b971e5ef5e86.webp","4":"81430363460b8fdfe5fc.webp","6":"30a59cfd1eb7962fe19b.webp","8":"8fe1d7ae3a42f6270adb.webp","10":"eea061d2b9746fbabaea.webp","12":"397840cfe51d99741abe.webp","14":"8ef50208ec179f395ecd.webp","16":"f8d1d952d5297a1a3d8c.webp","18":"ac9594bf62f4ec7a3280.webp","20":"50e53494ee3ddf4fe74b.webp","22":"7594ae50695930088eb7.webp","24":"cb31143e5d2bbc6c0e49.webp","26":"30a3ab47dd092ef63979.webp","28":"3821fb288dad01790a31.webp","30":"275a3e25873124ddc192.webp","32":"beada3ebdeab4e057c0d.webp","34":"3036027e738a94c78def.webp","36":"00ca07fc600024d73149.webp","38":"801a0dd8e5bbf7dc32bf.webp","40":"b4d13f15c1942609d0bb.webp","42":"1e7c9e8e7d82ce0d919d.webp","44":"22f65ead4af21b6397cb.webp","46":"8ea6fcbffb7713a59593.webp","48":"966afacf4c1fcf38a998.webp","50":"484fb636fc434ba9a64d.webp","52":"e396b3c17b6e6987fcd2.webp","54":"63fe058acc41f703955d.webp","56":"6394661967de7e0a823d.webp","58":"6662933402de1f940388.webp","60":"b93bf44d15cdfd962c21.webp","62":"ad01ba894b559de387cf.webp","64":"ff7d9ef057c76d86c98c.webp","66":"36bdc6125624fa931012.webp","70":"8aaf0a755c22bb2a0a08.webp","72":"7967187f406790295c06.webp","74":"f9e38b0d4f13525bacad.webp","76":"d7132ce1ea2113e116f2.webp","78":"e982f39903753f187be6.webp","80":"03a600fea307adcdaf2f.webp","82":"934fd9b5e0d9e4cf5d56.webp","84":"7e7a40a34e653028b64d.webp"};
function url(id){return "../media/"+paths[id]}
for(const a of Object.values(assets)){
 Object.defineProperty(a,'thumb',{get(){return url(a.small)}});
}
const edition={
 detailTitle:()=>spreads[page],
 sectionLabel:()=> T('Chapter'),
 extraTabs:()=>[],
 footer(){
  const motion=tab==='motion';
  $('.foot-start').innerHTML=motion?'<a href="#art">'+icon('book')+ ' '+T('Drawings')+'</a>':'<a href="#motion">'+icon('play')+ ' '+T('Across the Plains')+'</a>';
  if(tab==='details')$('#family').textContent=T('Detail · ')+pad(page+1);
 },
 filmLink(turn){
  const motion=tab==='motion';
  $('#pager').textContent=motion?T('A walk in eight poses'):T('One full stride');
  turn.append(action((motion?T('Eight poses'):T('Drawings'))+' '+icon('arrow'),()=>go(motion?'cels':'art',home)));
 },
 openLibrary(route){
  if(route==='index'||route==='saved')openIndex(route==='saved'?'marks':'all');
 },
 indexItems(words){
  const kinds=[['all',T('All')],['drawing',T('Drawings')],['detail',T('Details')],['pose',T('Eight poses')],['marks',T('Saved')]];
  $('#facets').replaceChildren(...kinds.map(([id,label])=>{
   const btn=action(label+(id==='marks'?' <small>'+marks.size+'</small>':''),()=>{filter=id;showIndex()});
   toggle(btn,id===filter);return btn;
  }));
  $('#indexName').textContent=filter==='marks'?T('Bookmarks'):T('Index');
  const matches=[...byId.values()].filter(e=>{
   if(filter!=='all'&&(filter==='marks'?!marks.has(e.id):filter!==e.kind))return false;
   const content=searchable([e.title,e.group.title,e.topic,e.original,e.group.original,e.subject].join(' '));
   return words.every(w=>content.includes(w));
  });
  const result=$('#results');result.replaceChildren();
  if(!matches.length){
   const message=document.createElement('p');message.className='empty';
   message.textContent=filter==='marks'&&!marks.size?T('Use the ribbon on a drawing to keep it here.'):T('No matches. Try a different title or chapter.');
   result.append(message);
  }
  return matches;
 }
};

'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const byId=new Map(),home=list.find(g=>g.status==='current'),cycle=list.find(g=>g.motion);
const txt=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pad=n=>String(n).padStart(2,'0');
const images=g=>[...g.pieces,...g.plates,...(g.motion?.cels||[])];
for(const g of list)for(const e of images(g)){e.group=g;byId.set(e.id,e)}
const store={
 read(k,fallback){try{return JSON.parse(localStorage.getItem(storagePrefix+k))??fallback}catch{return fallback}},
 write(k,v){try{localStorage.setItem(storagePrefix+k,JSON.stringify(v))}catch{say(T('This browser only keeps your choices while the book is open.'))}}
};
const marks=new Set(store.read('bookmarks',[]).filter(k=>byId.has(k)));
const index=$('#library'),viewer=$('#viewer'),glass=$('#glass'),img=$('#image'),space=$('#space');
let group=home,tab='art',page=0,pageSize,showing=[],filter='all',dark=store.read('ink',false),current,sequence=[],scale,dx=0,dy=0,fitScale,focusPiece,timeout;
function say(label){$('#notice').textContent=label;clearTimeout(timeout);timeout=setTimeout(()=>$('#notice').textContent='',2400)}
function action(label,fn,cls=''){
 const e=document.createElement('button');e.innerHTML=label;e.className=cls;e.onclick=fn;return e;
}
function toggle(b,state){b.setAttribute('aria-pressed',String(state))}
function ground(){
 document.body.classList.toggle('dark',dark);
 for(const b of $$('.ground,#ground2')){
  b.innerHTML='<i class="swatch"></i>'+(dark?T('Ink'):T('Paper'));
  b.title=dark?T('Switch to paper'):T('Switch to dark ink');
  b.setAttribute('aria-label',b.title);b.onclick=()=>{dark=!dark;store.write('ink',dark);ground()};
 }
}
const path=(key,g=group,n=0)=>'#'+key+(g===home&&!n?'':'/'+g.id+(n?'/'+(n+1):''));
function go(key,g=group,n=0){
 if(index.open)index.close();
 const target=path(key,g,n);
 if(location.hash===target)render();else location.hash=target;
}
function chapter(){
 const cap=tab==='motion'?T('Across the Plains'):tab==='cels'?group.motion.tab:tab==='details'?edition.detailTitle():group.title;
 $('#heading').innerHTML=sprig+'<span>'+txt(cap)+'</span>'+sprig;
 document.title=cap+' · Velika';
 $('#family').textContent=tab==='art'?edition.sectionLabel(group)+' · '+pad(list.findIndex(g=>g===group)+1):group.title;
 edition.footer?.();
 const tabs=$('#tabs');tabs.replaceChildren();
 const m=group.motion?group:cycle;
 for(const [key,name,dest] of [['art',T('Drawings'),group],['details',T('Details'),group.plates.length?group:home],['motion',T('In Motion'),m],['cels',m?.motion.tab,m],...edition.extraTabs()]){
  if(!dest)continue;
  const b=action(txt(name),()=>go(key,dest));
  if(tab===key)b.setAttribute('aria-current','page');
  tabs.append(b);
 }
 const opts=$('#options');opts.replaceChildren();
 if(tab!=='motion')opts.append(action(' ',null,'ground'));
 ground();$('#ribbon').classList.toggle('marked',marks.size>0);
}
function displayTile(e,num,all,kind){
 const card=action('',()=>openPiece(e,all),'tile');
 card.dataset.id=e.id;
 card.setAttribute('aria-label',T('Open ')+e.title);
 card.title=e.title+' · '+e.w+' × '+e.h;
 const n=kind==='cels'?e.hold+T(' frames'):e.title;
 const v=e.play?icon('play'):kind==='cels'?'':diamond;
 card.innerHTML='<div class="art"><img src="'+url(e.file)+'" alt="'+txt(e.title)+'" draggable="false"><span class="reveal">'+icon('expand')+'</span></div>'+
 '<div class="caption"><span class="number">'+pad(num+1)+'</span>'+v+'<span>'+txt(n)+'</span></div>';
 if(marks.has(e.id))card.classList.add('noted');
 return card;
}
function pager(total){
 const pages=Math.ceil(total/pageSize),base=$('#pager'),turn=$('#turn');
 base.replaceChildren();turn.replaceChildren();
 const ix=list.indexOf(group),next=list[(ix+1)%list.length];
 function jump(i){go(tab,group,Math.max(0,Math.min(pages-1,i)))}
 if(tab==='art'||(tab!=='motion'&&pages>1)){
  const prev=action(icon('left'),()=>go('art',list[(ix+list.length-1)%list.length]),'navArrow');
  prev.setAttribute('aria-label',T('Previous collection'));
  const more=action(icon('right'),()=>go('art',next),'navArrow');more.setAttribute('aria-label',T('Next collection'));
  if(pages>1){
   const b=action(icon('left'),()=>jump(page-1));b.disabled=!page;b.setAttribute('aria-label',T('Previous page'));
   const a=action(icon('right'),()=>jump(page+1));a.disabled=page===pages-1;a.setAttribute('aria-label',T('Next page'));
   base.append(b,T('Page ')+(page+1)+' / '+pages,a);
  }else{
   base.append(prev);
   for(const g of list){
    if(list.length>9){base.append(pad(ix+1)+' / '+pad(list.length));break}
    const dot=action('<i></i>',()=>go('art',g),'dot');toggle(dot,g===group);dot.title=g.title;dot.setAttribute('aria-label',g.title);base.append(dot);
   }
   base.append(more);
  }
  if(tab==='art')turn.append(action('<span>'+T('Next')+'</span> '+txt(next.title)+' '+icon('arrow'),()=>go('art',next)));
 else turn.append(action(T('Drawings')+' '+icon('arrow'),()=>go('art',group)));}else{
  const c=group.motion?.cels.length;
  base.textContent=tab==='details'?total+T(' plates'):c+T(' poses   ·   ')+group.motion.cycle+T(' frames   ·   ')+group.motion.fps+' fps';
  if(tab==='motion'||tab==='cels')edition.filmLink(turn);
  else turn.append(action('Drawings '+icon('arrow'),()=>go('art',group)));
 }
}
let disposeFilm=()=>{};
function film(){
 const brass='<svg aria-hidden="true" viewBox="0 0 74 74" class="brass" fill="none" stroke="currentColor"><path d="M1 65V16Q1 1 16 1H65M7 39V19Q7 7 19 7H39" stroke-width="1.25"/><path d="M5 5Q17 5 13 13Q5 17 5 5M8 32Q8 14 22 8Q14 22 8 32M32 8Q14 8 8 22Q22 14 32 8" fill="currentColor" stroke="none"/><path d="M18 5Q34 10 42 5T58 5M5 18Q10 34 5 42T5 58"/><path d="M51 5l7-2 4 2-4 2zM5 51l2 7-2 4-2-4z" fill="currentColor"/><circle cx="10" cy="10" r="2.8" fill="#226356"/></svg>';
 const m=group.motion,steps=m.cels;
 space.innerHTML='<div class="stage"><div class="mount"><div class="binding-frame">'+brass.repeat(4)+'<video aria-label="'+T('Across the Plains')+'" playsinline loop controls preload="metadata" poster="'+url(m.poster)+'" src="'+url(m.film)+'"></video></div></div></div><div class="steps"></div>';
 const v=$('video'),track=$('.steps');let at=-1,handle=0;
 v.volume=.30;
 const noCC=()=>{for(const t of v.textTracks)t.mode='disabled'};
 v.onloadedmetadata=noCC;v.textTracks.onaddtrack=noCC;
 const mark=i=>{if(i===at)return;at=i;[...track.children].forEach((b,j)=>toggle(b,i===j))};
 const sync=seconds=>mark(steps.findLastIndex(e=>e.start<=Math.floor(seconds*m.fps+.001)%m.cycle));
 const tick=()=>{sync(v.currentTime);if(!v.paused)handle=requestAnimationFrame(tick)};
 v.onplay=()=>{cancelAnimationFrame(handle);tick()};v.onseeked=()=>sync(v.currentTime);
 v.onpause=()=>{cancelAnimationFrame(handle);sync(v.currentTime)};
 const seek=i=>{v.pause();const j=(i+steps.length)%steps.length;v.currentTime=(m.anchor+steps[j].start+.1)/m.fps;mark(j)};
 for(const [i,e] of steps.entries()){
  const b=action('<img alt="" src="'+assets[e.file].thumb+'"><span>'+pad(i+1)+'</span>',()=>seek(i));
  b.title=T('Pose ')+(i+1)+' · '+e.hold+T(' frames');b.setAttribute('aria-label',b.title);track.append(b);
 }
 mark(0);
 const reset=action(icon('reset')+ ' '+T('Replay'),()=>{v.currentTime=0;v.play()});
 const speed=action(T('½ speed'),()=>{v.playbackRate=v.playbackRate===1 ? .5 : 1;toggle(speed,v.playbackRate<1)});
 toggle(speed,false);$('#options').append(speed,reset);
 function key(e){
  if(index.open||viewer.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('video,select'))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();seek(at+(e.key==='ArrowRight'?1:-1))}
  if(e.code==='Space'&&!e.target.closest('button,video')){e.preventDefault();if(v.paused)v.play();else v.pause()}
 }
 document.addEventListener('keydown',key);
 disposeFilm=()=>{v.pause();cancelAnimationFrame(handle);document.removeEventListener('keydown',key);disposeFilm=()=>{}};
}
function render(address=location.hash){
 disposeFilm();
 const [route,gid,n]=address.slice(1).split('/');
 group=list.find(q=>q.id===gid)||home;
 if(edition.specialPage?.(route,gid,n))return;
 tab=['motion','cels','details','art'].includes(route)?route:'art';
 if((tab==='cels'||tab==='motion')&&!group.motion)group=cycle;
 if(tab==='details'&&!group.plates.length)group=home;
 pageSize=tab==='details'?5:tab==='cels'?8:4;
 const all=tab==='art'?group.pieces:tab==='details'?group.plates:group.motion.cels;
 page=tab!=='motion'?Math.min(Math.max(0,(parseInt(n)||1)-1),Math.ceil(all.length/pageSize)-1):0;
 showing=tab!=='motion'?all.slice(pageSize*page,pageSize*(page+1)):all;
 chapter();pager(all.length);space.replaceChildren();space.className=tab;
 if(tab==='motion'){film();return}
 space.style.setProperty('--num',showing.length);
 space.classList.toggle('landscape',showing.every(e=>e.w/e.h>1.16));
 if(tab==='details'){
  space.append(...showing.map((e,i)=>displayTile(e,i+page*pageSize,all,tab)));
 }else for(const [i,e] of showing.entries())space.append(displayTile(e,i+page*pageSize,all,tab));
 edition.openLibrary(route);
 if(route==='plate'&&byId.has(gid))openPiece(byId.get(gid),images(byId.get(gid).group));
 for(const tile of $$('.tile'))tile.querySelector('img').onerror=()=>{tile.classList.add('broken');tile.querySelector('img').alt=T('Missing file · ')+tile.title};
}
function openIndex(which='all',focus=false){
 $('video')?.pause();filter=which;$('#query').value='';showIndex();
 if(!index.open)index.showModal();
 if(focus)$('#query').focus();else $('#library .dismiss').focus({preventScroll:true});
}
function showIndex(){
 const key=searchable($('#query').value).trim().split(/\s+/);
 const pieces=edition.indexItems(key),result=$('#results');
 for(const g of list){
  const slice=pieces.filter(e=>e.group===g);if(!slice.length)continue;
  const h=document.createElement('div');h.className='entry';
  const b=action(txt(g.title)+' '+icon('arrow'),()=>go('art',g));
  const n=document.createElement('small');n.textContent=edition.sectionLabel(g)+' · '+pad(slice.length);h.append(b,n);result.append(h);
  const items=document.createElement('div');items.className='minis';
  for(const e of slice){
   const b=action('<img loading="lazy" decoding="async" src="'+assets[e.file].thumb+'" alt=""><span>'+txt(e.title)+'</span>',()=>openPiece(e,pieces));
   b.querySelector('img').onerror=ev=>{ev.target.onerror=null;ev.target.src=url(e.file)};
   if(marks.has(e.id))b.classList.add('noted');
   items.append(b);
  }
  result.append(items);
 }
 result.scrollTop=0;
}
$('#query').oninput=showIndex;
$('#collection').onclick=$('#contents').onclick=()=>openIndex();
$('#find').onclick=()=>openIndex('all',true);
$('#ribbon').onclick=()=>openIndex('marks');
for(const d of [index,viewer]){
 d.querySelector('.dismiss').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
}
const flip=$('#flip'),proofBar=$('#transport'),run=$('#run'),sheet=$('#sheet');
let beat=-1,playing=false,alarm;
function pauseProof(){
 clearTimeout(alarm);playing=false;run.textContent=T('Play poses');toggle(run,false);
}
function surface(){
 return flip.hidden ? [img,img.naturalWidth,img.naturalHeight] : [flip,flip.width,flip.height];
}
function markBeat(){
 labelDownload();
 toggle(sheet,beat<0);
 [...$('#beats').children].forEach((b,i)=>toggle(b,i===beat));
}
function sheetView(){
 pauseProof();beat=-1;flip.hidden=true;img.hidden=false;markBeat();reset();
}
function drawBeat(i){
 const p=current.play;
 if(!p||!img.naturalWidth||!img.complete)return;
 const fit=flip.hidden;
 beat=(i+p.frames.length)%p.frames.length;
 const [x,y,w,h,dx,dy,hold]=p.frames[beat];
 const ctx=flip.getContext('2d');
 if(fit){flip.width=p.w;flip.height=p.h;flip.hidden=false;img.hidden=true}
 ctx.clearRect(0,0,p.w,p.h);ctx.drawImage(img,x,y,w,h,dx,dy,w,h);
 if(fit)reset();markBeat();
 if(playing)alarm=setTimeout(()=>{if(beat+1===p.frames.length){pauseProof();run.textContent=T('Replay')}else drawBeat(beat+1)},hold);
}
function bindProof(file){
 sheetView();$('#beats').replaceChildren();
 proofBar.hidden=!current.play||!(file===current.file||edition.aligned?.(file));
 if(proofBar.hidden)return;
 current.play.frames.forEach((frame,i)=>{
  const b=action(pad(i+1),()=>{pauseProof();drawBeat(i)});
  b.setAttribute('aria-label',T('Pose ')+(i+1));$('#beats').append(b);
 });
}
run.onclick=()=>{
 if(playing){pauseProof();return}
 if(!img.naturalWidth||!img.complete)return;
 playing=true;toggle(run,true);run.textContent=T('Pause');
 drawBeat(beat<0||beat===current.play.frames.length-1?0:beat);
};
sheet.onclick=sheetView;viewer.addEventListener('close',pauseProof);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseProof()});
function present(){
 const [target,iw,ih]=surface();if(!iw)return;
 const w=glass.clientWidth,h=glass.clientHeight;
 const xx=Math.max(0,(iw*scale-w)/2),yy=Math.max(0,(ih*scale-h)/2);
 dx=Math.max(-xx,Math.min(xx,dx));dy=Math.max(-yy,Math.min(yy,dy));
 target.style.width=(iw*scale)+'px';target.style.height=(ih*scale)+'px';
 target.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';
 glass.classList.toggle('large',scale>fitScale+.0001);$('#fit').textContent=Math.round(scale*100*devicePixelRatio)+'%';
 $('#minus').disabled=scale<=fitScale+.0001;$('#plus').disabled=scale>=Math.max(5/devicePixelRatio,fitScale*4)-.001;
}
function reset(){
 const [,iw,ih]=surface();if(!iw||!viewer.open)return;
 const inset=innerWidth<740?72:128;
 scale=fitScale=Math.min(Math.max(80,glass.clientWidth-inset)/iw,(glass.clientHeight-12)/ih);
 dx=dy=0;present();
}
function zoom(next,px=0,py=0){
 if(!scale)return;next=Math.min(Math.max(5/devicePixelRatio,fitScale*4),Math.max(fitScale,next));
 dx=px-(px-dx)*next/scale;dy=py-(py-dy)*next/scale;scale=next;present();
}
function choose(file){
 bindProof(file);
 img.style.opacity='0';$('#failure').hidden=true;scale=undefined;
 img.alt=current.title;img.onload=()=>{reset();img.style.opacity='1'};img.onerror=()=>{$('#failure').hidden=false};
 img.src="../media/"+originals[file];edition.linkOriginal?.(file);
 const {w,h}=assets[file];$('#size').textContent=w+' × '+h;
}
function openPiece(e,all){
 $('video')?.pause();current=e;sequence=all;
 const g=e.group;
 $('#where').textContent=g.title+'   /   '+pad(all.indexOf(e)+1)+T(' of ')+pad(all.length);
 $('#title').textContent=e.title;
 $('#save').style.display=e.sample?'none':'';toggle($('#save'),marks.has(e.id));
 edition.setupViewer?.(e,g);
 if(!viewer.open)viewer.showModal();
 choose(e.file);
 $('#forth').hidden=$('#back').hidden=sequence.length<2;
}
function step(n){openPiece(sequence[(sequence.indexOf(current)+n+sequence.length)%sequence.length],sequence)}
$('#save').onclick=()=>{
 if(marks.has(current.id))marks.delete(current.id);else marks.add(current.id);
 store.write('bookmarks',[...marks]);toggle($('#save'),marks.has(current.id));
 $('#ribbon').classList.toggle('marked',marks.size>0);
 for(const tile of $$('.tile'))tile.classList.toggle('noted',marks.has(tile.dataset.id));
 if(index.open){const r=$('#results'),s=r.scrollTop;showIndex();r.scrollTop=s}
};
$('#back').onclick=()=>step(-1);$('#forth').onclick=()=>step(1);
$('#native').onclick=()=>{if(Math.abs(scale*devicePixelRatio-1)<.01)reset();else zoom(1/devicePixelRatio)};
$('#plus').onclick=()=>zoom(scale*1.35);$('#minus').onclick=()=>zoom(scale/1.35);
$('#fit').onclick=reset;
function at(e){
 const b=glass.getBoundingClientRect();
 return [e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2];
}
glass.onwheel=e=>{e.preventDefault();zoom(scale*Math.exp(-.002*e.deltaY),...at(e))};
glass.ondblclick=e=>{if(scale>fitScale+.01)reset();else zoom(Math.max(1/devicePixelRatio,scale*2),...at(e))};
const touch=new Map();
const span=()=>{const [a,b]=[...touch.values()];return b?Math.hypot(a[0]-b[0],a[1]-b[1]):0};
glass.onpointerdown=e=>{glass.setPointerCapture(e.pointerId);touch.set(e.pointerId,at(e))};
glass.onpointermove=e=>{
 const a=touch.get(e.pointerId);if(!a)return;
 const b=at(e),r=span();touch.set(e.pointerId,b);
 if(r){zoom(scale*span()/r,...b);return}
 dx+=b[0]-a[0];dy+=b[1]-a[1];present();
};
glass.onlostpointercapture=glass.onpointercancel=e=>touch.delete(e.pointerId);
addEventListener('resize',reset);
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select,textarea'))return;
 const n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(viewer.open){
  if(n){e.preventDefault();if(!flip.hidden){pauseProof();drawBeat(beat+n)}else step(n)}
  if(e.key==='+'||e.key==='=')zoom(scale*1.35);
  if(e.key==='-')zoom(scale/1.35);
  if(e.key==='0')reset();if(e.key==='1')zoom(1/devicePixelRatio);
 }else if(e.key==='/'){e.preventDefault();openIndex('all',true)}
 else if(!index.open&&n&&tab==='details'&&group.plates.length>pageSize){
  e.preventDefault();const p=page+n;
  if(p>=0&&p*pageSize<group.plates.length)go('details',group,p);
 }
 else if(!index.open&&n&&tab==='art'){
  const p=page+n;
  if(p>=0&&p*pageSize<group.pieces.length)go('art',group,p);
  else {const dest=list[(list.indexOf(group)+n+list.length)%list.length];go('art',dest,n<0?Math.ceil(dest.pieces.length/pageSize)-1:0)}
 }
});
addEventListener('hashchange',()=>{if(index.open)index.close();if(viewer.open)viewer.close();render()});
const picker=document.createElement('label');
picker.className='edition';
picker.innerHTML='<span aria-hidden="true"></span>'+icon('down')+
  '<select id="edition" aria-label="Voice and book language" title="Voice and book language">'+
  '<option value="en" lang="en">English</option><option value="es" lang="es">Español</option>'+
  '<option value="ja" lang="ja">日本語</option></select>';
$('.tools').prepend(picker);
const selector=$('#edition');
const originalSpreads=[...spreads];
for(const g of list){
  g.original=g.title;
  if(g.motion)g.motion.original=g.motion.tab;
  for(const entry of images(g)){
    entry.original=entry.title;
    entry.subject=entry.topic;
  }
}
let locale;
const T=key=>word(key,locale);
const searchable=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const labels=[];
for(const node of $$('[aria-label],[title],[placeholder]')){
  for(const attribute of ['aria-label','title','placeholder']){
    const value=node.getAttribute(attribute);
    if(value in translations)labels.push(()=>node.setAttribute(attribute,T(value)));
  }
}
for(const node of $$('.signature small,#contents,#failure,#run,#sheet')){
  for(const part of node.childNodes){
    if(part.nodeType!==Node.TEXT_NODE)continue;
    const value=part.data.trim();
    if(value in translations)labels.push(()=>part.data=T(value));
  }
}
function applyEdition(id){
  document.documentElement.lang=selector.value=locale=id;
  picker.firstChild.textContent=({en:'EN',es:'ES',ja:'日本語'})[id];
  for(const update of labels)update();
  for(const g of list){
    g.title=T(g.original);
    if(g.motion)g.motion.tab=T(g.motion.original);
    for(const entry of images(g)){
      entry.title=T(entry.original);
      if(entry.subject)entry.topic=T(entry.subject);
    }
  }
  originalSpreads.forEach((s,i)=>spreads[i]=T(s));
  if(window.frameElement){
    window.frameElement.title=T('Velika’s Grimoire');
    parent.document.documentElement.lang=id;
    parent.document.title=T('Velika’s Grimoire');
  }
}
selector.onchange=()=>{
  rememberLanguage('voice',selector.value);
  applyEdition(selector.value);
  // Keep the live video element and its clock when relabelling the film.
  if(tab==='motion'){
    const [speed,reset]=$$('#options button');
    chapter();
    $('video').setAttribute('aria-label',T('Across the Plains'));
    $$('.steps button').forEach((b,i)=>{
      b.title=T('Pose ')+(i+1)+' · '+group.motion.cels[i].hold+T(' frames');
      b.setAttribute('aria-label',b.title);
    });
    speed.textContent=T('½ speed');
    reset.innerHTML=icon('reset')+' '+T('Replay');
    $('#options').append(speed,reset);
    pager(group.motion.cels.length);
  }else render();
};
const requested=window.frameElement?.dataset.language;
applyEdition(['en','es','ja'].includes(requested)?requested:savedLanguage('voice','en'));
render();

// The page being lifted is a temporary printed copy. Render the destination
// underneath but leave the address alone until the release actually commits.
(function bindPageTurns(){
  const leaf=document.querySelector('.leaf');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let drag=null, animation=0, suppressClick=false;
  const bound=(x,a,b)=>Math.max(a,Math.min(x,b));
  const box=(name,parent)=>{
    const node=document.createElement('div');
    node.className=name;parent.append(node);return node;
  };
  function destination(direction){
    if(tab==='art'){
      const step=page+direction;
      if(step>=0 && step*pageSize<group.pieces.length)return path(tab,group,step);
      const next=list[(list.indexOf(group)+direction+list.length)%list.length];
      return path('art',next,direction===1?0:Math.ceil(next.pieces.length/pageSize)-1);
    }
    if(tab==='details'){
      const step=page+direction;
      if(step<0)return path('art',home);
      if(step*pageSize>=group.plates.length)return path('cels',cycle);
      return path(tab,group,step);
    }
    if(tab==='cels')return direction===1?path('art',home):path('details',home,Math.ceil(home.plates.length/5)-1);
  }
  let hint=null;
  function clearHint(){
    if(!hint)return;
    cancelAnimationFrame(hint.frame);
    window.scouts?.fold(null);
    hint.host.remove();
    leaf.classList.remove('lifted');
    hint=null;
  }
  function flutter(ms){
    const s=hint;
    const dt=bound((ms-s.last)/1000,.003,.04);
    s.last=ms;
    const k=1-Math.exp(-dt*(s.goal?13:18));
    s.p+=(s.goal-s.p)*k;
    s.bend+=(s.corner-s.bend)*k;
    paint(s);
    if(Math.abs(s.goal-s.p)>.00015||Math.abs(s.corner-s.bend)>.001)s.frame=requestAnimationFrame(flutter);
    else if(!s.goal)clearHint();
    else s.frame=0;
  }
  function lift(goal,corner){
    if(!hint)return;
    if(!hint.frame){
      hint.last=performance.now();
      hint.frame=requestAnimationFrame(flutter);
    }
    hint.goal=goal;
    hint.corner=corner??hint.bend;
  }
  // A press on a link is still a click until it travels far enough to turn.
  // Include the sheet's margins and the full bookmark and pagination labels.
  function grip(e){
    if(tab==='motion'||index.open||viewer.open||e.target.closest('input,textarea,select,video,.edition,#soundscape,dialog'))return;
    const r=leaf.getBoundingClientRect();
    const x=bound(e.clientX-r.left,0,r.width),y=bound(e.clientY-r.top,0,r.height);
    const dir=x<r.width/2?-1:1;
    const edge=Math.min(x,r.width-x),end=Math.min(y,r.height-y);
    const corner=bound(1-end/176,0,1);
    const reach=bound(r.width*.055,38,86)+corner*68;
    const rim=bound(1-end/24,0,1);
    const tabGrip=!!e.target.closest('#ribbon,#contents,#turn button,.foot-start a');
    const near=tabGrip||edge<reach||rim>0;
    if(!near&&(!leaf.contains(e.target)||e.target.closest('a,label,button:not(.tile)')))return;
    return {r,y,dir,edge,corner,reach,rim,near,tabGrip};
  }
  document.addEventListener('pointermove',e=>{
    if(drag||e.buttons||e.pointerType!=='mouse'||reduced.matches)return;
    const zone=grip(e);
    if(!zone?.near){lift(0);return}
    const {r,y,dir,edge,corner,reach,rim,tabGrip}=zone;
    if(hint?.dir!==dir)clearHint();
    const bend=(y<r.height/2?-1:1)*.70*(tabGrip?1:corner*(2-corner));
    if(!hint){
      // A hint only paints the back of the sheet. No page is rendered,
      // cloned or entered into history until the drag exceeds its threshold.
      const host=box('fold-clip hint',document.body);
      host.inert=true;host.setAttribute('aria-hidden','true');
      Object.assign(host.style,{width:r.width+'px',height:r.height+'px',left:r.left+scrollX+'px',top:r.top+scrollY+'px'});
      const paper=box('underleaf',host),shadow=box('falloff',host),back=box('verso',host);
      hint={dir,host,paper,width:r.width,height:r.height,grip:y,shadow,back,ridge:box('ridge',back),p:0,angle:0,bend};
      leaf.classList.add('lifted');
    }
    hint.grip=y;
    // Uncover more of the verso on approach. Over a link, leave the type
    // exposed and keep the open corner outside the pointer hotspot.
    const depth=Math.max(0,1-edge/reach,rim*.73)**.63;
    const extent=bound(r.width*.075,70,114);
    const turn=depth*(22+(extent-22)*corner);
    const peek=tabGrip?bound(r.width*.023,19,32):turn;
    lift(peek/r.width,bend);
  });
  document.documentElement.addEventListener('pointerleave',()=>{if(!drag)lift(0)});
  for(const name of ['scroll','hashchange','blur','resize','pagehide','keydown','click'])window.addEventListener(name,clearHint,true);
  reduced.addEventListener('change',clearHint);
  function begin(s){
    const from=leaf.cloneNode(true);
    s.title=document.title;
    s.to=destination(s.dir);
    s.was=location.hash;
    s.top=scrollY;
    if(!s.to)return;
    const r=leaf.getBoundingClientRect();
    s.height=r.height;s.width=r.width;
    s.grip=bound(s.y-r.top,0,r.height);
    leaf.style.minHeight=r.height+'px';
    document.body.classList.add('folding');
    // Keep focus, scroll anchoring and live controls out of the turning sheet.
    if(reduced.matches)return;
    render(s.to);
    s.nextTitle=document.title;
    document.title=s.title;
    const host=box('fold-clip',document.body);
    host.inert=true;host.setAttribute('aria-hidden','true');
    Object.assign(host.style,{width:r.width+'px',height:r.height+'px',left:r.left+scrollX+'px',top:r.top+s.top+'px'});
    s.host=host;
    s.shadow=box('falloff',host);
    const stack=box('fold-stack',host);
    stack.append(from);s.front=from;
    s.back=box('verso',stack);
    s.ridge=box('ridge',s.back);
  }
  // Clip a rectangle against the signed distance to the crease. Reflection
  // fixes points on the hinge exactly even as the finger moves vertically.
  function half(w,h,nx,ny,b,sign){
    const quad=[[0,0],[w,0],[w,h],[0,h]],result=[];
    const dist=p=>sign*(nx*p[0]+ny*p[1]-b);
    for(let i=0;i<4;i++){
      const p=quad[i],q=quad[(i+1)%4],a=dist(p),d=dist(q);
      if(a>=0)result.push(p);
      if((a>=0)!==(d>=0)){
        const t=a/(a-d);result.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
      }
    }
    if(result.length<3)return 'polygon(0 0,0 0,0 0)';
    return 'polygon('+result.map(p=>p[0].toFixed(2)+'px '+p[1].toFixed(2)+'px').join(',')+')';
  }
  function paint(s){
    if(!s.host)return;
    const w=s.width,h=s.height;
    const p=bound(s.p,0,1);
    const roll=Math.sin(s.angle)*Math.sin(Math.PI*Math.min(1,p*2+.05))*(1-p);
    const blend=s.front?Math.max(0,1-7*p):1;
    const ny=roll*(1-blend)+(s.bend??roll)*blend;
    const nx=s.dir*Math.sqrt(1-ny*ny);
    const high=Math.max(0,nx*w)+Math.max(0,ny*h);
    const grip=ny>0?h-s.grip:s.grip;
    const b=high-(Math.abs(nx)*w*p+Math.min(grip*Math.abs(ny),w*p*.42));
    const length=Math.abs(nx)*w+Math.abs(ny)*h;
    const origin=b-high+length;
    const angle=Math.atan2(nx,-ny)+'rad';
    const radius=s.front?bound(w*.085,30,120)*Math.min(1,p*14):Math.min(48,p*w*.78);
    const gradient=stops=>'linear-gradient('+angle+','+stops.map(([offset,color])=>color+' '+(origin+offset*radius).toFixed(2)+'px').join(',')+')';
    if(s.front)s.front.style.clipPath=half(w,h,nx,ny,b,-1);
    else s.host.style.opacity=String(Math.min(1,w*p*.24));
    s.back.style.clipPath=half(w,h,nx,ny,b,1);
    if(s.paper)s.paper.style.clipPath=s.back.style.clipPath;
    s.back.style.transform='matrix('+[1-2*nx*nx,-2*nx*ny,-2*nx*ny,1-2*ny*ny,2*b*nx,2*b*ny].join(',')+')';
    s.ridge.style.background=gradient([[0,'#2a110892'],[.11,'#49241636'],[.36,'#fff3d554'],[.75,'#ad755611'],[1.32,'#401c111c'],[2.5,'#401c1100']]);
    s.shadow.style.background=gradient([[-2,'#24130a00'],[-.55,'#24130a35'],[0,'#24130a71'],[.44,'#341d1050'],[1.65,'#31170800']]);
    // The light follows the physical paper even if the pointer stops or reverses.
    const host=s.bounds??=s.host.getBoundingClientRect();
    const cy=bound(s.grip+(s.dy||0)*.46,0,h);
    // At a steep angle only part of the outer edge is lifted. Choose a
    // contact within that segment before reflecting it across the crease.
    const edgeX=s.dir===1?w:0;
    const contact=ny>.0001?h:0;
    const endY=Math.abs(ny)>.0001?bound((b-nx*edgeX)/ny,0,h):h;
    const room=Math.abs(contact-endY);
    const inward=bound(Math.abs(cy-contact),0,room);
    const yOnFold=contact+Math.sign(endY-contact)*Math.min(inward,room-bound(room*.32,0,66));
    const flapY=contact+Math.sign(endY-contact)*Math.min(inward,room-bound(room*.64,0,120));
    const cx=bound((b-ny*yOnFold)/nx,0,w);
    const depth=Math.max(0,nx*edgeX+ny*flapY-b);
    window.scouts?.fold({x:host.left+cx,y:host.top+yOnFold,nx,ny,dir:s.dir,turn:!!s.front,touch:s.touch,
      pointX:host.left+edgeX-2*nx*depth,pointY:host.top+flapY-2*ny*depth});
    s.shadow.style.opacity=String(Math.min(1,(1-p)*4,p*65));
  }
  function finish(s,complete,foreign=false){
    cancelAnimationFrame(animation);
    window.scouts?.fold(null);
    s.host?.remove();
    drag=null;
    document.body.classList.remove('folding');
    leaf.style.removeProperty('min-height');
    if(!s.to||foreign)return;
    if(complete){
      // The page is already in place. Update history without a second render.
      if(!s.host)render(s.to);
      history.pushState(null,'',s.to);
      if(s.nextTitle)document.title=s.nextTitle;
      if(s.top>0)window.scrollTo(0,0);
    }else{
      render(s.was);
      window.scrollTo(0,s.top);
    }
  }
  function release(s,commit){
    if(!s.to||reduced.matches){finish(s,commit);return}
    const target=commit?1:0;
    s.settling=true;
    let last=performance.now();
    function settle(time){
      // Semi-implicit damped spring, bounded steps also handle a suspended tab.
      const dt=bound((time-last)/1000,.002,.033);last=time;
      for(let j=0;j<4;j++){
        s.speed+=((target-s.p)*248-s.speed*26)*dt/4;
        s.p+=s.speed*dt/4;
      }
      s.angle*=Math.exp(-dt*5);
      s.dy*=Math.exp(-dt*5);
      if(Math.abs(target-s.p)<.002||s.p<0||s.p>1){finish(s,commit);return}
      paint(s);animation=requestAnimationFrame(settle);
    }
    animation=requestAnimationFrame(settle);
  }
  document.addEventListener('pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0)return;
    const zone=grip(e);
    if(!zone)return;
    suppressClick=false;
    drag={id:e.pointerId,touch:e.pointerType!=='mouse',near:zone.near,x:e.clientX,y:e.clientY,last:e.timeStamp,p:0,speed:0,angle:0};
  });
  document.addEventListener('dragstart',e=>{if(drag)e.preventDefault()});
  document.addEventListener('pointermove',e=>{
    const s=drag;
    if(!s||s.id!==e.pointerId||s.settling)return;
    const dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.to){
      const slope=s.near ? .57 : 1.15;
      if(Math.abs(dy)>12&&Math.abs(dx)<Math.abs(dy)*slope){clearHint();drag=null;return}
      if(Math.abs(dx)<(s.near?5:9)||Math.abs(dx)<Math.abs(dy)*slope)return;
      s.dir=dx<0?1:-1;
      if(hint?.dir===s.dir){s.lift=hint.p;s.bend=hint.bend}
      clearHint();
      leaf.setPointerCapture(e.pointerId);
      begin(s);
      if(!s.to){drag=null;return}
      suppressClick=true;
    }
    s.dy=dy;
    const distance=Math.max(0,-dx*s.dir);
    const p=bound(.5*distance/s.width,0,.5)+(s.lift||0)*bound(1-3*distance/s.width,0,1);
    // The automatic curl contributes neither velocity nor travel to a flick.
    const dt=Math.max(.005,(e.timeStamp-s.last)/1000);
    const travel=.5*distance/s.width;
    s.speed=bound(s.speed*.34+.66*(travel-(s.travel||0))/dt,-2,2);
    s.travel=travel;
    s.p=p;s.last=e.timeStamp;
    const pull=(s.grip/s.height-.5)*.49;
    s.angle=bound(pull-dy/Math.max(84,distance),-.74,.74);
    paint(s);
  });
  const drop=e=>{
    // Touch starts on a child. Ignore the first transfer to the stable leaf.
    if(e.type==='lostpointercapture'&&leaf.hasPointerCapture(e.pointerId))return;
    const s=drag;
    if(!s||s.id!==e.pointerId||s.settling)return;
    if(!s.to){clearHint();drag=null;return}
    const flick=e.timeStamp-s.last<100?s.speed:0;
    release(s,e.type==='pointerup'&&(s.travel>.135||s.travel>.046&&flick>.67)&&flick>-.85);
  };
  for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,drop);
  document.addEventListener('click',e=>{
    if(!suppressClick||e.detail===0)return;
    e.preventDefault();e.stopImmediatePropagation();suppressClick=false;
  },true);
  document.addEventListener('pointerdown',()=>{suppressClick=false},true);
  // An external navigation or a resize must never strand a half-turned page.
  window.addEventListener('hashchange',()=>{if(drag)finish(drag,false,true)},true);
  for(const name of ['resize','blur','pagehide'])window.addEventListener(name,()=>{if(drag)finish(drag,false)});
  window.addEventListener('keydown',e=>{
    if(!drag?.to)return;
    e.stopImmediatePropagation();e.preventDefault();
    if(e.key==='Escape')finish(drag,false);
  },true);
})();

(function ambience(){
  const toggleButton=document.createElement('button');
  toggleButton.id='ambience';
  toggleButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 17V6l12-3v12M8 10l12-3"/><ellipse cx="5" cy="18" rx="3" ry="2.4"/><ellipse cx="17" cy="16" rx="3" ry="2.4"/></svg>';
  toggleButton.setAttribute('aria-expanded','false');
  toggleButton.setAttribute('aria-controls','soundscape');
  $('.edition').after(toggleButton);
  const panel=document.createElement('div');
  panel.id='soundscape';panel.hidden=true;
  panel.innerHTML='<strong></strong><div><button id="music" type="button"></button><input id="level" type="range" min="0" max="100"></div>'+
    '<label><span></span><input type="checkbox" id="backgroundMusic"></label>'+
    '<label><span></span><input type="checkbox" id="scouts"></label><label><span></span><input type="checkbox" id="dust"></label>';
  $('.tools').append(panel);
  const level=$('#level'),music=$('#music');
  const background=$('#backgroundMusic');
  background.checked=store.read('backgroundMusic',false);
  background.onchange=()=>{
    store.write('backgroundMusic',background.checked);
    start();
  };
  let ctx,part,timer;
  let volume=store.read('volume',30),enabled=store.read('music',true);
  level.value=volume;
  const motion=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  function labels(){
    toggleButton.title=T('Sound and effects');
    toggleButton.setAttribute('aria-label',toggleButton.title);
    panel.querySelector('strong').textContent=T('Ambience');
    music.textContent=T('Music');
    background.previousElementSibling.textContent=T('Play music in background');
    level.setAttribute('aria-label',T('Music volume'));
    for(const [key,text] of [['scouts','Scoutflies'],['dust','Dust motes']]){
      const input=$('#'+key);
      input.previousElementSibling.textContent=T(text);
      input.checked=window.scouts.enabled[key]&&!motion.matches;
      input.disabled=motion.matches;
      input.onchange=()=>window.scouts.set(key,input.checked);
    }
  }
  labels();
  selector.addEventListener('change',labels);
  motion.addEventListener('change',labels);
  function close(){
    panel.hidden=true;toggleButton.setAttribute('aria-expanded','false');
  }
  toggleButton.onclick=()=>{
    panel.hidden=!panel.hidden;
    toggleButton.setAttribute('aria-expanded',String(!panel.hidden));
  };
  document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&!toggleButton.contains(e.target))close()},true);
  document.addEventListener('focusin',e=>{if(!panel.contains(e.target)&&e.target!==toggleButton)close()});
  addEventListener('hashchange',close);
  addEventListener('keydown',e=>{if(!panel.hidden&&e.key==='Escape'){close();toggleButton.focus()}});
  function update(){
    const playing=enabled&&volume>0&&ctx?.state==='running';
    toggle(music,!!playing);
    toggleButton.classList.toggle('audible',!!playing);
    if(!part)return;
    const film=document.querySelector('video');
    const attenuation=film&&!film.paused ? .22 : 1;
    const audible=playing&&(!document.hidden||background.checked);
    const value=audible?volume/100*attenuation:0;
    part.bus.gain.setTargetAtTime(value,ctx.currentTime,value ? .32 : .055);
    clearInterval(timer);
    if(value){part.schedule();timer=setInterval(part.schedule,650)}
  }
  function start(existing,muted,limit,score){
    if(existing){
      ctx=existing;part=score;
      ctx.onstatechange=update;
      if(muted)enabled=false;
      if(limit!==undefined&&limit!==30)level.value=volume=Math.min(volume,limit);
    }
    if(!enabled||!volume||!window.AudioContext){update();return}
    ctx??=new AudioContext();
    if(!part){
      part=nightMusic(ctx);
      part.bus.gain.value=0;
      part.bus.connect(ctx.destination);
      ctx.onstatechange=update;
    }
    if(ctx.state==='suspended')ctx.resume().then(update,update);
    update();
  }
  window.startMusic=start;
  music.onclick=()=>{
    enabled=music.getAttribute('aria-pressed')!=='true';
    if(enabled&&!volume)level.value=volume=30;
    store.write('music',enabled);store.write('volume',volume);start();
  };
  level.oninput=()=>{
    volume=Number(level.value);enabled=volume>0;
    store.write('music',enabled);store.write('volume',volume);start();
  };
  for(const name of ['play','pause','visibilitychange'])document.addEventListener(name,update,true);
  addEventListener('pagehide',()=>{clearInterval(timer);ctx?.suspend().catch(()=>{})});
  addEventListener('pageshow',e=>{if(e.persisted&&ctx)start()});
  // Direct links have no unlocked audio clock. Wait for a real interaction.
  function unlock(e){
    if(!e.isTrusted||ctx||e.target.closest('#soundscape,#ambience,.signature')||document.hidden)return;
    start();
  }
  document.addEventListener('click',unlock,true);
  document.addEventListener('pointerup',unlock,true);
  update();
})();

// The viewer loads the full plate. A single pose is the one exception:
// it occupies part of a sheet and is assembled on the transparent canvas.
const saveArt=$('#download');
function labelDownload(){
  const kind=beat>=0?'Download pose':current.play?'Download sheet':'Download drawing';
  const label=T(kind)+(beat>=0?' (PNG)':' (WebP)');
  saveArt.title=label;
  saveArt.setAttribute('aria-label',label);
}
edition.linkOriginal=()=>{saveArt.disabled=true};
img.addEventListener('load',()=>{saveArt.disabled=false});
saveArt.onclick=()=>{
  const link=document.createElement('a');
  const name='Velika - '+current.title.replace(/[\\/:*?"<>|]+/g,'').trim();
  if(beat<0){
    link.href=img.src;
    link.download=name+'.webp';
    link.click();
    return;
  }
  // Snapshot the selected exposure before playback advances. Zoom and
  // background colour only affect the display, never the canvas bitmap.
  link.download=name+' - '+T('Pose ')+pad(beat+1)+'.png';
  flip.toBlob(blob=>{
    if(!blob){
      const error=document.createElement('span');
      error.className='download-error';
      error.setAttribute('role','alert');
      error.textContent=T('Could not save this pose. Try again.');
      viewer.append(error);
      setTimeout(()=>error.remove(),4000);
      return;
    }
    const url=URL.createObjectURL(blob);
    link.href=url;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  },'image/png');
};
