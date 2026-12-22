'use strict';
const assets=["./media/397840cfe51d99741abe.webp","./media/10634113e31ef8005acb.webp","./media/bd0a677aceb57ac619fd.webp","./media/15918dff80cbb3f9e093.webp","./media/07ceb9f2f4436694203c.webp","./media/c88f487f7c88cb360415.webp","./media/986ec060010c761d014a.webp","./media/6a756d9250bc7393c6e7.webp"];
const clamp=v=>Math.min(1,Math.max(0,v));
const lerp=(a,b,k)=>a+(b-a)*k;
function ease(a,b,x){const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
function keys(t,points){
  for(let i=2;i<points.length;i+=2)
    if(t<=points[i])return lerp(points[i-1],points[i+1],ease(points[i-2],points[i],t));
  return points.at(-1);
}
function surface(w,h){
  const node=document.createElement('canvas');
  node.width=w;node.height=h;
  return node.getContext('2d');
}
async function picture(file){
  const image=new Image();
  image.src=file;
  await image.decode();
  return image;
}
function ellipse(c,x,y,w,h,fill){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
}
function light(c,x,y,r,color,falloff){
  const halo=c.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,color);
  if(falloff)halo.addColorStop(.24,falloff);
  halo.addColorStop(1,'#00000000');
  c.fillStyle=halo;c.fillRect(x-r,y-r,2*r,2*r);
}
// Sample each frame directly from the illustrated plate. Both bends live in
// source coordinates so an ear, the neck and the resting torso share a single
// sampling pass. No transformed clip edges or overlapping rows reach the GPU.
function makePose(art,pivot,neck,anchor,pad=0){
  const w=art.naturalWidth,h=art.naturalHeight;
  const c=surface(w,h+pad);
  c.drawImage(art,0,pad);
  const original=c.getImageData(0,pad,w,anchor+40).data;
  const image=c.createImageData(w,anchor+pad);
  const src=new Uint32Array(original.buffer),dst=new Uint32Array(image.data.buffer);
  const [px,py]=pivot;
  // Skip the empty gutters. Leave room for the tip swing and head tilt.
  let start=w,end=0;
  for(let i=0;i<src.length;i++)if(src[i]){
    start=Math.min(start,i%w);end=Math.max(end,i%w);
  }
  start=Math.max(0,start-64);end=Math.min(w,end+65);
  // Interpolate premultiplied colours at translucent edges. Copy flat areas
  // verbatim, including fully transparent pixels in the negative space.
  function sample(u,v,i){
    if(u<0||v<0||u>=w-1||v>=anchor+39){dst[i]=0;return}
    const x=u|0,y=v|0,j=y*w+x;
    const a=src[j],b=src[j+1],d=src[j+w],e=src[j+w+1];
    if(a===b&&a===d&&a===e){dst[i]=a;return}
    const fx=u-x,fy=v-y;
    const t=j*4,l=t+w*4;
    const A=(1-fx)*(1-fy)*original[t+3],B=fx*(1-fy)*original[t+7];
    const D=(1-fx)*fy*original[l+3],E=fx*fy*original[l+7];
    const alpha=A+B+D+E;
    if(alpha<.5){dst[i]=0;return}
    const k=1/alpha,p=i*4;
    for(let n=0;n<3;n++)image.data[p+n]=(original[t+n]*A+original[t+4+n]*B+original[l+n]*D+original[l+4+n]*E)*k;
    image.data[p+3]=alpha;
  }
  function ear(deg,slope){
    const a=deg*Math.PI/180;
    return {scale:1/(Math.cos(a)-slope*Math.sin(a))-1,offset:Math.sin(a)+slope*(Math.cos(a)-1)};
  }
  return function project(angle,breath,ears,paintMouth){
    const radians=angle*Math.PI/180;
    const rise=1+breath/(anchor-py+250);
    const portrait=Array.isArray(ears);
    const left=portrait&&ear(ears[0],-.66),right=portrait&&ear(ears[1],.52);
    const tip=portrait?0:Math.tan(ears);
    for(let y=-pad;y<anchor;y++){
      const a=radians*(1-ease(neck,anchor,y+.5));
      const cos=Math.cos(a),sin=Math.sin(a);
      const vertical=y+.5-py+(y+.5-anchor)*(1/rise-1)*(1-ease(anchor-70,anchor,y+.5));
      let u=px+(start+.5-px)*cos+vertical*sin-.5;
      let v=py-(start+.5-px)*sin+vertical*cos-.5;
      for(let x=start,i=(y+pad)*w+start;x<end;x++,i++,u+=cos,v-=sin){
        if(portrait&&v>195&&v<511&&(u<389||u>866)){
          // The shoulder rises behind the left ear. Follow the empty gap
          // below the tip without moving the collar or cutting the ear root.
          const side=u<389?left:right;
          const extent=u<389?389-u:u-866;
          const floor=u<389?426+Math.max(0,378-u)*.55:426;
          if(v<floor){
            // Integrate a rising bend instead of multiplying the angle
            // by a ramp, which would overshoot and kink the rim.
            const reach=(extent<42?extent*extent/84:extent-21)*(u<389?-1:1);
            const shift=side.scale*reach;
            sample(u+shift,v-side.offset*(reach+shift),i);
            continue;
          }
        }else if(!portrait&&u<88&&v<119){
          sample(u+tip*(v-119)*ease(0,14,88-u),v,i);
          continue;
        }
        sample(u,v,i);
      }
    }
    c.putImageData(image,0,0);
    if(paintMouth){
      const x=Math.cos(radians),y=Math.sin(radians);
      c.save();
      c.setTransform(x,rise*y,-y,rise*x,px*(1-x)+py*y,pad+(1-rise)*anchor+rise*(py*(1-x)-px*y));
      paintMouth(c);
      c.restore();
    }
    return c.canvas;
  };
}

