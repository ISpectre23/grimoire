'use strict';
// A board turns rigidly. A leaf bends away from the spine and catches light
// along the curl. Both surfaces share a projection and a fixed gutter.
function makeLeaves(art,pictures,seal,edition){
  const jp=edition==='ja';
  const W=696,H=900;
  const board=surface(W,H);
  board.fillStyle='#451920';board.fillRect(0,0,W,H);
  board.save();
  board.beginPath();board.roundRect(0,0,W,H,26);board.clip();
  board.drawImage(art,509,725,258,338,0,0,W,H);
  board.restore();
  const ink=(()=>{try{return JSON.parse(localStorage.getItem('velika.reader.ink'))}catch{return false}})();
  const cotton=ink?'#4c4053':'#f4e9d4';
  const base=surface(W,H);
  base.fillStyle=cotton;base.fillRect(0,0,W,H);
  const fibers=base.getImageData(0,0,W,H);
  let seed=381;
  for(let i=0;i<fibers.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const value=(seed/4294967296-.5)*12;
    for(let k=0;k<3;k++)fibers.data[i+k]+=value;
  }
  base.putImageData(fibers,0,0);
  function print(picture,title,n){
    const g=surface(W,H);
    g.drawImage(base.canvas,0,0);
    g.strokeStyle=ink?'#dca867':'#96632f';
    g.lineWidth=2;g.strokeRect(29,28,W-58,H-56);
    g.lineWidth=1;g.strokeRect(36,35,W-72,H-70);
    g.textAlign='center';
    g.fillStyle=ink?'#ffdab2':'#642136';
    for(const x of [44,W-44])for(const y of [44,H-44]){
      g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillRect(-6,-6,12,12);g.restore();
    }
    const crest=picture===seal;
    if(crest){
      g.drawImage(seal,W/2-92,245,184,151);
      g.font=jp?'600 45px Mincho':'italic 49px Plate, Georgia';
      g.fillText(({en:'Velika’s',es:'El grimorio de',ja:'ヴェリカの'})[edition],W/2,478);
      g.font=jp?'600 76px Mincho':'81px Plate, Georgia';
      g.fillText(({en:'Grimoire',es:'Velika',ja:'魔導書'})[edition],W/2,565);
    }else{
      const k=Math.min(567/picture.naturalWidth,665/picture.naturalHeight);
      const w=picture.naturalWidth*k, h=picture.naturalHeight*k;
      g.drawImage(picture,(W-w)/2,396-h/2,w,h);
      g.font=jp?'600 32px Mincho':'italic 34px Plate, Georgia';
      g.fillText(title==='Velika'&&jp?'ヴェリカ':word(title,edition),W/2,790);
      g.font='24px Plate, Georgia';g.fillText(n,W/2,843);
    }
    return g.canvas;
  }
  const front=print(pictures[0],'Velika','I');
  const pages=[board.canvas,print(seal),print(pictures[1],'Reading','II'),print(pictures[3],'Interrupted','IV'),print(pictures[2],'Pointing','VI'),base.canvas];
  const backs=[base.canvas,front,print(pictures[4],'Listening','III'),print(pictures[5],'Walking','V'),print(pictures[6],'Reassurance','VII')];
  const turns=[[12.66,13.55],[13.19,13.86],[13.49,14.11],[13.8,14.39],[14.09,14.7]];
  function flip(c,i,t,width,height){
    const angle=Math.PI*t, rigid=i===0;
    const count=Math.ceil(Math.min(155,width/3));
    const bend=rigid?0:.32*Math.sin(angle);
    const frontFacing=angle<Math.PI/2;
    const page=frontFacing?pages[i]:backs[i];
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const point=u=>{
      const z=width*(u*sin+bend*Math.sin(Math.PI*u));
      const depth=1/(1-z/(width*3.1));
      return [u*width*cos*depth,depth*height];
    };
    let [x,h]=point(0);
    const edge=new Path2D();
    edge.moveTo(0,-height/2);
    if(Math.abs(cos)<.014)return;
    for(let j=1;j<=count;j++){
      const u=j/count;
      const [x2,h2]=point(u);
      const s=frontFacing?u-1/count:1-u;
      const left=Math.min(x,x2), span=Math.abs(x2-x);
      edge.lineTo(x2,-h2/2);
      const tall=(h2+h)/2;
      const bleed=.7;
      const scale=W/count/span;
      c.drawImage(page,s*W,0,W/count+bleed*scale,H,left,-tall/2,span+bleed,tall);
      x=x2;h=h2;
    }
    for(let n=count;n>=0;n--){
      const [x,y]=point(n/count);
      edge.lineTo(x,y/2);
    }
    edge.closePath();
    const shade=c.createLinearGradient(0,0,x,0);
    for(const [p,alpha] of [[0,.5],[.45,.19],[.83,.04],[1,.09]])
      shade.addColorStop(p,'rgba(49,16,15,'+alpha*sin+')');
    c.fillStyle=shade;c.fill(edge);
    c.lineWidth=1.1;c.strokeStyle=rigid?'#522020':'#ac784b83';c.stroke(edge);
    if(rigid){
      const offset=x*(t*3.1-.27),gloss=c.createLinearGradient(offset-width*.19,0,offset+width*.19,-height*.04);
      gloss.addColorStop(0,'#ffb95000');gloss.addColorStop(.5,'#ffce7540');gloss.addColorStop(1,'#ffb95000');
      c.fillStyle=gloss;c.fill(edge);
    }
  }
  return function leaves(c,t,w,h,book){
    const lift=ease(12.41,12.82,t);const travel=ease(12.65,13.07,t);
    const dive=ease(14.46,15.46,t);
    const open=ease(12.68,13.47,t);
    const size=Math.min(.84*h,.604*w);
    const height=lerp(lerp(book.height,size,travel),Math.max(1.33*h,1.52*w),dive);
    const width=height*W/H;
    const x=lerp(lerp(book.x-book.width/2,w/2-width*(1-open)/2,travel),w/2-width/2,dive);
    const y=lerp(book.y,h*.5,travel);
    c.save();
    c.fillStyle='rgba(15,8,16,'+(lift)+')';c.fillRect(0,0,w,h);
    light(c,w*.5,h*.5,Math.min(w,h)*.82,'rgba(201,105,50,'+.31*lift+')');
    if(lift>.1 && dive===0)sparkField(c,t,w,h);
    c.translate(x,y);
    c.globalAlpha=ease(12.41,12.66,t);
    const half=height*.5;
    const completed=turns.filter(([a,b])=>t>=b).length;
    const current=turns.filter(([a])=>t>=a).length;
    if(current===0){
      c.drawImage(board.canvas,0,-half,width,height);
      c.restore();return;
    }
    const left=width*Math.max(0,-Math.cos(Math.PI*ease(12.66,13.55,t)));
    c.fillStyle='#48141b';
    if(lift>.03){
      c.shadowColor='#08040ac0';c.shadowBlur=height*.053;c.shadowOffsetY=height*.027;
      c.fillRect(-left-7,-half-5,width+left+14,height+16);
      c.shadowBlur=c.shadowOffsetY=0;
    }
    for(let i=4;i>=1;i--){
      c.fillStyle=i%2?'#8f5f32':'#cca368';
      c.fillRect(-left-1.3*i,-half+2*i,width+left+2.6*i,height);
    }
    if(left>0)c.drawImage(backs[Math.max(0,completed-1)],-left,-half,left,height);
    c.drawImage(pages[current],0,-half,width,height);
    if(current>0){
      const gutter=c.createLinearGradient(-width*.55,0,width*.56,0);
      for(const [p,value] of [[0,0],[.38,.1],[.46,.27],[.5,.57],[.52,.38],[.62,.17],[1,0]])
        gutter.addColorStop(p,'rgba(49,16,15,'+value*(1-dive)+')');
      c.fillStyle=gutter;c.fillRect(-left,-half,left+width,height);
    }
    const flying=[];
    for(const [i,[start,end]] of turns.entries()){
      if(t<start||t>=end)continue;
      const progress=ease(start,end,t);
      flying.push([i,progress]);
      const shade=c.createLinearGradient(0,0,Math.cos(Math.PI*progress)*width||1,0);
      shade.addColorStop(0,'#2c121142');shade.addColorStop(1,'#2c121100');
      c.fillStyle=shade;c.fillRect(0,-half,Math.cos(Math.PI*progress)*width,height);
    }
    // A later rising page lies under the departing one until they cross the spine.
    for(const [i,p] of flying.reverse())flip(c,i,p,width,height);
    c.restore();
  };
}
