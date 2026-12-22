'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const app=require('./server.cjs')();
async function run(){
  if(!process.argv[3])await new Promise(r=>app.listen(0,'127.0.0.1',r));
  const base=(process.argv[3]||'http://127.0.0.1:'+app.address().port+'/grimoire/')+'book/';
  const browser=await chromium.launch({executablePath:process.argv[2]});
  const errors=[];
  fs.mkdirSync('qa',{recursive:true});
  async function check(touch){
    const w=touch?390:1280,h=touch?844:780;
    const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});
    p.setDefaultTimeout(5400);
    p.on('pageerror',err=>errors.push(err.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await p.goto(base);
    await p.waitForSelector('.tile');
    await p.evaluate(()=>document.fonts.ready);

    const client=await p.context().newCDPSession(p);
    const finger=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:2}]});
    const title=()=>p.locator('#heading span').first().textContent();
    async function drag(from,to,shot,reduced=false,reverse=false){
      const x=w*from,y=h*.68;
      if(touch)await finger('touchStart',x,y);
      else {await p.mouse.move(x,y);await p.mouse.down()}
      for(let i=1;i<=12;i++){
        const xx=x+w*(to-from)*i/12,yy=y-h*.13*i/12;
        if(touch)await finger('touchMove',xx,yy);
        else await p.mouse.move(xx,yy);
      }
      await p.waitForTimeout(140);
      if(shot&&!reduced)assert.equal(await p.locator('.guide-lights i').count(),10,shot);
      if(shot)await p.screenshot({path:'qa/'+shot+'.png'});
      if(shot?.endsWith('ink')){
        assert.equal(await p.locator('.verso').evaluate(el=>getComputedStyle(el).backgroundBlendMode),'hard-light, multiply');
      }
      assert.equal(await p.locator('.fold-clip').count(),Number(!reduced),'visible fold '+[touch,from,to,shot]);
      if(reverse)await p.mouse.move(x-5,y,{steps:10});
      if(touch)await finger('touchEnd');
      else await p.mouse.up();
      await p.waitForSelector('.fold-clip',{state:'detached'});
      assert.equal(await p.locator('#viewer[open]').count(),0);
    }
    assert.equal(await title(),'Passage');
    if(!touch){
      const r=await p.locator('.leaf').boundingBox();
      const last=p.url();
      for(const [x,y,name] of [[r.x+6,r.y+4,'top'],[r.x+r.width-4,r.y+r.height-6,'bottom'],[r.x+r.width-3,380,'edge']]){
        await p.mouse.move(x,y);
        await p.waitForTimeout(330);
        assert.equal(await p.locator('.hint').count(),1,name);
        assert.equal(await title(),'Passage');
        assert.equal(p.url(),last);
        await p.screenshot({path:'qa/lift-'+name+'.png'});
      }
      await p.mouse.move(w/2,360);
      await p.waitForSelector('.hint',{state:'detached'});
    }
    await drag(.86,.43,touch?'finger':'leaf');
    assert.equal(await title(),'Dialogue');
    await p.locator('.ground').first().click();
    await drag(.15,.64,touch?'finger-ink':'leaf-ink');
    assert.equal(await title(),'Passage');
    if(!touch){
      await drag(.86,.75);
      assert.equal(await title(),'Passage');
      await drag(.86,.35,null,false,true);
      assert.equal(await title(),'Passage');
      await p.locator('.tile').first().click();
      await p.waitForSelector('#viewer[open]');
      await p.keyboard.press('Escape');
      await p.goto(base+'#details');
      await p.waitForSelector('#space.details');
      await drag(.84,.24,'detail-turn');
      assert.match(p.url(),/#details\/[^/]+\/2/);
      await p.goBack();await p.waitForFunction(()=>page===0);
      await p.emulateMedia({reducedMotion:'reduce'});
      await drag(.86,.29,null,true);
      assert.match(p.url(),/#details\/[^/]+\/2/);
    }
    console.log(touch?'Touch passed.':'Mouse, cancellation, history and reduced motion passed.');
    await p.close();
  }
  try{
    await Promise.all([check(false),check(true)]);
    assert.deepEqual(errors,[]);
  }finally{if(errors.length)console.error(errors.slice(0,5));await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.close());