// Time in the isolated F22 take. The final three columns are the aperture,
// exposed upper teeth and roundness. Separate held consonants from silence.
const vowels=[
  [-.14,0,0,0],[.01,6,0,.7],[.13,18,0,1],[.31,12,0,.97],[.48,4,0,.83],[.66,0,0,0],
  [1.18,0,0,0],[1.29,6,0,.61],[1.39,9,0,.82],[1.46,3,.8,.2],[1.56,6,.83,.08],
  [1.67,18,.21,.17],[1.79,11,.12,.6],[1.91,6,.52,.06],[1.97,0,0,0],[2.015,0,0,0],
  [2.09,14,.32,.14],[2.16,0,0,0],[2.295,0,0,0],[2.36,9,0,.78],[2.44,12,0,.7],[2.53,7,.48,.27],[2.69,2,.75,0],[2.88,0,0,0],
  [4.1,0,0,0],[4.24,10,.2,0],[4.31,17,.15,.23],[4.47,6,0,.67],[4.56,3,0,.25],
  [4.62,4,.85,.05],[4.77,14,.44,0],[4.91,10,.42,.12],[5.02,6,.55,.13],[5.13,0,0,0],
  [5.21,6,.7,.04],[5.35,5,.64,0],[5.43,2,.38,.07],[5.54,8,.35,.4],[5.68,12,0,.85],
  [5.83,6,.35,.51],[6.02,10,.45,.04],[6.17,4,.85,.03],[6.32,10,.34,.12],[6.45,3,.86,0],
  [6.58,7,.22,.52],[6.76,9,0,.85],[6.93,4,0,.69],[7.09,0,0,0],
  [7.89,0,0,0],[8.02,6,0,.08],[8.15,16,.22,.2],[8.26,6,.65,0],[8.35,4,.73,.02],[8.5,12,.21,.27],[8.69,7,.15,.19],[8.86,0,0,0]
];
// The last pause holds the smile before the name. The labial closures
// in “mi libro” use the cast recording's own timing.
const spanish=[
  [-.15,0,0,0],[.03,5,0,.7],[.14,16,.04,1],[.28,12,0,.91],[.45,5,0,.86],[.61,0,0,0],
  [1.50,0,0,0],[1.61,9,.29,.12],[1.67,15,.24,.1],[1.77,5,.82,0],[1.88,9,.6,0],
  [1.97,4,.63,.1],[2.05,12,.1,.79],[2.15,6,.45,.58],[2.24,4,.64,.19],[2.35,15,.41,0],
  [2.44,6,.49,.28],[2.5,10,.05,.79],[2.56,0,0,0],[2.645,0,0,0],[2.72,7,.6,0],[2.81,5,.65,0],
  [2.89,8,.69,.1],[2.955,0,0,0],[3,0,0,0],[3.07,6,.52,.24],[3.17,13,.1,.77],[3.32,6,0,.67],[3.46,0,0,0],
  [4.625,0,0,0],[4.72,7,.62,.15],[4.81,12,.59,.14],[4.93,3,0,.39],[5.06,9,0,.94],[5.17,6,.39,.45],
  [5.26,9,.75,.11],[5.39,12,0,.89],[5.51,4,.93,.01],[5.67,11,.12,.87],[5.78,10,.23,.55],
  [5.93,13,.54,.07],[6.06,7,.61,.09],[6.16,11,.56,.14],[6.29,5,.84,.04],[6.52,3,.8,.01],[6.66,0,0,0],
  [7.73,0,0,0],[7.82,5,.38,.03],[7.93,15,.22,.21],[8.045,5,.72,.01],[8.15,12,.35,.08],[8.24,4,.7,.13],
  [8.36,9,.05,.77],[8.49,15,.04,.86],[8.64,8,.17,.58],[8.74,4,.47,.12],[8.84,0,0,0]
];
// The two short openings at 4.8 s are the chuckle. The gentler one after
// the pause is a single intake of breath.
const japanese=[
  [-.14,0,0,0],[.03,7,.21,0],[.11,17,.23,0],[.21,6,.47,.12],[.34,13,.21,.08],[.55,5,.25,.12],[.71,0,0,0],
  [1.18,0,0,0],[1.27,8,.08,.51],[1.34,14,.32,.01],[1.42,5,.66,.03],[1.53,12,.28,.05],
  [1.65,4,.83,.03],[1.78,8,.59,0],[1.88,5,.24,.31],[2.04,13,.12,.87],[2.15,9,.06,.75],[2.32,0,0,0],
  [2.67,0,0,0],[2.77,0,0,0],[2.82,7,.63,.03],[2.915,4,.84,.03],[3.02,9,.48,.03],[3.13,4,.73,.11],
  [3.24,15,.17,.1],[3.35,3,.6,.04],[3.48,14,.29,.08],[3.6,7,.37,.31],[3.72,12,.03,.87],[3.86,7,0,.69],[4.02,0,0,0],
  [4.57,0,0,0],[4.71,5,.35,.15],[4.79,11,.48,.22],[4.88,5,.64,.04],[4.97,9,.51,.17],[5.16,0,0,0],
  [5.4,0,0,0],[5.62,6,.32,.24],[5.78,4,.14,.12],[5.92,0,0,0],
  [6.25,0,0,0],[6.38,0,0,0],[6.44,11,.12,.81],[6.54,4,.44,.28],[6.62,13,.14,.72],
  [6.75,4,.79,.05],[6.85,8,.54,.11],[6.94,5,.33,.15],[7.08,13,.51,.04],[7.27,9,.57,.03],[7.47,0,0,0],
  [7.77,0,0,0],[7.89,8,.2,.04],[7.98,15,.3,.06],[8.14,5,.54,.14],[8.26,14,.15,.06],
  [8.36,11,.23,.04],[8.47,4,.82,.05],[8.6,16,.22,.07],[8.74,7,.32,.04],[8.87,0,0,0]
];
function lips(c,t,vowels){
  const row=Math.max(1,vowels.findIndex(p=>p[0]>=t));
  const a=vowels[row-1],b=vowels[row],k=t>=vowels.at(-1)[0]?0:ease(a[0],b[0],t);
  const [h,tooth,round]=[1,2,3].map(i=>lerp(a[i],b[i],k));
  const grin=vowels===japanese?keys(t,[-.3,0,.73,.23,2.4,.15,3.8,.56,4.52,.8,4.85,1.3,5.25,.99,5.96,.72,6.83,.43,7.53,.81,8,.52,8.85,1.08]):keys(t,[-.3,0,.7,.13,1.18,.06,2.7,.3,3.54,.9,4.2,.56,6,.33,7.44,.81,8,.48,8.85,.94]);
  c.save();c.translate(646,401);c.rotate(-.196);
  // Extend the same painted complexion beneath the moving corners.

  const feather=c.createRadialGradient(0,0,23,0,0,32);
  feather.addColorStop(0,'#ffddd5');feather.addColorStop(1,'#ffddd500');
  c.save();c.scale(1.7,1);ellipse(c,0,0,32,32,feather);c.restore();
  const width=35+grin*4-round*7, l=2-3*grin,r=2-grin*10;
  const top=-2-h*.27, bottom=top+h;
  const shape=new Path2D(`M${-width} ${l} C-24 ${l-4} -16 ${top-16} -6 ${top-13} Q-1 ${top-11} 4 ${top-13} C15 ${top-16} 23 ${r-5} ${width} ${r} C24 ${r+5} 21 ${bottom+15} 0 ${bottom+15} C-22 ${bottom+15} -20 ${l+5} ${-width} ${l}Z`);
  ellipse(c,-4,bottom+19,16,2.7,'#a24e3959');
  const black=c.createLinearGradient(0,top-12,0,bottom+14);
  for(const [pos,color] of [[0,'#201c25'],[.47,'#06060b'],[.68,'#131019'],[.88,'#38303b'],[1,'#15141c']])black.addColorStop(pos,color);
  c.fillStyle=black;c.fill(shape);c.strokeStyle='#0a080d';c.lineWidth=2;c.stroke(shape);
  ellipse(c,width,r,2.3,2,'#0c090f');ellipse(c,-width,l,2.3,2,'#0c090f');
  c.save();c.clip(shape);
  if(h>.35){
    const w=width*(.72-.27*round);
    const inside=new Path2D(`M${-w} ${top+h*.31} Q-3 ${top-h*.34} ${w} ${top+h*.33} C${w*.6} ${bottom+1} ${-w*.56} ${bottom+1.6} ${-w} ${top+h*.31}Z`);
    c.fillStyle='#280f1d';c.fill(inside);
    c.save();c.clip(inside);
    ellipse(c,2,bottom+1,w*.68,h*.29,'#9f4957');
    if(tooth>.12){
      c.fillStyle='#f9dfd4';c.fillRect(-w,top-1,w*2,Math.min(6.7,h*tooth+1.4));
    }
    c.restore();c.lineWidth=1.6;c.stroke(inside);
  }
  ellipse(c,3,bottom+7,5.2,.95,'#fbdcde');
  ellipse(c,-6,bottom+7.5,1.6,.9,'#f0cbbd');
  c.restore();c.restore();
}
// Both ear roots stay in the original head drawing. Only the free ends
// beyond the silhouette rotate, before the assembled head moves.
function portraitRig(art,track){
  const pad=32;
  const pose=makePose(art,[645,570],422,710,pad);

  return (c,t)=>{
    const laugh=track===japanese?keys(t,[4.53,0,4.75,.65,4.87,.22,4.99,.56,5.29,0,5.72,-.34,6.19,0]):0;
    const breath=3.6*laugh+2.6*Math.sin(t*1.56)+keys(t,[0,0,3.1,-1,3.89,3.4,5.1,0,7.7,3,8.6,0]);
    const lean=.82*laugh+keys(t,[-.35,2,.25,-.68,1.4,.15,2.98,.43,3.78,1.62,5.27,1.18,7.6,-.58,8.53,-1.16,8.93,0]);
    const angles=[
      keys(t,[-.22,-1,.38,9,1,6.6,2.55,2,3.48,15,3.88,11.8,5.09,8.7,6.95,6.8,7.64,12,8.25,8.6,8.87,14]),
      keys(t,[-.2,0,.63,-5,1.33,-2,2.9,-4,3.76,-12,4.01,-8,5.26,-6,6.48,-9,7.53,-7,8.58,-15,8.96,-11])
    ];
    angles[0]+=4.4*laugh;angles[1]-=2.1*laugh;
    c.drawImage(pose(lean,breath,angles,local=>lips(local,t,track)),0,-pad);
  };
}

