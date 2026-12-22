'use strict';
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const app=require('./server.cjs')();

async function run(){
  if(!process.argv[3])await new Promise(r=>app.listen(0,'127.0.0.1',r));
  const root=process.argv[3]||'http://127.0.0.1:'+app.address().port+'/grimoire/';
  const b=await chromium.launch({executablePath:process.argv[2]});
  fs.mkdirSync('qa',{recursive:true});
  const errors=[];
  try{
    const p=await b.newPage({viewport:{width:1440,height:850}});
    p.setDefaultTimeout(7500);
    p.on('pageerror',e=>errors.push(String(e)));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
    const open=async()=>{
      await p.goto(root+'book/');
      await p.waitForSelector('.tile');
      await p.evaluate(()=>document.fonts.ready);
    };
    const cursor=sel=>p.locator(sel).first().evaluate(el=>getComputedStyle(el).cursor);
    async function move(sel,host='body'){
      const el=p.locator(sel).first();
      await el.hover();
      await p.waitForSelector(host+' > .guide-lights');
      await p.waitForTimeout(330);
      assert.match(await cursor(sel),/url\(.+\) 7 7, pointer$/,sel);
      const near=await el.evaluate((el,host)=>{
        const r=el.getBoundingClientRect();
        const lights=document.querySelector(host+' > .guide-lights');
        const bb=lights.getBoundingClientRect();
        return [bb.x,bb.y,Array.from(lights.children).filter(s=>{
          const {x,y}=s.getBoundingClientRect();
          return x>=r.left-24&&x<r.right+24&&y>=r.top-24&&y<r.bottom+24;
        }).length];
      },host);
      assert(near[0]===0&&near[1]===0&&near[2]>=5,JSON.stringify([sel,near]));
    }
    await open();
    await move('#contents');
    await p.mouse.click(...await p.locator('#contents').evaluate(el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
    await p.waitForSelector('#library[open]');
    await move('.minis button','#library');
    await p.screenshot({path:'qa/index-lights.png'});
    await p.locator('#library .dismiss').click();
    await p.waitForSelector('#library',{state:'hidden'});
    await p.waitForSelector('body > .guide-lights');
    await move('.ground');
    await p.mouse.down();await p.mouse.up();
    await p.waitForTimeout(200);
    assert.match(await cursor('.ground'),/url\(.+\) 7 7, pointer$/);
    await p.locator('.tile').first().click();
    await move('#save','#viewer');
    await p.keyboard.press('Escape');
    await p.click('#ribbon');
    await p.waitForSelector('#library[open]');
    await p.keyboard.press('Escape');
    await p.click('#ambience');
    await move('#music');
    await p.keyboard.press('Escape');
    await p.click('#turn button:last-child');
    await p.waitForFunction(()=>group.title==='Dialogue');
    for(const id of ['#ribbon','#contents','#turn button:last-child',null]){
      await open();
      let x=1438,y=846;
      if(id){
        const r=await p.locator(id).boundingBox();
        x=r.x+r.width/2;y=r.y+r.height/2;
      }
      await p.mouse.move(x,y);
      await p.waitForTimeout(340);
      assert.equal(await p.locator('.hint').count(),1,id);
      if(!id){
        const width=await p.locator('.hint .verso').evaluate(el=>{
          const numbers=getComputedStyle(el).clipPath.match(/[\d.]+(?=px)/g).map(Number);
          const xs=numbers.filter((_,i)=>!(i%2));
          return Math.max(...xs)-Math.min(...xs);
        });
        assert(width>80,'corner lift '+width);
        await p.screenshot({path:'qa/raised-corner.png'});
      }else if(id==='#ribbon')await p.screenshot({path:'qa/ribbon-lift.png'});
      await p.mouse.down();
      await p.mouse.move(x-12,y+(y<425?14:-14));
      assert.equal(await p.locator('.fold-stack').count(),1,id);
      await p.mouse.move(x-560,y+(y<425?158:-158),{steps:12});
      assert.equal(await p.evaluate(()=>getSelection().toString()),'');
      await p.mouse.up();
      await p.waitForSelector('.fold-clip',{state:'detached'});
      assert.equal(await p.locator('dialog[open]').count(),0);
      assert.equal(await p.locator('#heading span').first().textContent(),'Dialogue');
    }
    assert.deepEqual(errors,[]);
    console.log('Stationary cursor, modal lights, clicks and four corner drags passed.');
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.close());
