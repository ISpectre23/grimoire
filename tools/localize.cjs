'use strict';
const assert=require('node:assert/strict');
const translations=require('../src/language.js');

// Adapt the portable edition at build time. Fail on missing titles or changed
// template sections instead of silently publishing an untranslated chapter.
module.exports=function localize(js,collection,controls,replace){
  const titles=collection.list.flatMap(g=>[g.title,g.motion?.tab,...g.pieces.map(e=>e.title),...g.plates.map(e=>e.title)]);
  for(const key of [...titles,...collection.spreads].filter(Boolean)){
    assert(Object.hasOwn(translations,key),'Translate '+key);
  }
  for(const key of Object.keys(translations)){
    const literal="'"+key+"'";
    js=js.replaceAll(literal,'T('+literal+')');
  }
  for(const [a,b] of [
    ["+' Drawings</a>'","+ ' '+T('Drawings')+'</a>'"],
    ["+' Across the Plains</a>'","+ ' '+T('Across the Plains')+'</a>'"],
    ["'<span>Next</span> '","'<span>'+T('Next')+'</span> '"],
    ['aria-label="Across the Plains"',`aria-label="'+T('Across the Plains')+'"`],
    ["+' Replay'","+ ' '+T('Replay')"],
    ["'Drawings '+icon","T('Drawings')+' '+icon"],
    ["[e.title,e.group.title,e.topic||''].join(' ').toLowerCase()",
      "searchable([e.title,e.group.title,e.topic,e.original,e.group.original,e.subject].join(' '))"],
    ["$('#query').value.toLowerCase()","searchable($('#query').value)"],
    ["e.target.matches('video')","e.target.matches('video,select')"]
  ])js=replace(js,a,b);
  assert(js.endsWith('render();'));
  return js.slice(0,-9)+controls.trimEnd()+'\nrender();';
};
