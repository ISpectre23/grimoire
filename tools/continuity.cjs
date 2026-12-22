'use strict';
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const app=require('./server.cjs')();
(async()=>{
 if(!process.argv[3])await new Promise(r=>app.listen(0,'127.0.0.1',r));
 const root=process.argv[3]||'http://127.0.0.1:'+app.address().port+'/grimoire/';
 const b=await chromium.launch({executablePath:process.argv[2]});
 const p=await b.newPage();
 try{
  fs.mkdirSync('qa',{recursive:true});
  await p.goto(root);
  await p.waitForSelector('#reading canvas');
  const results=await p.evaluate(async()=>{
    still=true;
    const hero=await picture(assets[0]);
    const output=surface(1254,800);
    output.translate(0,40);
    const bad=[],counts=[];
    function check(condition,what,id,t){if(!condition&&bad.length<7)bad.push([what,id,t])}
    for(const [id,track] of Object.entries({en:vowels,es:spanish,ja:japanese})){
      const sample=portraitRig(hero,track);
      const start=performance.now();
      let count=0;
      for(let f=0;f<=218;f++){
        const t=f/24-.16;
        output.clearRect(0,-40,1254,800);
        sample(output,t);
        const data=output.getImageData(0,0,1254,750).data;
        const alpha=(x,y)=>data[((y+40)*1254+x)*4+3];
        let first=-40;
        while(first<80&&alpha(625,first)<165)first++;
        check(first>-29&&first<32,'crown',id,t);
        // Both strands run over opaque cloth to the clasp. Test pixels in
        // motion against the silhouette, excluding the gap above the shoulder.
        for(let y=446;y<685;y++){
          const inset=Math.max(0,492-y);
          for(let x=416+inset;x<800-inset;x+=2){
            const a=alpha(x,y);
            if(a<244){check(false,'hair hole '+x+','+y+' alpha '+a,id,t);break}
          }
        }
        // A clipped layer can still be opaque while a dark horizontal
        // stripe crosses the skin. Compare adjacent rows on the lit plane.
        let prior;
        for(let y=666;y<709;y++){
          let light=0;
          for(let x=522;x<=544;x++){
            const offset=((y+40)*1254+x)*4;
            light+=data[offset]*data[offset+3]/(255*23);
          }
          if(prior!==undefined)check(Math.abs(light-prior)<3,'shoulder at '+y,id,t);
          prior=light;
        }
        // An ear separated by a crop or a stray bit of its original tip
        // creates a second run in otherwise empty columns.
        for(const [left,right] of [[225,310],[960,1020]]){
          for(let x=left;x<right;x+=2){
            let runs=0,inside=false;
            for(let y=210;y<490;y++){
              const lit=alpha(x,y)>120;
              if(!inside&&lit)runs++;
              inside=lit;
            }
            if(runs>1){check(false,'ear fragment at '+x,id,t);break}
          }
        }
        count++;
      }
      counts.push({id,count,ms:Math.round(performance.now()-start)});
    }
    const reader=await standing;
    const layer=reader.querySelector('canvas'),source=layer.getContext('2d');
    for(let i=0;i<96;i++){
      const t=i/24-2;
      reader.setPose(t<0?t+10.4:t);
      const {data}=source.getImageData(0,0,704,354);
      for(let y=110;y<350;y+=2)for(let x=132;x<260;x+=3){
        if(data[(y*704+x)*4+3]<245){check(false,'reading '+x+','+y,'threshold',t);break}
      }
    }
    return {counts,bad};
  });
  console.log(results);
  assert.deepEqual(results.bad,[]);
  await p.goto(root+'book/');
  await p.waitForSelector('#ambience');
  const levels=await p.evaluate(async()=>{
    const r=24000;
    const ctx=new OfflineAudioContext(2,128*r,r);
    const score=nightMusic(ctx);
    score.bus.gain.value=.3;score.bus.connect(ctx.destination);
    for(let i=0;i<17;i++)score.bar(i,i*7.25);
    const rendered=await ctx.startRendering();
    const l=rendered.getChannelData(0),right=rendered.getChannelData(1);
    let sum=0,peak=0,jump=0;
    for(let i=1;i<l.length;i++){
      peak=Math.max(peak,Math.abs(l[i]),Math.abs(right[i]));
      jump=Math.max(jump,Math.abs(l[i]-l[i-1]),Math.abs(right[i]-right[i-1]));
      sum+=l[i]**2+right[i]**2;
    }
    return {peak,jump,rms:Math.sqrt(sum/(2*l.length))};
  });
  console.log(levels);
  assert(levels.peak<.25&&levels.jump<.025&&levels.rms>.001);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>app.close());
