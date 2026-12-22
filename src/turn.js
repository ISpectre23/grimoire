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
