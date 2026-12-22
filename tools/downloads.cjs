'use strict';
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const app=require('./server.cjs')();

async function run(){
  const local=!process.argv[3];
  if(local)await new Promise(r=>app.listen(0,'127.0.0.1',r));
  const root=(process.argv[3]||'http://127.0.0.1:'+app.address().port+'/grimoire/')+'book/';
  const b=await chromium.launch({executablePath:process.argv[2]});
  try{
    fs.mkdirSync('qa',{recursive:true});
    const p=await b.newPage({acceptDownloads:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(String(e)));
    p.setDefaultTimeout(12000);
    await p.goto(root);
    await p.waitForSelector('.tile');
    const ids=await p.evaluate(()=>list.flatMap(g=>images(g).map(e=>e.id)));
    const names=new Set();
    async function download(pose=false){
      await p.waitForSelector('#download:enabled');
      const [file]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);
      const name=file.suggestedFilename();
      const bytes=fs.readFileSync(await file.path());
      assert(name.startsWith('Velika - ')&&!names.has(name),name);
      names.add(name);
      if(pose){
        assert(name.endsWith('.png'));
        const bitmap=await p.evaluate(()=>flip.toDataURL('image/png').split(',')[1]);
        assert(bytes.equals(Buffer.from(bitmap,'base64')),name);
      }else{
        assert(name.endsWith('.webp'));
        const src=await p.locator('#image').getAttribute('src');
        assert(bytes.equals(fs.readFileSync('docs/media/'+src.split('/').pop())),name);
      }
      assert.equal(await p.locator('#viewer[open]').count(),1);
      assert.equal(await p.locator('#save').getAttribute('aria-pressed'),'false');
    }
    await p.locator('.tile').first().click();
    await p.click('#plus');
    await download();
    await p.locator('#viewer .strip').screenshot({path:'qa/save-bar.png'});
    await p.click('#forth');
    await download();
    await p.keyboard.press('Escape');
    await p.setViewportSize({width:320,height:680});
    await p.selectOption('#edition','es');
    const selected=local?ids.filter(id=>!['front','reading'].includes(id)):['close','lean','passage-cel-8','ears-3'];
    for(const id of selected){
      await p.evaluate(id=>{
        const entries=list.flatMap(images);
        openPiece(entries.find(e=>e.id===id),entries);
      },id);
      await p.waitForSelector('#download:enabled');
      const valid=await p.evaluate(()=>{
        const controls=['#download','#save','#viewer .dismiss'].map(q=>document.querySelector(q).getBoundingClientRect());
        return controls[0].x>=0&&controls[2].right<=innerWidth&&controls[0].right<=controls[1].x&&controls[1].right<=controls[2].x;
      });
      assert(valid,id);
      await download();
      const beats=p.locator('#beats button');
      for(let i=0;i<await beats.count();i++){
        await beats.nth(i).click();
        await download(true);
      }
      if(id==='close'){
        await p.click('#sheet');
        assert.match(await p.locator('#download').getAttribute('title'),/Descargar lámina/);
        await p.screenshot({path:'qa/save-mobile.png'});
      }
      await p.keyboard.press('Escape');
    }
    assert.deepEqual(errors,[]);
    console.log(names.size,'full-size images and poses downloaded and verified.');
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.close());
