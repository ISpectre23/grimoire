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
