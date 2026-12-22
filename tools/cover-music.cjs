'use strict';
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const app=require('./server.cjs')();

async function run(){
  if(!process.argv[3])await new Promise(r=>app.listen(0,'127.0.0.1',r));
  const root=process.argv[3]||'http://127.0.0.1:'+app.address().port+'/grimoire/';
  fs.mkdirSync('qa',{recursive:true});
  for(const allow of [false,true]){
    const policy=allow?'no-user-gesture-required':'document-user-activation-required';
    const b=await chromium.launch({executablePath:process.argv[2],args:['--autoplay-policy='+policy]});
    try{
      const p=await b.newPage({viewport:allow?{width:1280,height:780}:{width:375,height:790},hasTouch:!allow});
      p.setDefaultTimeout(7500);
      const errors=[];
      p.on('pageerror',e=>errors.push(String(e)));
      const toggle=p.locator('#coverMusic');
      const press=()=>allow?toggle.click():toggle.tap();
      const shot=state=>p.screenshot({path:'qa/music-'+state+'.png'});
      const playing=()=>p.waitForFunction(()=>!active&&context?.state==='running'&&underscore?.bus.gain.value>.27);
      await p.addInitScript(()=>localStorage.setItem('grimoire.visited','1'));
      await p.goto(root);
      await p.waitForSelector('#reading canvas');
      await p.evaluate(()=>document.fonts.ready);
      assert.equal(await p.locator('.direct').innerText(),'Skip');
      assert.equal(await p.locator('.direct').getAttribute('aria-label'),'Skip introduction');
      const original=p.viewportSize();
      for(const size of [original,{width:320,height:568},{width:480,height:320}]){
        await p.setViewportSize(size);
        const [button,note,direct,settings]=await Promise.all(
          ['#coverMusic','#coverMusic svg','.direct','.playback'].map(sel=>p.locator(sel).boundingBox()));
        assert(button.width>=44&&button.height>=44);
        assert(button.x<40&&direct.x+direct.width>size.width-40);
        assert(button.y+button.height<=size.height&&button.y>size.height-60);
        assert(Math.abs(note.y+note.height/2-direct.y-direct.height/2)<1);
        assert.equal(note.height,await p.locator('.direct').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)));
        for(const target of [button,direct]){
          assert(target.y>=settings.y+settings.height||target.x>=settings.x+settings.width||target.x+target.width<=settings.x);
        }
      }
      await p.setViewportSize(original);
      if(!allow){
        await p.waitForSelector('#coverMusic[data-waiting]');
        await shot('waiting');
        await press();
      }
      await playing();
      await p.evaluate(()=>{
        window.firstScore=underscore;
        window.meter=context.createAnalyser();
        underscore.bus.connect(meter);
        window.peak=()=>{
          const samples=new Float32Array(meter.fftSize);
          meter.getFloatTimeDomainData(samples);
          return Math.max(...samples.map(Math.abs));
        };
      });
      await p.waitForFunction(()=>peak()>.0001);
      await shot(allow?'desktop':'mobile');
      assert.equal(await toggle.getAttribute('aria-label'),'Mute music');
      assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('.mp3'))),false);
      await press();
      await p.waitForFunction(()=>peak()<.00001&&underscore.bus.gain.value<.001);
      assert.equal(await toggle.getAttribute('aria-label'),'Play music');
      await p.click('[data-edition=es]');
      assert.equal(await toggle.getAttribute('aria-label'),'Activar música');
      assert.equal(await p.locator('.direct').getAttribute('aria-label'),'Ir al libro');
      await shot('muted');
      assert.equal(await p.evaluate(()=>active||firstScore!==underscore),false);
      await p.reload();
      await p.waitForSelector('#coverMusic:not([data-waiting]):not([data-playing])');
      await p.mouse.click(36,290);
      assert(await p.evaluate(()=>!active&&!underscore));
      await press();
      await playing();
      if(!allow){
        await p.reload();
        await p.waitForSelector('#coverMusic[data-waiting]');
        await p.touchscreen.tap(26,276);
        await playing();
        await p.reload();
        await p.click('[data-edition=ja]');
        await playing();
      }
      await p.evaluate(()=>window.firstScore=underscore);
      await p.click('.open');
      await p.waitForFunction(()=>ready&&now()>.6);
      assert(await p.evaluate(()=>underscore===firstScore&&source.context===underscore.bus.context&&underscore.bus.gain.value<.20));
      if(allow){
        await p.goto(root);
        await playing();
        await press();
        await p.click('.open');
        await p.waitForFunction(()=>ready&&now()>.5);
        assert(await p.evaluate(()=>source&&gain.gain.value>.29&&underscore.bus.gain.value<.001));
      }
      assert.deepEqual(errors,[]);
      console.log(policy,'passed');
    }finally{await b.close()}
  }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.close());
