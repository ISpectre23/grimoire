'use strict';
const chromium=require('puppeteer-core');
const assert=require('node:assert/strict');
const {setTimeout:wait}=require('node:timers/promises');
const app=require('./server.cjs')();

async function run(){
  if(!process.argv[3])await new Promise(r=>app.listen(0,'127.0.0.1',r));
  const root=process.argv[3]||'http://127.0.0.1:'+app.address().port+'/grimoire/';
  const b=await chromium.launch({executablePath:process.argv[2],headless:true});
  try{
    // Use real tab visibility. Focus emulation keeps both tabs visible.
    const book=await b.newPage();
    const client=await book.createCDPSession();
    await client.send('Emulation.setFocusEmulationEnabled',{enabled:false});
    await book.evaluateOnNewDocument(()=>{
      // Meter the signal going to the speakers without changing the mix.
      const connect=AudioNode.prototype.connect;
      const meters=[];
      AudioNode.prototype.connect=function(node,...args){
        if(node===this.context.destination){
          const meter=this.context.createAnalyser();
          connect.call(this,meter);
          meters.push(meter);
        }
        return connect.call(this,node,...args);
      };
      window.peak=()=>Math.max(0,...meters.map(meter=>{
        const values=new Float32Array(meter.fftSize);
        meter.getFloatTimeDomainData(values);
        return Math.max(...values.map(Math.abs));
      }));
    });
    await book.goto(root+'book/');
    await book.click('.ground');
    await book.click('#ambience');
    await book.waitForFunction(()=>peak()>.0001);
    const other=await b.newPage();
    async function switchAway(){
      await other.bringToFront();
      await wait(850);
      assert(await book.evaluate(()=>document.hidden),'Use a full Chromium browser with two tabs.');
      return book.evaluate(()=>peak());
    }
    assert(await switchAway()<.00001,'Music should fade out by default.');
    await book.bringToFront();
    await book.click('#backgroundMusic');
    assert(await switchAway()>.0001,'Music should continue.');
    await book.bringToFront();
    await book.goto(root);
    await book.waitForSelector('#coverMusic');
    await book.mouse.click(28,220);
    await book.waitForFunction(()=>peak()>.0001&&!active);
    assert(await switchAway()>.0001,'Music on the cover should keep playing.');
    await book.bringToFront();
    await book.click('.open');
    await book.waitForFunction(()=>ready&&now()>1.55);
    assert(await switchAway()>.0001,'The saved setting should apply to the introduction.');
    const time=await book.evaluate(()=>now());
    await wait(400);
    assert(await book.evaluate(()=>paused&&!source&&context.state==='running'));
    assert.equal(await book.evaluate(()=>now()),time);
    await book.bringToFront();
    await book.click('#pause');
    await book.waitForFunction(t=>now()>t+.2,{},time);
    console.log('Background audio, preference, narration pause and resume passed.');
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>app.close());
