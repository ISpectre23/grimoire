'use strict';
const button = document.querySelector('#motion');
const scene = document.querySelector('.velika');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
function update() {
  button.hidden = reduced.matches;
  scene.src = paused ? './velika.svg#still' : './velika.svg';
  button.title = paused ? 'Play animation' : 'Pause animation';
  button.setAttribute('aria-label', button.title);
  button.querySelector('path').setAttribute('d', paused ? 'M5 3v14l11-7z' : 'M5 3h3v14H5zM12 3h3v14h-3z');
}
button.onclick = () => { paused = !paused; update(); };
reduced.addEventListener('change', update);
button.hidden = reduced.matches;