// Read the approved first exposure straight from the Nexus file. The
// invitation can hold this pose indefinitely without entering Book close.
async function readingRig(anchor){
  const res=await fetch('./velika.svg?v=4e4c8c07a1');
  const xml=new DOMParser().parseFromString(await res.text(),'image/svg+xml');
  const plate=await picture(xml.getElementById('plate1').getAttribute('xlink:href'));
  const pose=makePose(plate,[212,326],264,371);

  const holder=document.createElement('div');
  holder.id='reading';
  let stamp=0,last;
  holder.setPose=time=>{
    stamp=time;
    const t=time>8?time-10.4:time;
    const lean=keys(t,[-1.8,-1.25,0,0,1.3,1.32,1.71,.56,1.99,-3.65]);
    const tip=keys(t,[-1.8,1.6,0,0,1.29,-1.8,1.6,-.5,1.8,1.3,1.99,5.1])*Math.PI/180;
    const chest=keys(t,[-1.8,-.52,0,0,1.29,2.1,1.96,.6]);
    const frame=pose(lean,chest,tip);
    if(!last){holder.append(frame);last=frame}
  };
  holder.time=()=>stamp;
  holder.setPose(0);
  anchor.append(holder);
  return holder;
}

function sparkField(c,t,w,h){
  c.save();
  c.globalCompositeOperation='lighter';
  for(let i=0;i<81;i++){
    const x=(.5+.47*Math.cos(i*74.41+t*.021))*w+11*Math.sin(i+1.1*t);
    const y=h*((i*.618034+1-t*(.012+(i%6)*.003))%1);
    const size=(.26+.2*(i%7))*Math.min(1.25,h/700);
    c.globalAlpha=(.28+.22*Math.sin(t*1.35+i))*(.5+.5*ease(.08,.38,Math.abs(x/w-.5)));
    ellipse(c,x,y,size,size,'#ffd57f');
    if(i%5===1)light(c,x,y,10*size,'#ae5727aa');
  }
  c.restore();
}
function fireflies(c,t,w,h,near){
  c.save();c.globalCompositeOperation='lighter';
  const drift=ease(4.4,10.8,t);
  const fly=ease(11.45,12.88,t);
  for(let i=0;i<11;i++){
    const u=t-.067*i;
    const wind=ease(1.72,4.52,u);
    const dy=(i%3-1)*.025+.035*Math.sin(u*2.7+i*.95);
    let x=w*.5-Math.min(.39*w,h*.63)*(.83+.12*Math.sin(1.8*u));
    let y=h*(.55-.33*wind+drift*.51+.1*Math.sin(u*.87));
    x+=h*(.04*Math.sin(i*4.77+u*1.8)+.045*Math.sin(i*3+.4*u));
    x=lerp(x,near.x,fly);y=lerp(y+dy*h,near.y,fly);
    const rad=h*(.0012+.00038*(i%5));
    c.globalAlpha=(.58+.29*Math.sin(u*5.2+i))*ease(1.85,2.52,t)*(1-ease(12.81,13,t));
    light(c,x,y,rad*10,'#b3ff4eb3','#71ff3336');
    ellipse(c,x,y,rad,rad,'#caff8e');
  }
  c.restore();
}
function ground(w,h){
  const g=surface(w,h);
  const c=surface(w,h);
  let seed=421;
  function r(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}

  const unit=Math.min(w/1.48,h);
  function merge(blur,strength){
    g.save();g.filter='blur('+Math.max(1,blur*unit/700)+'px)';g.globalAlpha=strength;
    g.drawImage(c.canvas,0,0);g.restore();c.clearRect(0,0,w,h);
  }
  g.fillStyle='#08101b';g.fillRect(0,0,w,h);
  light(g,w*.56,h*.12,unit*.94,'#487187','#264453');
  light(g,w*.38,h*.74,unit*.81,'#193d42','#112c3480');
  // Background mist broken up by ranks of tree silhouettes.
  for(let k=0;k<3;k++){
    const ink=['#0f1b30','#0a1525','#040d19'][k];
    for(let i=0;i<20-k*4;i++){
      const x=r()*w,dx=(r()-.5)*unit*.48,radius=(.012+r()*.092)*(1+k*.6)*unit;
      if(Math.abs(x-w*.5)<unit*.24&&k>0)continue;
      c.fillStyle=ink;c.beginPath();c.moveTo(x-radius,h*1.1);
      c.quadraticCurveTo(x-radius*.21,h*.58,x+dx-radius*.4,-h*.1);
      c.lineTo(x+dx+radius*.42,-h*.1);c.quadraticCurveTo(x+radius*.27,h*.67,x+radius,h*1.1);c.fill();
      for(let l=0;l<9;l++){
        const side=r()>.5?1:-1;const oy=r()*h*.71;
        const ox=x+dx*(1-oy/h)*.73;
        for(let j=0;j<28;j++){
          const t=r();
          ellipse(c,ox+t*side*radius*3,oy-t*t*radius*2+r()*radius,radius*(.1+r()*.41),radius*r()*.43,ink);
        }
      }
    }
    merge(10-k*2,.40+k*.12);
  }
  for(let j=0;j<16;j++){
    const x=w*(.36+r()*.46),a=.009+.022*r();
    c.beginPath();c.moveTo(x,0);c.lineTo(x+r()*unit*.064,0);
    c.lineTo(x-unit*.42,h*.86);c.lineTo(x-unit*(.51+r()*.17),h*.86);c.fillStyle='rgba(156,225,230,'+a+')';c.fill();
  }
  merge(14,.62);
  for(let j=0;j<88;j++){
    const x=w*r(),y=h*(.25+r()*.62),a=r(),radius=unit*(.001+a*a*.006);
    ellipse(c,x,y,radius,radius,'#a6faa5aa');
    light(c,x,y,radius*6,'#65ff7077');
  }
  merge(3,.51);
  const shade=g.createRadialGradient(w*.49,h*.46,unit*.2,w*.5,h*.48,Math.hypot(w*.53,h*.55));
  shade.addColorStop(0,'#06031115');shade.addColorStop(.8,'#08050d94');shade.addColorStop(1,'#03020ad9');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
  return g.canvas;
}

