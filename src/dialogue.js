// The text box measures the full sentence once. Reveal only changes opacity,
// so a word never moves to a different line in the middle of a syllable.
function makeDialogue(box, getLanguage) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const letters = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, {granularity:'grapheme'}) : null;
  const labels = /\b(?:Hunter|Cazador)\b|ハンターさん/gu;
  let previous, style, steps = [], count = 0, last;
  function show(cue, choice) {
    previous = cue;
    style = choice;
    count = 0;
    steps = [];
    box.replaceChildren();
    const [language, mode] = choice.split('-');
    const classic = !!cue && mode !== 'plain';
    box.classList.toggle('guild', classic);
    box.lang = language;
    if (!cue) return;
    if (!classic) { box.textContent = cue.text; return; }
    box.dataset.shot = cue.shot || 'scene';
    box.setAttribute('role','group');
    const ink = document.createElement('bdi');
    ink.setAttribute('aria-hidden','true');
    const text = cue.text;
    const highlights = [...text.matchAll(labels)];
    const units = letters ? [...letters.segment(text)] : Array.from(text.matchAll(/./gs), m=>({segment:m[0],index:m.index}));
    let delay = 0;
    for (const {segment, index} of units) {
      if (/^\s+$/u.test(segment)) {
        ink.append(segment);
        delay += 8;
        continue;
      }
      const glyph = document.createElement('i');
      glyph.textContent = segment;
      const label = highlights.find(m=>index>=m.index && index<m.index+m[0].length);
      if (label) glyph.className = 'button-key';
      glyph.style.opacity = '0';
      ink.append(glyph);
      steps.push({glyph, at:delay});
      delay += /[,;:!?…、。！？]/u.test(segment) ? 106 : 34;
    }
    // Leave at least 55% of the cue for seeing the complete instruction.
    const ratio = Math.min(1, .45*(cue.endMs-cue.startMs)/Math.max(1,steps.at(-1)?.at || 0));
    for (const s of steps) s.at *= ratio;
    box.setAttribute('aria-label', text.replace(/\s+/g,' '));
    box.append(ink);
  }
  function paint(cues, timeMs) {
    const choice = getLanguage();
    if (style !== choice) box.closest('#stage,#frame')?.classList.toggle('dialogue-on', !!choice && choice !== 'off' && !choice.endsWith('-plain'));
    const lines = cues[choice.split('-')[0]] || [];
    // Bridge tiny gaps at page breaks, but clear the box during real pauses.
    const cue = lines.find((c,i)=>{
      const next = lines[i+1]?.startMs;
      const end = !choice.endsWith('-plain') && next-c.endMs <= 220 ? next : c.endMs;
      return timeMs >= c.startMs && timeMs < end;
    });
    last = [cues,timeMs];
    if (previous !== cue || style !== choice) {
      box.removeAttribute('aria-label');
      box.removeAttribute('role');
      show(cue,choice);
    }
    if (!steps.length) return;
    // The movie clock also drives paused seeks, loops and frame stepping.
    const elapsed = reduced.matches || choice.endsWith('-still') ? Infinity : timeMs-cue.startMs;
    while (count && steps[count-1].at > elapsed) steps[--count].glyph.style.opacity='0';
    while (count < steps.length && steps[count].at <= elapsed) steps[count++].glyph.style.opacity='1';
  }
  reduced.addEventListener('change',()=>{if(last)paint(...last)});
  return paint;
}
