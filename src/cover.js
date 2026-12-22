'use strict';
const find = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motion = find('#motion'), portrait = find('.velika'), cover = find('main'), film = find('#film');
const skip = find('#skip'), pause = find('#pause'), volume = find('#volume'), sound = find('#sound');
const language = find('#language'), statusLine = find('#status');
const dialogue = makeDialogue(find('#subs'),()=>resolveLanguage(language.value));
const words = {
  en: ['Oh…','You found my book.','How terribly curious of you…','Hunter.'],
  es: ['Oh…','Has encontrado mi libro.','Qué curioso eres…','Cazador.'],
  ja: ['あら……','私の本、見つけたのね。','ずいぶん好奇心旺盛なのね……','ハンターさん。']
};
const chuckle={
  en: ['Oh…','You found my book?','Heh…','A curious one, aren’t you…','Hunter?'],
  es: ['Oh…','¿Has encontrado mi libro?','Je, je…','Qué curioso eres…','Cazador.'],
  ja: ['あら……','私の本、見つけちゃったの？','ふふっ……','物好きね、','ハンターさん。']
};
const tracks={
  en: {file:'threshold.mp3',
    script:words,starts:[2020,3250,6210,9950],ends:[3070,5460,9740,11420]},
  es: {file:'threshold-es.mp3',
    script:words,starts:[2020,3580,6680,9800],ends:[3040,5800,9210,11390]},
  ja: {file:'threshold-ja.mp3',
    script:chuckle,starts:[2020,3240,6670,8260,9840],ends:[3020,6200,7860,9740,11390]}
};
const editions=find('.editions'),voice=find('#voice'),coverMusic=find('#coverMusic'),coverLanguage=find('#coverLanguage');
for(const option of language.options){
  coverLanguage.append(option.cloneNode(true));
  if(option.value!=='off')voice.append(option.cloneNode(true));
}
let bookLanguage='en',spoken='en';
// Keep the link to the book distinct from an explicit choice of the same language.
function resolveLanguage(choice){
  return choice==='book'?bookLanguage:choice;
}
function showChoice(picker,key){
  const caption=picker.previousElementSibling;
  caption.lang=picker.lang;
  caption.textContent=picker.value==='book'
    ?word(key,bookLanguage)+' · '+word('Auto',bookLanguage)
    :picker.selectedOptions[0].textContent;
}
function syncVoice(){
  spoken=resolveLanguage(voice.value);
  voice.lang=spoken;
  showChoice(voice,'Voice');
}
function syncSubtitles(value){
  for(const picker of [coverLanguage,language]){
    picker.value=value;
    picker.lang=value==='off'?bookLanguage:resolveLanguage(value);
  }
  showChoice(coverLanguage,'Subtitles');
}
function restoreCoverLanguages(){
  voice.value=savedLanguage('narration',voice.value);
  selectEdition(savedLanguage('edition',bookLanguage),savedLanguage('subtitles',language.value));
}
function selectEdition(id,subtitles=language.value){
  bookLanguage=id;
  for(const picker of [voice,coverLanguage,language]){
    const auto=picker.querySelector('[value=book]');
    auto.textContent=word(picker===language?'Auto':'Same as book',id);
    auto.lang=id;
    const off=picker.querySelector('[value=off]');
    if(off){
      off.textContent=word(picker===language?'Subs off':'Subtitles off',id);
      off.lang=id;
    }
  }
  syncVoice();
  musicLabel();
  find('.open').textContent=word('Approach her',id);
  const direct=find('.direct');
  direct.textContent=word(id==='en'?'Skip':'Skip introduction',id);
  direct.setAttribute('aria-label',word('Skip introduction',id));
  find('.open').lang=direct.lang=skip.lang=id;
  skip.firstChild.textContent=word('Skip',id)+' ';
  syncSubtitles(subtitles);
  document.documentElement.lang=id;
  document.title=word('Velika’s Grimoire',id);
  cover.setAttribute('aria-label',document.title);
  editions.setAttribute('aria-label',word('Book language',id));
  film.setAttribute('aria-label',word('Velika’s invitation',id));
  for(const [el,key] of [[motion,still?'Play animation':'Pause animation'],[pause,'Pause'],[sound,'Mute'],[volume,'Volume'],[voice,'Voice'],[language,'Subtitles'],[coverLanguage,'Subtitles']]){
    label(el,key);
  }
  for(const button of editions.querySelectorAll('button')){
    button.setAttribute('aria-pressed',String(button.dataset.edition===id));
  }
}
const label=(el,key)=>{el.title=word(key,bookLanguage);el.setAttribute('aria-label',el.title)};
for(const button of editions.querySelectorAll('button'))button.onclick=()=>{
  selectEdition(button.dataset.edition);
  rememberLanguage('edition',bookLanguage);
};
voice.onchange=()=>{
  syncVoice();
  rememberLanguage('narration',voice.value);
};
editions.hidden=false;
find('.playback').hidden=false;
function subtitleCues(id){
  // The chosen performance determines the clock even for translated text.
  const {starts,ends,script}=tracks[id];
  return Object.fromEntries(Object.entries(script).map(([lang,lines])=>[lang,lines.map((text,i)=>({
    text,startMs:starts[i],endMs:ends[i]
  }))]));
}
let cues;
let still=false,active=false,ready=false,paused=false,muted=false,finished=false;
let context,gain,buffer,source,started=0,position=0,scene,initial,raf,idleTimer;
let underscore,scoreTimer;
let musicEnabled=musicSetting('music',true),musicLevel=musicSetting('volume',30);
const standing=readingRig(portrait.parentElement).then(holder=>{
  let drawn=-Infinity;
  // Only the quiet reading exposures belong to the threshold. Let her
  // finish the gesture when the visitor actually approaches.
  const start=performance.now();
  function breathe(ms){
    if(finished||active&&film.contains(holder))return;
    if(!still&&!reduced.matches&&ms-drawn>=1000/30){
      drawn=ms;
      holder.setPose((10.4+1.08*Math.sin((ms-start)*.00114))%10.4);
    }
    requestAnimationFrame(breathe);
  }
  breathe(start);
  portrait.style.visibility='hidden';
  return holder;
}).catch(()=>null);
const clock=()=>context ? context.currentTime : performance.now()/1000;
const now=()=>paused ? position : Math.min(15.89,clock()-started);
restoreCoverLanguages();
function preferences(){
  document.body.classList.toggle('frozen',still);
  motion.hidden=reduced.matches;
  if(!find('.plate #reading'))portrait.src=still?'./velika.svg#still':'./velika.svg';
  label(motion,still?'Play animation':'Pause animation');
  motion.querySelector('path').setAttribute('d',still?'M5 3v14l11-7z':'M5 3h3v14H5zM12 3h3v14h-3z');
  if(reduced.matches && active) enter();
}
motion.onclick=()=>{still=!still;preferences()};
reduced.addEventListener('change',preferences);
motion.hidden=reduced.matches;
try{
  if(localStorage.getItem('grimoire.visited')){
    find('.direct').hidden=false;
  }
}catch{}
function activity(){
  film.classList.remove('quiet');
  clearTimeout(idleTimer);
  if(!paused)idleTimer=setTimeout(()=>film.classList.add('quiet'),2200);
}
function musicSetting(key,fallback){
  try{return JSON.parse(localStorage.getItem('velika.reader.'+key))??fallback}catch{return fallback}
}
function musicLabel(){
  const requested=musicEnabled&&musicLevel>0;
  const playing=requested&&context?.state==='running';
  coverMusic.toggleAttribute('data-playing',!!playing);
  coverMusic.toggleAttribute('data-waiting',requested&&!playing);
  label(coverMusic,playing?'Mute music':'Play music');
}
function startScore(){
  if(!musicEnabled||!musicLevel)return;
  if(!underscore){
    underscore=nightMusic(context);
    underscore.bus.gain.value=0;
    underscore.bus.connect(context.destination);
  }
  underscore.schedule();
  clearInterval(scoreTimer);
  scoreTimer=setInterval(underscore.schedule,650);
}
function mixCover(){
  if(active||finished)return;
  musicLabel();
  const audible=musicEnabled&&musicLevel>0&&context?.state==='running'&&
    (!document.hidden||musicSetting('backgroundMusic',false));
  if(audible)startScore();
  else clearInterval(scoreTimer);
  underscore?.bus.gain.setTargetAtTime(audible?musicLevel/100:0,context.currentTime,audible ? .32 : .035);
}
function listen(gesture=false){
  if(active||finished||!musicEnabled||!musicLevel||!window.AudioContext)return;
  try{
    // Autoplay may leave the clock suspended. Wait for a gesture without
    // blocking the cover or marking the user's music preference as muted.
    context??=new AudioContext();
    context.onstatechange=mixCover;
    if(gesture&&context.state!=='running')context.resume().catch(musicLabel);
    mixCover();
  }catch{musicLabel()}
}
coverMusic.hidden=!window.AudioContext;
coverMusic.onclick=()=>{
  musicEnabled=!coverMusic.hasAttribute('data-playing');
  if(musicEnabled&&!musicLevel)musicLevel=30;
  try{
    localStorage.setItem('velika.reader.music',JSON.stringify(musicEnabled));
    localStorage.setItem('velika.reader.volume',JSON.stringify(musicLevel));
  }catch{}
  if(musicEnabled)listen(true);
  else mixCover();
};
cover.addEventListener('click',e=>{
  if(e.isTrusted&&!e.target.closest('a,#motion,#coverMusic')&&context?.state!=='running')listen(true);
});
listen();
function setVolume(){
  sound.toggleAttribute('data-muted',muted||volume.value==='0');
  label(sound,muted||volume.value==='0'?'Unmute':'Mute');
  if(!gain)return;
  const level=muted?0:Number(volume.value)/100;
  // Keep the melody in time and leave room for the narration.
  const levelMusic=musicEnabled?Math.min(level,musicLevel/100)*.62:0;
  underscore?.bus.gain.setTargetAtTime(levelMusic,context.currentTime,levelMusic ? .105 : .022);
  gain.gain.cancelScheduledValues(context.currentTime);
  if(!source || paused)gain.gain.value=level;
  else gain.gain.setTargetAtTime(level,context.currentTime,.015);
}
sound.onclick=()=>{
  if(volume.value==='0'){volume.value='30';muted=false}
  else muted=!muted;
  setVolume();
};
volume.oninput=()=>{muted=false;setVolume()};
async function soundtrack(){
  try{
    context??=new AudioContext();
    context.onstatechange=null;
    const unlocked=context.resume();
    gain=context.createGain();
    gain.gain.value=.3;
    gain.connect(context.destination);
    const bytes=await fetch('./'+tracks[spoken].file).then(r=>r.arrayBuffer());
    buffer=await context.decodeAudioData(bytes);
    await unlocked;
    if(context.state!=='running')throw Error('Playback unavailable');
    setVolume();
  }catch{
    clearInterval(scoreTimer);
    if(context)context.close().catch(()=>{});
    context=null;buffer=null;underscore=null;
    sound.hidden=volume.hidden=true;
  }
}
function play(){
  if(context){
    context.resume().catch(()=>{});
    source=context.createBufferSource();
    source.buffer=buffer;
    source.connect(gain);
    source.start(0,position);
    startScore();
    setVolume();
  }
  started=clock()-position;
  paused=false;
  label(pause,'Pause');
  pause.removeAttribute('data-paused');
  activity();
  frame();
}
function halt(keepMusic=false){
  position=now();
  paused=true;
  if(keepMusic&&musicEnabled&&underscore&&!muted&&volume.value!=='0'){
    underscore.schedule();
  }else{
    clearInterval(scoreTimer);
    context?.suspend().catch(()=>{});
  }
  if(source){source.stop();source=null}
  cancelAnimationFrame(raf);
  label(pause,'Play');
  pause.setAttribute('data-paused','');
  activity();
}
function toggle(){if(ready && active)paused?play():halt()}
pause.onclick=toggle;
film.addEventListener('pointermove',activity);
film.addEventListener('pointerdown',activity);
coverLanguage.onchange=language.onchange=e=>{
  syncSubtitles(e.currentTarget.value);
  rememberLanguage('subtitles',language.value);
  if(ready)dialogue(cues,now()*1000);
};
document.addEventListener('visibilitychange',()=>{
  if(!active&&!finished)mixCover();
  if(active&&ready&&document.hidden&&!paused)halt(musicSetting('backgroundMusic',false));
});
document.addEventListener('keydown',e=>{
  if(!active){
    if(!finished&&!reduced.matches&&e.code==='Space'&&e.target===document.body){e.preventDefault();motion.click()}
    return;
  }
  if(e.key==='Escape'){e.preventDefault();enter()}
  if(e.target.closest('input,button,select,a'))return;
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(e.key.toLowerCase()==='m')sound.click();
});
let reader,loaded=false;
function prepareBook(){
  if(reader)return;
  reader=document.createElement('iframe');
  reader.id='reader';reader.title=document.title;reader.dataset.language=bookLanguage;
  reader.inert=true;reader.style.opacity='0';
  reader.onload=async()=>{
    try{
      const doc=reader.contentDocument;
      if(!doc.querySelector('#collection-data'))return;
      await Promise.all([doc.fonts.ready,...Array.from(doc.querySelectorAll('.tile img'),im=>im.decode())]);
      loaded=true;
      reader.style.opacity='1';
    }catch{loaded=false}
  };
  reader.src=skip.href;
  document.body.append(reader);
}
function enter(){
  if(finished)return;
  active=false;finished=true;
  try{localStorage.setItem('grimoire.visited','1')}catch{}
  cancelAnimationFrame(raf);
  clearTimeout(idleTimer);
  clearInterval(scoreTimer);
  if(source){source.stop();source=null}
  const score=loaded&&reader.contentWindow.startMusic;
  if(context){
    if(score&&buffer)score(context,muted||volume.value==='0',Number(volume.value),underscore);
    else context.close().catch(()=>{});
  }
  if(!loaded){location.replace(skip.href);return}
  // Keep the already painted first spread under the last turning leaf.
  film.remove();cover.remove();
  reader.inert=false;
  reader.focus();
  history.replaceState(null,'',skip.href);
}
skip.onclick=e=>{e.preventDefault();enter()};
function frame(){
  if(!active||paused)return;
  const t=now();
  if(t>7)prepareBook();
  scene.draw(t,initial);
  dialogue(cues,1000*t);
  if(loaded && t>15.04)film.style.opacity=String(1-ease(15.04,15.82,t));
  if(t>=15.86){enter();return}
  raf=requestAnimationFrame(frame);
}
window.addEventListener('resize',()=>{if(ready&&active)scene.draw(now(),initial)});
window.addEventListener('pagehide',()=>{
  if(finished)return;
  clearInterval(scoreTimer);
  context?.suspend().catch(()=>{});
});
window.addEventListener('pageshow',e=>{
  // The reader can change editions while the browser keeps the old cover alive.
  if(!active&&!finished)restoreCoverLanguages();
  if(!e.persisted)return;
  if(finished){location.reload();return}
  musicEnabled=musicSetting('music',musicEnabled);
  musicLevel=musicSetting('volume',musicLevel);
  if(!active){mixCover();listen(true)}
});
async function openBook(e){
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||reduced.matches)return;
  e.preventDefault();
  if(active||finished)return;
  window.scouts?.hide();
  active=true;
  cues=subtitleCues(spoken);
  const audio=soundtrack();
  film.hidden=false;
  cover.inert=true;
  pause.disabled=true;
  if(!e.detail)skip.focus({preventScroll:true});
  const delay=setTimeout(()=>{if(!ready)statusLine.textContent=word('Opening the grimoire…',bookLanguage)},480);
  const limit=setTimeout(()=>{if(!ready)enter()},14000);
  try{
    [scene]=await Promise.all([createScene(film,standing,spoken,bookLanguage),audio]);
    if(finished)return;
    initial=portrait.getBoundingClientRect();
    portrait.style.visibility='hidden';
    statusLine.textContent='';
    pause.disabled=false;ready=true;
    play();
    document.body.classList.add('playing');
    if(document.hidden)halt(musicSetting('backgroundMusic',false));
  }catch(error){console.error(error);enter()}
  finally{clearTimeout(delay);clearTimeout(limit)}
}
for(const link of document.querySelectorAll('.plate a, .open')) link.addEventListener('click',openBook);
