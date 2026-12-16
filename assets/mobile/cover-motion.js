(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-cover]').forEach(box=>{
 const canvas=box.querySelector('.cover-motion-canvas'),button=box.querySelector('.cover-motion-toggle');
 if(!canvas||!button)return;
 const ctx=canvas.getContext('2d');
 if(!ctx){button.hidden=true;return;}
 const sprite=new Image(), poster=new Image();
 let loaded=false, visible=false, paused=reduced.matches, frame=0, raf=0, last=null, accumulated=0;
 const frameMs=67, totalFrames=41, size=640, columns=7;
 function draw(){
  if(!loaded)return;
  ctx.clearRect(0,0,size,size);
  ctx.drawImage(sprite,(frame%columns)*size,Math.floor(frame/columns)*size,size,size,0,0,size,size);
 }
 function tick(now){
  if(!loaded||paused||!visible){raf=0;last=null;return}
  if(last!==null){
   accumulated+=Math.min(now-last,250);
   const advance=Math.floor(accumulated/frameMs);
   if(advance){frame=(frame+advance)%totalFrames;accumulated-=advance*frameMs;draw();}
  }
  last=now;raf=requestAnimationFrame(tick);
 }
 function update(){
  const playing=loaded&&visible&&!paused;
  if(playing&&!raf){last=null;raf=requestAnimationFrame(tick)}
  if(!playing&&raf){cancelAnimationFrame(raf);raf=0;last=null}
  button.textContent=paused?'Play animation':'Pause animation';
  button.setAttribute('aria-label',button.textContent);
  button.setAttribute('aria-pressed',String(!paused));
  button.disabled=!loaded;
  canvas.dataset.playing=String(playing);
 }
 button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(!loaded)return;paused=!paused;update()});
 poster.onload=()=>{if(!loaded){ctx.clearRect(0,0,size,size);ctx.drawImage(poster,0,0,size,size)}};
 poster.src=canvas.dataset.poster;
 sprite.onload=()=>{loaded=true;draw();update()};
 sprite.onerror=()=>{button.hidden=true;cancelAnimationFrame(raf)};
 sprite.src=canvas.dataset.sprite;
 if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update()},{threshold:.1}).observe(box)
 }else{visible=true}
 reduced.addEventListener?.('change',e=>{if(e.matches)paused=true;update()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf){cancelAnimationFrame(raf);raf=0;last=null}}else update()});
 update();
});
})();
