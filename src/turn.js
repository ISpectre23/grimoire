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
    const ny=Math.sin(s.angle)*Math.sin(Math.PI*Math.min(1,p*2+.05))*(1-p);
    const nx=s.dir*Math.sqrt(1-ny*ny);
    const high=Math.max(0,nx*w)+Math.max(0,ny*h);
    const grip=ny>0?h-s.grip:s.grip;
    const b=high-(Math.abs(nx)*w*p+Math.min(grip*Math.abs(ny),w*p*.42));
    const length=Math.abs(nx)*w+Math.abs(ny)*h;
    const origin=b-high+length;
    const angle=Math.atan2(nx,-ny)+'rad';
    const radius=bound(w*.085,30,120)*Math.min(1,p*14);
    const gradient=stops=>'linear-gradient('+angle+','+stops.map(([offset,color])=>color+' '+(origin+offset*radius).toFixed(2)+'px').join(',')+')';
    s.front.style.clipPath=half(w,h,nx,ny,b,-1);
    s.back.style.clipPath=half(w,h,nx,ny,b,1);
    s.back.style.transform='matrix('+[1-2*nx*nx,-2*nx*ny,-2*nx*ny,1-2*ny*ny,2*b*nx,2*b*ny].join(',')+')';
    s.ridge.style.background=gradient([[0,'#2a110892'],[.11,'#49241636'],[.36,'#fff3d554'],[.75,'#ad755611'],[1.32,'#401c111c'],[2.5,'#401c1100']]);
    s.shadow.style.background=gradient([[-1,'#24130a95'],[0,'#24130a94'],[.44,'#341d1050'],[1.65,'#31170800']]);
    s.shadow.style.opacity=String(Math.min(1,(1-p)*4,p*18));
  }
  function finish(s,complete,foreign=false){
    cancelAnimationFrame(animation);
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
      if(Math.abs(target-s.p)<.002||s.p<0||s.p>1){finish(s,commit);return}
      paint(s);animation=requestAnimationFrame(settle);
    }
    animation=requestAnimationFrame(settle);
  }
  leaf.addEventListener('pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0||tab==='motion'||index.open||viewer.open)return;
    if(e.target.closest('a,select,input,video,header,.chapter,button:not(.tile)'))return;
    suppressClick=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.timeStamp,p:0,speed:0,angle:0};
  });
  document.addEventListener('pointermove',e=>{
    const s=drag;
    if(!s||s.id!==e.pointerId||s.settling)return;
    const dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.to){
      if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
      if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.15)return;
      s.dir=dx<0?1:-1;
      leaf.setPointerCapture(e.pointerId);
      begin(s);
      if(!s.to){drag=null;return}
      suppressClick=true;
    }
    const distance=Math.max(0,-dx*s.dir);
    const p=bound(.5*distance/s.width,0,.5);
    const dt=Math.max(.005,(e.timeStamp-s.last)/1000);
    s.speed=bound(s.speed*.34+.66*(p-s.p)/dt,-2,2);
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
    if(!s.to){drag=null;return}
    const flick=e.timeStamp-s.last<100?s.speed:0;
    release(s,e.type==='pointerup'&&(s.p>.135||s.p>.046&&flick>.67)&&flick>-.85);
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
