'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const { chromium }=require('playwright-core');
const app=require('./server.cjs')();
const local=!process.argv[3];
async function run(){
  if(local)await new Promise(r=>app.listen(0,'127.0.0.1',r));
  const base=local?'http://127.0.0.1:'+app.address().port+'/grimoire/':process.argv[3];
  const browser=await chromium.launch({executablePath:process.argv[2],headless:true});
  const problems=[];
  try{
    const page=await browser.newPage();
    page.setDefaultTimeout(7500);
    page.on('pageerror',e=>problems.push(e.message));
    page.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,200))});
    page.on('response',r=>{if(r.status()>=400||!r.url().startsWith(base))problems.push([r.status(),r.url().slice(0,105)])});
    fs.mkdirSync('qa',{recursive:true});
    const grab=name=>page.screenshot({path:'qa/'+name+'.png',fullPage:true});
    await page.goto(base);
    await page.evaluate(()=>document.fonts.ready);
    assert.deepEqual(await page.locator('.picker span').allTextContents(),['Auto','Auto']);
    assert.equal(await page.getByRole('combobox',{name:'Voice',exact:true}).count(),1);
    assert.equal(await page.getByRole('combobox',{name:'Subtitles',exact:true}).count(),1);
    for(const [width,height,name] of [[390,844,'mobile'],[320,568,'compact'],[812,375,'wide'],[768,1024,'tablet'],[1280,780,'desktop']]){
      await page.setViewportSize({width,height});
      await grab(name);
      const box=await page.locator('.open').boundingBox();
      console.log(name,Math.round(box.y+box.height),height);
      assert(box.x>=0&&box.x+box.width<=width&&box.y+box.height<=height);
      const actor=await page.locator('.velika').boundingBox();
      assert(actor.y>0&&actor.y+actor.height<height);
      assert(actor.y+actor.height<box.y||actor.x>box.x+box.width,'The cover overlaps the figure');
      const settings=await page.locator('.playback').boundingBox();
      const editions=await page.locator('.editions').boundingBox();
      assert(Math.abs(settings.x+settings.width/2-width/2)<1&&settings.x>=0);
      assert(settings.y>=editions.y+editions.height&&settings.y+settings.height<=height);
      assert(await page.evaluate(()=>parseFloat(getComputedStyle(coverLanguage).fontSize)<parseFloat(getComputedStyle(editions).fontSize)));
      for(const picker of await page.locator('.picker select').all()){
        assert(await picker.evaluate(el=>{
          const b=el.getBoundingClientRect();
          return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el;
        }));
      }
    }
    await page.focus('#motion');await page.keyboard.press('Enter');
    assert(await page.locator('body.frozen').count());
    await page.focus('#motion');await page.keyboard.press('Enter');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('#motion',{state:'hidden'});
    await page.click('.open');
    await page.waitForSelector('.tile');
    await page.evaluate(()=>Promise.all([document.fonts.ready,...Array.from(document.querySelectorAll('.tile img'),im=>im.decode())]));
    await grab('reader');
    console.log(await page.locator('#tabs button').allTextContents());
    await page.locator('.ground').first().click();
    assert(await page.locator('body.dark').count());
    await page.locator('.tile').first().click();
    await page.waitForFunction(()=>document.querySelector('#image').style.opacity==='1');
    await page.click('#save');
    await page.keyboard.press('Escape');
    await page.reload();
    await page.click('#ribbon');
    await page.waitForSelector('#library .minis button');
    assert.equal(await page.locator('#library .minis button').count(),1);
    await page.keyboard.press('Escape');
    await page.click('#find');
    await page.fill('#query','reading');
    assert(await page.locator('#library .minis button').count()>0);
    await page.keyboard.press('Escape');
    const {list}=JSON.parse(await page.locator('#collection-data').textContent());
    const routes=list.map(g=>['art/'+g.id,g.pieces]);
    const g=list[0];
    for(let i=0;i<g.plates.length;i+=5)routes.push(['details/'+g.id+'/'+(1+i/5),g.plates.slice(i,i+5)]);
    routes.push(['cels',g.motion.cels]);
    let count=0;
    for(const [route,plates] of routes){
      await page.goto(base+'book/#'+route);
      await page.waitForFunction(id=>document.querySelector('.tile')?.dataset.id===id,plates[0].id);
      await page.locator('.tile img').evaluateAll(imgs=>Promise.all(imgs.map(im=>im.decode())));
      assert.equal(await page.locator('.tile').count(),plates.length);
      count+=plates.length;
      for(const [i,plate] of plates.entries()){
        if(!local&&!plate.play)continue;
        await page.locator('.tile').nth(i).click();
        await page.waitForFunction(()=>document.querySelector('#image').style.opacity==='1');
        const size=await page.locator('#image').evaluate(im=>[im.naturalWidth,im.naturalHeight]);
        assert.deepEqual(size,[plate.w,plate.h],plate.title);
        if(plate.play){
          const run=page.locator('#run');
          await run.click();
          await page.waitForSelector('#beats button:last-child[aria-pressed=true]');
          await page.waitForSelector('#beats button:first-child[aria-pressed=true], #run[aria-pressed=false]');
          assert.equal(await run.getAttribute('aria-pressed'),'true',plate.title+' stopped after one pass');
          await run.click();
          assert.equal(await run.getAttribute('aria-pressed'),'false');
          console.log(plate.title+' looped and paused');
        }
        await page.keyboard.press('Escape');
      }
    }
    console.log('Plates checked:',count);
    await page.goto(base+'book/#motion');
    await page.waitForSelector('video');
    const film=await page.locator('video').evaluate(v=>v.src);
    const fragment=await page.request.get(film,{headers:{Range:'bytes=0-63'}});
    assert.equal(fragment.status(),206);
    assert.equal((await fragment.body()).length,64);
    if(await page.locator('video').evaluate(v=>v.canPlayType('video/mp4; codecs="avc1.42E01E"'))){
      await page.locator('video').evaluate(v=>v.play());
      await page.waitForFunction(()=>document.querySelector('video').currentTime>0.15);
      await grab('film');
      console.log('MP4 plays');
    }else console.log('No H.264 decoder in test browser. Range verified.');
    await page.click('.signature');
    await page.waitForURL(base);
    const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await phone.goto(base+'book/');
    await phone.waitForSelector('.tile');
    await phone.screenshot({path:'qa/phone-reader.png'});
    assert(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    console.log('All checks passed.');
  }finally{
    await browser.close();
    if(problems.length){console.error(problems.slice(0,5));process.exitCode=1}
  }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.close());
