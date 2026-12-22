'use strict';
const {chromium}=require('playwright-core');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const app=require('./server.cjs')();
async function run(){
  if(!process.argv[3])await new Promise(r=>app.listen(0,'127.0.0.1',r));
  const base=process.argv[3]||'http://127.0.0.1:'+app.address().port+'/grimoire/';
  const browser=await chromium.launch({executablePath:process.argv[2]});
  const errors=[];
  fs.mkdirSync('qa',{recursive:true});
  async function visit(name,width,height,chosen){
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,locale:chosen==='ja'?'es-ES':'en-US'});
    page.setDefaultTimeout(16000);
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('response',r=>{if(r.status()>=400||!r.url().startsWith(base))errors.push([r.status(),r.url().slice(0,120)])});
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))});
    await page.goto(base);
    await page.waitForSelector('.plate #reading');
    assert(await page.locator('.direct').isHidden());
    assert.equal(await page.locator('main :is(h1,h2)').count(),0);
    assert.match(await page.locator('meta[name=robots]').getAttribute('content'),/noindex, nofollow, noimageindex/);
    await page.evaluate(mobile=>{
      still=true;document.querySelector('#reading').setPose(mobile?9.8:.8);
      if(mobile)localStorage.setItem('velika.reader.ink','true');
    },width<600);
    const shot=part=>page.screenshot({path:'qa/'+name+'-'+part+'.png'});
    assert.equal(await page.locator('main h1, .binding, .seal').count(),0);
    assert(await page.locator('.scout').isVisible());
    const captions=page.locator('#coverLanguage');
    assert.equal(await captions.inputValue(),'off');
    const initialSubs=({en:'off',es:'ja',ja:'en'})[chosen];
    if(initialSubs!=='off')await captions.selectOption(initialSubs);
    if(width<600)await page.tap('[data-voice="'+chosen+'"]');
    assert.equal(await captions.inputValue(),initialSubs);
    assert.equal(await captions.getAttribute('aria-label'),({en:'Subtitles',es:'Subtítulos',ja:'字幕'})[chosen]);
    assert(await page.locator('#film').isHidden());
    assert.equal(await page.locator('[aria-pressed="true"][data-voice]').getAttribute('data-voice'),chosen);
    assert.equal(await page.locator('.open').innerText(),({en:'Approach her',es:'Acércate',ja:'近づく'})[chosen]);
    await shot('start');
    if(width<600) await page.tap('.plate a');
    else await page.click('.open');
    await page.waitForFunction(()=>ready&&context?.state==='running'&&buffer?.duration>15);
    assert.deepEqual(await page.evaluate(()=>[volume.value,language.value,Math.round(gain.gain.value*100)]),['30',initialSubs,30]);
    assert.equal(await page.evaluate(()=>spoken),chosen);
    assert(await page.evaluate(lang=>performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.mp3')).map(e=>e.name.split('/').pop()).join()===('threshold'+(lang==='en'?'':'-'+lang)+'.mp3'),chosen));
    await page.waitForFunction(()=>now()>.26);
    assert(await page.evaluate(()=>underscore.bus.gain.value>.045&&underscore.bus.gain.value<.20));
    await shot('rise');
    await page.click('#pause');
    const before=await page.evaluate(()=>now());
    await page.waitForTimeout(170);
    assert.equal(before,await page.evaluate(()=>now()));
    assert.equal(await page.evaluate(()=>context.state),'suspended');
    await page.click('#sound');
    await page.waitForFunction(()=>gain.gain.value<.01);
    await page.click('#sound');
    await page.click('#pause');
    await page.waitForFunction(()=>now()>2.28);
    assert.equal(await page.locator('#subs').textContent(),({off:'',ja:'あら……',en:'Oh…'})[initialSubs]);
    await page.selectOption('#language',chosen);
    assert.equal(await captions.inputValue(),chosen);
    await shot('reaction');
    await page.waitForFunction(()=>now()>3.94);
    await shot('voice');
    assert.match(await page.locator('#subs').innerText(),/libro|book|私の本/i);
    await page.waitForFunction(()=>now()>6.98);
    await shot('question');
    if(chosen==='ja'){
      assert.match(await page.locator('#subs').innerText(),/ふふ/);
      await page.selectOption('#language','es');
      assert.match(await page.locator('#subs').innerText(),/Je/);
      await page.selectOption('#language','en');
    }
    await page.waitForFunction(()=>now()>10.32);
    await shot('name');
    assert.match(await page.locator('#subs').innerText(),/Hunter|Cazador|ハンター/);
    await page.waitForFunction(()=>now()>11.61);
    await shot('offer');
    await page.waitForFunction(()=>now()>13.22);
    await shot('leaves');
    await page.waitForURL(base+'book/');
    const inside=page.frameLocator('#reader');
    await inside.locator('.tile').first().waitFor();
    assert.match(await inside.locator('meta[name=robots]').getAttribute('content'),/noindex, nofollow, noimageindex/);
    assert.equal(await inside.locator('body.dark').count(),Number(width<600));
    assert.equal(await inside.locator('#edition').inputValue(),chosen);
    assert.equal(await inside.locator('#heading span').textContent(),({en:'Passage',es:'El paso',ja:'歩み'})[chosen]);
    assert.equal(await inside.locator('#music').getAttribute('aria-pressed'),'true');
    await page.waitForFunction(()=>underscore.bus.gain.value>.235);
    assert(await page.evaluate(()=>source===null&&underscore.bus.context===context));
    await shot('end');
    if(width>600){
      await page.mouse.move(1100,490);await page.mouse.down();
      await page.mouse.move(490,398,{steps:10});
      await inside.locator('.fold-clip').waitFor();
      await page.mouse.up();
      await inside.locator('.fold-clip').waitFor({state:'detached'});
      assert.equal(await inside.locator('#heading span').textContent(),'Dialogue');
    }
    await inside.locator('.tile').first().click();
    await inside.locator('#viewer[open]').waitFor();
    await page.keyboard.press('Escape');
    await inside.locator('.signature').click();
    await page.waitForURL(base);
    await page.waitForSelector('.direct');
    const savedSubs=chosen==='ja'?'en':chosen;
    assert.equal(await captions.inputValue(),savedSubs);
    assert.equal(await page.locator('[aria-pressed="true"][data-voice]').getAttribute('data-voice'),chosen);
    assert.equal(await page.locator('html').getAttribute('lang'),chosen);
    assert.equal(await page.locator('.open').innerText(),({en:'Approach her',es:'Acércate',ja:'近づく'})[chosen]);
    assert.equal(await page.locator('.direct').innerText(),({en:'Skip',es:'Ir al libro',ja:'本を開く'})[chosen]);
    assert.equal(await captions.getAttribute('aria-label'),({en:'Subtitles',es:'Subtítulos',ja:'字幕'})[chosen]);
    assert.equal(await page.locator('.open').evaluate(el=>el.translate),false);
    await page.click('.open');
    assert.equal(await page.locator('#language').inputValue(),savedSubs);
    await page.click('#skip');
    await page.waitForURL(base+'book/');
    await page.waitForSelector('.tile');
    console.log(name+' completed, returned to the cover and skipped.');
    await page.close();
  }
  try{
    await Promise.all([visit('desktop',1280,780,'en'),visit('phone',390,844,'es'),visit('japan',360,800,'ja')]);
    assert.deepEqual(errors,[]);
  }finally{
    await browser.close();
    if(errors.length){console.error(errors.slice(0,4));process.exitCode=1}
  }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.close());
