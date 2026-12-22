'use strict';
(function bindScouts(){
  const root=document.documentElement;
  const paper=!!document.querySelector('.leaf');
  const simple=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const field=document.createElement('div');
  field.className='guide-lights';field.setAttribute('aria-hidden','true');
  const flock=Array.from({length:10},(_,i)=>{
    const node=document.createElement('i');
    field.append(node);
    return {node,x:0,y:0,phase:i*2.39996,r:.49+.42*((i*7)%10)/10};
  });
  const dust=document.createElement('div');
  dust.className='motes';dust.setAttribute('aria-hidden','true');
  if(paper)for(let i=0;i<32;i++){
    const mote=document.createElement('i');
    mote.style.cssText='--x:'+(i*61.8%100)+'%;--y:'+(i*37.17%100)+'%;--size:'+(1.25+i%4*.53)+'px;--delay:-'+(11*i%25)+'s;--period:'+(13+i%13)+'s';
    dust.append(mote);
  }
  let touchFold=false,landed=null;
  let frame=0,last=0,moved=0,live=false,target,box,crease,burst=0;
  let x=0,y=0;
  function preference(key){
    try{return localStorage.getItem('grimoire.'+key)!=='off'}catch{return true}
  }
  const enabled={scouts:preference('scouts'),dust:preference('dust')};
  function hide(){
    crease=null;touchFold=false;landed=null;
    cancelAnimationFrame(frame);frame=0;live=false;target=box=null;

    field.remove();
  }
  function refresh(){
    hide();
    root.classList.toggle('guided',enabled.scouts&&!simple.matches);
    if(paper&&enabled.dust&&!simple.matches)document.body.append(dust);
    else dust.remove();
  }
  simple.addEventListener('change',refresh);
  refresh();
  function animate(ms){
    const t=ms*.001,dt=Math.min(.05,(ms-last)*.001);last=ms;
    const age=ms-moved;
    const bloom=Math.max(0,1-(ms-burst)/380);
    const fade=crease?1:(touchFold||landed)?Math.max(0,1-age/350):Math.max(0,Math.min(1,1-(age-(box?3600:1250))/800));
    if((touchFold||landed)&&!crease&&age>350){hide();return}
    if(!fade){field.remove();frame=0;return}
    const perimeter=box?Math.max(120,box.width*2+box.height*2):0;
    for(let i=0;i<flock.length;i++){
      const s=flock[i],a=s.phase+t*(1.6+i%3*.46);
      let tx,ty,weight=1;
      const sway=2.2*Math.sin(2*t+s.phase);
      if(landed){
        tx=landed.x+Math.cos(a)*age*.12;ty=landed.y+Math.sin(a)*age*.12;
      }else if(crease&&(crease.turn||!box||target?.matches('.tile'))){
        const {turn,nx,ny,dir,pointX,pointY}=crease;
        const ride=turn&&i<3;
        const along=(i-5)*(turn?13:4)+9*Math.sin(a);
        const lift=(turn?10:4)*Math.sin(a*1.6)-dir*2;
        tx=ride?pointX+Math.cos(a)*7:crease.x-ny*along+nx*lift;
        ty=ride?pointY+Math.sin(a)*8:crease.y+nx*along+ny*lift;
      }else if(box){
        // A rounded rectangular orbit leaves the lettering and plate untouched.
        const u=(i/10+t*(box.height>105?45:24)/perimeter)*2*Math.PI+.16*Math.sin(.85*t+s.phase);
        const arc=n=>Math.sign(n)*Math.abs(n)**(box.height>105?.30:.58);
        tx=box.left+box.width*.5+arc(Math.cos(u))*(box.width*.5+5+sway);
        ty=box.top+box.height*.5+arc(Math.sin(u))*(box.height*.5+2+sway);
        if(perimeter<176&&i>5)weight=.13;
      }else{
        const r=6+i*1.45+sway;
        tx=x+Math.sin(a)*r;ty=y+Math.cos(a*1.07)*r*.77;
        if(i>6)weight=.25;
      }
      const k=1-Math.exp(-dt*(crease?28:box?14:27-i*1.75));
      s.x+=(tx-s.x)*k;s.y+=(ty-s.y)*k;
      const px=s.x+Math.cos(s.phase)*bloom*(1-bloom)*58;
      const py=s.y+Math.sin(s.phase)*bloom*(1-bloom)*58;
      s.node.style.transform='translate3d('+(px-2).toFixed(1)+'px,'+(py-2).toFixed(1)+'px,0) scale('+(s.r*(1.03+.23*Math.sin(a*2.7))).toFixed(2)+')';
      s.node.style.opacity=(fade*weight*(.81+.19*Math.cos(a*1.94))).toFixed(2);
    }
    frame=requestAnimationFrame(animate);
  }
  function wake(){
    if(!live)return;
    // A modal is in the browser's top layer, above every page z-index.
    const host=document.querySelector('#viewer[open]')||document.querySelector('dialog[open]')||document.body;
    if(field.parentNode!==host)host.append(field);
    if(frame)return;
    for(const s of flock){s.x=x;s.y=y}
    last=performance.now();
    frame=requestAnimationFrame(animate);
  }
  function track(e){
    if(touchFold&&e.pointerType!=='mouse')return;
    if(e.pointerType!=='mouse'||!enabled.scouts||simple.matches||document.hidden||
       !e.target||e.target.closest('video,iframe,input:not([type=checkbox]),textarea,button:disabled,#glass')){hide();return}
    if(!paper&&document.querySelector('#film:not([hidden])')&&!e.target.closest('.controls')){hide();return}
    landed=null;
    x=e.clientX;y=e.clientY;moved=performance.now();
    const next=e.target.closest('button,a,select,label');
    if(next!==target){
      target=next;
      const el=next?.matches('.plate a')?document.querySelector('.open'):next;
      box=el?.getBoundingClientRect();
      if(el?.matches('nav button,#collection')){
        // The entire tab is clickable. Orbit its lettering, not the height of the header.
        const range=document.createRange();
        range.selectNodeContents(el.querySelector('#family')||el);
        const ink=range.getBoundingClientRect();
        box={left:ink.left-4,width:ink.width+8,top:ink.top-5,height:ink.height+10};
      }
    }
    live=true;
    wake();
  }
  document.addEventListener('pointermove',track,{passive:true});
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')hide();else burst=performance.now()});
  // A menu can open, scroll or disappear underneath a stationary pointer.
  let pending=0;
  function retarget(){
    if(!live||touchFold||crease||pending)return;
    pending=requestAnimationFrame(()=>{
      pending=0;
      if(!live||touchFold||crease)return;
      target=box=null;
      track({pointerType:'mouse',clientX:x,clientY:y,target:document.elementFromPoint(x,y)});
    });
  }
  for(const name of ['click','close','scroll','change'])document.addEventListener(name,retarget,true);
  window.addEventListener('hashchange',retarget);
  document.documentElement.addEventListener('pointerleave',()=>{if(!crease)hide()});
  for(const name of ['keydown','blur','resize','pagehide'])window.addEventListener(name,hide);
  document.addEventListener('visibilitychange',hide);
  window.scouts={hide,enabled,
    fold(next){
      if(next?.turn&&next.touch&&enabled.scouts&&!simple.matches&&!live){
        touchFold=live=true;x=next.x;y=next.y;
      }
      if(crease?.turn&&!next){
        landed=crease;
        moved=burst=performance.now();box=target=null;
      }
      if(next)landed=null;
      crease=next;wake();
    },
    set(key,value){
      enabled[key]=value;
      try{localStorage.setItem('grimoire.'+key,value?'on':'off')}catch{}
      refresh();
    }
  };
})();
