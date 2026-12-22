// Extend the open fifth and falling E–C of the invitation. Two independent
// voices share the same room. The higher one leaves every other bar empty.
function nightMusic(ctx){
  const bus=ctx.createGain(),room=ctx.createConvolver(),send=ctx.createGain();
  const response=ctx.createBuffer(2,Math.floor(ctx.sampleRate*3.2),ctx.sampleRate);
  let seed=381;
  for(let ch=0;ch<2;ch++){
    const data=response.getChannelData(ch);
    let sample=0;
    for(let i=0;i<data.length;i++){
      seed=seed*16807%2147483647;
      const t=i/ctx.sampleRate;
      sample=.64*sample+.36*(seed/1073741824-1);
      data[i]=sample*Math.min(1,t*20)*Math.exp(-2.2*t);
    }
  }
  room.buffer=response;send.gain.value=.5;
  send.connect(room).connect(bus);
  const timbre=partials=>ctx.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials));
  const bow=timbre([0,1,.24,.1,.036,.012]),harp=timbre([0,1,.32,.115,.052,.025,.013]);
  function note(midi,at,span,level,pan,plucked,detune=0){
    const tone=ctx.createOscillator(),env=ctx.createGain(),place=ctx.createStereoPanner();
    tone.setPeriodicWave(plucked?harp:bow);
    tone.frequency.value=440*2**((midi-69)/12)+detune;
    place.pan.value=pan;
    env.gain.setValueAtTime(0,at);
    if(plucked){
      env.gain.linearRampToValueAtTime(level,at+.029);
      env.gain.exponentialRampToValueAtTime(level*.28,at+span*.23);
      env.gain.exponentialRampToValueAtTime(.00002,at+span-.12);
    }else{
      env.gain.linearRampToValueAtTime(level,at+span*.33);
      env.gain.linearRampToValueAtTime(level*.79,at+span*.61);
    }
    env.gain.linearRampToValueAtTime(0,at+span);
    tone.connect(env).connect(place);place.connect(bus);place.connect(send);
    tone.start(at);tone.stop(at+span+.03);
  }
  const score=[
    [[45,52,59],[0,64,1.31,60,4.52,67]], [[41,48,57],[2.5,60,3.8,64]],
    [[48,55,62],[.6,67,1.21,71,1.88,72,5.32,64]], [[43,50,59],[]],
    [[38,45,53],[1.75,62,3.66,69,4.26,64]], [[41,48,55],[3,60]],
    [[40,47,55],[.33,59,1.6,64,4.56,67]], [[45,52,60],[1.66,71,2.38,69]],
    [[41,48,57],[0,64,2,60,4,55]], [[43,50,57],[3.3,62,4,67]],
    [[40,47,55],[.26,71,1.6,67,3.66,64]], [[45,52,59],[]],
    [[38,45,53],[.5,65,3,69,4,72]], [[41,48,55],[1.7,67,2.4,64]],
    [[43,50,60],[.4,62,1.28,59,4.53,55]], [[40,47,55],[2,59,3.68,64]]
  ];
  return {bus,bar(i,at){
    const [chord,notes]=score[i%score.length];
    chord.forEach((key,n)=>{
      const volume=[.023,.014,.009][n];
      for(const side of [-1,1])note(key,at+.22*n,10.5,volume,side*.54,false,side*(.115+n*.049));
    });
    for(let j=0;j<notes.length;j+=2){
      const pan=Math.sin(i*12+j)*.39;
      note(notes[j+1],at+.81+notes[j],5.55,j===0?.049:.035,pan,true);
    }
  }};
}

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
    '<label><span></span><input type="checkbox" id="scouts"></label><label><span></span><input type="checkbox" id="dust"></label>';
  $('.tools').append(panel);
  const level=$('#level'),music=$('#music');
  let ctx,part,timer,cursor=0,bar=0;
  let volume=store.read('volume',30),enabled=store.read('music',true);
  level.value=volume;
  const motion=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  function labels(){
    toggleButton.title=T('Sound and effects');
    toggleButton.setAttribute('aria-label',toggleButton.title);
    panel.querySelector('strong').textContent=T('Ambience');
    music.textContent=T('Music');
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
  function schedule(){
    if(!part)return;
    const now=ctx.currentTime;
    if(cursor<now)cursor=now+.06;
    while(cursor<now+1.35){
      part.bar(bar++,cursor);cursor+=7.25;
    }
  }
  function update(){
    const playing=enabled&&volume>0&&ctx?.state==='running';
    toggle(music,!!playing);
    toggleButton.classList.toggle('audible',!!playing);
    if(!part)return;
    const film=document.querySelector('video');
    const attenuation=film&&!film.paused ? .22 : 1;
    const value=playing&&!document.hidden?volume/100*attenuation:0;
    part.bus.gain.setTargetAtTime(value,ctx.currentTime,value ? .32 : .055);
    clearInterval(timer);
    if(value){schedule();timer=setInterval(schedule,650)}
  }
  function start(existing,muted,limit){
    if(existing){
      ctx=existing;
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
