'use strict';
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const app=require('./server.cjs')();
(async()=>{
 if(!process.argv[3])await new Promise(r=>app.listen(0,'127.0.0.1',r));
 const root=process.argv[3]||'http://127.0.0.1:'+app.address().port+'/grimoire/';
 const b=await chromium.launch({executablePath:process.argv[2]});
 const p=await b.newPage({viewport:{width:1280,height:780}});
 p.setDefaultTimeout(7500);
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const shot=name=>p.screenshot({path:'qa/'+name+'.png'});
 try{
  fs.mkdirSync('qa',{recursive:true});
  await p.goto(root+'book/');
  await p.waitForSelector('#ambience');
  const pick=lang=>p.selectOption('#edition',lang);
  const title=()=>p.locator('#heading span').first().textContent();
  await pick('es');
  assert.equal(await title(),'El paso');
  await p.click('#find');await p.fill('#query','ultima pagina');
  assert.equal(await p.locator('.minis button').count(),1);
  await p.fill('#query','Last page');
  await p.locator('.minis button').first().click();
  assert.equal(await p.locator('#title').textContent(),'Última página');
  await p.click('#save');
  await p.keyboard.press('Escape');await p.keyboard.press('Escape');
  await pick('ja');
  await p.click('#ribbon');
  assert.equal(await p.locator('.minis button').innerText(),'最後の頁');
  await p.keyboard.press('Escape');
  await p.click('#tabs button:nth-child(2)');
  await p.waitForSelector('#space.details');
  assert.equal(await title(),'レースの下に');
  await pick('es');
  assert.equal(await title(),'Bajo el encaje');
  await p.reload();await p.waitForSelector('#space.details');
  assert.equal(await title(),'Bajo el encaje');
  await p.click('#tabs button:nth-child(3)');
  await p.waitForSelector('video');
  await p.locator('.steps button').nth(3).click();
  const v=await p.locator('video').elementHandle();
  await pick('ja');
  assert.equal(await title(),'平原を渡る');
  assert(await v.evaluate(el=>el===document.querySelector('video')));
  assert.equal(await p.locator('#turn button').count(),1);
  await p.click('#tabs button:nth-child(4)');await p.waitForSelector('#space.cels');
  assert.equal(await p.locator('.tile').count(),8);
  await p.click('#tabs button:first-child');await p.waitForSelector('#space.art');
  for(const lang of ['en','ja','es']){
    await pick(lang);
    for(const width of [320,360,390,768,840,910,1024,1200,1280,1600]){
      await p.setViewportSize({width,height:width<700?844:780});
      await p.evaluate(()=>document.fonts.ready);
      const issues=await p.evaluate(()=>{
        const rect=q=>document.querySelector(q).getBoundingClientRect();
        const logo=rect('.signature'),tools=rect('.tools'),nav=rect('nav'),ribbon=rect('#ribbon'),header=rect('header');
        const result=[];
        if(logo.bottom>tools.bottom+5||tools.top>logo.bottom)result.push('wrapped');
        if(ribbon.right>header.right+2||rect('#contents').right>ribbon.left+1)result.push('ribbon');
        if(innerWidth>760&&(logo.right>nav.left+1||nav.right>tools.left+1))result.push('crowded');
        if(innerWidth<761&&nav.right>header.right+2)result.push('tabs');
        if(document.documentElement.scrollWidth>innerWidth)result.push('scroll');
        return result;
      });
      if(issues.length){errors.push([lang,width,issues]);await shot(lang+'-'+width)}
    }
  }
  await p.setViewportSize({width:1280,height:780});
  await p.hover('#tabs button:nth-child(3)');
  await p.waitForTimeout(540);await shot('scouts');
  assert.equal(await p.locator('.guide-lights i').count(),10);
  const leaf=await p.locator('.leaf').boundingBox();
  await p.mouse.move(leaf.x+leaf.width-6,leaf.y+9);
  await p.waitForTimeout(360);await shot('lift-visited');
  await p.mouse.down();await p.mouse.move(844,159,{steps:10});
  await p.waitForTimeout(280);await shot('scouts-fold');
  assert.equal(await p.locator('.fold-clip:not(.hint)').count(),1);
  assert.equal(await p.locator('.guide-lights i').count(),10);
  await p.mouse.up();await p.waitForSelector('.fold-clip',{state:'detached'});
  assert.equal(await title(),'Diálogo');
  await p.click('#ambience');
  await p.waitForSelector('#soundscape');
  assert.equal(await p.isChecked('#backgroundMusic'),false);
  assert.equal(await p.locator('#backgroundMusic').evaluate(el=>el.labels[0].textContent),'Música en segundo plano');
  await p.check('#backgroundMusic');
  await shot('ambience');
  assert.equal(await p.locator('#music').getAttribute('aria-pressed'),'true');
  await p.click('#music');await p.uncheck('#dust');await p.uncheck('#scouts');
  await p.reload();await p.click('#ambience');
  assert.equal(await p.isChecked('#backgroundMusic'),true);
  assert.equal(await p.locator('#music').getAttribute('aria-pressed'),'false');
  assert.equal(await p.locator('.motes').count(),0);
  await p.hover('#music');assert.equal(await p.locator('.guide-lights').count(),0);
  await p.click('#music');await p.check('#dust');await p.check('#scouts');
  await p.uncheck('#backgroundMusic');
  await p.setViewportSize({width:320,height:680});
  const rect=await p.locator('#soundscape').boundingBox();
  assert(rect.x>=0&&rect.x+rect.width<=320,JSON.stringify(rect));
  await p.setViewportSize({width:1280,height:780});
  await p.keyboard.press('Escape');await p.emulateMedia({reducedMotion:'reduce'});
  await p.mouse.move(leaf.x+leaf.width-6,leaf.y+8);
  assert.equal(await p.locator('.guide-lights,.motes,.hint').count(),0);
  await p.goto(root);await p.waitForSelector('[data-edition="es"][aria-pressed=true]');
  // Visitors with the previous shared preference keep their edition and any explicit captions.
  await p.evaluate(()=>{
    localStorage.removeItem('grimoire.edition');
    localStorage.setItem('grimoire.voice','ja');
    localStorage.setItem('grimoire.subtitles','es');
  });
  await p.reload();
  assert.equal(await p.locator('[data-edition=ja]').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('#voice').inputValue(),'book');
  assert.equal(await p.locator('#language').inputValue(),'es');
  await p.selectOption('#voice','ja');
  await p.selectOption('#coverLanguage','off');
  assert.equal(await p.evaluate(()=>localStorage.getItem('grimoire.subtitles')),'off');
  await p.click('[data-edition=es]');
  await p.reload();
  assert.equal(await p.locator('#coverLanguage').inputValue(),'off');
  assert.equal(await p.locator('#voice').inputValue(),'ja');
  assert.equal(await p.locator('.open').innerText(),'Acércate');
  await p.click('.open');
  assert.equal(await p.locator('#edition').inputValue(),'es');
  await pick('en');await p.click('.signature');
  await p.waitForSelector('[data-edition=en][aria-pressed=true]');
  assert.equal(await p.locator('#voice').inputValue(),'ja');
  assert.equal(await p.locator('#coverLanguage').inputValue(),'off');
  await p.selectOption('#voice','book');
  await p.selectOption('#coverLanguage','book');
  await p.click('[data-edition=es]');
  await p.reload();
  assert.deepEqual(await p.evaluate(()=>[spoken,voice.value,language.value,language.lang]),['es','book','book','es']);
  // Simulate restoring a Spanish cover after changing editions in the reader.
  await p.evaluate(()=>{
    localStorage.setItem('grimoire.edition','ja');
    localStorage.setItem('grimoire.subtitles','en');
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
  });
  assert.equal(await p.locator('.open').innerText(),'近づく');
  assert.equal(await p.locator('.direct').textContent(),'本を開く');
  assert.equal(await p.locator('[data-edition=ja]').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('#coverLanguage').inputValue(),'en');
  assert.equal(await p.locator('#language').inputValue(),'en');
  // Change the book last to catch explicit choices being mistaken for Auto.
  const mismatches=await p.evaluate(()=>{
    const bad=[];
    function choose(select,value){
      select.value=value;
      select.dispatchEvent(new Event('change'));
    }
    for(const button of editions.querySelectorAll('button')){
      const book=button.dataset.edition;
      for(const audio of voice.options)for(const text of coverLanguage.options){
        choose(voice,audio.value);
        choose(coverLanguage,text.value);
        button.click();
        const expectedVoice=audio.value==='book'?book:audio.value;
        const expectedText=text.value==='book'?book:text.value;
        const lines=subtitleCues(expectedVoice);
        dialogue(lines,4400);
        const line=lines[expectedText]?.[1].text??'';
        if(document.documentElement.lang!==book||spoken!==expectedVoice||
          language.value!==text.value||find('#subs').textContent!==line){
          bad.push([book,audio.value,text.value]);
        }
      }
    }
    return bad;
  });
  assert.deepEqual(mismatches,[]);
  assert.deepEqual(errors,[]);
  console.log('Editions, layout, index, motion, marks, audio, effects and controls passed.');
 }finally{if(errors.length)console.error(errors);await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>app.close());