async function createScene(film,standing,voice,edition){
  const canvas=film.querySelector('canvas'), c=canvas.getContext('2d');
  const [hero,offer,reader,seal,...plates]=await Promise.all([
    picture(assets[0]),picture('./offering.webp'),standing,
    picture('./crest.svg'),...assets.slice(1).map(picture)
  ]);
  await document.fonts.ready;
  let pose,point;
  const face=portraitRig(hero,({ja:japanese,es:spanish,en:vowels})[voice]);
  const lamp=film.querySelector('#lantern').getContext('2d');
  const leaves=makeLeaves(offer,plates,seal,edition);
  let atmosphere;
  function fit(){
    const density=Math.min(devicePixelRatio||1,2,2100/Math.max(innerWidth,innerHeight));
    const w=Math.max(1,Math.round(innerWidth*density)),h=Math.max(1,Math.round(innerHeight*density));
    if(canvas.width!==w||canvas.height!==h||!atmosphere){
      canvas.width=w;canvas.height=h;atmosphere=ground(w,h);
    }
    return {density,w,h};
  }
  // Rasterise the defocused forest before starting the audio clock.
  fit();
  function draw(t,origin){
    if(pose===undefined){
      pose=reader.time();
      const glint=reader.parentElement.querySelector('.scout').getBoundingClientRect();
      point={x:glint.x+glint.width*.5,y:glint.y+glint.height*.5};
      film.prepend(reader);

    }
    const {density,w,h}=fit();
    const first=t<1.88;
    const opening=ease(0,1.58,t);
    reader.hidden=!first;
    lamp.canvas.hidden=t>=3.7;
    if(first){
      const size=lerp(origin.height,Math.min(innerHeight*2.57,innerWidth*1.98),opening);
      const left=lerp(origin.x+origin.width*.5,innerWidth*.5,opening);
      const top=lerp(origin.y,innerHeight*.04,opening);
      reader.style.width=size*4/9+'px';reader.style.height=size+'px';
      reader.style.transform='translate3d('+(left-size*2/9)+'px,'+top+'px,0)';
      reader.style.visibility='visible';
      reader.style.opacity=String(.18+.82*ease(.08,.38,t));
      const start=pose>=8.625?pose-10.4:pose;
      const stamp=t<.59?lerp(start,.69,ease(0,.59,t)):lerp(.69,1.98,(t-.59)/1.29);
      reader.setPose(stamp);
      const u=size*density/1584;
      const bx=lerp(point.x*density,left*density+117*u,ease(0,.52,t));
      const by=lerp(point.y*density,top*density+464*u,ease(0,.52,t));
      const cheekX=left*density-98*u, cheekY=top*density+215*u;
      reveal(lamp,t,w,h,bx,by,cheekX,cheekY,u);
    }
    c.clearRect(0,0,w,h);
    c.globalAlpha=ease(0,.61,t);
    const z=1+ease(.2,10.72,t)*.22;
    c.drawImage(atmosphere,w*(1-z)*.5,h*(1-z)*.42,w*z,h*z);

    c.globalAlpha=1;
    if(t<13){c.globalAlpha=ease(.67,2.52,t);sparkField(c,t,w,h);c.globalAlpha=1}
    let book={x:w*.5,y:h*.6};
    if(!first){
      if(t<3.7)reveal(lamp,t,w,h,w*.50,h*.78,w*.51,h*.37,h/1120);
      const gift=t>=10.96;
      const zoom=keys(t,[1.88,1.05,2.45,1.09,4.88,1.18,5.82,1.22,8.85,1.43,9.98,1.63,10.65,1.65,10.96,1.54]);
      // Keep both ear tips in frame even at the last close-up on a narrow device.
      let size=Math.min(h*zoom,w*(1.27+.232*(zoom-1.05)));
      let y=h*(.04-.025*ease(4.1,10.35,t))+Math.max(0,h-size)*.48;
      const beat=ease(10.96,11.38,t);
      if(gift){
        const approach=ease(11.64,12.99,t);
        const startSize=Math.min(h*1.014,w*1.60);
        size=lerp(startSize,Math.min(h*2.62,w*2.14),approach);
        const startTop=h*(.05-.032*beat)+Math.max(0,h-startSize)*.49;
        y=lerp(startTop+startSize*897/1254,h*.50,approach)-size*897/1254;
      }
      const x=w*.5-size*.502;
      const k=size/1254;
      c.save();
      c.translate(x,y);c.scale(k,k);
      if(gift){
        c.drawImage(offer,0,0);
        book={x:x+639*k,y:y+897*k,width:270*k,height:348*k};
      }else face(c,t-2.04);
      c.restore();
      const bottom=Math.min(h+1,size+y-2);
      const depth=c.createLinearGradient(0,bottom-h*.18,0,bottom);
      depth.addColorStop(0,'#08091000');depth.addColorStop(.52,'#08091039');depth.addColorStop(1,'rgba(8,9,16,'+lerp(1,.46,ease(h-1,h+64,size+y))+')');
      c.fillStyle=depth;c.fillRect(0,0,w,h);
      fireflies(c,t,w,h,book);
      if(t>=12.41)leaves(c,t,w,h,book);
    }
  }
  return {draw};
}


