const picker=document.createElement('label');
picker.className='edition';
picker.innerHTML='<span aria-hidden="true"></span>'+icon('down')+
  '<select id="edition" autocomplete="off" aria-label="Book language" title="Book language">'+
  '<option value="en" lang="en">English</option><option value="es" lang="es">Español</option>'+
  '<option value="ja" lang="ja">日本語</option></select>';
$('.tools').prepend(picker);
const selector=$('#edition');
const originalSpreads=[...spreads];
for(const g of list){
  g.original=g.title;
  if(g.motion)g.motion.original=g.motion.tab;
  for(const entry of images(g)){
    entry.original=entry.title;
    entry.subject=entry.topic;
  }
}
let locale;
const T=key=>word(key,locale);
const searchable=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const labels=[];
for(const node of $$('[aria-label],[title],[placeholder]')){
  for(const attribute of ['aria-label','title','placeholder']){
    const value=node.getAttribute(attribute);
    if(value in translations)labels.push(()=>node.setAttribute(attribute,T(value)));
  }
}
for(const node of $$('.signature small,#contents,#failure,#run,#sheet')){
  for(const part of node.childNodes){
    if(part.nodeType!==Node.TEXT_NODE)continue;
    const value=part.data.trim();
    if(value in translations)labels.push(()=>part.data=T(value));
  }
}
function applyEdition(id){
  document.documentElement.lang=selector.value=locale=id;
  picker.firstChild.textContent=({en:'EN',es:'ES',ja:'日本語'})[id];
  for(const update of labels)update();
  for(const g of list){
    g.title=T(g.original);
    if(g.motion)g.motion.tab=T(g.motion.original);
    for(const entry of images(g)){
      entry.title=T(entry.original);
      if(entry.subject)entry.topic=T(entry.subject);
    }
  }
  originalSpreads.forEach((s,i)=>spreads[i]=T(s));
  if(window.frameElement){
    window.frameElement.title=T('Velika’s Grimoire');
    parent.document.documentElement.lang=id;
    parent.document.title=T('Velika’s Grimoire');
  }
}
selector.onchange=()=>{
  rememberLanguage('edition',selector.value);
  applyEdition(selector.value);
  // Keep the live video element and its clock when relabelling the film.
  if(tab==='motion'){
    const [speed,reset]=$$('#options button');
    chapter();
    $('video').setAttribute('aria-label',T('Across the Plains'));
    $$('.steps button').forEach((b,i)=>{
      b.title=T('Pose ')+(i+1)+' · '+group.motion.cels[i].hold+T(' frames');
      b.setAttribute('aria-label',b.title);
    });
    speed.textContent=T('½ speed');
    reset.innerHTML=icon('reset')+' '+T('Replay');
    $('#options').append(speed,reset);
    pager(group.motion.cels.length);
  }else render();
};
const requested=window.frameElement?.dataset.language;
applyEdition(['en','es','ja'].includes(requested)?requested:savedLanguage('edition','en'));
