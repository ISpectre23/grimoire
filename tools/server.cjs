'use strict';
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const root=path.resolve(__dirname,'../docs');
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',woff2:'font/woff2',webp:'image/webp',mp4:'video/mp4',mp3:'audio/mpeg'};
function server(){
  return http.createServer((req,res)=>{
    const end=(status,headers={})=>{res.writeHead(status,headers);res.end()};
    if(!['GET','HEAD'].includes(req.method))return end(405);
    const url=req.url.split('?')[0];
    if(['/', '/grimoire','/grimoire/book'].includes(url))return end(302,{Location:url==='/grimoire/book'?url+'/':'/grimoire/'});
    if(!/^\/grimoire\/(?:book\/|media\/)?[a-zA-Z0-9._-]*$/.test(url))return end(404);
    const file=path.resolve(root,url.slice(10)+(url.endsWith('/')?'index.html':''));
    const ext=path.extname(file).slice(1);
    if(!file.startsWith(root+path.sep)||!Object.hasOwn(types,ext))return end(404);
    const info=fs.statSync(file,{throwIfNoEntry:false});
    if(!info?.isFile())return end(404);
    const size=info.size;
    const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const start=range?Number(range[1]):0;
    const last=range?.[2]?Math.min(Number(range[2]),size-1):size-1;
    if(start>last)return end(416,{'Content-Range':'bytes */'+size});
    if(range)res.setHeader('Content-Range','bytes '+start+'-'+last+'/'+size);
    res.writeHead(range?206:200,{'Content-Type':types[ext],'Content-Length':last-start+1,'Cache-Control':'no-store','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'});
    if(req.method==='HEAD')return res.end();
    const stream=fs.createReadStream(file,{start,end:last});
    stream.on('error',()=>res.destroy());
    res.on('close',()=>stream.destroy());
    stream.pipe(res);
  });
}
module.exports=server;
if(require.main===module){
  const app=server();
  app.listen(Number(process.argv[2]||4173),'127.0.0.1',()=>console.log('http://127.0.0.1:'+app.address().port+'/grimoire/'));
}