// A narrow pool touches the page, runs over the fingertips and reaches her face.
function reveal(c,t,w,h,bx,by,fx,fy,scale){
  if(c.canvas.width!==w||c.canvas.height!==h){c.canvas.width=w;c.canvas.height=h}
  c.clearRect(0,0,w,h);
  const lit=1-ease(1.37,3.7,t);
  const opening=ease(0,.27,t);
  const pulse=ease(.04,.77,t);
  const rise=ease(.6,1.63,t);
  const radius=Math.max(65,scale*187);
  c.save();
  c.globalAlpha=opening*lit;
  c.fillStyle='rgba(6,5,12,'+(.91-.35*ease(.93,1.88,t))+')';
  c.fillRect(0,0,w,h);
  c.globalCompositeOperation='destination-out';
  c.globalAlpha=.91*pulse;
  light(c,bx,by,radius*(.42+.86*pulse),'#000','#0009');
  const x=lerp(bx,fx,rise)+scale*70*Math.sin(rise*Math.PI);
  const y=lerp(by,fy,rise);
  c.globalAlpha=.8*pulse;
  light(c,x,y,radius*(.33+.94*rise),'#000','#000a');
  c.globalCompositeOperation='lighter';
  c.globalAlpha=opening*lit*.43;
  light(c,x,y,radius*.7,'#c7ff784d','#adff6a30');
  if(t<1.88)for(let i=0;i<9;i++){
    const r=ease(.47,1.89,t-i*.046);
    const dx=lerp(bx,fx-147*scale,r)+scale*(76*Math.sin(Math.PI*r)+Math.cos(t*2.7+i*19)*(14+4*i));
    const dy=lerp(by,fy-87*scale,r)+scale*(16+3*i)*Math.sin(i*3+t*4);
    const a=scale*(2+.45*(i%4));
    c.globalAlpha=(i===0?1:ease(.46+i*.025,.87+i*.034,t))*(.83+.16*Math.sin(i+5*t))*(1-ease(1.68,1.88,t));
    light(c,dx,dy,a*15,'#b4ff70b3','#9cff463c');
    ellipse(c,dx,dy,a,a,'#e1ffae');
  }
  c.restore();
}
