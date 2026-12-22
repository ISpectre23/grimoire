'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const hash = data => require('node:crypto').createHash('sha256').update(data).digest('hex');
const root = path.resolve(__dirname, '..');
const site = path.join(root, 'docs');
const project = process.argv[2];
assert(project,'Pass the path to the production project as the first argument.');
const files = new Map();
function put(name,data) {
  const bytes = Buffer.from(data);
  if(files.has(name)) assert(files.get(name).equals(bytes), 'Asset collision');
  files.set(name,bytes);
}
function media(data,ext) {
  const name = hash(data).slice(0,20)+'.'+ext;
  put('media/'+name,data);
  return name;
}
function replace(source,pattern,replacement){
  const next=source.replace(pattern,()=>replacement);
  assert(next!==source,'Check the reader template at '+pattern);
  return next;
}

// Only the signed-off portable reader can supply public plates. The production library
// also contains earlier versions, private review notes and developer controls.
function edition(compact) {
  const stamp=JSON.parse(fs.readFileSync(path.join(project,'production/Artbook',compact?'reader-compact-stamp.json':'reader-stamp.json'),'utf8'));
  const bytes=fs.readFileSync(path.join(project,'out/Share',compact?'Velika Artbook - Compact.html':'Velika Artbook.html'));
  assert.equal(hash(bytes),stamp.output,'Rebuild the approved portable edition first.');
  const chunks=bytes.toString('utf8').split('<script type="application/octet-stream" id="media-');
  const head=chunks.shift();
  const tail=chunks.at(-1).slice(chunks.at(-1).indexOf('</script>')+9);
  const items=[];
  for(const [id,chunk] of chunks.entries()) {
    const end=chunk.indexOf('>');
    const match=chunk.slice(0,end).match(/^(\d+)" data-type="(image\/webp|video\/mp4)"$/);
    assert(match && Number(match[1])===id,'Unexpected embedded media '+chunk.slice(0,60));
    const data=Buffer.from(chunk.slice(end+1,chunk.indexOf('</script>')),'base64');
    const ext=match[2]==='image/webp'?'webp':'mp4';
    assert.equal(data.toString('ascii',ext==='webp'?8:4,ext==='webp'?12:8),ext==='webp'?'WEBP':'ftyp');
    items.push({data,ext});
  }
  return {head,tail,items};
}
const small=edition(true), master=edition(false);
assert(small.head===master.head && small.tail===master.tail,'The two reader exports disagree.');
const collection=JSON.parse(small.head.split('id="collection-data">')[1].split('</script>')[0]);
const art=Object.keys(collection.assets);
const motion=collection.list.find(g=>g.motion).motion;
assert.equal(master.items.length,small.items.length);
assert.equal(master.items.length,art.length*2+2);
const urls=small.items.map(({data,ext})=>media(data,ext));
const originals={};
for(const id of art) {
  const {data,ext}=master.items[id];
  assert.equal(ext,'webp');
  originals[id]=media(data,ext);
}
assert.equal(master.items[motion.film].ext,'mp4');
assert(master.items[motion.film].data.equals(small.items[motion.film].data));
const ornament=small.tail.match(/<svg viewBox="0 0 100 82"[\s\S]+?<\/svg>/)[0];
put('crest.svg',ornament.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
const scene=fs.readFileSync(path.join(project,'out/Nexus/Book Close - Scoutflies.svg'));
assert.equal(hash(scene),'4e4c8c07a13c227dc95ff32c58daf4a2daace22289a9a4d89ff5dae3671b0741','Check the new cover before updating the fingerprint.');
put('velika.svg',scene);
const fonts=['plate','italic','guide','bold'];
let html=small.head.replace(/<style>([\s\S]*?)<\/style>/,(_,css)=>{
  const stylesheet=css.replace(/url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\)/g,(_,s)=>{
    assert(fonts.length);
    const name=fonts.shift()+'.woff2';
    put('media/'+name,Buffer.from(s,'base64'));
    return 'url("../media/'+name+'")';
  });
  assert.equal(fonts.length,0);
  put('book/reader.css',stylesheet);
  return '<link rel="stylesheet" href="reader.css?v='+hash(stylesheet).slice(0,10)+'">';
});
const policy=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data: blob:; media-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; base-uri 'none'; form-action 'none'">`;
html=replace(html,/<meta http-equiv="Content-Security-Policy"[^>]+>/,policy);
html=replace(html,'<title>Velika · Artbook</title>','<meta name="robots" content="noindex, nofollow, noimageindex"><title>Velika’s Grimoire · Artbook</title>');
html=replace(html,'href="data:,"','href="../crest.svg"');
html=replace(html,'href="#art" class="signature" aria-label="Velika, first page"','href="../" target="_top" class="signature" aria-label="Back to the cover"');
html=replace(html,'<button id="save"',`<button id="download" type="button" disabled><i data-i="download"></i></button>
 <button id="save"`);
let js=small.tail.slice(small.tail.indexOf('<script>')+8,small.tail.lastIndexOf('</script>')).trim();
const start=js.indexOf('const loaded=new Map()');
const end=js.indexOf('for(const a of Object.values(assets))',start);
assert(start>=0&&end>start,'Reader media loader changed.');
js=js.slice(0,start)+'const paths='+JSON.stringify(urls)+', originals='+JSON.stringify(originals)+';\nfunction url(id){return "../media/"+paths[id]}\n'+js.slice(end);
js=replace(js,'img.src=url(file);','img.src="../media/"+originals[file];');
js=replace(js,'function markBeat(){','function markBeat(){\n labelDownload();');
js=replace(js,'preload="auto"','preload="metadata"');
js=replace(js,'function render(){','function render(address=location.hash){');
js=replace(js,"const [route,gid,n]=location.hash.slice(1)","const [route,gid,n]=address.slice(1)");
const dictionary=fs.readFileSync(path.join(root,'src/language.js'),'utf8');
const controls=fs.readFileSync(path.join(root,'src/reader-language.js'),'utf8');
js=require('./localize.cjs')(js,collection,controls,replace);
html=replace(html,'</head>','<script defer src="../language.js?v='+hash(dictionary).slice(0,10)+'"></script></head>');
const turnScript=fs.readFileSync(path.join(root,'src/turn.js'),'utf8');
const turnStyle=fs.readFileSync(path.join(root,'src/turn.css'),'utf8');
const soundScript=fs.readFileSync(path.join(root,'src/ambience.js'),'utf8');
const downloadScript=fs.readFileSync(path.join(root,'src/download.js'),'utf8');
js=[js,turnScript,soundScript,downloadScript].map(s=>s.trimEnd()).join('\n\n');
for(const file of ['scouts.css','scouts.js','music.js']){
  const v=hash(fs.readFileSync(path.join(root,'src',file))).slice(0,10);
  const ref='../'+file+'?v='+v;
  const tag=file.endsWith('css')?'<link rel="stylesheet" href="'+ref+'">':'<script defer src="'+ref+'"></script>';
  html=replace(html,'</head>',tag+'</head>');
}
put('book/turn.css',turnStyle);
html=replace(html,'</head>','<link rel="stylesheet" href="turn.css?v='+hash(turnStyle).slice(0,10)+'"></head>');
put('book/reader.js',js+'\n');
put('book/index.html',html+'<script defer src="reader.js?v='+hash(js).slice(0,10)+'"></script></body></html>\n');
for(const name of ['index.html','language.js','music.js','scouts.css','scouts.js','cover.css','cover.js','corners.svg','sky.svg','grain.svg','scene.js','leaves.js','film.css','dialogue.css','dialogue.js','threshold.mp3','threshold-es.mp3','threshold-ja.mp3','offering.webp','noto-jp.woff2','OFL.txt']){
  let data=fs.readFileSync(path.join(root,'src',name));
  if(name==='scene.js'){
    const entries=collection.list.flatMap(g=>g.pieces);
    const get=title=>{const e=entries.find(p=>p.title===title);assert(e,title);return e.file};
    const sceneAssets=[originals[get('Last page')],...['Front','Reading','Pointing','Interrupted','Listening','Walking','Reassurance'].map(t=>urls[get(t)])];
    data=replace(data.toString(),"'@SCENE_ASSETS@'",JSON.stringify(sceneAssets.map(name=>'./media/'+name)));
  }
  // Use one revision for the animated portrait, reduced motion and the opening scene.
  if(['index.html','cover.js','scene.js'].includes(name)){
    data=data.toString().replaceAll('./velika.svg','./velika.svg?v='+hash(scene).slice(0,10));
  }
  put(name,data);
}
// Invalidate scripts and styles together when the opening changes.
const entry=files.get('index.html').toString().replace(/\.\/([\w-]+\.(?:css|js))"/g,
  (_,file)=>'./'+file+'?v='+hash(files.get(file)).slice(0,10)+'"');
files.set('index.html',Buffer.from(entry));
put('.nojekyll','');
for(const [file,data] of files) {
  if(file.endsWith('.html'))assert(data.toString().includes('<meta name="robots" content="noindex, nofollow, noimageindex">'),'Missing search exclusion on '+file);
  assert(data.length<95*1024*1024,file+' is too large');
  if(/\.(html|css|js|svg)$/.test(file))
    assert(!/file:\/\/|[A-Z]:[\\\/]Users|Watch\.html|\breview\b|\bbible\b|sourceMappingURL|@BUILD@|\.ps1\b/i.test(data.toString()),'Private reference in '+file);
}
const total=[...files.values()].reduce((sum,b)=>sum+b.length,0);
assert(total<1e9,'Check site size before deploying.');
// Leave old outputs alone. A stale public file must be reviewed before publishing.
const leftovers=fs.existsSync(site)?fs.readdirSync(site,{recursive:true,withFileTypes:true})
  .filter(e=>!e.isDirectory()).map(e=>path.relative(site,path.join(e.parentPath,e.name)).split(path.sep).join('/')).filter(f=>!files.has(f)):[];
if(leftovers.length) throw Error('Move the previous docs directory aside before rebuilding. Unused files: '+leftovers.join(', '));
for(const [file,data] of files) {
  const to=path.join(site,file);
  fs.mkdirSync(path.dirname(to),{recursive:true});
  if(!fs.existsSync(to)||!fs.readFileSync(to).equals(data))fs.writeFileSync(to,data);
}
console.log(art.length+' entries, '+files.size+' files, '+(total/1048576).toFixed(2)+' MiB.');
