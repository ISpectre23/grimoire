// The viewer loads the full plate. A single pose is the one exception:
// it occupies part of a sheet and is assembled on the transparent canvas.
const saveArt=$('#download');
function labelDownload(){
  const kind=beat>=0?'Download pose':current.play?'Download sheet':'Download drawing';
  const label=T(kind)+(beat>=0?' (PNG)':' (WebP)');
  saveArt.title=label;
  saveArt.setAttribute('aria-label',label);
}
edition.linkOriginal=()=>{saveArt.disabled=true};
img.addEventListener('load',()=>{saveArt.disabled=false});
saveArt.onclick=()=>{
  const link=document.createElement('a');
  const name='Velika - '+current.title.replace(/[\\/:*?"<>|]+/g,'').trim();
  if(beat<0){
    link.href=img.src;
    link.download=name+'.webp';
    link.click();
    return;
  }
  // Snapshot the selected exposure before playback advances. Zoom and
  // background colour only affect the display, never the canvas bitmap.
  link.download=name+' - '+T('Pose ')+pad(beat+1)+'.png';
  flip.toBlob(blob=>{
    if(!blob){
      const error=document.createElement('span');
      error.className='download-error';
      error.setAttribute('role','alert');
      error.textContent=T('Could not save this pose. Try again.');
      viewer.append(error);
      setTimeout(()=>error.remove(),4000);
      return;
    }
    const url=URL.createObjectURL(blob);
    link.href=url;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  },'image/png');
};
